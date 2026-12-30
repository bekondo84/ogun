import React from "react"
import { useTranslation } from "react-i18next"
import {
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  Check,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  GripVertical,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useExportModal } from "./useExportModal"

export function ExportModal({
  open,
  onClose,
  metadata,
  plugin,
  action,
  onExport,
}) {
  const { t } = useTranslation()
  const state = useExportModal({ open, onClose, metadata, plugin, action, onExport })

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="odoo-export-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !state.isExporting) onClose?.()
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
              <Download className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 id="odoo-export-title" className="text-sm sm:text-base font-bold tracking-tight truncate">
                {t("export_title")} {state.modelTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t("export_sort_instruction")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={state.isExporting}
            aria-label="Fermer"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Barre options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 px-5 py-3.5 bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200/80 dark:border-slate-800">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t("export_format_title")}
            </Label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 p-1">
              <button
                type="button"
                onClick={() => state.setFormat("xlsx")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  state.format === "xlsx"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => state.setFormat("csv")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  state.format === "csv"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                CSV (.csv)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t("export_records_title")}
            </Label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 p-1">
              <button
                type="button"
                disabled={state.selectedCount === 0}
                onClick={() => state.setScope("selected")}
                className={`rounded-lg py-1.5 px-2 text-xs font-medium transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  state.scope === "selected"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {t("export_selection")} ({state.selectedCount})
              </button>
              <button
                type="button"
                onClick={() => state.setScope("all")}
                className={`rounded-lg py-1.5 px-2 text-xs font-medium transition-all cursor-pointer ${
                  state.scope === "all"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {t("export_filter")} ({state.totalCount})
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="export-template-select"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {t("export_model")}
              </Label>
              <button
                type="button"
                onClick={() => state.setShowSaveTemplate((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline cursor-pointer"
                style={{ color: "var(--brand-primary)" }}
              >
                <BookmarkCheck className="h-3 w-3" />
                {state.showSaveTemplate ? "Annuler" : "Enregistrer"}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                id="export-template-select"
                value={state.activeTemplateId}
                onChange={(e) => state.handleSelectTemplate(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-0"
                style={{ "--tw-ring-color": "var(--brand-primary)" }}
              >
                <option value="">{t("export_manual_selection")}</option>
                {state.templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>

              {state.activeTemplateId && (
                <button
                  type="button"
                  onClick={() => state.handleDeleteTemplate(state.activeTemplateId)}
                  title="Supprimer le modèle"
                  className="h-9 w-9 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Formulaire inline d'enregistrement de modèle */}
        {state.showSaveTemplate && (
          <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Input
              value={state.templateName}
              onChange={(e) => state.setTemplateName(e.target.value)}
              placeholder={t("export_save_placeholder")}
              className="h-8 flex-1 min-w-48 text-xs"
            />
            <Button
              type="button"
              size="sm"
              disabled={!state.templateName.trim() || state.selectedFieldKeys.length === 0 || state.isSavingTemplate}
              onClick={state.handleSaveTemplate}
              style={{ backgroundColor: "var(--brand-primary)" }}
              className="h-8 text-xs text-white"
            >
              {state.isSavingTemplate ? t("export_save_btn") : t("export_sauvegarder_btn")}
            </Button>
          </div>
        )}

        {/* Deux colonnes */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
          <div className="flex flex-col min-h-60 overflow-hidden">
            <div className="p-3.5 border-b border-slate-200/70 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t("export_available_fields")}
                </span>
                <button
                  type="button"
                  onClick={state.addAllAvailableFields}
                  disabled={state.availableFields.length === 0}
                  className="text-[11px] font-medium hover:underline disabled:opacity-40 cursor-pointer"
                  style={{ color: "var(--brand-primary)" }}
                >
                  {t("export_add_all")}
                </button>
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={state.search}
                  onChange={(e) => state.setSearch(e.target.value)}
                  placeholder={t("export_find_placeholder")}
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={state.importCompatible}
                  onChange={(e) => state.setImportCompatible(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300"
                  style={{ accentColor: "var(--brand-primary)" }}
                />
                <span>{t("update_data_message")}</span>
              </label>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {state.availableFields.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-8 text-center text-xs text-slate-400">
                  <Layers className="h-5 w-5 mb-1.5 opacity-60" />
                  {t("no_field_available")}
                </div>
              ) : (
                state.availableFields.map((field) => (
                  <button
                    key={field.key}
                    type="button"
                    onClick={() => state.addField(field.key)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                          {state.importCompatible ? field.key : field.label}
                        </span>
                        {field.requiredForImport && state.importCompatible && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                            Clé
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] font-mono text-slate-400 truncate">
                        {state.importCompatible ? field.label : field.key}
                      </span>
                    </div>
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col min-h-60 overflow-hidden">
            <div className="p-3.5 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t("export_fields")}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--brand-primary) 14%, transparent)",
                    color: "var(--brand-primary)",
                  }}
                >
                  {state.selectedFieldKeys.length}
                </span>
              </div>

              {state.selectedFieldKeys.length > 0 && (
                <button
                  type="button"
                  onClick={state.clearSelectedFields}
                  className="text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {t("export_remove_all")}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {state.selectedFieldKeys.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-8 text-center text-xs text-slate-400 px-4">
                  <ChevronRight className="h-5 w-5 mb-1.5 opacity-60" />
                  {t("export_clicktoleftfield_message")}
                </div>
              ) : (
                state.selectedFieldKeys.map((key, index) => {
                  const field = state.fieldMap.get(key)
                  if (!field) return null

                  return (
                    <div
                      key={key}
                      draggable
                      onDragStart={() => state.handleDragStart(key)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => state.handleDragDrop(key)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                        state.draggedKey === key
                          ? "border-slate-400 bg-slate-100 dark:bg-slate-800"
                          : "border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400 cursor-grab" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {state.importCompatible ? field.key : field.label}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400 truncate">
                            {state.importCompatible ? field.label : field.key}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => state.moveField(index, -1)}
                          disabled={index === 0}
                          aria-label="Monter"
                          className="p-1 rounded text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => state.moveField(index, 1)}
                          disabled={index === state.selectedFieldKeys.length - 1}
                          aria-label="Descendre"
                          className="p-1 rounded text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => state.removeField(key)}
                          aria-label="Retirer"
                          className="p-1 rounded text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Pied */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{state.exportedRowsCount}</strong>{" "}
              {t("export_lines")} •{" "}
              <strong className="text-slate-800 dark:text-slate-200">{state.selectedFieldKeys.length}</strong>{" "}
              {t("export_columns")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={state.isExporting}
              className="text-xs"
            >
              {t("cancel_btn")}
            </Button>
            <Button
              type="button"
              onClick={state.handleConfirmExport}
              disabled={state.selectedFieldKeys.length === 0 || state.isExporting}
              style={{ backgroundColor: "var(--brand-primary)" }}
              className="text-xs font-semibold text-white hover:opacity-95 gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              {state.isExporting
                ? `${t("export_exporting_btn")}`
                : `${t("export_export_btn")} (${state.format.toUpperCase()})`}
            </Button>
          </div>
        </div>
      </div>

      {state.ModalElement}
    </div>
  )
}