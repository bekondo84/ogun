import React, { useEffect, useMemo, useRef, useState } from "react"
import { GripVertical, MoreHorizontal, icons } from "lucide-react"
import { download } from "@/axios/DataService"
import {
  getFilledButtons,
  getIconColor,
  isFilled,
  isRawCss,
} from "@/utils/ColorUtils"
import { visible } from "@/utils/FormUtils"

export default function KanbanCard({
  item,
  metadata,
  accentColor: columnAccentColor,
  onDragStart,
  onDragEnd,
  onClick,
  onAction, // Callback : (metadata, item, action) => ...
}) {
  const [resolvedImageUrl, setResolvedImageUrl] = useState(null)
  const [imgError, setImgError] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
 // const [fields, setFields] = useState([])
  const menuRef = useRef(null)

  // Ferme le menu déroulant d'actions au clic extérieur
  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [menuOpen])

  // 1. Extraction synchrone de la configuration Kanban et des actions
  const {
    titleField,
    subtitleField,
    metaFields,
    rawImageSource,
    imageLayout,
    draggable,
    cardAccentColor,
    cardActions,
  } = useMemo(() => {
    const kabanView = metadata?.kabanView || {}
    const statusField = kabanView.statusField || metadata?.statusField || "state"
    const fields = metadata?.listView?.columns
    
    const extras = Array.isArray(kabanView.extraFields)
      ? kabanView.extraFields
      : []

    // Source image (chaîne URL ou objet { url })
    let imgSource = null
    if (kabanView.imageField && item) {
      const rawImg = item[kabanView.imageField]
      imgSource =
        typeof rawImg === "object" && rawImg !== null
          ? rawImg.url ?? rawImg.path ?? rawImg.src ?? null
          : rawImg
    }

    // Couleur : champ dynamique de l'item > couleur fixe XML > couleur colonne > thème
    const customColor =
      kabanView.colorField && item?.[kabanView.colorField]
        ? item[kabanView.colorField]
        : kabanView.colorField || columnAccentColor || "var(--brand-primary)"

    // Extraction des actions configurées sur la vue Kanban (supporte Array ou wrapper JAXB)
    const rawActionsContainer = kabanView.actions
    const rawActions = Array.isArray(rawActionsContainer)
      ? rawActionsContainer
      : Array.isArray(rawActionsContainer?.actions)
      ? rawActionsContainer.actions
      : Array.isArray(rawActionsContainer?.action)
      ? rawActionsContainer.action
      : []

    // Filtrage optionnel selon l'état courant de l'item (ex: visibleStates="draft,confirmed")
    const rawItemState = item?.[statusField]
    const currentStateCode =
      typeof rawItemState === "object" && rawItemState !== null
        ? rawItemState.code ?? rawItemState.id
        : rawItemState

    const filteredActions = rawActions.filter((act) => visible(fields, act.visibleWhen, item))

    return {
      titleField: kabanView.titleField || null,
      subtitleField: kabanView.subtitleField || null,
      metaFields: extras,
      rawImageSource: imgSource ? String(imgSource).trim() : null,
      imageLayout: kabanView.imageLayout === "cover" ? "cover" : "thumbnail",
      draggable: kabanView.draggable !== false,
      cardAccentColor: customColor,
      cardActions: filteredActions,
    }
  }, [metadata, item, columnAccentColor])

 
  // 2. Téléchargement asynchrone de l'image avec révocation Blob
  useEffect(() => {
    let isMounted = true
    let createdObjectUrl = null

    setImgError(false)

    if (!rawImageSource) {
      setResolvedImageUrl(null)
      return
    }

    if (/^(https?:\/\/|data:|blob:)/i.test(rawImageSource)) {
      setResolvedImageUrl(rawImageSource)
      return
    }

    const fetchImage = async () => {
      try {
        const objectUrl = await download(rawImageSource)
        if (isMounted) {
          createdObjectUrl = objectUrl
          setResolvedImageUrl(objectUrl)
        } else if (objectUrl) {
          URL.revokeObjectURL(objectUrl)
        }
      } catch {
        if (isMounted) {
          setResolvedImageUrl(null)
          setImgError(true)
        }
      }
    }

    fetchImage()

    return () => {
      isMounted = false
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl)
      }
    }
  }, [rawImageSource])

  const hasValidImage = Boolean(resolvedImageUrl) && !imgError

  const formatFieldValue = (rawVal) => {
    if (rawVal === null || rawVal === undefined || rawVal === "") return null
    if (typeof rawVal === "object") {
      return (
        rawVal.name ??
        rawVal.libelle ??
        rawVal.label ??
        rawVal.code ??
        rawVal.id ??
        null
      )
    }
    if (typeof rawVal === "boolean") {
      return rawVal ? "Oui" : "Non"
    }
    return String(rawVal)
  }

  const titleValue =
    formatFieldValue(titleField ? item?.[titleField] : null) ||
    `#${item?.id ?? ""}`
  const subtitleValue = formatFieldValue(
    subtitleField ? item?.[subtitleField] : null
  )

  // Sépare les 2 actions principales du menu de débordement
  const primaryActions = cardActions.slice(0, 2)
  const overflowActions = cardActions.slice(2)

  const triggerAction = (e, action) => {
    e.stopPropagation()
    setMenuOpen(false)
    
    onAction?.(metadata, item, action)
  }

  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="group relative rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:shadow-md hover:border-[var(--brand-primary)]/40 dark:hover:border-[var(--brand-primary-dark)]/40 transition-all duration-150 cursor-pointer select-none"
    >
      {/* Image en mode bannière ("cover") */}
      {hasValidImage && imageLayout === "cover" && (
        <div className="relative h-28 w-full overflow-hidden rounded-t-lg bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800">
          <img
            src={resolvedImageUrl}
            alt={titleValue}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
      )}

      <div className="p-3">
        {/* En-tête : Vignette optionnelle + Titre/Sous-titre + Poignée Drag */}
        <div className="flex items-start gap-2.5">
          {hasValidImage && imageLayout !== "cover" && (
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800">
              <img
                src={resolvedImageUrl}
                alt={titleValue}
                loading="lazy"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[var(--brand-primary)] dark:group-hover:text-[var(--brand-primary-dark)] transition-colors">
                {titleValue}
              </h4>

              {draggable && (
                <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
              )}
            </div>

            {subtitleValue && (
              <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                {subtitleValue}
              </p>
            )}
          </div>
        </div>

        {/* Métadonnées secondaires compactes */}
        {metaFields.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-1.5">
            {metaFields.map((field) => {
              const val = formatFieldValue(item?.[field])
              if (!val) return null

              return (
                <span
                  key={field}
                  title={val}
                  className="inline-flex items-center gap-1 max-w-full rounded-md px-1.5 py-0.5 text-[10px] font-medium bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 leading-normal"
                >
                  <span className="truncate">{val}</span>
                </span>
              )
            })}
          </div>
        )}

        {/* Section Actions configurables depuis metadata.kabanView.actions */}
        {cardActions.length > 0 && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1.5"
          >
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {primaryActions.map((action, idx) => {
                const Icon = action.icon ? icons[action.icon] : null
                const colorKey = String(action?.color || "")
                  .toLowerCase()
                  .trim()
                const filled = isFilled(colorKey)
                const label = action.label || action.name

                return (
                  <button
                    key={action.code ?? action.name ?? idx}
                    type="button"
                    title={label}
                    onClick={(e) => triggerAction(e, action)}
                    className={`h-6 px-2 inline-flex items-center gap-1 rounded-md border text-[11px] font-medium leading-normal transition-colors cursor-pointer shrink-0 ${
                      filled
                        ? getFilledButtons(colorKey)
                        : "border-slate-200/90 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-[var(--brand-primary)] dark:hover:border-[var(--brand-primary-dark)] hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] hover:bg-[var(--brand-soft)] dark:hover:bg-[var(--brand-soft-dark)]"
                    }`}
                  >
                    {Icon && (
                      <Icon
                        style={
                          !filled && isRawCss(colorKey)
                            ? { color: action.color }
                            : undefined
                        }
                        className={`h-3 w-3 shrink-0 ${
                          filled
                            ? "text-white"
                            : getIconColor(colorKey) ||
                              "text-[var(--brand-primary)] dark:text-[var(--brand-primary-dark)]"
                        }`}
                      />
                    )}
                    {label && (
                      <span className="whitespace-nowrap leading-normal">
                        {label}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Menu déroulant pour les actions secondaires (au-delà de 2) */}
            {overflowActions.length > 0 && (
              <div ref={menuRef} className="relative shrink-0">
                <button
                  type="button"
                  aria-label="Plus d'actions"
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenuOpen((prev) => !prev)
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-transparent text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] transition-colors cursor-pointer"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 bottom-7 z-30 min-w-[150px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 shadow-lg">
                    {overflowActions.map((action, idx) => {
                      const Icon = action.icon ? icons[action.icon] : null
                      const colorKey = String(action?.color || "")
                        .toLowerCase()
                        .trim()
                      const label = action.label || action.name

                      return (
                        <button
                          key={action.code ?? action.name ?? idx}
                          type="button"
                          onClick={(e) => triggerAction(e, action)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-[var(--brand-soft)] dark:hover:bg-[var(--brand-soft-dark)] hover:text-[var(--brand-primary)] dark:hover:text-[var(--brand-primary-dark)] transition-colors cursor-pointer"
                        >
                          {Icon && (
                            <Icon
                              style={
                                isRawCss(colorKey)
                                  ? { color: action.color }
                                  : undefined
                              }
                              className={`h-3.5 w-3.5 shrink-0 ${
                                getIconColor(colorKey) ||
                                "text-slate-400 dark:text-slate-500"
                              }`}
                            />
                          )}
                          <span className="truncate leading-normal">
                            {label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Indicateur latéral aux couleurs de l'état, de l'item ou de l'accent */}
      <span
        className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r opacity-75 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: cardAccentColor }}
      />
    </article>
  )
}