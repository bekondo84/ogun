import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { Toaster } from 'sonner'
import './App.css'
import LoginPage from './components/pages/security/LoginPage'
import AppsPage from './components/pages/plugins/AppsPage'
import PluginFormPage from './components/pages/plugins/PluginFormPage'
import SetupWelcomePage from './components/pages/platform/SetupWelcomePage'
import { useOdooModal } from './components/widgets/notification/useOdooModal'
import { setGlobalModal } from './utils/modalService'
import { useErpStore } from './lib/useErpStore'
import { api } from "@/lib/api";
import ogunLogoImage from '@/assets/ogun.png'
import SetupWizardPage from './components/pages/platform/SetupWizardPage'

function AppRoutes({ erpTemplate, platformState, refreshPlatformState }) {
  const navigate = useNavigate()
  const showAppsPage = ['NAV_PLUGIN_001', 'NAV_PLUGIN_002'].includes(erpTemplate)

  const { isInitialized, isAuthenticated, serverVersion } = platformState

  // 1. Si le serveur n'est pas encore initialisé -> verrouille sur SetupWelcomePage
  if (!isInitialized) {
    return (
      <Routes>
        <Route
          path="/setup"
          element={
            <SetupWelcomePage
              serverVersion={serverVersion}
              serverStatus="ready"
              onStartSetup={() => {
                // Navigue vers ton assistant d'initialisation ou déclenche le wizard
                navigate('/setup/wizard')
              }}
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
        {/* Route optionnelle pour les étapes suivantes du wizard d'initialisation */}
        {/* <Route path="/setup/wizard" element={<SetupWizardPage onComplete={refreshPlatformState} />} /> */}
        <Route path="*" element={<Navigate to="/setup" replace />} />
      </Routes>
    )
  }

  // 2. Serveur initialisé, mais utilisateur non connecté -> verrouille sur LoginPage
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<LoginPage onLoginSuccess={refreshPlatformState} />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  // 3. Serveur initialisé ET utilisateur authentifié -> accès aux plugins
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/apps" replace />} />
      <Route path="/login" element={<Navigate to="/apps" replace />} />
      <Route path="/setup/*" element={<Navigate to="/apps" replace />} />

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

      {/* Fallback vers /apps pour toute URL inconnue */}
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

  // Appel au web service d'état de la plateforme (init + session)
  const checkPlatformStatus = async () => {
    try {
      // Remplace l'endpoint par celui de ton backend (ex: /api/system/status ou /platform/status)
      const response = await api.get('/api/public/platform/status')
      const data = response?.data || {}
      console.log('------------------------------------ '+JSON.stringify(data))
      setPlatformState({
        isInitialized: Boolean(data.initialized ?? data.isInitialized),
        isAuthenticated: Boolean(data.authenticated ?? data.isAuthenticated),
        serverVersion: data.serverVersion || '1.0.0',
      })
    } catch (error) {
      // En cas de 401/403, la plateforme est initialisée mais la session est expirée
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

  useEffect(() => {
    console.log('setupWelcomePage.useEffect --------------')
    checkPlatformStatus()
  }, [])

  // Écran de transition pendant la vérification initiale du serveur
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
        />
      </BrowserRouter>
      {ModalElement}
    </>
  )
}

export default App