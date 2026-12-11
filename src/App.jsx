import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom"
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

function AppRoutes({ erpTemplate, platformState, refreshPlatformState, onLoginSuccess }) {
  const navigate = useNavigate()
  const showAppsPage = ['NAV_PLUGIN_001', 'NAV_PLUGIN_002'].includes(erpTemplate)
  const hasToken = Boolean(localStorage.getItem('erp_auth_token'))
  const { isInitialized, isAuthenticated, serverVersion } = platformState

  console.log('----m---------initialized : ' + isInitialized + ' ---------- isAuthenticated: ' + isAuthenticated)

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

  // 2. Serveur initialisé, utilisateur non authentifié ou jeton absent -> /login
  if (!isAuthenticated || !hasToken) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<LoginPage onLoginSuccess={onLoginSuccess} />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  // 3. Serveur initialisé ET utilisateur authentifié -> accès aux plugins
  return (
    <Routes>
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
      const effectiveToken = passedToken
      const status_url = effectiveToken
        ? '/api/secured/platform/status'
        : '/api/public/platform/status'

      const response = await api.get(status_url)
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