import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ogunLogoImage from "@/assets/ogun.png"
import { useTranslation } from "react-i18next"

export default function MissingTenantPage() {
  const navigate = useNavigate()
  const [tenantInput, setTenantInput] = useState("")
  const [error, setError] = useState("")
  const {t, i18n} = useTranslation()

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleaned = tenantInput.trim().replace(/^\/+|\/+$/g, "")
    if (!cleaned) {
      setError("Veuillez saisir un identifiant d'organisation (tenantId).")
      return
    }
    localStorage.setItem("erp_tenant_id", cleaned)
    navigate(`/${encodeURIComponent(cleaned)}/login`, { replace: true })
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between antialiased transition-colors">
      {/* En-tête minimaliste */}
      <header className="w-full max-w-3xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-1.5">
            <img
              src={ogunLogoImage}
              alt="Ogun"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-normal">
            Ogun
          </span>
        </div>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-normal">
          {t('multiaccess_organization')}
        </span>
      </header>

      {/* Carte centrale */}
      <main className="flex-1 w-full max-w-lg mx-auto px-6 py-8 flex flex-col justify-center">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3.5">
            <div
              style={{ backgroundColor: "var(--brand-primary)" }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-normal">
                {t('no_specified_organization')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                {t('missing_tenantid')}
              </p>
            </div>
          </div>

          {/* Format d'URL attendu */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-3.5 space-y-1">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-normal">
              {t('formt_address_login')}
            </span>
            <code className="block text-xs font-mono text-slate-800 dark:text-slate-200 break-all">
              {window.location.origin}/&lt;tenantId&gt;/login
            </code>
          </div>

          {/* Accès rapide par saisie du tenantId */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="tenantId" className="text-xs font-medium">
                {t('tenantid')}
              </Label>
              <Input
                id="tenantId"
                type="text"
                placeholder="Ex: teratech"
                value={tenantInput}
                onChange={(e) => {
                  setTenantInput(e.target.value)
                  if (error) setError("")
                }}
                className="h-10 text-xs"
              />
              {error && (
                <p className="text-[11px] text-red-500 leading-normal">
                  {error}
                </p>
              )}
            </div>

            <Button
              type="submit"
              style={{ backgroundColor: "var(--brand-primary)" }}
              className="w-full h-10 text-xs font-semibold text-white hover:opacity-95 rounded-xl gap-2 cursor-pointer"
            >
              <span>{t('goto_connexion_page')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </main>

      <footer className="w-full max-w-3xl mx-auto px-6 py-4 text-center">
        <span className="text-[11px] text-slate-400 dark:text-slate-500 leading-normal">
          {t('erp_platform_name')}
        </span>
      </footer>
    </div>
  )
}