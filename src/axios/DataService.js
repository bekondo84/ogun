import { api } from "@/lib/api";
import axios from "axios";
import { data } from "react-router-dom";

export async function executedPostMethod(action, method, data) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.post('/api/actions/execute/'+action+'/'+method, 
        data,
        {
        headers: {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
    });
    return response.data;
}

/**
 * 
 * @param {*} action 
 * @param {*} method 
 * @param {*} data 
 */
export async function executeGetMethod(action, method, data) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    var baseurl = '/api/actions/execute/'+action+'/'+method;
    var params = '';

    Object.keys(data).array.forEach((key, i)=> {
        if (i <= 0)
           params += key+'='+data[key]
        else
            params += '&'+key+'='+data[key]
    });

    if (params != '') {
        baseurl+='?'+params;
    }
    const response = await api.get(baseurl, {
          headers: {
              'Authorization':'Bearer '+token,
              'X-Tenant-ID': tenantId,
          }
    })
}

export async function executedDeleteMethod(action, method, data) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.delete('/api/actions/execute/'+action+'/'+method, 
        data,
        {
        headers: {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
    });
    return response.data;
}

export async function onSearch(field, searchText, size) {
    if (field && field.meta) {
        let meta = field.meta
        let predicates = []
        if (searchText && searchText.length > 0) {
            predicates = [{fieldName:'stringValue', label:'stringValue', type:'java.lang.String', value: searchText, cond: 'LIKE'}] 
        }
        const response = await executedPostMethod(meta.action, "fetchitems", {
            startIndex: 0,
            pageSize: size,
            class: meta.type,
            predicates: predicates
        })
        
        //console.log('--------onSearch = async (field, searchText, size) ---------- : '+' searchText :  '+searchText+' ----------- '+JSON.stringify(suggestions)+'-------- '+suggestions.length)
        return response.data 
    }
}

/**
 * Upload file to the server
 * @param {*} formData 
 * @returns 
 */
export async function uploadFile(formData) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    if (formData != null ) {
        const response = await api.post('/api/file/upload',
            formData,
            {
                headers: {
                     'Authorization':'Bearer '+token,
                     'Content-Type': 'multipart/form-data',
                     "X-Tenant-ID": tenantId,
                }
            })
            return response.data
    }
}

export async function download (file) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get(`/api/file/download/${file}`, {
        responseType: 'blob', 
        headers: {
                     'Authorization':'Bearer '+token,
                     'Content-Type': 'multipart/form-data',
                     'X-Tenant-ID': tenantId,
                }
    });
    
    return URL.createObjectURL(response.data);      
}

export async function deleteItem(item, metadata, plugin) {
    await executedPostMethod(metadata.action, 'delete', {
            data: item,
            typeCode:metadata.typeCode,
            class:metadata.type,
            plugin: plugin
       })
}

export async function  getGeneralSettings() {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get('/api/system/general/settings', {
         headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
    })
    return response.data;
}

export async function combovalues (typeCode, field, plugin) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get(`/api/i18n/values/${plugin?.id}/${plugin?.version}?typecode=${typeCode}&field=${field.fieldName}`, {
        headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
    });
    return response.data
}

export async function getSessionPlugins () {
     const token = localStorage.getItem("erp_auth_token");
     const tenantId = localStorage.getItem("erp_tenant_id");

     const response = await api.post("/api/actions/execute/pluginAction/session_plugins", {
        headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
     });
     const context = response.data;
     return context ? context.data : [];
}

export async function loadPlugin(id) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

     const response = await api.post("/api/actions/execute/pluginAction/load", {plugin: id}, {
        headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
     });
     const context = response.data;
     return context ? context.data : null;
}

export async function getSystemStatus () {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get("/api/system/status", {
        headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
    });
    return response.data;
}

/**
 * 
 * @param {*} meta 
 * @returns 
 */
export async function getNewInstance(meta) {
    const response = await executedPostMethod (meta.action, 'create', {typeCode: meta.typeCode});
    return response.data;
}

/**
 * 
 * @param {*} template 
 * @returns 
 */
export async function saveExportTemplate(template, plugin, meta) {
     const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");
    const data = {
        data: template,
        plugin: plugin,
        typeCode: meta.typeCode,
    }
   const response = await api.post('/api/export/save', data, {
           headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
   });
   return response.data;
}

/**
 * 
 * @param {*} plugin 
 * @param {*} meta 
 * @returns 
 */
export async function getExportTemplates(plugin, meta) {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");
    const data = {
        data: null,
        plugin: plugin,
        typeCode: meta.typeCode,
    }
    const response = await api.post('/api/export/fetch', data, {
           headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
   });
   return response.data;
}

/**
 * 
 * @param {*} id 
 * @param {*} plugin 
 * @param {*} meta 
 * @returns 
 */
export async function deleteExportTemplate(id, plugin, meta) {
     const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");
    const data = {
        data: id,
        plugin: plugin,
        typeCode: meta.typeCode,
    }
    const response = await api.post('/api/export/delete', data, {
           headers: {
                     'Authorization':'Bearer '+token,
                     'X-Tenant-ID': tenantId,
                }
   });
   return response.data;
}
/**
 * 
 * @param {*} template 
 * @param {*} action 
 * @param {*} plugin 
 * @param {*} meta 
 * @param {*} sortConf 
 * @param {*} predicates 
 * @returns 
 */
export async function exportData(template, action, plugin, meta, sortConf, predicates) {
  const token = localStorage.getItem("erp_auth_token");
  const tenantId = localStorage.getItem("erp_tenant_id");
console.log('-------------------- '+JSON.stringify(template))
console.log('-------------------- '+JSON.stringify(action))
console.log('-------------------- '+JSON.stringify(meta))
  const data = {
    predicates: predicates ?? [],
    sort: sortConf,
    typeCode: meta.typeCode,
    plugin:plugin,
    template: template, // si besoin côté serveur
  };

  const response = await api.post(
    `/api/actions/export/${action.action}/${action.method}`,
    data,
    {
      responseType: "blob",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Tenant-ID": tenantId,
      },
    }
  );

  return URL.createObjectURL(response.data);
}
