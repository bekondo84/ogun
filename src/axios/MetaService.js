import { api } from "@/lib/api";
import axios from "axios"
export const getMeta = async (menuid) => {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get('/api/actions/navigation/meta/'+menuid, {
        headers: {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
    });
    return response.data;
}

export const getMetaFromTypeCode =  async(typecode, plugin) => {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get('/api/actions/entity/meta/'+plugin?.id+'/'+plugin?.version+'/'+typecode, {
        headers: {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
    });
    return response.data;
}

/**
 * 
 * @param {*} dashboardCode 
 */
export const getDashboard = async(dashboardCode) => {
    const token = localStorage.getItem("erp_auth_token");
    const tenantId = localStorage.getItem("erp_tenant_id");

    const response = await api.get('/api/actions/navigation/dashboard/'+dashboardCode, {
          headers: {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
    });
    return response.data;
}