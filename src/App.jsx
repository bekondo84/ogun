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
import { setGlobalModal, triggerGlobalModal } from './utils/modalService'
import { useErpStore } from './lib/useErpStore'
import { api } from "@/lib/api"
import ogunLogoImage from '@/assets/ogun.png'
import MissingTenantPage from './components/pages/security/MissingTenantPage'
import { useTranslation } from 'react-i18next'

function TenantLoginRoute({ onLoginSuccess }) {
  const { tenantId } = useParams()
  const cleanedTenantId = tenantId ? tenantId.trim() : ''

  useEffect(() => {
    const previousTenant = localStorage.getItem('erp_tenant_id')
    if (cleanedTenantId && cleanedTenantId !== previousTenant) {
      localStorage.removeItem('erp_auth_token')
    }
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

function TenantSetupRoute({ mode, platformState, refreshPlatformState, onStartSetup }) {
  const { tenantId } = useParams()
  const navigate = useNavigate()
  const cleanedTenantId = tenantId ? tenantId.trim() : ''
  const { serverVersion } = platformState

  useEffect(() => {
    if (cleanedTenantId) {
      localStorage.setItem('erp_tenant_id', cleanedTenantId)
    }
  }, [cleanedTenantId])

  if (!cleanedTenantId) {
    return <MissingTenantPage />
  }

  if (mode === 'wizard') {
    return (
      <SetupWizardPage
        key={cleanedTenantId}
        tenantId={cleanedTenantId}
        onBackToWelcome={() => navigate(`/setup/${encodeURIComponent(cleanedTenantId)}`)}
        onComplete={refreshPlatformState}
      />
    )
  }

  return (
    <SetupWelcomePage
      key={cleanedTenantId}
      tenantId={cleanedTenantId}
      serverVersion={serverVersion}
      serverStatus="ready"
      onStartSetup={() => onStartSetup(cleanedTenantId)}
    />
  )
}

function AppRoutes({ erpTemplate, platformState, refreshPlatformState, onLoginSuccess }) {
  const navigate = useNavigate()
  const showAppsPage = ['NAV_PLUGIN_001', 'NAV_PLUGIN_002'].includes(erpTemplate)
  const hasToken = Boolean(localStorage.getItem('erp_auth_token'))
  const { isInitialized, isAuthenticated } = platformState
  const storedTenantId = localStorage.getItem('erp_tenant_id')
  const { t } = useTranslation()

  const onStartSetup = async (routeTenantId) => {
    const activeTenantId = (routeTenantId || storedTenantId || '').trim()
    if (!activeTenantId) {
      await triggerGlobalModal({
        title: t('tenantid_missing_title'),
        message: t('tenantid_missing', { storedTenantId: 'non défini' }),
        variant: "danger",
        confirmText: "Fermer",
        showCancel: false
      })
      return
    }

    localStorage.setItem('erp_tenant_id', activeTenantId)
    const url = `/api/public/platform/validate/${encodeURIComponent(activeTenantId)}`
    const response = await api.get(url)

    if (response.data) {
      navigate(`/setup/wizard/${encodeURIComponent(activeTenantId)}`)
    } else {
      await triggerGlobalModal({
        title: `${t('tenantid_missing_title')}`,
        message: `${t('tenantid_missing', { storedTenantId: activeTenantId })}`,
        variant: "danger",
        confirmText: "Fermer",
        showCancel: false
      })
    }
  }

  // 1. Serveur non initialisé -> /setup/:tenantId et /setup/wizard/:tenantId
  if (!isInitialized) {
    const setupFallback = storedTenantId
      ? `/setup/${encodeURIComponent(storedTenantId)}`
      : '/setup'

    return (
      <Routes>
        <Route
          path="/setup/:tenantId"
          element={
            <TenantSetupRoute
              mode="welcome"
              platformState={platformState}
              refreshPlatformState={refreshPlatformState}
              onStartSetup={onStartSetup}
            />
          }
        />
        <Route
          path="/setup/wizard/:tenantId"
          element={
            <TenantSetupRoute
              mode="wizard"
              platformState={platformState}
              refreshPlatformState={refreshPlatformState}
              onStartSetup={onStartSetup}
            />
          }
        />
        <Route
          path="/setup"
          element={
            storedTenantId ? (
              <Navigate to={setupFallback} replace />
            ) : (
              <MissingTenantPage />
            )
          }
        />
        <Route
          path="*"
          element={
            storedTenantId ? (
              <Navigate to={setupFallback} replace />
            ) : (
              <MissingTenantPage />
            )
          }
        />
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
      //console.log('------------Efective Token ------------------ '+effectiveToken)
      const status_url = '/api/public/platform/status'

      const headers = {
        ...(tenantId ? { 'X-Tenant-ID': tenantId } : {}),
        ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
      }

      const response = await api.get(status_url, { headers })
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
      //console.log('>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>><<<')
      localStorage.removeItem('erp_auth_token')
      if (error?.response?.status === 401 || error?.response?.status === 403) {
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