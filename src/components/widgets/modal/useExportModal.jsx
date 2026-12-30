import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { getExportFields } from "@/utils/Utils"
import {
  deleteExportTemplate,
  getExportTemplates,
  saveExportTemplate,
} from "@/axios/DataService"
import { useOdooModal } from "../notification/useOdooModal"

const DEFAULT_PLUGIN_FIELDS = [
  { key: "id", label: "Identifiant", requiredForImport: true, defaultSelected: false },
  { key: "technicalName", label: "Nom technique", requiredForImport: true },
  { key: "name", label: "Nom du plugin" },
  { key: "version", label: "Version" },
  { key: "state", label: "État" },
  { key: "updatedAt", label: "Dernière mise à jour", importOnlyExclude: true },
]

/**
 * Hook métier pour piloter `ExportModal` (champs, tri, drag & drop, modèles API, export).
 *
 * @param {{
 *   open: boolean,
 *   onClose?: () => void,
 *   metadata?: {
 *     listViewTitle?: string,
 *     listView?: { columns?: Array },
 *     fields?: Array,
 *     selectedCount?: number,
 *     totalCount?: number,
 *     savedTemplates?: Array,
 *   },
 *   plugin?: string,
 *   action?: string,
 *   onExport?: (payload: {
 *     format: 'xlsx' | 'csv',
 *     scope: 'selected' | 'all',
 *     fieldKeys: string[],
 *     importCompatible: boolean,
 *   }) => Promise<void> | void,
 * }} params
 */
