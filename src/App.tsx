import { CheckCircle2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DashboardView } from './components/DashboardView'
import { IdeasView } from './components/IdeasView'
import { Layout } from './components/Layout'
import { ScriptsView } from './components/ScriptsView'
import { SettingsModal } from './components/SettingsModal'
import { DEMO_CHANNELS, SEED_SCRIPTS } from './data/demoData'
import { createScriptFromIdea } from './data/scriptTemplates'
import { mergeManualMetrics } from './services/diagnostics'
import {
  clearAllYouboostData,
  DEFAULT_SETTINGS,
  loadCachedChannels,
  loadManualMetrics,
  loadSavedIdeas,
  loadSavedScripts,
  loadSettings,
  saveCachedChannels,
  saveIdeas,
  saveManualMetrics,
  saveScripts,
  saveSettings,
} from './services/storage'
import { fetchYouTubeChannelData } from './services/youtubeApi'
import type {
  AppSettings,
  AppTab,
  ChannelData,
  CreatorMode,
  ManualVideoMetrics,
  VideoScript,
  ViralIdea,
} from './types'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [cachedChannels, setCachedChannels] = useState<ChannelData[]>(() => loadCachedChannels())
  const [savedIdeas, setSavedIdeas] = useState<ViralIdea[]>(() => loadSavedIdeas())
  const [scripts, setScripts] = useState<VideoScript[]>(() => loadSavedScripts(SEED_SCRIPTS))
  const [activeScriptId, setActiveScriptId] = useState<string>(
    () => loadSavedScripts(SEED_SCRIPTS)[0]?.id || ''
  )
  const [manualMetrics, setManualMetrics] = useState<Record<string, ManualVideoMetrics>>(() =>
    loadManualMetrics()
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  const notify = useCallback((msg: string) => {
    setToast(msg)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(t)
  }, [toast])

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstallPwa = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      notify('Youboost a été installé sur votre appareil !')
    }
    setInstallPrompt(null)
  }

  // Persist changes
  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => saveCachedChannels(cachedChannels), [cachedChannels])
  useEffect(() => saveIdeas(savedIdeas), [savedIdeas])
  useEffect(() => saveScripts(scripts), [scripts])
  useEffect(() => saveManualMetrics(manualMetrics), [manualMetrics])

  const allChannels = useMemo(() => [...cachedChannels, ...DEMO_CHANNELS], [cachedChannels])

  const activeChannel = useMemo<ChannelData>(() => {
    const found =
      allChannels.find((c) => c.id === settings.activeChannelId) || DEMO_CHANNELS[0]
    return {
      ...found,
      videos: mergeManualMetrics(found.videos, manualMetrics),
    }
  }, [allChannels, settings.activeChannelId, manualMetrics])

  const handleModeChange = (mode: CreatorMode) => {
    setSettings((prev) => ({ ...prev, defaultMode: mode }))
  }

  const handleSaveApiKey = (youtubeApiKey: string) => {
    setSettings((prev) => ({ ...prev, youtubeApiKey }))
  }

  const handleSelectChannel = (channelId: string) => {
    const target = allChannels.find((c) => c.id === channelId)
    setSettings((prev) => ({
      ...prev,
      activeChannelId: channelId,
      defaultMode: target?.modeHint || prev.defaultMode,
    }))
    if (target) {
      notify(`Chaîne active : ${target.title}`)
    }
  }

  const handleChannelConnected = (channel: ChannelData) => {
    setCachedChannels((prev) => [channel, ...prev.filter((c) => c.id !== channel.id)])
    setSettings((prev) => ({
      ...prev,
      activeChannelId: channel.id,
      savedChannelIds: Array.from(new Set([channel.id, ...prev.savedChannelIds])),
    }))
    setActiveTab('dashboard')
  }

  const handleRemoveChannel = (channelId: string) => {
    setCachedChannels((prev) => prev.filter((c) => c.id !== channelId))
    if (settings.activeChannelId === channelId) {
      setSettings((prev) => ({ ...prev, activeChannelId: DEMO_CHANNELS[0].id }))
    }
    notify('Chaîne retirée.')
  }

  const handleRefreshChannel = async () => {
    if (activeChannel.source !== 'youtube-api' || !settings.youtubeApiKey) return
    setIsRefreshing(true)
    try {
      const updated = await fetchYouTubeChannelData(activeChannel.id, settings.youtubeApiKey)
      setCachedChannels((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      notify('Données YouTube actualisées.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur d’actualisation.')
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleUpdateManualMetric = (videoId: string, metrics: ManualVideoMetrics) => {
    setManualMetrics((prev) => ({
      ...prev,
      [videoId]: { ...prev[videoId], ...metrics },
    }))
    notify('Métriques YouTube Studio mises à jour.')
  }

  const handleToggleSaveIdea = (idea: ViralIdea) => {
    setSavedIdeas((prev) => {
      const exists = prev.some((i) => i.id === idea.id)
      if (exists) {
        notify('Idée retirée des favoris.')
        return prev.filter((i) => i.id !== idea.id)
      }
      notify('Idée sauvegardée !')
      return [{ ...idea, saved: true }, ...prev]
    })
  }

  const handleDeleteSavedIdea = (ideaId: string) => {
    setSavedIdeas((prev) => prev.filter((i) => i.id !== ideaId))
    notify('Idée supprimée.')
  }

  const handleSendToScript = (idea: ViralIdea, selectedTitle?: string) => {
    const newScript = createScriptFromIdea(idea, selectedTitle)
    setScripts((prev) => [newScript, ...prev])
    setActiveScriptId(newScript.id)
    setActiveTab('scripts')
    notify('Script structuré créé depuis votre idée !')
  }

  const handleCreateScript = (script: VideoScript) => {
    setScripts((prev) => [script, ...prev])
    setActiveScriptId(script.id)
  }

  const handleUpdateScript = (updated: VideoScript) => {
    setScripts((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
  }

  const handleDeleteScript = (id: string) => {
    setScripts((prev) => {
      const remaining = prev.filter((s) => s.id !== id)
      if (activeScriptId === id) {
        setActiveScriptId(remaining[0]?.id || '')
      }
      return remaining
    })
    notify('Script supprimé.')
  }

  const handleResetAll = () => {
    clearAllYouboostData()
    setSettings(DEFAULT_SETTINGS)
    setCachedChannels([])
    setSavedIdeas([])
    setScripts(SEED_SCRIPTS)
    setActiveScriptId(SEED_SCRIPTS[0].id)
    setManualMetrics({})
    notify('Toutes les données locales ont été réinitialisées.')
  }

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      mode={settings.defaultMode}
      onModeChange={handleModeChange}
      activeChannel={activeChannel}
      onOpenSettings={() => setSettingsOpen(true)}
      onRefreshChannel={handleRefreshChannel}
      isRefreshing={isRefreshing}
      canInstallPwa={Boolean(installPrompt)}
      onInstallPwa={handleInstallPwa}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          channel={activeChannel}
          onNavigate={(tab) => setActiveTab(tab)}
          onOpenSettings={() => setSettingsOpen(true)}
          onSelectChannel={handleSelectChannel}
          onUpdateManualMetric={handleUpdateManualMetric}
        />
      )}

      {activeTab === 'ideas' && (
        <IdeasView
          mode={settings.defaultMode}
          onModeChange={handleModeChange}
          savedIdeas={savedIdeas}
          onToggleSaveIdea={handleToggleSaveIdea}
          onDeleteSavedIdea={handleDeleteSavedIdea}
          onSendToScript={handleSendToScript}
          onNotify={notify}
        />
      )}

      {activeTab === 'scripts' && (
        <ScriptsView
          scripts={scripts}
          activeScriptId={activeScriptId}
          mode={settings.defaultMode}
          onSelectScript={setActiveScriptId}
          onCreateScript={handleCreateScript}
          onUpdateScript={handleUpdateScript}
          onDeleteScript={handleDeleteScript}
          onNotify={notify}
        />
      )}

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={settings.youtubeApiKey}
        onSaveApiKey={handleSaveApiKey}
        cachedChannels={cachedChannels}
        activeChannelId={activeChannel.id}
        onSelectChannel={handleSelectChannel}
        onChannelConnected={handleChannelConnected}
        onRemoveChannel={handleRemoveChannel}
        onResetAll={handleResetAll}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-xl bg-[#191C26] border border-white/[0.14] shadow-xl flex items-center gap-2 text-xs font-medium text-white animate-fade-in whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </Layout>
  )
}

export default App
