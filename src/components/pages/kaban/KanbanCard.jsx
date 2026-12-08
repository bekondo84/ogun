import React, { useEffect, useMemo, useState } from "react"
import { Calendar, User, GripVertical } from "lucide-react"
import { download } from "@/axios/DataService"

const IMAGE_FIELD_NAMES = [
  "imageUrl",
  "image_url",
  "image",
  "avatar",
  "photo",
  "logo",
  "thumbnail",
  "picture",
]

export default function KanbanCard({
  item,
  metadata,
  onDragStart,
  onDragEnd,
  onClick,
}) {
  const [kaban, setKaban] = useState(null)
  const [resolvedImageUrl , setResolvedImageUrl] =useState(null)
  const [imgError, setImgError] = useState(false)
  const [titleField, setTitleField] = useState(null)
  const [subtitleField, setSubtitleField]=useState(null)
  const [metaFields , setMetaFields] = useState([])
  const [statusField, setStatusField]=useState(null)
  const [imageLayout, setImageLayout] = useState("thumbnail")
  const [draggable, setDraggable]=useState(true)
  const [accentColor, setAccentColor] = useState("var(--brand-primary)")
  //const statusField = metadata?.statusField || "state"

  const downloadFile = async(value) => {
        if (!value) {
            setResolvedImageUrl(null)
            return
        }
console.log('--------------------------'+JSON.stringify(value))
        let objectUrl = await download(value)
        setResolvedImageUrl(objectUrl)
        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl)
        }
  }  

  useEffect(() => {
     const kabanView = metadata?.kabanView
     
     if (kabanView) {
          setKaban(kabanView)
          setTitleField(kabanView.titleField)
          setSubtitleField(kabanView.subtitleField)
          setMetaFields([...kabanView.extraFields])

          if (kabanView.imageField !== null && kabanView.imageField !== "") {
               const image = item[kabanView.imageField]
               if (image) {
                   setResolvedImageUrl(downloadFile (image.url))
               }               
          }
          if (kabanView.imageLayout !== null && kabanView.imageLayout !== "") {
               setImageLayout(kabanView.imageLayout == 'cover' ? 'cover' : 'thumbnail')
          }
          setDraggable(Boolean(kabanView.draggable))
          //console.log('------------ **** '+kabanView.colorField)
          if (kabanView.colorField !== null && kabanView.colorField !== "") {
            setAccentColor(item[kabanView.colorField] || kabanView.colorField)
          }
     }
     
  }, metadata)

  /** 
  // 1. Détection du champ image et des champs texte visibles
  const { resolvedImageUrl, titleField, subtitleField, metaFields } = useMemo(() => {
    const kabanView = metadata.kabanView
    setKaban(kaban)
    const allColumns = metadata?.listView?.columns || metadata?.fields || []

    // Recherche du champ image dans les métadonnées
    const explicitImageFieldName =
      metadata?.kanban?.imageField || metadata?.imageField

    const imageCol =
      allColumns.find((f) => f.fieldName === explicitImageFieldName) ||
      allColumns.find(
        (f) =>
          f.kanbanImage ||
          String(f.type || "").toLowerCase() === "image" ||
          IMAGE_FIELD_NAMES.includes(f.fieldName)
      )

    const imageFieldName = explicitImageFieldName || imageCol?.fieldName

    // Extraction de l'URL (prop directe > champ détecté dans item)
    const rawImg =
      imageUrl ?? (imageFieldName ? item?.[imageFieldName] : null)
    const finalUrl =
      typeof rawImg === "object" && rawImg !== null
        ? rawImg.url ?? rawImg.src ?? rawImg.path ?? null
        : rawImg

    // Filtrage des colonnes visibles en excluant le statut ET le champ image
    const visibleFields = allColumns.filter(
      (f) =>
        f.show !== false &&
        String(f.show).toLowerCase() !== "false" &&
        f.fieldName !== statusField &&
        f.fieldName !== imageFieldName
    )

    // Champ titre
    const title = kaban?.titleField

    const remaining = visibleFields.filter((f) => f.fieldName !== title?.fieldName)
    const subtitle = kaban?.subtitleField
    const extras = remaining.slice(1, 4)

    return {
      resolvedImageUrl: finalUrl ? String(finalUrl).trim() : null,
      titleField: title,
      subtitleField: subtitle,
      metaFields: extras,
    }
  }, [metadata, item, imageUrl, statusField])
  */

  
  // Réinitialise l'erreur si l'URL change
  useEffect(() => {
    setImgError(false)
  }, [resolvedImageUrl])

  const hasValidImage = Boolean(resolvedImageUrl) && !imgError

  const formatFieldValue = (rawVal) => {
    if (rawVal === null || rawVal === undefined || rawVal === "") return null
    if (typeof rawVal === "object") {
      return rawVal.name ?? rawVal.libelle ?? rawVal.label ?? rawVal.code ?? rawVal.id
    }
    if (typeof rawVal === "boolean") {
      return rawVal ? "Oui" : "Non"
    }
    return String(rawVal)
  }
// console.log('---------------------'+titleField+' ----------- '+subtitleField)
  const titleValue =
    formatFieldValue(item?.[titleField]) || `#${item?.id ?? ""}`
  const subtitleValue = formatFieldValue(item?.[subtitleField])

  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="group relative overflow-hidden rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:shadow-md hover:border-[var(--brand-primary)]/40 dark:hover:border-[var(--brand-primary-dark)]/40 transition-all duration-150 cursor-pointer select-none"
    >
      {/* CAS 1A : Image en mode bannière supérieure ("cover") */}
      {hasValidImage && imageLayout === "cover" && (
        <div className="relative h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800">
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
          {/* CAS 1B : Image en mode vignette carrée compacte ("thumbnail" - style Odoo) */}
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

          {/* Bloc Titre & Sous-titre (occupe toute la largeur si pas d'image) */}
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
                  title={item[field]}
                  className="inline-flex items-center gap-1 max-w-full rounded-md px-1.5 py-0.5 text-[10px] font-medium bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 leading-normal"
                >
                  <span className="truncate">{val}</span>
                </span>
              )
            })}
          </div>
        )}
      </div>

      {/* Indicateur latéral aux couleurs de l'état ou de l'accent */}
      <span
        className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r opacity-75 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: accentColor || "var(--brand-primary)" }}
      />
    </article>
  )
}