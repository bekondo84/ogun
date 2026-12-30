import React, { useEffect, useState } from "react"
import { DataControls, TableView, KanbanView } from "@/components/widgets/list"
import TableSkeleton from "@/components/widgets/list/TableSkeleton"
import { useOdooModal } from "@/components/widgets/notification/useOdooModal"
import { useTranslation } from "react-i18next"
import { executedPostMethod, exportData } from "@/axios/DataService"
import { toast } from "sonner"
import { loadColumnsSettings } from "@/utils/FormUtils"
import { executeAction, executeDraggedAction } from "@/utils/ActionUtils"
import KanbanBoard from "../kaban/KanbanBoard"
import { ExportModal } from "@/components/widgets/modal/ExportModal"
import { ImportModal } from "@/components/widgets/modal/ImportModal"

export default function ListDataModule({
  plugin,
  predicates,
  setPredicates,
  filters,
  setFilters,
  sortConfig,
  setSortConfig,
  isLoading,
  setIsLoading,
  items,
  metadata,
  breadcrumbs,
  currentPage,
  setCurrentPage,
  totalPages,
  viewMode,
  setViewMode,
  allowedViews,
  selectedIds,
  setSelectedIds,
  onCreate,
  onDelete,
  onSelected,
  onRefresh,
  onAction,
  onCustomFilter,
  onBreadcrumbAction
}) {
  const [searchQuery, setSearchQuery] = useState("")
 // const [selectedIds, setSelectedIds] = useState([])
  const [modal, ModalElement] = useOdooModal();
  const {t, i18n} = useTranslation();
  const [columns, setColumns] = useState([])
  // MÉTA-DONNÉES DU TABLEAU (Mise à jour : Ajout du paramètre sortable)
  //const columns = 
  const [actions, setActions] = useState([]); //actions = [...metadata.listView.actions]
  const [exportOpen, setExportOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [action, setAction] = useState(null)
   

  useEffect(() => {
      setColumns(metadata.listView.columns);
      loadColumnsSettings(metadata, setColumns, setIsLoading, plugin);
       setActions([])
      if (metadata.listView.actions) {
        const actionObj = metadata.listView.actions;
        setActions(actionObj.actions)
      }
  },  [metadata])

  /* const loadColumnsSettings = async() => {
    setIsLoading(true)
    try {
      const response =  executedPostMethod("settingsAction", "get_user_table_settings", {
          typeCode: metadata.typeCode,
      })
      const settings = response.data

      if (settings && Object.keys(settings).length > 0) {
           setColumns(settings?.columns?.sort((a, b) => {
                return a.sequence <= b.sequence
           }))
           return;
      } 
      setColumns([...metadata.listView.columns])
    } finally {
      setIsLoading(false)
    }
  } */
  // 3. Gestion du clic sur un en-tête de colonne
  const handleSort = (columnKey) => {

    let direction = "asc"
    if (sortConfig.key === columnKey && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key: columnKey, direction })
    onRefresh({ key: columnKey, direction }, null, null, plugin)
  }

  const handlePageChange = (page) => {
        //console.log('Handle page change event --------- '+JSON.stringify(predicates))
        //setCurrentPage(page)
        onRefresh(sortConfig, predicates, page, plugin)
  }

  const handleOnAction = async(meta, data, action) => {
    console.log('----------------------------'+['execute', 'import', 'export'].includes(action.type))
    if (!['execute', 'import', 'export'].includes(action.type)) {
            await modal({
                title: t('unauthorize_action'),
                message: t('unauthorize_action_message'),
                variant: "warning",
                confirmText: t('close_btn'),
                showCancel: false, // Masque le bouton annuler (style simple alerte OK)
                plugin: plugin,
              });
              return
    }
    if (action.askconfirmation == true) {
        const isConfirmed = await modal({title: t('action_confirm'), message: action.confirmMessage || t('action_confirm_message'), variant: "warning", confirmText: t('confirmation_btn'), cancelText: t('close_btn'), showCancel: true});
        if (!isConfirmed) return;
    }//Show the conformation dialog if requiered
    setIsLoading(true)
    try {
      if (action.type === 'execute') {
        setAction(action);
        await executeAction(meta, action, data, setIsLoading, null, toast, t, modal, plugin);
      } else if (action.type === 'export') {
            setAction(action);
            setExportOpen(true)
      } else if (action.type === 'import') {
          setAction(action);
          setImportOpen(true)
      }
    } finally {
       setIsLoading(false)
    }   
  }

  /**
   * 
   * @param {*} template 
   * @param {*} action 
   */
  const handleOnExportAction = async (template, action) => {    
      const objectUrl = await exportData(template, action, plugin, metadata, sortConfig, predicates)
      if (!objectUrl) return

      const format = template?.format || "xlsx"
      const safeTitle = (metadata?.listViewTitle || "export")
        .trim()
        .replace(/[\\/:*?"<>|]+/g, "_")

      const link = document.createElement("a")
      link.href = objectUrl
      link.download = `${safeTitle}.${format}`
      document.body.appendChild(link)
      link.click()
      link.remove()

      // Laisse le navigateur démarrer le téléchargement avant de révoquer l'URL
      setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl)
      }, 1000)
}

  /**
   * Handle drag and drop event
   * @param {*} item 
   * @param {*} column 
   */
  const handleStatusChange = async(item, column, action) => {
      if (action.type !== 'execute') {
            await modal({
                title: t('unauthorize_action'),
                message: t('unauthorize_action_message'),
                variant: "warning",
                confirmText: t('close_btn'),
                showCancel: false // Masque le bouton annuler (style simple alerte OK)
              });
              return
    }
    if (action.askconfirmation == true) {
        const isConfirmed = await modal({title: t('action_confirm'), message: action.confirmMessage || t('action_confirm_message'), variant: "warning", confirmText: t('confirmation_btn'), cancelText: t('close_btn'), showCancel: true});
        if (!isConfirmed) return;
    }//Show the conformation dialog if requiered
    setIsLoading(true)
    try {
       await executeDraggedAction(metadata, action, item, column.code, setIsLoading, null, toast, t, modal, plugin);
    } finally {
       setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col antialiased">
      <DataControls
        title={metadata.listViewTitle}
        columns={columns}
        setColumns={setColumns}
        actions={actions}
        breadcrumbs={breadcrumbs}
        allowedViews={allowedViews}
        metadata={metadata}
        setPredicates={setPredicates}
        predicates={predicates}
        filters={filters}
        setFilters={setFilters}
        viewMode={viewMode}
        setViewMode={setViewMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCount={selectedIds.length}
        onDeleteSelected={() => onDelete(selectedIds)}
        onCreate={() => onCreate()}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => handlePageChange(page)}
        onRefresh={onRefresh}
        onAction={handleOnAction}
        onBreadcrumbAction={onBreadcrumbAction}
        onCustomFilter={onCustomFilter}
      />

      <main className="flex-1 max-w-none w-full mx-auto overflow-y-auto">
        {isLoading ? (
          <TableSkeleton 
             rowsCount={items?.length}
             colsCount={columns.length}
          />
           
        ): viewMode === "list" ? (
          <TableView
            metadata={metadata}
            columns={columns}
            data={items} // On injecte les données triées
            selectedIds={selectedIds}
            sortConfig={sortConfig}
            onSort={handleSort}
            onToggleSelectAll={() => setSelectedIds(selectedIds.length === items.length ? [] : items.map(i => i.seqnumber))}
            onToggleSelectRow={(id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
            onRowClick={(id) => onSelected(id)}
          />
        ) : (
          <KanbanBoard
            metadata={metadata}
            items={items}
            onAction={handleOnAction}
            onSelectItem={onSelected}
            onCreateItem={() => alert('Create action detected')}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>
      {ModalElement}
       <ExportModal
                open={exportOpen}
                onClose={() => setExportOpen(false)}
                metadata={metadata}
                plugin={plugin}
                action={action}
                onExport={handleOnExportAction}
              />
      <ImportModal 
         open={importOpen}
         metadata={metadata}
         plugin={plugin}
         action={action}
         onImportSuccess={() => console.log('import success ............')}
      />
    </div>
  )
}