import { executedPostMethod } from "@/axios/DataService";
import { getMetaFromTypeCode } from "@/axios/MetaService";
import { data } from "react-router-dom";


export const executeModal = async (
      action,
      data,
      modal, 
      toast,
      plugin
) => {
    const operationType = action?.operation

    await executeCreateAndEditActionOperation(action, data, modal, toast, plugin, operationType);
}

/**
 * Use action
 * @param {*} action 
 * @param {*} data 
 * @param {*} modal 
 * @param {*} toast 
 * @param {*} plugin 
 */
const executeCreateAndEditActionOperation = async (
      action,
      data,
      modal, 
      toast,
      plugin,
      oprtationType
) => {
   // console.log('----------------------------- '+oprtationType)
        const meta = await getMetaFromTypeCode(action.typeCode, plugin)
        //Create Empty entity 
        const actionName = oprtationType == 'create' ? meta.action : action.action;
        const methodName = oprtationType == 'create' ? 'create' : action.method
        const response = await executedPostMethod(actionName, methodName, {
                  typeCode:meta.typeCode,
                  class: meta.type,
                  data: data,
                  plugin: plugin,
              })
    //console.log ('ActionUtils.executeModal ....................... '+JSON.stringify(response.data))
       if (response && response.data) {
            await modal({
                metadata: meta, formData: response.data, toast:toast, viewMode: action.viewMode, plugin: plugin, operationType: oprtationType
            })
        }
}

/**
 * 
 * @param {*} action 
 * @param {*} data 
 * @param {*} setMetaFn 
 * @param {*} setEditModeFn 
 * @param {*} setViewModeFn 
 * @param {*} setAllowedViewsFn 
 * @param {*} setSnapshotstoreFn 
 * @param {*} updateSystemSnapshapsFn 
 * @param {*} snapshotstore 
 * @param {*} setDataFn 
 * @param {*} setLoadingFn 
 * @param {*} toast 
 */
export const executeNavigate = async(
    action
    , data
    , setMetaFn
    , setEditModeFn
    , setViewModeFn
    , setAllowedViewsFn
    , setSnapshotstoreFn
    , updateSystemSnapshapsFn
    , snapshotstore
    , setDataFn
    , setLoadingFn
    , toast
    , plugin) => {
        setLoadingFn(true)
    try {
        const meta = await getMetaFromTypeCode(action.typeCode)
       setMetaFn(meta)
        setEditModeFn('C')
        setViewModeFn('view')
        //Create Empty entity 
        const response = await executedPostMethod(meta.action, "create", {
                  typeCode:meta.typeCode,
                  class: meta.type,
                  data: data,
                  plugin: plugin,
              })
        setDataFn({...response.data});
        setAllowedViewsFn('view')
        setSnapshotstoreFn(updateSystemSnapshapsFn(snapshotstore, meta.formViewTitle, meta, null, [], 'view'))
    } finally {
        setLoadingFn(false)
    }
}
/**
 * Execute simple action
 * @param {*} metadata 
 * @param {*} action 
 * @param {*} data 
 * @param {*} isLoadinFn 
 * @param {*} setDataFn 
 * @param {*} toast 
 */
export const executeAction = async(metadata, action, data, isLoadinFn, setDataFn, toast, t, modal, plugin) => {
  try {
          isLoadinFn(true)
          const response = await executedPostMethod(action.action, action.method, {
                          data: data,
                          plugin: null,
                          class: metadata.type,
                          typeCode:metadata.typeCode,
                          plugin: plugin,
                  })
            
                  if (response.return_message) {
                       await modal({
                            title: t('action_result'),
                            message: response.return_message,
                            variant: response.return_message_type | 'info',
                            confirmText: t('close_btn'),
                            showCancel: false // Masque le bouton annuler (style simple alerte OK)
                        });
                  } else {
                        toast.success(t('notification'), {
                            description: t('notification_success')
                     });
                  }
         // console.log('-------------------------- '+JSON.stringify(response.data))
          if (setDataFn) {
              setDataFn({...response.data});
          }

    } finally {
       isLoadinFn(false)
    }
}

/**
 * 
 * @param {*} metadata 
 * @param {*} action 
 * @param {*} data 
 * @param {*} state 
 * @param {*} isLoadinFn 
 * @param {*} setDataFn 
 * @param {*} toast 
 * @param {*} t 
 * @param {*} modal 
 */
export const executeDraggedAction = async(metadata, action, data, state, isLoadinFn, setDataFn, toast, t, modal, plugin) => {
     try {
          isLoadinFn(true)
          const response = await executedPostMethod(action.action, action.method, {
                          data: data,
                          targetState: state,
                          plugin: null,
                          class: metadata.type,
                          typeCode:metadata.typeCode,
                          plugin: plugin,
                  })
            
                  if (response.return_message) {
                       await modal({
                            title: t('action_result'),
                            message: response.return_message,
                            variant: response.return_message_type | 'info',
                            confirmText: t('close_btn'),
                            showCancel: false // Masque le bouton annuler (style simple alerte OK)
                        });
                  } else {
                        toast.success(t('notification'), {
                            description: t('notification_success')
                     });
                  }
         // console.log('-------------------------- '+JSON.stringify(response.data))
          if (setDataFn) {
              setDataFn({...response.data});
          }

    } finally {
       isLoadinFn(false)
    }
}