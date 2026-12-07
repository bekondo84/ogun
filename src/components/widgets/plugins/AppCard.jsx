import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Download, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function AppCard({
  app,
  onLaunch,
  onInstall,
  isInstalling = false,
}) {
  const { id, name, description, icon: Icon, color, install } = app
  const accentColor = color || "var(--brand-primary)"
  const {t, i18n} = useTranslation()

  return (
    <Card
      onClick={() => install && onLaunch?.(id)}
      className={`group relative overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:border-[var(--brand-primary)]/40 dark:hover:border-[var(--brand-primary-dark)]/40 hover:-translate-y-0.5 transition-all duration-200 ${
        install ? "cursor-pointer" : ""
      }`}
    >
      {/* Liseré supérieur aux couleurs de l'application ou de l'accent utilisateur */}
      <div
        className="h-1 w-full opacity-85 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: accentColor }}
      />

      <CardContent className="p-3.5 flex flex-col justify-between gap-3">
        {/* En-tête compact : Icône squircle + Titre + Description */}
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10 group-hover:scale-105 transition-transform duration-200"
            style={{
              backgroundColor: accentColor,
              backgroundImage:
                "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.08) 100%)",
            }}
          >
            {Icon && <Icon className="h-5 w-5" />}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100 leading-normal group-hover:text-[var(--brand-primary)] dark:group-hover:text-[var(--brand-primary-dark)] transition-colors">
              {name}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-normal">
              {description}
            </p>
          </div>
        </div>

        {/* Pied de carte harmonisé avec les variables --brand-* */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
          {install ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 leading-normal">
              <CheckCircle2 className="h-3 w-3 shrink-0" />
            </span>
          ) :null}

          {install ? (
            <Button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onLaunch?.(id)
              }}
              size="sm"
              variant="ghost"
              className="h-7 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] hover:bg-[var(--brand-soft)] dark:hover:bg-[var(--brand-soft-dark)] gap-1 rounded-md transition-colors cursor-pointer"
            >
              <span className="whitespace-nowrap leading-normal">{t('plugin_open_btn')}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={isInstalling}
              onClick={(e) => {
                e.stopPropagation()
                onInstall?.(app)
              }}
              size="sm"
              className="h-7 px-2.5 text-xs font-medium bg-[var(--brand-primary)] dark:bg-[var(--brand-primary-dark)] hover:opacity-90 text-white shadow-xs gap-1 rounded-md transition-opacity cursor-pointer"
            >
              {isInstalling ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Download className="h-3 w-3" />
              )}
              <span className="whitespace-nowrap leading-normal">
                {isInstalling ? "Installation..." : "Installer"}
              </span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}