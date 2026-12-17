import React, { useEffect, useMemo, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import FormSection from "./FormSection"
import { icons, Circle } from "lucide-react"
import Shutcut from "./Shutcut"
import { getFormFields, visible } from "@/utils/FormUtils"

const toArray = (val) => {
  if (Array.isArray(val)) return val
  if (val && typeof val === "object") return [val]
  return []
}

export default function DynamicForm({
  plugin,
  meta,
  schema,
  fields = [],
  values = {},
  errors = {},
  resources,
  setResources,
  onChange,
  disabled = false,
  editMode,
  shutcutAction,
}) {
  // 1. Extraction mémoïsée et sécurisée des champs du formulaire
  const resolvedFields = useMemo(() => {
    const extracted = schema ? getFormFields(schema) : null
    return Array.isArray(extracted) && extracted.length > 0 ? extracted : fields
  }, [schema, fields])

  // 2. Calcul réactif des raccourcis visibles (stat-buttons)
  const visibleShutcuts = useMemo(() => {
    if (editMode === "C") return []
    const shutcutsObj = schema?.shutcuts
    if (!shutcutsObj) return []

    const isContainerVisible = visible(
      resolvedFields,
      shutcutsObj.visibleWhen,
      values
    )
    if (!isContainerVisible) return []

    const rawList = toArray(shutcutsObj.shutcuts ?? shutcutsObj.shutcut)
    return rawList.filter((cut) =>
      visible(resolvedFields, cut?.visibleWhen, values)
    )
  }, [schema, resolvedFields, values, editMode])

  // 3. Filtrage réactif des sections globales visibles
  const visibleSections = useMemo(() => {
    const rawSections = toArray(schema?.form?.sections)
    return rawSections.filter((section) =>
      visible(resolvedFields, section?.visibleWhen, values)
    )
  }, [schema, resolvedFields, values])

  // 4. Filtrage réactif des onglets visibles (avec identifiant normalisé)
  const visibleTabs = useMemo(() => {
    const rawTabs = toArray(schema?.tabs)
    return rawTabs
      .filter((tab) => visible(resolvedFields, tab?.visibleWhen, values))
      .map((tab, idx) => ({
        ...tab,
        _tabKey: String(tab.name ?? tab.id ?? `tab-${idx}`),
      }))
  }, [schema, resolvedFields, values])

  // 5. Gestion contrôlée de l'onglet actif (bascule auto si l'onglet actif devient masqué)
  const [activeTab, setActiveTab] = useState("")

  useEffect(() => {
    if (visibleTabs.length === 0) {
      if (activeTab !== "") setActiveTab("")
      return
    }
    const stillExists = visibleTabs.some((t) => t._tabKey === activeTab)
   // console.log('-------------- '+JSON.stringify(visibleTabs[0]._tabKey))
    if (!stillExists) {
      setActiveTab(visibleTabs[0]._tabKey)
    }
  }, [visibleTabs, activeTab])

  if (!schema) {
    return null
  }

  return (
    <div className="w-full space-y-6 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-xl p-5 md:p-8 shadow-sm relative transition-colors">
      {/* Barre de raccourcis hauts (masquée automatiquement si aucun bouton visible) */}
      {visibleShutcuts.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-4 mb-2">
          {visibleShutcuts.map((btn, idx) => {
            const Icon = (btn.icon && icons[btn.icon]) || Circle
            const uniqueKey = btn.code ?? btn.name ?? `shutcut-${idx}`

            return (
              <Shutcut
                key={uniqueKey}
                plugin={plugin}
                shutcut={btn}
                Icon={Icon}
                onAction={shutcutAction}
                meta={meta}
                item={values}
              />
            )
          })}
        </div>
      )}

      {/* Sections Globales */}
      {visibleSections.map((section, idx) => (
        <FormSection
          plugin={plugin}
          key={section.name ?? section.title ?? `section-${idx}`}
          metadata={meta}
          section={section}
          values={values}
          errors={errors}
          resources={resources}
          setResources={setResources}
          onChange={onChange}
          disabled={disabled}
          editMode={editMode}
          fields={resolvedFields}
        />
      ))}

      {/* Onglets style Notebook avec surbrillance à l'accent courant */}
      {visibleTabs.length > 0 && (
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full space-y-5 pt-2"
        >
          <div className="border-b border-slate-200 dark:border-slate-800">
            <TabsList className="inline-flex justify-start w-full overflow-x-auto overflow-y-hidden h-auto p-0 pb-2 gap-1.5 bg-transparent rounded-none">
              {visibleTabs.map((tab) => {
                const TabIcon = tab.icon ? icons[tab.icon] : null

                return (
                  <TabsTrigger
                    key={tab._tabKey}
                    value={tab._tabKey}
                    className="group relative inline-flex items-center gap-2 h-8 px-3.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 bg-transparent shadow-none border border-transparent hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 data-[state=active]:bg-[var(--brand-soft)] dark:data-[state=active]:bg-[var(--brand-soft-dark)] data-[state=active]:text-[var(--brand-primary)] dark:data-[state=active]:text-[var(--brand-primary-dark)] data-[state=active]:border-[var(--brand-primary)]/25 dark:data-[state=active]:border-[var(--brand-primary-dark)]/30 data-[state=active]:font-semibold data-[state=active]:shadow-xs leading-normal whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0"
                  >
                    {TabIcon && (
                      <TabIcon className="h-3.5 w-3.5 shrink-0 opacity-75 group-data-[state=active]:opacity-100 transition-opacity" />
                    )}
                    <span>{tab.title}</span>

                    {/* Soulignement d'accent aligné sur la bordure inférieure */}
                    <span className="pointer-events-none absolute inset-x-2 -bottom-[9px] h-0.5 rounded-full bg-[var(--brand-primary)] dark:bg-[var(--brand-primary-dark)] scale-x-0 opacity-0 group-data-[state=active]:scale-x-100 group-data-[state=active]:opacity-100 transition-all duration-200" />
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>

          {visibleTabs.map((tab) => {
            const tabSections = toArray(tab.form?.sections).filter((section) =>
              visible(resolvedFields, section?.visibleWhen, values)
            )

            return (
              <TabsContent
                key={tab._tabKey}
                value={tab._tabKey}
                className="space-y-6 outline-none focus:ring-0 pt-1 animate-in fade-in-50 duration-200"
              >
                {tabSections.map((section, idx) => (
                  <FormSection
                    plugin={plugin}
                    key={section.name ?? section.title ?? `tab-sec-${idx}`}
                    metadata={meta}
                    section={section}
                    values={values}
                    errors={errors}
                    resources={resources}
                    setResources={setResources}
                    onChange={onChange}
                    disabled={disabled}
                    editMode={editMode}
                    fields={resolvedFields}
                    hideTitle={true}
                  />
                ))}
              </TabsContent>
            )
          })}
        </Tabs>
      )}
    </div>
  )
}