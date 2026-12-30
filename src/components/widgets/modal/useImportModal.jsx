import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { getExportFields } from "@/utils/Utils"
import { api } from "@/lib/api"
import { useOdooModal } from "../notification/useOdooModal"

const DEFAULT_IMPORT_FIELDS = [
  { key: "id", label: "Identifiant externe", requiredForImport: true },
  { key: "technicalName", label: "Nom technique", requiredForImport: true },
  { key: "name", label: "Nom" },
  { key: "version", label: "Version" },
  { key: "state", label: "État" },
]

function autoMapHeaders(headers, targetFields) {
  const mapping = {}
  const byKey = new Map(targetFields.map((f) => [f.key.toLowerCase(), f.key]))
  const byLabel = new Map(targetFields.map((f) => [f.label.toLowerCase(), f.key]))

  for (const header of headers) {
    const clean = String(header || "").trim().toLowerCase()
    if (byKey.has(clean)) {
      mapping[header] = byKey.get(clean)
    } else if (byLabel.has(clean)) {
      mapping[header] = byLabel.get(clean)
    } else {
      mapping[header] = ""
    }
  }
  return mapping
}

/**
 * Hook métier pour `ImportModal` (pipeline inspiré Odoo : Preview -> Mapping -> Dry-Run -> Execute).
 */
