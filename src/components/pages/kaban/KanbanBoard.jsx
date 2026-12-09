import React, { useEffect, useMemo, useState } from "react"
import { Plus, Inbox, Layers, Eye, EyeOff, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import KanbanCard from "./KanbanCard"

export default function KanbanBoard({
  metadata,
  items = [],
  onAction,
  onSelectItem,
  onCreateItem,
  onStatusChange,
  t = (k, fallback) => fallback || k,
}) {
  const [draggedItem, setDraggedItem] = useState(null)
  const [dragOverColumn, setDragOverColumn] = useState(null)
  const [hideEmptyColumns, setHideEmptyColumns] = useState(
    Boolean(metadata?.kabanView?.hideEmptyColumns)
  )

  // Synchronise le masque des colonnes vides si la métadonnée change
  useEffect(() => {
    if (typeof metadata?.kabanView?.hideEmptyColumns === "boolean") {
      setHideEmptyColumns(metadata.kabanView.hideEmptyColumns)
    }
  }, [metadata?.kabanView?.hideEmptyColumns])

  // 1. Extraction synchrone de la configuration Kanban et des colonnes d'état
  const {
    hasStates,
    columns,
    statusField,
    draggedAction,
    canDrag,
    canQuickCreate,
    sortBy,
    sortDirection,
  } = useMemo(() => {
    const kabanView = metadata?.kabanView || {}
    const resolvedStatusField =
      kabanView.statusField || metadata?.statusField || "state"

    // Supporte kabanView.states sous forme de tableau direct ou d'objet { states: [...] }
    const rawStatesContainer = kabanView.states
    const rawStates = Array.isArray(rawStatesContainer)
      ? rawStatesContainer
      : Array.isArray(rawStatesContainer?.states)
      ? rawStatesContainer.states
      : []

    const baseConfig = {
      statusField: resolvedStatusField,
      draggedAction: kabanView.draggedAction || null,
      canDrag: kabanView.draggable !== false && Boolean(onStatusChange),
      canQuickCreate: kabanView.quickCreate !== false && Boolean(onCreateItem),
      sortBy: kabanView.sortBy || null,
      sortDirection:
        String(kabanView.sortDirection || "asc").toLowerCase() === "desc"
          ? "desc"
          : "asc",
    }

    if (rawStates.length === 0) {
      return { ...baseConfig, hasStates: false, columns: [] }
    }

    const normalized = rawStates
      .map((st, idx) => {
        if (typeof st === "string") {
          return { code: st, label: st, color: null, order: idx }
        }
        return {
          code: st.code ?? st.value ?? st.id,
          label: st.label ?? st.name ?? st.code,
          color: st.color || null,
          order: st.order ?? idx,
        }
      })
      .sort((a, b) => a.order - b.order)

    // Ajoute la colonne fallback uniquement si des enregistrements n'ont pas d'état valide
    const knownCodes = new Set(normalized.map((c) => String(c.code)))
    const hasUnassigned = items.some((item) => {
      const rawVal = item?.[resolvedStatusField]
      const code =
        typeof rawVal === "object" && rawVal !== null
          ? rawVal.code ?? rawVal.id
          : rawVal
      return !code || !knownCodes.has(String(code))
    })

    if (hasUnassigned) {
      normalized.push({
        code: "__unassigned__",
        label: t("unassigned", "Non défini"),
        color: "#94a3b8",
        order: 999,
      })
    }

    return { ...baseConfig, hasStates: true, columns: normalized }
  }, [metadata, items, onStatusChange, onCreateItem, t])

  // 2. Tri optionnel des éléments selon sortBy / sortDirection
  const sortedItems = useMemo(() => {
    if (!sortBy) return items

    const dir = sortDirection === "desc" ? -1 : 1
    return [...items].sort((a, b) => {
      const valA = a?.[sortBy]
      const valB = b?.[sortBy]
      if (valA == null && valB == null) return 0
      if (valA == null) return 1
      if (valB == null) return -1

      const strA =
        typeof valA === "object"
          ? String(valA.name ?? valA.libelle ?? valA.code ?? valA.id ?? "")
          : String(valA)
      const strB =
        typeof valB === "object"
          ? String(valB.name ?? valB.libelle ?? valB.code ?? valB.id ?? "")
          : String(valB)

      return strA.localeCompare(strB, undefined, { numeric: true }) * dir
    })
  }, [items, sortBy, sortDirection])

  // 3. Regroupement des enregistrements par colonne d'état
  const groupedItems = useMemo(() => {
    if (!hasStates) return {}

    const map = {}
    columns.forEach((col) => {
      map[String(col.code)] = []
    })

    sortedItems.forEach((item) => {
      const rawVal = item?.[statusField]
      const code =
        typeof rawVal === "object" && rawVal !== null
          ? rawVal.code ?? rawVal.id
          : rawVal

      const key = code && map[String(code)] ? String(code) : "__unassigned__"
      if (!map[key]) map[key] = []
      map[key].push(item)
    })

    return map
  }, [hasStates, sortedItems, columns, statusField])

  const visibleColumns = useMemo(() => {
    if (!hasStates) return []
    if (!hideEmptyColumns) return columns
    return columns.filter(
      (col) => (groupedItems[String(col.code)]?.length || 0) > 0
    )
  }, [hasStates, columns, groupedItems, hideEmptyColumns])

  // 4. Gestion du Drag & Drop
  const handleDragStart = (e, item) => {
    if (!canDrag) return
    setDraggedItem(item)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e, colCode) => {
    if (!canDrag) return
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    if (dragOverColumn !== colCode) {
      setDragOverColumn(colCode)
    }
  }

  const handleDragLeave = (e) => {
    // Évite le scintillement lors du passage sur les cartes enfants
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverColumn(null)
    }
  }

  const handleDrop = (e, targetColumn) => {
    e.preventDefault()
    setDragOverColumn(null)

    if (!canDrag || !draggedItem || targetColumn.code === "__unassigned__") {
      setDraggedItem(null)
      return
    }

    const rawVal = draggedItem?.[statusField]
    const currentCode =
      typeof rawVal === "object" && rawVal !== null
        ? rawVal.code ?? rawVal.id
        : rawVal

    if (String(currentCode) !== String(targetColumn.code)) {
      onStatusChange?.(draggedItem, targetColumn, draggedAction)
    }

    setDraggedItem(null)
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden">
      {/* Barre d'outils supérieure */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {hasStates ? (
            <>
              <Layers className="h-3.5 w-3.5 text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]" />
              <span className="font-medium text-slate-700 dark:text-slate-200 leading-normal">
                {visibleColumns.length} {t("stages", "étapes")}
              </span>
              <span>•</span>
            </>
          ) : (
            <LayoutGrid className="h-3.5 w-3.5 text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]" />
          )}
          <span className="leading-normal">
            {sortedItems.length} {t("records", "éléments")}
          </span>
        </div>

        {/* Bouton masquer colonnes vides (uniquement en mode colonnes d'états) */}
        {hasStates && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setHideEmptyColumns((prev) => !prev)}
            className="h-7 px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] hover:bg-[var(--brand-soft)] dark:hover:bg-[var(--brand-soft-dark)] gap-1.5 rounded-md cursor-pointer"
          >
            {hideEmptyColumns ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap leading-normal">
                  {t("show_empty_columns", "Afficher colonnes vides")}
                </span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap leading-normal">
                  {t("hide_empty_columns", "Masquer colonnes vides")}
                </span>
              </>
            )}
          </Button>
        )}
      </div>

      {/* MODE 1 : L'objet possède des états -> Affichage en colonnes Kanban */}
      {hasStates ? (
        <div className="flex-1 flex items-stretch gap-3.5 p-4 overflow-x-auto overflow-y-hidden">
          {visibleColumns.map((col) => {
            const colKey = String(col.code)
            const colItems = groupedItems[colKey] || []
            const isOver = dragOverColumn === colKey
            const headerAccent = col.color || "var(--brand-primary)"

            return (
              <section
                key={colKey}
                onDragOver={(e) => handleDragOver(e, colKey)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col)}
                className={`flex flex-col w-72 sm:w-80 shrink-0 rounded-xl border transition-all duration-150 ${
                  isOver
                    ? "border-[var(--brand-primary)] dark:border-[var(--brand-primary-dark)] bg-[var(--brand-soft)]/50 dark:bg-[var(--brand-soft-dark)]/40 ring-2 ring-[var(--brand-primary)]/20"
                    : "border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60"
                }`}
              >
                <div
                  className="h-1 w-full rounded-t-xl"
                  style={{ backgroundColor: headerAccent }}
                />

                <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-200/60 dark:border-slate-800/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: headerAccent }}
                    />
                    <h3 className="truncate text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-100 leading-normal">
                      {col.label}
                    </h3>
                    <span className="shrink-0 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 leading-normal">
                      {colItems.length}
                    </span>
                  </div>

                  {/* {canQuickCreate && colKey !== "__unassigned__" && (
                    <button
                      type="button"
                      onClick={() => onCreateItem(col)}
                      title={t("quick_add", "Ajouter dans cet état")}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )} */}
                </div>

                <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                  {colItems.length > 0 ? (
                    colItems.map((item, idx) => (
                      <KanbanCard
                        key={item.id ?? idx}
                        item={item}
                        metadata={metadata}
                        accentColor={headerAccent}
                        onAction={onAction}
                        onDragStart={(e) => handleDragStart(e, item)}
                        onDragEnd={() => {
                          setDraggedItem(null)
                          setDragOverColumn(null)
                        }}
                        onClick={() => onSelectItem?.(item)}
                      />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-28 rounded-lg border border-dashed border-slate-200/90 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-center px-3">
                      <Inbox className="h-4 w-4 mb-1 opacity-60" />
                      <span className="text-[11px] leading-normal">
                        {t("no_items_in_stage", "Aucun élément")}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        /* MODE 2 : Aucun état défini -> Grille responsive standard de cartes */
        <div className="flex-1 p-4 overflow-y-auto">
          {sortedItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {sortedItems.map((item, idx) => (
                <KanbanCard
                  key={item.id ?? idx}
                  item={item}
                  metadata={metadata}
                  accentColor="var(--brand-primary)"
                  onClick={() => onSelectItem?.(item)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 text-center px-4">
              <Inbox className="h-6 w-6 mb-2 opacity-60" />
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-normal">
                {t("no_records", "Aucun enregistrement à afficher")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}