import React, { useState, useEffect } from "react"
import { toast } from "sonner"
import { useParams } from "react-router-dom"
import { useGetPlugin } from "@/hooks/usePlugin"
import PluginHeader from "@/components/widgets/plugins/PluginHeader"
import ListFormPage from "@/components/pages/forms/ListFormPage"
import FormPage from "@/components/pages/forms/FormPage"
import { Loader2, AlertTriangle } from "lucide-react"
import { getMeta, getMetaFromTypeCode } from "@/axios/MetaService"
import { deleteItem, executedPostMethod, loadPlugin, uploadFile } from "@/axios/DataService"
import DashboardPage from "../dashbord/DashboardPage"
import { refreshBreadcrumbs, refreshSnapshaps, removeLastsystemSnapshaps, updateSystemSnapshaps } from "@/utils/Utils"
import { useOdooModal } from "@/components/widgets/notification/useOdooModal"
import { useTranslation } from "react-i18next"
import { executeAction, executeModal, executeNavigate } from "@/utils/ActionUtils"
import { useActionModal } from "@/components/widgets/notification/useActionModal"
import { loadDashboardMenu, loadMetaMenu } from "@/utils/PluginUtils"
import ogunLogoImage from "@/assets/ogun.png"
import PluginSidebar from "@/components/widgets/plugins/PluginSidebar"
import CalendarPage from "../calendar/CalendarPage"
import KanbanBoard from "../kaban/KanbanBoard"