export function useExportModal({
  open,
  onClose,
  metadata,
  plugin,
  action,
  onExport,
}) {
  const { t } = useTranslation()
  const [modal, ModalElement] = useOdooModal()

  const [fields, setFields] = useState(() =>
    Array.isArray(metadata?.fields) && metadata.fields.length > 0
      ? metadata.fields
      : DEFAULT_PLUGIN_FIELDS
  )

  const [search, setSearch] = useState("")
  const [format, setFormat] = useState("xlsx")
  const [selectedCount, setSelectedCount] = useState(metadata?.selectedCount ?? 0)
  const [totalCount, setTotalCount] = useState(metadata?.totalCount ?? fields.length)
  const [scope, setScope] = useState((metadata?.selectedCount ?? 0) > 0 ? "selected" : "all")
  const [importCompatible, setImportCompatible] = useState(false)
  const [selectedFieldKeys, setSelectedFieldKeys] = useState([])
  const [templates, setTemplates] = useState(() => metadata?.savedTemplates ?? [])
  const [activeTemplateId, setActiveTemplateId] = useState("")
  const [templateName, setTemplateName] = useState("")
  const [showSaveTemplate, setShowSaveTemplate] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isSavingTemplate, setIsSavingTemplate] = useState(false)
  const [draggedKey, setDraggedKey] = useState(null)

  const wasOpenRef = useRef(false)

  const initTemplates = useCallback(async () => {
    const context = await getExportTemplates(plugin, metadata, action)
    const data = context?.data
    if (Array.isArray(data)) {
      setTemplates([...data])
    }
  }, [plugin, metadata, action])

  // Initialisation uniquement lors de l'ouverture
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const columns = metadata?.listView?.columns
      const resolvedFields =
        Array.isArray(columns) && columns.length > 0
          ? getExportFields(columns)
          : Array.isArray(metadata?.fields) && metadata.fields.length > 0
            ? metadata.fields
            : DEFAULT_PLUGIN_FIELDS

      const defaultKeys = resolvedFields
        .filter((f) => f.defaultSelected !== false)
        .slice(0, 6)
        .map((f) => f.key)

      const nextSelectedCount = metadata?.selectedCount ?? 0
      const nextTotalCount = metadata?.totalCount ?? resolvedFields.length

      setFields(resolvedFields)
      setSelectedFieldKeys(
        defaultKeys.length > 0
          ? defaultKeys
          : resolvedFields.slice(0, 4).map((f) => f.key)
      )
      setSelectedCount(nextSelectedCount)
      setTotalCount(nextTotalCount)
      setScope(nextSelectedCount > 0 ? "selected" : "all")
      setSearch("")
      setActiveTemplateId("")
      setShowSaveTemplate(false)
      setTemplateName("")

      initTemplates()
    }
    wasOpenRef.current = open
  }, [open, metadata, initTemplates])

  // Fermeture par Échap
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isExporting) onClose?.()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, isExporting, onClose])

  const fieldMap = useMemo(() => {
    const map = new Map()
    for (const f of fields) map.set(f.key, f)
    return map
  }, [fields])

  const availableFields = useMemo(() => {
    const q = search.trim().toLowerCase()
    const selectedSet = new Set(selectedFieldKeys)

    return fields.filter((f) => {
      if (selectedSet.has(f.key)) return false
      if (importCompatible && f.importOnlyExclude) return false
      if (!q) return true
      return (
        f.label.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        (f.group && f.group.toLowerCase().includes(q))
      )
    })
  }, [fields, search, selectedFieldKeys, importCompatible])

  const addField = useCallback((key) => {
    if (!fieldMap.has(key)) return
    setSelectedFieldKeys((prev) => (prev.includes(key) ? prev : [...prev, key]))
    setActiveTemplateId("")
  }, [fieldMap])

  const addAllAvailableFields = useCallback(() => {
    const allKeys = availableFields.map((f) => f.key)
    setSelectedFieldKeys((prev) => [...prev, ...allKeys])
    setActiveTemplateId("")
  }, [availableFields])

  const removeField = useCallback((key) => {
    setSelectedFieldKeys((prev) => prev.filter((k) => k !== key))
    setActiveTemplateId("")
  }, [])

  const clearSelectedFields = useCallback(() => {
    setSelectedFieldKeys([])
    setActiveTemplateId("")
  }, [])

  const moveField = useCallback((index, direction) => {
    const target = index + direction
    setSelectedFieldKeys((prev) => {
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
    setActiveTemplateId("")
  }, [])

  const handleDragStart = useCallback((key) => {
    setDraggedKey(key)
  }, [])

  const handleDragDrop = useCallback((targetKey) => {
    setDraggedKey((currentDraggedKey) => {
      if (!currentDraggedKey || currentDraggedKey === targetKey) return null
      setSelectedFieldKeys((prev) => {
        const from = prev.indexOf(currentDraggedKey)
        const to = prev.indexOf(targetKey)
        if (from === -1 || to === -1) return prev
        const next = [...prev]
        const [item] = next.splice(from, 1)
        next.splice(to, 0, item)
        return next
      })
      setActiveTemplateId("")
      return null
    })
  }, [])

  const handleSelectTemplate = useCallback((templateId) => {
    setActiveTemplateId(templateId)
    if (!templateId) return
    const tpl = templates.find((t) => t.id === templateId)
    if (!tpl) return
    const validKeys = (tpl.fieldKeys || []).filter((k) => fieldMap.has(k))
    setSelectedFieldKeys(validKeys)
    if (tpl.format) setFormat(tpl.format)
    if (typeof tpl.importCompatible === "boolean") {
      setImportCompatible(tpl.importCompatible)
    }
  }, [templates, fieldMap])

  const handleSaveTemplate = useCallback(async () => {
    const trimmed = templateName.trim()
    if (!trimmed || selectedFieldKeys.length === 0) return
    try {
      setIsSavingTemplate(true)
      const newTemplate = {
        id: crypto.randomUUID(),
        name: trimmed,
        fieldKeys: [...selectedFieldKeys],
        format,
        importCompatible,
      }
      const response = await saveExportTemplate(newTemplate, plugin, metadata, action)
      if (Array.isArray(response?.data)) {
        setTemplates([...response.data])
      } else {
        setTemplates((prev) => [...prev, newTemplate])
      }
      setActiveTemplateId(newTemplate.id)
      setTemplateName("")
      setShowSaveTemplate(false)
    } finally {
      setIsSavingTemplate(false)
    }
  }, [templateName, selectedFieldKeys, format, importCompatible, plugin, metadata, action])

  const handleDeleteTemplate = useCallback(async (templateId) => {
    const isConfirmed = await modal({
      title: t("action_confirm"),
      message: t("action_confirm_message"),
      variant: "warning",
      confirmText: t("confirmation_btn"),
      cancelText: t("close_btn"),
      showCancel: true,
    })
    if (!isConfirmed) return

    const response = await deleteExportTemplate(templateId, plugin, metadata, action)
    if (Array.isArray(response?.data)) {
      setTemplates([...response.data])
    } else {
      setTemplates((prev) => prev.filter((tpl) => tpl.id !== templateId))
    }
    if (activeTemplateId === templateId) {
      setActiveTemplateId("")
    }
  }, [modal, t, plugin, metadata, action, activeTemplateId])

  const handleConfirmExport = useCallback(async () => {
    if (selectedFieldKeys.length === 0 || !onExport) return
    try {
      setIsExporting(true)
      await onExport({
        format,
        scope,
        fieldKeys: selectedFieldKeys,
        importCompatible,
      }, action)
      onClose?.()
    } finally {
      setIsExporting(false)
    }
  }, [selectedFieldKeys, onExport, format, scope, importCompatible, onClose])

  const exportedRowsCount = scope === "selected" ? selectedCount : totalCount
  const modelTitle = metadata?.listViewTitle || "Données"

  return {
    // Métadonnées & compteurs
    modelTitle,
    selectedCount,
    totalCount,
    exportedRowsCount,

    // États contrôlés
    search,
    setSearch,
    format,
    setFormat,
    scope,
    setScope,
    importCompatible,
    setImportCompatible,
    templates,
    activeTemplateId,
    templateName,
    setTemplateName,
    showSaveTemplate,
    setShowSaveTemplate,
    draggedKey,

    // Chargement
    isExporting,
    isSavingTemplate,

    // Dérivés
    fieldMap,
    availableFields,
    selectedFieldKeys,

    // Actions
    addField,
    addAllAvailableFields,
    removeField,
    clearSelectedFields,
    moveField,
    handleDragStart,
    handleDragDrop,
    handleSelectTemplate,
    handleSaveTemplate,
    handleDeleteTemplate,
    handleConfirmExport,

    // Modale de confirmation interne
    ModalElement,
  }
}