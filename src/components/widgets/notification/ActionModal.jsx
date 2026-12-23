import React, { useState, useEffect, useTransition } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import DynamicForm from "../form/DynamicForm"
import { loadColumnsSettings, validateForm } from "@/utils/FormUtils"
import { executedPostMethod, uploadFile } from "@/axios/DataService"
import { useTranslation } from "react-i18next"
import { TableView } from "../list"
// Importez vos autres inputs spécifiques si nécessaire (ex: ManyToOneInput)

export default function ActionModal({ 
     isOpen, 
     onClose,
     onSave, 
     metadata, 
     formData, 
     disabled = false,
     toast,
     viewMode,
     plugin,
     operationType
    }) {
  const [errors, setErrors] = useState({})
  const [predicates, setPredicates] = useState([])
  const [editMode, setEditMode] = useState(true)
  const [data, setData] = useState(null)
  const [resources, setResources] = useState([])
  const [columns, setColumns] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [sortConfig, setSortConfig] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const {t, i18n} = useTranslation()
  const [loading, setLoading] = useState(false)

   useEffect(() => {
      if (isOpen) {
        setColumns(metadata.listView.columns)
        loadColumnsSettings(metadata, setColumns, setLoading)
        setPredicates([])
        setData([])
        setSelectedIds([])
        setCurrentPage(1)
        setTotalPages(0)
        // Charger les données initiales dès l'ouverture
       // onRefresh(null, [], 1, plugin)
      }
    }, [isOpen])

  useEffect (() => {
        setData (formData)
       // console.log('ActionModal.useEffect ---------'+JSON.stringify(FormData))
  }, [formData])
  // Réinitialiser le formulaire à chaque ouverture/changement de mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose])

  if (!isOpen) return null;

  const handleFieldChange = (field, newValue) => {
    if (field) {
      setData(prev => ({
        ...prev,
        [field.fieldName]: newValue
      }))    
    }
  }

  const handleSubmit = async(e,) => {
    e.preventDefault()
    const columns = metadata?.listView?.columns || [];
       const formErrors = validateForm(data, columns)
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors)
            return
        }
    const response = await executedPostMethod(metadata.action, "save", {
                data: data,
                typeCode:metadata.typeCode
              })
     //Upload resource and clean if exist
    for (var index in resources) {
    const resource = new FormData()
    resource.append('file', resources[index].file)
    resource.append('name', resources[index].name)
    //console.log('-------------------- File recieve---- '+JSON.stringify(resources[res].file))
        await uploadFile(resource)
    }
    setResources([])
    //console.log ('ActionModal.handleSubmit -------------------- '+JSON.stringify(data))
    onSave(data)
  }

  const onRowClick = () => {

  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent  className="w-full sm:max-w-4xl text-xs max-h-[90vh] flex flex-col"
         onPointerDownOutside={(e) => e.preventDefault()} // Bloque le clic souris basique
         onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {metadata?.formViewTitle}
          </DialogTitle>
        </DialogHeader>

        {/* Formulaire de saisie dynamique */}
        <div className="flex-1 overflow-y-auto py-4 pr-2 min-h-0 w-full">
          { viewMode == 'view' ? (
            <DynamicForm 
            schema={metadata?.editorarea} 
            values={data}
            errors={errors} 
            resources={resources}
            setResources={setResources}
            onChange={handleFieldChange} 
            disabled={!editMode} 
            editMode={editMode}
          />): (
              <TableView  
                  columns={columns}
                  data={data}
                  selectedIds={selectedIds}
                  sortConfig={sortConfig}
                  onSort={onRowClick}
                  onToggleSelectAll={() => {
                    const allIds = data.map(i => i.seqnumber || i.id);
                    setSelectedIds(selectedIds.length === data.length ? [] : allIds);
                  }}
                  onToggleSelectRow={(id) => {
                    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
                  }}
                  onRowClick={onRowClick}
                  isSelectable={false}
                />
          )}
        </div>
        {/* Boutons d'actions */}
        <DialogFooter className="border-t border-slate-100 pt-3 dark:border-slate-800">
          <Button variant="outline" size="sm" type="button" onClick={onClose} className="h-8 text-xs">
            {t('cancel_btn')}
          </Button>
          { operationType != 'view' ? (
          <Button 
            size="sm" 
            type="submit" 
            onClick={handleSubmit}
            className="h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white"
          >
            {t('save_btn')}
          </Button>) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
