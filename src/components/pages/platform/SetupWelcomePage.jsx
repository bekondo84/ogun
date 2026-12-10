import React from "react"
import {
  ArrowRight,
  Blocks,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import ogunLogoImage from "@/assets/ogun.png"
import { useTranslation } from "react-i18next"

const HIGHLIGHTS = [
  {
    icon: Blocks,
    title: "Architecture Modulaire",
    description:
      "Activez uniquement les applications métier nécessaires : ventes, stocks, comptabilité, RH ou projets.",
  },
  {
    icon: Workflow,
    title: "Workflows & Règles Dynamiques",
    description:
      "Pilotez vos processus, vues Kanban et formulaires intelligents sans redéploiement.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Sociétés & Sécurisé",
    description:
      "Gestion fine des rôles, isolation des données et traçabilité complète des opérations.",
  },
  {
    icon: Sparkles,
    title: "Interface Adaptative",
    description:
      "Thèmes personnalisables, mode sombre natif et expérience fluide sur ordinateur comme sur mobile.",
  },
]

export default function SetupWelcomePage({
  onStartSetup,
  serverVersion = "1.0.0",
  serverStatus = "ready", // "ready" | "checking"
}) {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between antialiased transition-colors selection:bg-[var(--brand-primary)] selection:text-white">
      {/* Barre supérieure minimaliste */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-1.5">
            <img
              src={ogunLogoImage}
              alt="Ogun ERP"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-normal">
              Ogun
            </span>
            <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[var(--brand-soft)] dark:bg-[var(--brand-soft-dark)] text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)] leading-normal">
              ERP Platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="hidden sm:inline leading-normal">
            {t("server_edition", "Édition Serveur")}
          </span>
          <span className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-normal">
            v{serverVersion}
          </span>
        </div>
      </header>

      {/* Contenu principal en Split-Screen */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Colonne Gauche : Vitrine & Proposition de valeur (7 colonnes) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium bg-[var(--brand-soft)] dark:bg-[var(--brand-soft-dark)] text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)] border border-[var(--brand-primary)]/20 leading-normal">
              <Cpu className="h-3.5 w-3.5 shrink-0" />
              <span>
                {t(
                  "setup_badge",
                  "Instance prête pour la configuration initiale"
                )}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.18]">
              {t("welcome_hero_title_1", "Pilotez toute votre activité sur ")}{" "}
              <span className="text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]">
                Ogun
              </span>
              .
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {t(
                "welcome_hero_subtitle",
                "Une plateforme de gestion unifiée, extensible par plugins et pensée pour s'adapter à vos processus métier dès les premières minutes."
              )}
            </p>
          </div>

          {/* Grille des 4 piliers de la plateforme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon
              return (
                <div
                  key={idx}
                  className="group rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-white/80 dark:bg-slate-900/70 p-4 hover:border-[var(--brand-primary)]/40 dark:hover:border-[var(--brand-primary-dark)]/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] dark:bg-[var(--brand-soft-dark)] text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-normal">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-normal">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Colonne Droite : Carte d'amorçage d'initialisation (5 colonnes) */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-lg shadow-slate-200/50 dark:shadow-none">
            {/* Liseré supérieur aux couleurs de l'accent */}
            <div
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: "var(--brand-primary)" }}
            />

            <div className="space-y-6">
              {/* Statut système */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 border border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-normal">
                    {serverStatus === "ready"
                      ? t("server_online", "Serveur opérationnel")
                      : t("server_checking", "Vérification en cours...")}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 leading-normal">
                  {t("not_initialized", "Non initialisé")}
                </span>
              </div>

              {/* Titre & explication de l'étape suivante */}
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-normal">
                  {t("init_card_title", "Initialiser votre espace")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t(
                    "init_card_desc",
                    "Configurez votre organisation, créez le compte administrateur principal et installez vos premiers modules en quelques étapes."
                  )}
                </p>
              </div>

              {/* Aperçu rapide des étapes de l'assistant */}
              <div className="space-y-2.5 py-1">
                {[
                  t("step_preview_1", "Identité de la société & devise"),
                  t("step_preview_2", "Compte administrateur principal"),
                  t("step_preview_3", "Sélection des applications de base"),
                ].map((stepLabel, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]" />
                    <span className="leading-normal">{stepLabel}</span>
                  </div>
                ))}
              </div>

              {/* Bouton principal d'action */}
              <div className="pt-2 space-y-3">
                <Button
                  type="button"
                  onClick={() => onStartSetup?.()}
                  style={{ backgroundColor: "var(--brand-primary)" }}
                  className="w-full h-11 px-5 text-sm font-semibold text-white hover:opacity-95 shadow-sm rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer group"
                >
                  <span className="whitespace-nowrap leading-normal">
                    {t("start_initialization", "Démarrer l'initialisation")}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>

                <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 leading-normal">
                  {t(
                    "setup_duration_hint",
                    "Durée estimée : moins de 2 minutes"
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pied de page discret */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
        <span className="leading-normal">
          © {new Date().getFullYear()} Ogun ERP — Tous droits réservés
        </span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1 leading-normal">
            <Layers className="h-3 w-3" />
            <span>Modular Core</span>
          </span>
          <span className="inline-flex items-center gap-1 leading-normal">
            <Globe className="h-3 w-3" />
            <span>Multi-langue</span>
          </span>
        </div>
      </footer>
    </div>
  )
}