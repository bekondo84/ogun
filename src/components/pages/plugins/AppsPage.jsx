import React, { useEffect, useMemo, useState } from "react"
import { useGetSessionPlugins, useGetPluginCategories } from "@/hooks/usePlugin"
import AppHeader from "@/components/widgets/plugins/AppHeader"
import AppCard from "@/components/widgets/plugins/AppCard"
import { useNavigate } from "react-router-dom"
import ogunLogoImage from "@/assets/ogun.png"
import { SearchX, RotateCcw, AlertCircle } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"

export default function AppsPage({ erpTemplate }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const {
    data: plugins = [],
    isLoading,
    isError,
    refetch,
  } = useGetSessionPlugins()

  const { data: categories = [] } = useGetPluginCategories()

  const navigate = useNavigate()
  const { t } = useTranslation()

  const [appTitle] = useState(() => localStorage.getItem("erp_name") || "Ogun")
  const [appSigle, setAppSigle] = useState("ERP")

  useEffect(() => {
    if (appTitle && appTitle !== "Ogun") {
      setAppSigle(localStorage.getItem("erp_sigle") || "ERP")
    }
  }, [appTitle])

  const CATEGORIES = useMemo(
    () => [{ id: "all", name: t("all_plugins") }, ...categories],
    [categories, t]
  )

  const handleLaunchApp = (appId) => {
    navigate(`/apps/${appId}`)
  }

  const filteredApps = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    return plugins.filter((app) => {
      const name = String(app?.name || "").toLowerCase()
      const description = String(app?.description || "").toLowerCase()
      const matchesSearch = !query || name.includes(query) || description.includes(query)
      const matchesCategory =
        selectedCategory === "all" || app?.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [plugins, searchQuery, selectedCategory])

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased transition-colors">
      <AppHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={CATEGORIES}
        companyLogo={ogunLogoImage}
        companyName={appTitle}
        companySigle={appSigle}
      />

      <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto space-y-5 overflow-y-auto">
        {/* En-tête de section avec compteur d'applications */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 tracking-tight leading-normal">
                {t("available_plugins")}
              </h2>
              {!isLoading && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--brand-soft)] dark:bg-[var(--brand-soft-dark)] text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)] leading-normal">
                  {filteredApps.length}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              {t("plugin_0001")}
            </p>
          </div>

          {(searchQuery || selectedCategory !== "all") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("")
                setSelectedCategory("all")
              }}
              className="self-start sm:self-auto h-8 px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] hover:bg-[var(--brand-soft)] dark:hover:bg-[var(--brand-soft-dark)] gap-1.5 rounded-lg cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap leading-normal">
                {t("reset_filters", "Réinitialiser")}
              </span>
            </Button>
          )}
        </div>

        {/* État de chargement (Skeletons) */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 animate-pulse flex flex-col justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="flex-1 space-y-2 pt-0.5">
                    <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                  <div className="h-4 w-16 rounded-full bg-slate-100 dark:bg-slate-800" />
                  <div className="h-6 w-14 rounded-md bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          /* État d'erreur */
          <div className="flex flex-col items-center justify-center p-10 border border-red-200/80 dark:border-red-900/50 bg-white dark:bg-slate-900 rounded-xl text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-normal">
              {t("error_loading_plugins", "Impossible de charger les applications")}
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => refetch()}
              className="mt-4 h-8 px-3 text-xs font-medium bg-[var(--brand-primary)] dark:bg-[var(--brand-primary-dark)] hover:opacity-90 text-white rounded-lg cursor-pointer"
            >
              {t("retry", "Réessayer")}
            </Button>
          </div>
        ) : filteredApps.length > 0 ? (
          /* Grille d'applications */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredApps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onLaunch={handleLaunchApp}
              />
            ))}
          </div>
        ) : (
          /* État vide */
          <div className="flex flex-col items-center justify-center p-12 border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 rounded-xl text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-soft)] dark:bg-[var(--brand-soft-dark)] text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]">
              <SearchX className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-normal">
              {t("no_result")}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
              {t("try_change_search_criteria")}
            </p>
            {(searchQuery || selectedCategory !== "all") && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearchQuery("")
                  setSelectedCategory("all")
                }}
                className="mt-4 h-8 px-3 text-xs font-medium border-slate-200 dark:border-slate-700 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] rounded-lg cursor-pointer"
              >
                {t("reset_filters", "Afficher toutes les applications")}
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}