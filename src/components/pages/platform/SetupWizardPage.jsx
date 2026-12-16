import React, { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Blocks,
  Building2,
  Check,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserCog,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import * as DataService from "@/axios/DataService"
import ogunLogoImage from "@/assets/ogun.png"
import { useTranslation } from "react-i18next"
import { clearSetupDraft, loadSetupDraft, saveSetupDraft } from "@/utils/setupStorage"

const currentTenantId = localStorage.getItem('erp_tenant_id')

const CONFIG_STEPS = [
  {
    id: 1,
    title: "Organisation",
    subtitle: "Société & devise",
    icon: Building2,
  },
  {
    id: 2,
    title: "Administrateur",
    subtitle: "Compte principal",
    icon: UserCog,
  },
  {
    id: 3,
    title: "Plugins",
    subtitle: "Modules backoffice",
    icon: Blocks,
  },
]

// Les 5 tâches réelles exécutées côté serveur
const PIPELINE_TASKS = [
  {
    key: "init_schema",
    title: "Initialisation de la base de données",
    description: "Création du schéma, des tables et des contraintes système.",
    endpoint: "/api/public/platform/setup/schema/"+currentTenantId,
    icon: Database,
  },
  {
    key: "seed_data",
    title: "Mise à jour des données de référence",
    description: "Chargement des devises, pays, rôles et paramètres initiaux.",
    endpoint: "/api/public/platform/setup/seed-data/"+currentTenantId,
    icon: RefreshCw,
  },
  {
    key: "create_org",
    title: "Création de l'organisation",
    description: "Enregistrement de la société principale et de ses paramètres.",
    endpoint: "/api/public/platform/setup/organization/"+currentTenantId,
    icon: Building2,
  },
  {
    key: "create_admin",
    title: "Création du compte administrateur",
    description: "Génération du profil administrateur et attribution des privilèges.",
    endpoint: "/api/public/platform/setup/admin/"+currentTenantId,
    icon: ShieldCheck,
  },
  {
    key: "install_plugins",
    title: "Installation des plugins backoffice",
    description: "Déploiement et activation des modules métier sélectionnés.",
    endpoint: "/api/public/platform/setup/plugins/"+currentTenantId,
    icon: Blocks,
  },
]

const DEFAULT_PLUGINS = [
  {
    code: "BASE_CORE",
    name: "Noyau Backoffice",
    description: "Sécurité, utilisateurs, sociétés et référentiels de base.",
    required: true,
  },

]

export default function SetupWizardPage({
  onComplete,
  onBackToWelcome,
  availablePlugins = DEFAULT_PLUGINS,
}) {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState(1) // 1..3 = config, 4 = exécution
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  // État d'exécution des 5 tâches serveur : "pending" | "running" | "done" | "error"
  const [taskStates, setTaskStates] = useState(() =>
    PIPELINE_TASKS.reduce((acc, task) => ({ ...acc, [task.key]: "pending" }), {})
  )
  const [taskErrorMsg, setTaskErrorMsg] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const savedDraft = loadSetupDraft()

  const [formData, setFormData] = useState({
    companyName: savedDraft?.companyName ?? "",
    companyCode: savedDraft?.companyCode ?? "",
    nui: savedDraft?.nui ?? "",
    country: savedDraft?.country ?? "CM",
    currency: savedDraft?.currency ?? "XAF",
    language: savedDraft?.language ?? "fr",
    email: savedDraft?.email ?? "",
    phone: savedDraft?.phone ?? "",
    adminFullName: savedDraft?.adminFullName ?? "",
    adminUsername: savedDraft?.adminUsername ?? "admin",
    adminEmail: savedDraft?.adminEmail ?? "",
    adminPassword: "",
    adminPasswordConfirm: "",
    selectedPlugins:
        savedDraft?.selectedPlugins ??
        availablePlugins.filter((p) => p.required).map((p) => p.code),
    })

  useEffect(() => {
    saveSetupDraft(formData)
  }, [formData])


  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const togglePlugin = (plugin) => {
    if (plugin.required) return
    setFormData((prev) => {
      const exists = prev.selectedPlugins.includes(plugin.code)
      return {
        ...prev,
        selectedPlugins: exists
          ? prev.selectedPlugins.filter((c) => c !== plugin.code)
          : [...prev.selectedPlugins, plugin.code],
      }
    })
  }

  const validateStep = (step) => {
    const nextErrors = {}
     
    if (step === 1) {
      if (!formData.companyName.trim()) {
        nextErrors.companyName = "Le nom de l'organisation est obligatoire."
      }
      if (!formData.currency.trim()) {
        nextErrors.currency = "La devise principale est obligatoire."
      }
      if (!formData.nui.trim()) {
         nextErrors.nui = "La numéro unique d'identification est obligatoire."
      }
      if(!formData.companyCode.trim()) {
         nextErrors.companyCode = "Le code de l'organisation est obligatoire."
      }
      if (!formData.email.trim()) {
        nextErrors.email = "L'adresse e-mail de l'entreprise est obligatoire."
      }
    }

    if (step === 2) {
      if (!formData.adminFullName.trim()) {
        nextErrors.adminFullName = "Le nom complet est obligatoire."
      }
      if (!formData.adminUsername.trim()) {
        nextErrors.adminUsername = "L'identifiant est obligatoire."
      }
      if (!formData.adminPassword || formData.adminPassword.length < 6) {
        nextErrors.adminPassword =
          "Le mot de passe doit contenir au moins 6 caractères."
      }
      if (formData.adminPassword !== formData.adminPasswordConfirm) {
        nextErrors.adminPasswordConfirm =
          "Les mots de passe ne correspondent pas."
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep === 1) {
      onBackToWelcome?.()
    } else if (!isRunning) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  // Appel HTTP générique compatible avec DataService ou fetch
  const postStep = async (endpoint, body) => {
    const client =
      DataService.default || DataService.api || DataService.axiosInstance
    if (client) {
      return await client.post(endpoint, body)
    }
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.message || `Erreur HTTP ${res.status}`)
    }
    return res.json()
  }

  // Exécution séquentielle des 5 étapes serveur (avec reprise possible sur l'étape en échec)
  const runInitializationPipeline = async () => {
    if (!validateStep(1) || !validateStep(2)) return
    
    setCurrentStep(4)
    setIsRunning(true)
    setTaskErrorMsg(null)

    const payloads = {
      init_schema: { force: false },
      seed_data: { language: formData.language, currency: formData.currency },
      create_org: {
        name: formData.companyName.trim(),
        code:
          formData.companyCode.trim() ||
          formData.companyName.trim().slice(0, 6).toUpperCase(),
        country: formData.country,
        currency: formData.currency,
        language: formData.language,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        nui: formData.nui,
      },
      create_admin: {
        fullName: formData.adminFullName.trim(),
        username: formData.adminUsername.trim(),
        email: formData.adminEmail.trim() || formData.email.trim(),
        password: formData.adminPassword,
      },
      install_plugins: {
        plugins: formData.selectedPlugins,
      },
    }

    for (const task of PIPELINE_TASKS) {
      // Saute les étapes déjà terminées en cas de relance après erreur
      if (taskStates[task.key] === "done") continue

      setTaskStates((prev) => ({ ...prev, [task.key]: "running" }))

      try {
        await postStep(task.endpoint, payloads[task.key])
        setTaskStates((prev) => ({ ...prev, [task.key]: "done" }))
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          `Échec lors de l'étape : ${task.title}`
        setTaskStates((prev) => ({ ...prev, [task.key]: "error" }))
        setTaskErrorMsg(message)
        setIsRunning(false)
        toast.error(message)
        return
      }
    }

    setIsRunning(false)
    toast.success(t("setup_completed", "Installation terminée avec succès !"))

    // Laisse 1 seconde pour que l'utilisateur voie toutes les coches vertes avant redirection
    setTimeout(() => {
      onComplete?.()
      clearSetupDraft()
    }, 1000)
  }

  const completedCount = Object.values(taskStates).filter(
    (s) => s === "done"
  ).length
  const progressPercent =
    currentStep < 4
      ? (currentStep / 4) * 100
      : Math.max(75, Math.round((completedCount / PIPELINE_TASKS.length) * 100))

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between antialiased transition-colors">
      {/* En-tête */}
      <header className="w-full max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-1.5">
            <img
              src={ogunLogoImage}
              alt="Ogun"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-normal">
              Ogun
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              {t("setup_wizard_header", "Assistant d'installation")}
            </span>
          </div>
        </div>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-normal">
          {currentStep < 4
            ? `Configuration ${currentStep} / 3`
            : `Déploiement ${completedCount} / ${PIPELINE_TASKS.length}`}
        </span>
      </header>

      {/* Conteneur central */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-4 md:py-8 flex flex-col justify-center">
        {/* Stepper horizontal (masqué pendant le déploiement final) */}
        {currentStep < 4 && (
          <nav aria-label="Progression" className="mb-7">
            <ol className="grid grid-cols-3 gap-3 sm:gap-4">
              {CONFIG_STEPS.map((step) => {
                const Icon = step.icon
                const isCompleted = currentStep > step.id
                const isCurrent = currentStep === step.id

                return (
                  <li
                    key={step.id}
                    className={`flex items-center gap-3 rounded-xl border p-3 sm:p-3.5 transition-all ${
                      isCurrent
                        ? "bg-white dark:bg-slate-900 border-[var(--brand-primary)] dark:border-[var(--brand-primary-dark)] shadow-xs"
                        : isCompleted
                        ? "bg-white/80 dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800"
                        : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-65"
                    }`}
                  >
                    <div
                      style={
                        isCurrent || isCompleted
                          ? { backgroundColor: "var(--brand-primary)" }
                          : undefined
                      }
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                        isCurrent || isCompleted
                          ? "text-white"
                          : "bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100 leading-normal">
                        {step.title}
                      </p>
                      <p className="hidden sm:block truncate text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                        {step.subtitle}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </nav>
        )}

        {/* Carte principale */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          {/* Barre de progression supérieure */}
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full transition-all duration-300"
              style={{
                backgroundColor: "var(--brand-primary)",
                width: `${progressPercent}%`,
              }}
            />
          </div>

          <div className="p-6 sm:p-8">
            {/* ÉTAPE 1 : ORGANISATION */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in-50 duration-200">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-normal">
                    Identité de l'organisation
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    Définissez la société principale qui sera créée après l'initialisation du schéma.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label className="text-xs font-medium">
                      Nom de l'organisation <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="Ex: Teratech SARL"
                      value={formData.companyName}
                      onChange={(e) =>
                        updateField("companyName", e.target.value)
                      }
                      className="h-10 text-xs"
                    />
                    {errors.companyName && (
                      <p className="text-[11px] text-red-500">
                        {errors.companyName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Code organisation <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="Ex: TERA"
                      maxLength={10}
                      value={formData.companyCode}
                      onChange={(e) =>
                        updateField("companyCode", e.target.value.toUpperCase())
                      }
                      className="h-10 text-xs uppercase"
                    />
                    {errors.companyCode && (
                      <p className="text-[11px] text-red-500">
                        {errors.companyCode}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Numéro unique d'identification <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="Ex: TERA"
                      maxLength={10}
                      value={formData.nui}
                      onChange={(e) =>
                        updateField("nui", e.target.value.toUpperCase())
                      }
                      className="h-10 text-xs uppercase"
                    />
                    {errors.nui && (
                      <p className="text-[11px] text-red-500">
                        {errors.nui}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Email organisation <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="email"
                      placeholder="contact@entreprise.com"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className="h-10 text-xs"
                    />
                    {errors.email && (
                      <p className="text-[11px] text-red-500">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Téléphone</Label>
                    <Input
                      type="tel"
                      placeholder="+237 6XX XXX XXX"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className="h-10 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Langue des données
                    </Label>
                    <select
                      value={formData.language}
                      onChange={(e) => updateField("language", e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Devise principale <span className="text-red-500">*</span>
                    </Label>
                    <select
                      value={formData.currency}
                      onChange={(e) => updateField("currency", e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                    >
                      <option value="XAF">XAF — Franc CFA (CEMAC)</option>
                      <option value="XOF">XOF — Franc CFA (UEMOA)</option>
                      <option value="EUR">EUR — Euro (€)</option>
                      <option value="USD">USD — Dollar américain ($)</option>
                      <option value="CAD">CAD — Dollar canadien ($)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Pays</Label>
                    <select
                      value={formData.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                    >
                      <option value="CM">Cameroun</option>
                      <option value="CI">Côte d'Ivoire</option>
                      <option value="SN">Sénégal</option>
                      <option value="GA">Gabon</option>
                      <option value="CG">Congo</option>
                      <option value="FR">France</option>
                    </select>
                  </div>                  
                 
                </div>
              </div>
            )}

            {/* ÉTAPE 2 : ADMINISTRATEUR */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in-50 duration-200">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-normal">
                    Compte administrateur
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    Créez le super-utilisateur qui pilotera l'installation des plugins et la gestion des accès.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label className="text-xs font-medium">
                      Nom complet <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="Ex: Bekondo Kangue"
                      value={formData.adminFullName}
                      onChange={(e) =>
                        updateField("adminFullName", e.target.value)
                      }
                      className="h-10 text-xs"
                    />
                    {errors.adminFullName && (
                      <p className="text-[11px] text-red-500">
                        {errors.adminFullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Identifiant <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="admin"
                      value={formData.adminUsername}
                      onChange={(e) =>
                        updateField("adminUsername", e.target.value)
                      }
                      className="h-10 text-xs"
                    />
                    {errors.adminUsername && (
                      <p className="text-[11px] text-red-500">
                        {errors.adminUsername}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Email administrateur
                    </Label>
                    <Input
                      type="email"
                      placeholder="admin@entreprise.com"
                      value={formData.adminEmail}
                      onChange={(e) =>
                        updateField("adminEmail", e.target.value)
                      }
                      className="h-10 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Mot de passe <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 6 caractères"
                        value={formData.adminPassword}
                        onChange={(e) =>
                          updateField("adminPassword", e.target.value)
                        }
                        className="h-10 pr-9 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.adminPassword && (
                      <p className="text-[11px] text-red-500">
                        {errors.adminPassword}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Confirmation <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Répétez le mot de passe"
                      value={formData.adminPasswordConfirm}
                      onChange={(e) =>
                        updateField("adminPasswordConfirm", e.target.value)
                      }
                      className="h-10 text-xs"
                    />
                    {errors.adminPasswordConfirm && (
                      <p className="text-[11px] text-red-500">
                        {errors.adminPasswordConfirm}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ÉTAPE 3 : PLUGINS BACKOFFICE */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-in fade-in-50 duration-200">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-normal">
                    Plugins backoffice à installer
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    Sélectionnez les plugins PF4J qui seront installés et initialisés automatiquement à la fin du processus.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {availablePlugins.map((plugin) => {
                    const isSelected = formData.selectedPlugins.includes(
                      plugin.code
                    )

                    return (
                      <div
                        key={plugin.code}
                        onClick={() => togglePlugin(plugin)}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                          plugin.required
                            ? "cursor-default border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50"
                            : isSelected
                            ? "cursor-pointer border-[var(--brand-primary)] dark:border-[var(--brand-primary-dark)] bg-[var(--brand-soft)]/50 dark:bg-[var(--brand-soft-dark)]/40"
                            : "cursor-pointer border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-normal">
                              {plugin.name}
                            </span>
                            {plugin.required && (
                              <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 leading-normal">
                                Système
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                            {plugin.description}
                          </p>
                        </div>

                        <div
                          style={
                            isSelected
                              ? {
                                  backgroundColor: "var(--brand-primary)",
                                  borderColor: "var(--brand-primary)",
                                }
                              : undefined
                          }
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            isSelected
                              ? "text-white"
                              : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ÉTAPE 4 : EXÉCUTION EN DIRECT DES 5 ÉTAPES BACKEND */}
            {currentStep === 4 && (
              <div className="space-y-6 animate-in fade-in-50 duration-200">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-normal">
                      {isRunning
                        ? "Initialisation du serveur en cours..."
                        : taskErrorMsg
                        ? "Interruption pendant l'initialisation"
                        : "Initialisation terminée"}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                      Ne fermez pas cette fenêtre pendant le déploiement de la base de données et des plugins.
                    </p>
                  </div>
                  <Sparkles className="h-5 w-5 text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)] shrink-0" />
                </div>

                <div className="space-y-2.5">
                  {PIPELINE_TASKS.map((task, idx) => {
                    const status = taskStates[task.key]
                    const Icon = task.icon

                    return (
                      <div
                        key={task.key}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                          status === "running"
                            ? "border-[var(--brand-primary)] dark:border-[var(--brand-primary-dark)] bg-[var(--brand-soft)]/40 dark:bg-[var(--brand-soft-dark)]/30"
                            : status === "error"
                            ? "border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30"
                            : status === "done"
                            ? "border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20"
                            : "border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-65"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-normal">
                              {idx + 1}. {task.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                              {task.description}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {status === "running" && (
                            <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]" />
                          )}
                          {status === "done" && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          )}
                          {status === "error" && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          {status === "pending" && (
                            <span className="text-[11px] text-slate-400">
                              En attente
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {taskErrorMsg && (
                  <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-red-700 dark:text-red-300">
                    {taskErrorMsg}
                  </div>
                )}
              </div>
            )}

            {/* Barre d'actions inférieure */}
            <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              {currentStep < 4 ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handlePrev}
                    className="h-10 px-4 text-xs font-medium text-slate-600 dark:text-slate-300 gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{currentStep === 1 ? "Accueil" : "Précédent"}</span>
                  </Button>

                  {currentStep < 3 ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      style={{ backgroundColor: "var(--brand-primary)" }}
                      className="h-10 px-5 text-xs font-semibold text-white hover:opacity-95 rounded-xl gap-2 cursor-pointer"
                    >
                      <span>Continuer</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={runInitializationPipeline}
                      style={{ backgroundColor: "var(--brand-primary)" }}
                      className="h-10 px-6 text-xs font-semibold text-white hover:opacity-95 rounded-xl gap-2 cursor-pointer"
                    >
                      <Rocket className="h-4 w-4" />
                      <span>Lancer l'initialisation</span>
                    </Button>
                  )}
                </>
              ) : (
                taskErrorMsg && (
                  <div className="w-full flex items-center justify-between">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCurrentStep(3)}
                      className="h-10 px-4 text-xs font-medium cursor-pointer"
                    >
                      Modifier les paramètres
                    </Button>
                    <Button
                      type="button"
                      onClick={runInitializationPipeline}
                      style={{ backgroundColor: "var(--brand-primary)" }}
                      className="h-10 px-5 text-xs font-semibold text-white rounded-xl gap-2 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Réessayer l'étape échouée</span>
                    </Button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}