export default function PluginFormPage({erpTemplate}) {
  const { id } = useParams()
  
  // Appel API REST TanStack Query sécurisé (Ne se lance que si l'ID de route existe)
  /*
  const { 
    data: plugin = {}, 
    isLoading: isPluginLoading, 
    isError: isPluginError, 
    error: pluginError 
  } = useGetPlugin(id || 'backoffice')
   */

  // États de l'interface ERP
  const [activeMenu, setActiveMenu] = useState(null)
  const [viewType, setViewType] = useState("list") // 'list' ou 'form'
  const [formData, setFormData] = useState({ company: "", contact: "", email: "", value: "" })
  const [selectedIds, setSelectedIds] = useState([])
  const [metadata, setMetadata] = useState(null)
  const [dashboard, setDashboard] = useState(null)
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({})
  const [resources, setResources] = useState([]) //contains formData for upload files
  const [searchConfig, setSearchConfig] = useState({})
  const [predicates, setPredicates] = useState([])
  const [filters, setFilters] = useState([]) //Save filters
  const [sortConfig, setSortConfig] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [viewMode, setViewMode] = useState("list")
  const [allowedViews, setAllowedViews] = useState("")
  const [editMode, setEditMode] = useState('V')
  const [snapshotstore, setSnapshotstore] = useState([])
  const [breadcrumbs, setBreadcrumbs] = useState([])
  const [modal, ModalElement] = useOdooModal();
  const [actionModal, ActionModalElement] = useActionModal()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [appTitle, setAppTitle] = useState(localStorage.getItem('erp_name') || 'Ogun')
  const [appsigle, setAppSigle] = useState('')
  const [plugin, setPlugin] = useState(null)
  const [events, setEvents] = useState([])
    
  const {t, i18n} = useTranslation()

  
  const addEvent = (event) => {
       const store = [...events];
       store.push(event)
       setEvents(store)
  }
  
  useEffect(() => {
    // console.log('PluginFormPage ----------------------- '+erpTemplate)
     if (erpTemplate != 'NAV_PLUGIN_003') {
          setSelectedPlugin();
     }
  }, [erpTemplate]);

  //Reset filter and predicates  when metadata change
  useEffect(() => {
      setFilters([])
      setPredicates([])
  }, [metadata])

  //For every change of th snapshots update the breadcrumps 
  useEffect(() => {
     //console.log(' /////////////////////////// '+JSON.stringify(snapshotstore))
      setBreadcrumbs(refreshBreadcrumbs(snapshotstore))
  }, [snapshotstore])
  //SYNCHRONISATION : Dés que l'API renvoie les menus du serveur, on charge le premier par défaut
  useEffect(() => {
    //console.log('-------Change of resource are detected size :::::: '+resources.length+' ----------- ')
    if (plugin && plugin.menus && plugin.menus.length > 0) {
      const firstMenu = getFirstMenuItem(plugin.menus[0])
      if (firstMenu) {
        //setActiveMenu(firstMenu)
        handleMenuChange (firstMenu)
        // On utilise le "viewMode" configuré par le serveur (ex: 'list' ou 'form')
        //(firstMenu.viewMode || "list")
       // setAllowedViews(firstMenu.viewMode)
      }
    }
  }, [plugin]);

  const setSelectedPlugin =  async () => {
      if (id) {
        const plug = await loadPlugin(id);
        setPlugin(plug);
      }
   }
  const getFirstMenuItem =  (menu) => {
      if (menu && menu.type) {
        return menu;
      } else if (menu.navigations.length > 0) {
           return getFirstMenuItem(menu.navigations[0])
      }
      return null;
  }
  // Gestion des actions de bascule
  const onRefresh = async (sortConf, predicat, page)  => {
    setIsLoading(true);

    if (predicat !== null) {
       setPredicates(predicat)
    }
    var sortrules = []
    if(!!sortConf && Object.keys(sortConf).length >0) {
      setSortConfig(sortConf)
      sortrules = [sortConf.key+':'+sortConf.direction]
    }
    var pageNumer = 1;
    if (page !== null) {
       pageNumer = page;
    }
    //console.log('-----------------------------! '+currentPage)
    try {
      if (metadata !== null) {
         await fetchData (pageNumer, metadata, predicat, sortrules, viewMode, plugin)    
      }
    } finally {
      setIsLoading(false);
    }
  }
  const handleCancel = async() => {
     setIsLoading(true)

     try {
         const store = removeLastsystemSnapshaps(snapshotstore) ;
        
         //const targetView = metadata.viewMode.split(',')[0]
         if (Array.isArray(store) && store.length > 0) {
             setViewMode(store[0].viewmode);     
         } else {
            const targetView = metadata.viewMode.split(',')[0]
            setViewMode(targetView)
         }
            
         await fetchData(currentPage, metadata, [], [], 'list', plugin)
         setSnapshotstore(store)
     } finally {
       setIsLoading(false)
     }
  }

  const handleSelected = async(record) => {
      setResources([])
      setIsLoading(true)
      try {
         if (metadata !== null && activeMenu.viewMode.includes('view')) {
          //var item = data.data.filter(d => d.seqnumber == record.seqnumber)[0]
          const response = await executedPostMethod(metadata.action, "fetchitem", {
              data: record,
              plugin: null,
              class: metadata.type,
              typeCode: metadata.typeCode,
              plugin: plugin,
          })
          setData(response.data)
         //console.log('----------Vous avez selectionner : '+JSON.stringify(response.data))
         setSnapshotstore(updateSystemSnapshaps(snapshotstore, record.stringValue, metadata, response.data,[],'view'))
         setViewMode('view')
         setEditMode('V')
          
       }
      } finally {
         setIsLoading(false)
      }  
  }

  const handleSave = async(mode, item) => {
    
    if (mode === 'V') {
       setEditMode('U')
    }
    if (mode === 'C' || mode ==='U') {
        try {
          setIsLoading(true)
          const response = await executedPostMethod(metadata.action, "save", {
            data: item,
            typeCode:metadata.typeCode,
            plugin: plugin,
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
           //Refresh the item value
          await handleSelected(item)
        } finally {
          setIsLoading(false)
          setEditMode('V')
        }
    }
    
  }

  const handleOnCreate = async() => {
    setIsLoading(true)
    try {
      setViewMode("view")
      setEditMode('C')
      const response = await executedPostMethod(metadata.action, "create", {
          typeCode:metadata.typeCode,
          plugin: plugin,
      })
      setData(response.data)
    } finally {
      setIsLoading(false)
    }
    
  }

  const onBreadcrumbAction = async(breadcrumb) => {
     try {
        setIsLoading(true)
        const context = snapshotstore[breadcrumb.key]
        const meta = context.meta
        const data = context.data
        const viewMode = context.viewmode
        setMetadata(meta)
        //console.log('------------------------------------------ '+JSON.stringify(context.meta))
        if (context.data != null) {
           const response = await executedPostMethod(meta.action, "fetchitem", {
              data: data,
              plugin: null,
              class: meta.type,
              typeCode: meta.typeCode,
              plugin: plugin,
          })
          setData(response.data)
        } else {
          await fetchData(1, meta, [], [], viewMode, plugin)
        }
       //console.log('Click detected on breadcrumb  ::: '+JSON.stringify(breadcrumb.key)+'----------'+snapshotstore.length+' -----'+snapshotstore.slice(0,breadcrumb.key+1).length)
       setSnapshotstore(updateSystemSnapshaps(refreshSnapshaps(breadcrumb.key, snapshotstore), context.label, meta, data, [], viewMode))
       setViewMode(viewMode)
       setAllowedViews(meta.viewMode)         
     } finally {
        setIsLoading(false)
     }
  }

  const handleOnDelete = async(indexs) => {
   // console.log('--------Detection dune demande de tri'+JSON.stringify(searchConfig))
    const isConfirmed = await modal({
      title: t('delete_warn'),
      message: t('delete_warn_message'),
      variant: "danger",
      confirmText: t('confirmation_btn'),
      cancelText: t('close_btn'),
      showCancel: true
    });

    if (!isConfirmed) return;

    var items = data['data']
    //var selectedSeqNumber = [...indexs]
    
    for (var index in indexs) {
      var pos = items.map(item => item.seqnumber).indexOf(indexs[index])
       await deleteItem (items[pos], metadata, plugin)
       //selectedSeqNumber.splice(index, 1)
    }
    setSelectedIds([])
    //Refresh the list page
    onRefresh(sortConfig, predicates, currentPage, plugin)
  }

  const handleOnAction = async(metadata, data, action) => {
    //console.log('Custom user action detected ---------------')
    //const message_text = action.confirmMessage ?  :
    if (action.askconfirmation == true) {
        const isConfirmed = await modal({title: t('action_confirm'), message: action.confirmMessage || t('action_confirm_message'), variant: "warning", confirmText: t('confirmation_btn'), cancelText: t('close_btn'), showCancel: true});
        if (!isConfirmed) return;
    }//Show the conformation dialog if requiered

     if (action.type == 'execute') {
         await executeAction(metadata, action, data, setIsLoading, setData, toast, t, modal, plugin)
     } else if (action.type == 'navigate') {
         await executeNavigate(action, data, setMetadata, setEditMode, setViewMode, setAllowedViews, setSnapshotstore, updateSystemSnapshaps, snapshotstore, setData, setIsLoading, toast, plugin)
          setEditMode('C')
     } else if (action.type == 'modal') {
        await executeModal(action, data, actionModal, toast, plugin)
     } else if (action.type == 'export') {
         //Show modal to notify that the action type is unknow
         setExportOpen(true)
     }
  }

  const handleShutcutAction = async(shutcut, predicates)  => {
   // console.log ('PluginFormPage.handleShutcutAction -------------------- '+JSON.stringify(predicates))
    setIsLoading(true)
           try {
                 setSelectedIds([])
                 const meta = await getMetaFromTypeCode(shutcut.type, plugin)
                 setMetadata(meta)
                 const targetView = meta.viewMode.split(',')[0]
                await fetchData(1, meta, predicates, [], targetView, plugin)
                 //console.log("Changement de vue ERP : " +menuObject.viewMode)
                 setPredicates(predicates)
                setViewMode(targetView)
                setAllowedViews(meta.viewMode)
                if (targetView === "list") {
                  setSelectedIds([])
                }  
                let label = targetView != 'view' ? meta.listViewTitle : meta.formViewTitle
                //Initialize the 
                setSnapshotstore(updateSystemSnapshaps(snapshotstore, label, meta, null, [], targetView))

           } finally {
              setIsLoading(false)
           }
  }

  /**
   * 
   * @param {*} page 
   * @param {*} meta 
   * @param {*} predicates 
   * @param {*} sortConf 
   * @param {*} viewMode 
   */
  const fetchData = async(page, meta, predicates, sortConf, viewMode, plugin) => {
       setCurrentPage(page)
      const response = await executedPostMethod(meta.action, "fetchitems", {
        startIndex:(page - 1) * meta.pageSize,
        pageSize : meta.pageSize,
        predicates : !!predicates ? predicates : [] ,
        sort:sortConf,
        typeCode:meta.typeCode,
        plugin: plugin,
      })
      
      if (viewMode && viewMode == 'view') {
            const data = response.data;
           if (data  && data.length > 0) {                 
                setData(data[0])
           }
           
      } else {
         setData(response)
      }
      
      setTotalPages(Math.ceil(response.nbreofitems / meta.pageSize))
  }
  // Déclencheur lors d'un clic sur le menu ou sous-menu récursif
  /**
   * 
   * @param {*} menuObject 
   * @returns 
   */
  const handleMenuChange = async (menuObject) => {
     
    try {
      //console.log(menuObject)
      if (!menuObject) return
      
      //Inti searchConfig, predicates et sortConfig elements
      setSearchConfig({})
      setSortConfig({})
      setPredicates([])
      setSelectedIds([])
      
      setIsLoading(true)
      
      const targetView = menuObject.viewMode.split(',')[0]
      if (targetView === 'dashboard') {
          await loadDashboardMenu (menuObject, setDashboard, setActiveMenu, setViewMode, setAllowedViews)
        
      } else {
          await loadMetaMenu(menuObject, setMetadata, setActiveMenu, setViewMode, setAllowedViews, setSnapshotstore, updateSystemSnapshaps, fetchData, plugin)
      }
      
    } finally {
      setIsLoading(false)
    } /* (error) {
        //console.log(' Error detail ----- :'+JSON.stringify(error))
        const serverMessage = error?.message || "Impossible de charger les menus du plugin."
        toast.error("Echec du chargement", {
          description: `${serverMessage} (code: ${error?.status || 'Serveur'})`
        })
    }*/
    
  }

  /**
   * 
   * @param {*} filter 
   */
  const applyCustomFilter = async(filter) => {
    const response = await executedPostMethod(metadata.action, 'customfilter', {
         filter: filter,
         typeCode:metadata.typeCode,
         class:metadata.type,
         startIndex:-1,
         pageSize : 0,
         plugin: plugin,
    });
    setData(response.data)
  }

  const showPluginSlideBar = () => {
    return ['NAV_PLUGIN_001', 'NAV_PLUGIN_003'].includes(erpTemplate);
  }

  // 2. Gestion des anomalies de route
  /* if (isPluginError) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-red-50 text-red-700 p-4 text-center gap-2">
        <AlertTriangle className="h-6 w-6" />
        <span className="text-xs font-bold">Échec du chargement du plugin</span>
        <span className="text-[11px] opacity-80">{pluginError?.message}</span>
      </div>
    )
  } */

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col antialiased overflow-hidden">
      
      <PluginHeader 
            pluginName={plugin?.label || "Application"} 
            menus={plugin?.menus || []} 
            activeMenu={activeMenu} 
            setActiveMenu={(menuId, obj) => handleMenuChange(obj || menuId)} 
            companyLogo={ogunLogoImage}
            companyName={appTitle}
            erpTemplate={erpTemplate}
            setPlugin={setPlugin}
          />

      {/* 2. Conteneur horizontal pour Sidebar + Main */}
      <div className="flex flex-1 overflow-hidden">
        
        {showPluginSlideBar() ? (
             <PluginSidebar 
                menus={plugin?.menus || []}
                activeMenu={activeMenu}
                setActiveMenu={(menu) => handleMenuChange(menu)}
                isCollapsed={isSidebarCollapsed}
                setIsCollapsed={setIsSidebarCollapsed}
                moduleTitle= {appTitle}
              />
        ):null}
        
        
        {/* Zone principale à droite de la sidebar */}
        <main className="flex-1 flex flex-col overflow-hidden min-w-0 bg-slate-50 dark:bg-slate-950">
          <div className="flex-1 overflow-y-auto p-0 md:p-0 scrollbar-thin">
            <div className="max-w-none w-full mx-auto animate-in fade-in duration-150">
        
                {/* Si le mode est "dashboard", on l'affiche directement sans bloquer sur metadata */}
                {viewMode === "dashboard" ? (
                    <DashboardPage dashboard={dashboard}/>
                ) : metadata ? (
                    // Sinon, on gère les listes et les formulaires qui nécessitent des métadonnées
                    viewMode == "calendar" ? (
                       <CalendarPage 
                           plugin={plugin}
                           meta={metadata} 
                           viewMode={viewMode}
                           setViewMode={setViewMode}
                           allowedViews={allowedViews}
                           events={events}
                           onAddEvent={addEvent}/>
                    ): viewMode !== "view" ? (
                        <ListFormPage
                          plugin={plugin}
                          predicates={predicates}
                          setPredicates={setPredicates} 
                          filters={filters}
                          setFilters={setFilters}
                          sortConfig={sortConfig}
                          setSortConfig={setSortConfig}
                          isLoading={isLoading}
                          setIsLoading={setIsLoading}
                          items={data?.data}
                          metadata={metadata}
                          currentPage={currentPage}
                          setCurrentPage={setCurrentPage}
                          selectedIds={selectedIds}
                          setSelectedIds={setSelectedIds}
                          totalPages={totalPages}
                          viewMode={viewMode}
                          allowedViews={allowedViews}
                          breadcrumbs={breadcrumbs}
                          setViewMode={setViewMode}
                          onCreate={handleOnCreate}
                          onDelete={handleOnDelete}
                          onSelected={handleSelected}
                          onRefresh={onRefresh}
                          onBreadcrumbAction={onBreadcrumbAction}
                          onCustomFilter={applyCustomFilter}
                        />
                    ) : (
                        <FormPage 
                          plugin={plugin}
                          metadata={metadata}
                          item={data}
                          breadcrumbs={breadcrumbs}
                          editMode={editMode}
                          isLoading={isLoading}
                          setFormValues={setData}
                          resources={resources}
                          setResources={setResources}
                          onSave={handleSave}
                          onCancel={handleCancel} 
                          onAction={handleOnAction}
                          shutcutAction={handleShutcutAction}
                          onBreadcrumbAction={onBreadcrumbAction}
                        />
                    )
                ) : null}

            </div>
            {ModalElement}  {ActionModalElement}           
          </div>
        </main>

      </div>
    </div>
  )
}