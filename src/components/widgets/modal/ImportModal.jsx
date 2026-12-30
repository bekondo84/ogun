import React from "react"
import { useTranslation } from "react-i18next"
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Play,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useImportModal } from "./useImportModal"

const STEPS = [
  { id: "upload", label: "1. Fichier" },
  { id: "mapping", label: "2. Mapping" },
  { id: "validate", label: "3. Test" },
  { id: "result", label: "4. Rapport" },
]

export function ImportModal({
  open,
  onClose,
  metadata,
  plugin,
  action,
  onImportSuccess,
}) {
  const { t } = useTranslation()
  const state = useImportModal({ open, onClose, metadata, plugin, action, onImportSuccess })

  if (!open) return null

  const canExecute =
    state.validation &&
    (state.validation.errorCount === 0 || state.partialSuccess)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !state.isLoading) onClose?.()
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl">
        {/* En-tête */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div
              style={{ backgroundColor: "var(--brand-primary)" }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
            >
              <Upload className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">
                Importer {state.modelTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Aperçu, correspondance des colonnes et simulation avant écriture.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={state.isLoading}
            aria-label="Fermer"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 px-5 py-3 bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200/80 dark:border-slate-800">
          {STEPS.map((s) => {
            const active = state.step === s.id
            return (
              <div
                key={s.id}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-center border transition-colors ${
                  active
                    ? "text-white border-transparent"
                    : "border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                }`}
                style={active ? { backgroundColor: "var(--brand-primary)" } : undefined}
              >
                {s.label}
              </div>
            )
          })}
        </div>

        {/* Corps */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.errorMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{state.errorMessage}</span>
            </div>
          )}

          {/* Étape 1 : Fichier */}
          {state.step === "upload" && (
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center cursor-pointer hover:border-slate-400 transition-colors">
                <FileSpreadsheet className="h-8 w-8 text-slate-400" />
                <span className="text-sm font-semibold">
                  Déposez un fichier .xlsx ou .csv, ou cliquez pour parcourir
                </span>
                <span className="text-xs text-slate-500">
                  Astuce : utilisez l&apos;export « compatibilité import » pour pré-remplir les clés.
                </span>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) state.handleFileChange(f)
                  }}
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Mode d&apos;import</Label>
                  <select
                    value={state.mode}
                    onChange={(e) => state.setMode(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs"
                  >
                    <option value="upsert">Créer et mettre à jour (clé / ID)</option>
                    <option value="create">Création uniquement</option>
                    <option value="update">Mise à jour uniquement</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Séparateur CSV</Label>
                  <select
                    value={state.delimiter}
                    onChange={(e) => state.setDelimiter(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs"
                  >
                    <option value=",">Virgule (,)</option>
                    <option value=";">Point-virgule (;)</option>
                    <option value="\t">Tabulation</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Étape 2 : Mapping */}
          {state.step === "mapping" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Fichier : <strong className="text-slate-800 dark:text-slate-200">{state.file?.name}</strong> •{" "}
                  <strong>{state.totalRows}</strong> ligne(s) détectée(s)
                </span>
                <span>
                  Colonnes mappées : <strong>{state.mappedCount}</strong> / {state.headers.length}
                </span>
              </div>

              {state.sheets.length > 1 && (
                <div className="flex items-center gap-2">
                  <Label className="text-xs">Feuille Excel :</Label>
                  <select
                    value={state.sheetName}
                    onChange={(e) => {
                      const nextSheet = e.target.value
                      state.setSheetName(nextSheet)
                      state.handleFileChange(state.file, nextSheet, state.delimiter)
                    }}
                    className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs"
                  >
                    {state.sheets.map((sh) => (
                      <option key={sh} value={sh}>
                        {sh}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2 font-semibold">Colonne fichier</th>
                      <th className="text-left px-3 py-2 font-semibold">Aperçu ligne 1</th>
                      <th className="text-left px-3 py-2 font-semibold">Champ Ogun</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {state.headers.map((header) => (
                      <tr key={header}>
                        <td className="px-3 py-2 font-mono">{header}</td>
                        <td className="px-3 py-2 text-slate-500 truncate max-w-48">
                          {String(state.sampleRows?.[0]?.[header] ?? "—")}
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={state.mapping[header] || ""}
                            onChange={(e) => state.updateMapping(header, e.target.value)}
                            className="h-8 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs"
                          >
                            <option value="">— Ignorer —</option>
                            {state.targetFields.map((f) => (
                              <option key={f.key} value={f.key}>
                                {f.label} ({f.key})
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Étape 3 : Simulation / Dry-run */}
          {state.step === "validate" && state.validation && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-300">Créations valides</div>
                  <div className="text-xl font-bold">{state.validation.validCount}</div>
                </div>
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
                  <div className="text-[11px] text-sky-700 dark:text-sky-300">Mises à jour</div>
                  <div className="text-xl font-bold">{state.validation.updateCount}</div>
                </div>
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <div className="text-[11px] text-rose-700 dark:text-rose-300">Erreurs</div>
                  <div className="text-xl font-bold">{state.validation.errorCount}</div>
                </div>
              </div>

              {state.validation.errorCount > 0 && (
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.partialSuccess}
                    onChange={(e) => state.setPartialSuccess(e.target.checked)}
                    style={{ accentColor: "var(--brand-primary)" }}
                  />
                  <span>Autoriser l&apos;import partiel (ignorer les lignes en erreur)</span>
                </label>
              )}

              {state.validation.errors.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 max-h-56 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                  {state.validation.errors.map((err, i) => (
                    <div key={`${err.row}-${err.column}-${i}`} className="px-3 py-2 flex items-center justify-between gap-3">
                      <span>
                        <strong>Ligne {err.row}</strong> • <code className="font-mono">{err.column}</code> : {err.message}
                      </span>
                      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-mono text-rose-700 dark:text-rose-300">
                        {err.code || "ERR"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Étape 4 : Résultat */}
          {state.step === "result" && state.executionResult && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 mx-auto text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold">Import terminé</h3>
              <p className="text-xs text-slate-500">
                <strong>{state.executionResult.created}</strong> créé(s) •{" "}
                <strong>{state.executionResult.updated}</strong> mis à jour •{" "}
                <strong>{state.executionResult.failed}</strong> en échec
              </p>
              {state.executionResult.errorReportToken && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={state.downloadErrorReport}
                  className="gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Télécharger le rapport d&apos;erreurs (.csv)
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Pied */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2">
            {state.step === "mapping" && (
              <Button type="button" variant="outline" size="sm" onClick={() => state.setStep("upload")}>
                Retour
              </Button>
            )}
            {state.step === "validate" && (
              <Button type="button" variant="outline" size="sm" onClick={() => state.setStep("mapping")}>
                Modifier le mapping
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={state.isLoading}>
              {state.step === "result" ? t("close_btn") || "Fermer" : t("cancel_btn") || "Annuler"}
            </Button>

            {state.step === "mapping" && (
              <Button
                type="button"
                size="sm"
                disabled={state.mappedCount === 0 || state.isLoading}
                onClick={state.runDryRun}
                style={{ backgroundColor: "var(--brand-primary)" }}
                className="text-white gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {state.isLoading ? "Simulation..." : "Tester l'import"}
              </Button>
            )}

            {state.step === "validate" && (
              <Button
                type="button"
                size="sm"
                disabled={!canExecute || state.isLoading}
                onClick={state.executeImport}
                style={{ backgroundColor: "var(--brand-primary)" }}
                className="text-white gap-1.5"
              >
                <Play className="h-3.5 w-3.5" />
                {state.isLoading ? "Import en cours..." : "Importer"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {state.ModalElement}
    </div>
  )
}