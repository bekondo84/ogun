import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom"
import { Toaster } from 'sonner'
import './App.css'
import LoginPage from './components/pages/security/LoginPage'
import AppsPage from './components/pages/plugins/AppsPage'
import PluginFormPage from './components/pages/plugins/PluginFormPage'
import SetupWelcomePage from './components/pages/platform/SetupWelcomePage'
import SetupWizardPage from './components/pages/platform/SetupWizardPage'
import { useOdooModal } from './components/widgets/notification/useOdooModal'
import { setGlobalModal } from './utils/modalService'
import { useErpStore } from './lib/useErpStore'
import { api } from "@/lib/api"
import ogunLogoImage from '@/assets/ogun.png'
import MissingTenantPage from './components/pages/security/MissingTenantPage'


function TenantLoginRoute({ onLoginSuccess }) {
  const { tenantId } = useParams()
  const cleanedTenantId = tenantId && tenantId.trim() !== 'public'
    ? tenantId.trim()
    : (tenantId?.trim() || '')

  useEffect(() => {
    if (cleanedTenantId) {
      localStorage.setItem('erp_tenant_id', cleanedTenantId)
    }
  }, [cleanedTenantId])

  if (!cleanedTenantId) {
    return <MissingTenantPage />
  }

  return (
    <LoginPage
      key={cleanedTenantId}
      tenantId={cleanedTenantId}
      onLoginSuccess={onLoginSuccess}
    />
  )
}

function AppRoutes({ erpTemplate, platformState, refreshPlatformState, onLoginSuccess }) {
  const navigate = useNavigate()
  const showAppsPage = ['NAV_PLUGIN_001', 'NAV_PLUGIN_002'].includes(erpTemplate)
  const hasToken = Boolean(localStorage.getItem('erp_auth_token'))
  const { isInitialized, isAuthenticated, serverVersion } = platformState
  const storedTenantId = localStorage.getItem('erp_tenant_id')

  // 1. Serveur non initialisé -> /setup
  if (!isInitialized) {
    return (
      <Routes>
        <Route
          path="/setup"
          element={
            <SetupWelcomePage
              serverVersion={serverVersion}
              serverStatus="ready"
              onStartSetup={() => navigate('/setup/wizard')}
            />
          }
        />
        <Route
          path="/setup/wizard"
          element={
            <SetupWizardPage
              onBackToWelcome={() => navigate('/setup')}
              onComplete={refreshPlatformState}
            />
          }
        />
        <Route path="*" element={<Navigate to="/setup" replace />} />
      </Routes>
    )
  }

  // 2. Serveur initialisé, utilisateur non authentifié ou jeton absent -> /:tenantId/login obligatoire
  if (!isAuthenticated || !hasToken) {
    const fallbackTarget = storedTenantId
      ? `/${encodeURIComponent(storedTenantId)}/login`
      : '/login'

    return (
      <Routes>
        <Route
          path="/:tenantId/login"
          element={<TenantLoginRoute onLoginSuccess={onLoginSuccess} />}
        />
        <Route
          path="/login"
          element={<MissingTenantPage />}
        />
        <Route
          path="*"
          element={
            storedTenantId ? (
              <Navigate to={fallbackTarget} replace />
            ) : (
              <MissingTenantPage />
            )
          }
        />
      </Routes>
    )
  }

  // 3. Serveur initialisé ET utilisateur authentifié -> accès aux plugins
  return (
    <Routes>
      <Route path="/:tenantId/login" element={<Navigate to="/apps" replace />} />
      <Route path="/login" element={<Navigate to="/apps" replace />} />
      <Route path="/setup/*" element={<Navigate to="/apps" replace />} />

      <Route
        path="/"
        element={
          showAppsPage ? (
            <AppsPage erpTemplate={erpTemplate} />
          ) : (
            <PluginFormPage erpTemplate={erpTemplate} />
          )
        }
      />
      <Route
        path="/apps"
        element={
          showAppsPage ? (
            <AppsPage erpTemplate={erpTemplate} />
          ) : (
            <PluginFormPage erpTemplate={erpTemplate} />
          )
        }
      />
      <Route
        path="/apps/:id"
        element={<PluginFormPage erpTemplate={erpTemplate} />}
      />

      <Route path="*" element={<Navigate to="/apps" replace />} />
    </Routes>
  )
}

function App() {
  const [modal, ModalElement] = useOdooModal()
  const erpTemplate = useErpStore((state) => state.erpTemplate)

  const [loading, setLoading] = useState(true)
  const [platformState, setPlatformState] = useState({
    isInitialized: true,
    isAuthenticated: false,
    serverVersion: '1.0.0',
  })

  useEffect(() => {
    setGlobalModal(modal)
  }, [modal])

  const checkPlatformStatus = async (passedToken) => {
    try {
      const effectiveToken = passedToken || localStorage.getItem('erp_auth_token')
      const tenantId = localStorage.getItem('erp_tenant_id')

      const status_url = effectiveToken
        ? '/api/secured/platform/status'
        : '/api/public/platform/status'
       var headers = {
           'X-Tenant-ID': tenantId,
       }
       if (effectiveToken) {
        headers = {
            'Authorization':'Bearer '+token,
            'X-Tenant-ID': tenantId,
        }
       }
      const response = await api.get(status_url, {
         headers: headers
      })
      const data = response?.data || {}

      const nextAuth =
        data.authenticated !== undefined || data.isAuthenticated !== undefined
          ? Boolean(data.authenticated ?? data.isAuthenticated)
          : Boolean(effectiveToken)

      setPlatformState({
        isInitialized: Boolean(data.initialized ?? data.isInitialized),
        isAuthenticated: nextAuth,
        serverVersion: data.serverVersion || '1.0.0',
      })
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        localStorage.removeItem('erp_auth_token')
        setPlatformState((prev) => ({
          ...prev,
          isInitialized: true,
          isAuthenticated: false,
        }))
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLoginSuccess = async (token) => {
    if (token) {
      localStorage.setItem('erp_auth_token', token)
    }
    setPlatformState((prev) => ({
      ...prev,
      isInitialized: true,
      isAuthenticated: true,
    }))
    await checkPlatformStatus(token)
  }

  useEffect(() => {
    checkPlatformStatus()
  }, [])

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-3 antialiased">
        <img
          src={ogunLogoImage}
          alt="Ogun"
          className="h-10 w-10 object-contain animate-pulse"
        />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-normal">
          Chargement de la plateforme...
        </span>
      </div>
    )
  }

  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={4000} />
      <BrowserRouter>
        <AppRoutes
          erpTemplate={erpTemplate}
          platformState={platformState}
          refreshPlatformState={checkPlatformStatus}
          onLoginSuccess={handleLoginSuccess}
        />
      </BrowserRouter>
      {ModalElement}
    </>
  )
}

export default App