export function useImportModal({
  open,
  onClose,
  metadata,
  plugin,
  action,
  onImportSuccess,
}) {
  const { t } = useTranslation()
  const [modal, ModalElement] = useOdooModal()

  const [step, setStep] = useState("upload") // 'upload' | 'mapping' | 'validate' | 'result'
  const [file, setFile] = useState(null)
  const [sheetName, setSheetName] = useState("")
  const [sheets, setSheets] = useState([])
  const [delimiter, setDelimiter] = useState(",")
  const [mode, setMode] = useState("upsert") // 'create' | 'update' | 'upsert'
  const [partialSuccess, setPartialSuccess] = useState(false)

  const [batchId, setBatchId] = useState("")
  const [headers, setHeaders] = useState([])
  const [sampleRows, setSampleRows] = useState([])
  const [totalRows, setTotalRows] = useState(0)
  const [mapping, setMapping] = useState({})

  const [validation, setValidation] = useState(null) // { validCount, updateCount, errorCount, errors }
  const [executionResult, setExecutionResult] = useState(null) // { created, updated, failed, errorReportToken }

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const wasOpenRef = useRef(false)

  const targetFields = useMemo(() => {
    const columns = metadata?.listView?.columns
    if (Array.isArray(columns) && columns.length > 0) {
      return getExportFields(columns)
    }
    if (Array.isArray(metadata?.fields) && metadata.fields.length > 0) {
      return metadata.fields
    }
    return DEFAULT_IMPORT_FIELDS
  }, [metadata])

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setStep("upload")
      setFile(null)
      setSheetName("")
      setSheets([])
      setDelimiter(",")
      setMode("upsert")
      setPartialSuccess(false)
      setBatchId("")
      setHeaders([])
      setSampleRows([])
      setTotalRows(0)
      setMapping({})
      setValidation(null)
      setExecutionResult(null)
      setErrorMessage("")
    }
    wasOpenRef.current = open
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isLoading) onClose?.()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, isLoading, onClose])

  const baseImportUrl = useMemo(() => {
    const safePlugin = encodeURIComponent(plugin || "platform")
    return `/api/secured/${safePlugin}/import`
  }, [plugin])

  const handleFileChange = useCallback(async (selectedFile, overrideSheet, overrideDelimiter) => {
    const targetFile = selectedFile || file
    if (!targetFile) return

    setFile(targetFile)
    setErrorMessage("")
    setValidation(null)
    setExecutionResult(null)

    try {
      setIsLoading(true)
      const formData = new FormData()
      formData.append("file", targetFile)
      if (action) formData.append("action", action)
      if (overrideSheet ?? sheetName) formData.append("sheetName", overrideSheet ?? sheetName)
      if (targetFile.name.toLowerCase().endsWith(".csv")) {
        formData.append("delimiter", overrideDelimiter ?? delimiter)
      }

      const { data } = await api.post(`${baseImportUrl}/preview`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      const nextHeaders = Array.isArray(data?.headers) ? data.headers : []
      setBatchId(data?.importBatchId || "")
      setHeaders(nextHeaders)
      setSampleRows(Array.isArray(data?.sampleRows) ? data.sampleRows : [])
      setTotalRows(Number(data?.totalRows ?? 0))
      setSheets(Array.isArray(data?.sheets) ? data.sheets : [])
      if (data?.sheetName) setSheetName(data.sheetName)

      const suggested =
        data?.suggestedMapping && Object.keys(data.suggestedMapping).length > 0
          ? data.suggestedMapping
          : autoMapHeaders(nextHeaders, targetFields)
      setMapping(suggested)
      setStep("mapping")
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Impossible d'analyser le fichier."
      )
    } finally {
      setIsLoading(false)
    }
  }, [file, action, sheetName, delimiter, baseImportUrl, targetFields])

  const updateMapping = useCallback((header, fieldKey) => {
    setMapping((prev) => ({ ...prev, [header]: fieldKey }))
    setValidation(null)
  }, [])

  const runDryRun = useCallback(async () => {
    if (!batchId) return
    setErrorMessage("")
    try {
      setIsLoading(true)
      const { data } = await api.post(`${baseImportUrl}/validate`, {
        importBatchId: batchId,
        action,
        mode,
        mapping,
        strict: !partialSuccess,
      })
      setValidation({
        validCount: Number(data?.validCount ?? 0),
        updateCount: Number(data?.updateCount ?? 0),
        errorCount: Number(data?.errorCount ?? 0),
        errors: Array.isArray(data?.errors) ? data.errors : [],
      })
      setStep("validate")
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Échec de la simulation d'import."
      )
    } finally {
      setIsLoading(false)
    }
  }, [batchId, action, mode, mapping, partialSuccess, baseImportUrl])

  const executeImport = useCallback(async () => {
    if (!batchId) return

    if (mode === "update" || mode === "upsert") {
      const confirmed = await modal({
        title: t("action_confirm"),
        message:
          "Des enregistrements existants pourront être mis à jour dans le tenant actif. Confirmer l'import ?",
        variant: "warning",
        confirmText: t("confirmation_btn"),
        cancelText: t("cancel_btn"),
        showCancel: true,
      })
      if (!confirmed) return
    }

    setErrorMessage("")
    try {
      setIsLoading(true)
      const { data } = await api.post(`${baseImportUrl}/execute`, {
        importBatchId: batchId,
        action,
        mode,
        mapping,
        partialSuccess,
      })
      setExecutionResult({
        created: Number(data?.created ?? 0),
        updated: Number(data?.updated ?? 0),
        failed: Number(data?.failed ?? 0),
        errorReportToken: data?.errorReportToken || "",
      })
      setStep("result")
      await onImportSuccess?.(data)
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Erreur lors de l'exécution de l'import."
      )
    } finally {
      setIsLoading(false)
    }
  }, [batchId, mode, modal, t, baseImportUrl, action, mapping, partialSuccess, onImportSuccess])

  const downloadErrorReport = useCallback(async () => {
    const token = executionResult?.errorReportToken
    if (!token) return
    const response = await api.get(`${baseImportUrl}/errors/${encodeURIComponent(token)}`, {
      responseType: "blob",
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement("a")
    link.href = url
    link.download = `${metadata?.listViewTitle || "import"}-erreurs.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => window.URL.revokeObjectURL(url), 1000)
  }, [executionResult, baseImportUrl, metadata])

  const mappedCount = useMemo(
    () => Object.values(mapping).filter(Boolean).length,
    [mapping]
  )

  const modelTitle = metadata?.listViewTitle || "Données"

  return {
    modelTitle,
    step,
    setStep,
    file,
    sheetName,
    setSheetName,
    sheets,
    delimiter,
    setDelimiter,
    mode,
    setMode,
    partialSuccess,
    setPartialSuccess,
    batchId,
    headers,
    sampleRows,
    totalRows,
    targetFields,
    mapping,
    mappedCount,
    validation,
    executionResult,
    isLoading,
    errorMessage,
    handleFileChange,
    updateMapping,
    runDryRun,
    executeImport,
    downloadErrorReport,
    ModalElement,
  }
}