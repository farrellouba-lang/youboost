import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { DEMO_CHANNELS } from '../data/demoData'
import { fetchYouTubeChannelData, formatCompactNumber } from '../services/youtubeApi'
import type { ChannelData } from '../types'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  apiKey: string
  onSaveApiKey: (key: string) => void
  cachedChannels: ChannelData[]
  activeChannelId: string
  onSelectChannel: (channelId: string) => void
  onChannelConnected: (channel: ChannelData) => void
  onRemoveChannel: (channelId: string) => void
  onResetAll: () => void
}

export function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  cachedChannels,
  activeChannelId,
  onSelectChannel,
  onChannelConnected,
  onRemoveChannel,
  onResetAll,
}: SettingsModalProps) {
  const [keyInput, setKeyInput] = useState(apiKey)
  const [showKey, setShowKey] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const [channelInput, setChannelInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const handleSaveKey = () => {
    onSaveApiKey(keyInput.trim())
    setSuccessMsg(
      keyInput.trim()
        ? 'Clé API enregistrée localement dans votre navigateur.'
        : 'Clé API supprimée.'
    )
    setError(null)
    setTimeout(() => setSuccessMsg(null), 3500)
  }

  const handleConnectChannel = async (e: React.FormEvent) => {
    e.preventDefault()
    const effectiveKey = keyInput.trim() || apiKey.trim()
    if (!effectiveKey) {
      setError('Ajoutez d’abord votre clé YouTube Data API v3 ci-dessus.')
      return
    }
    setLoading(true)
    setError(null)
    setSuccessMsg(null)
    try {
      if (keyInput.trim() && keyInput.trim() !== apiKey) {
        onSaveApiKey(keyInput.trim())
      }
      const data = await fetchYouTubeChannelData(channelInput, effectiveKey)
      onChannelConnected(data)
      setChannelInput('')
      setSuccessMsg(`Chaîne « ${data.title} » connectée avec succès !`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la connexion à YouTube.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-[#11131B] border border-white/[0.1] rounded-t-2xl sm:rounded-2xl shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#11131B]/95 backdrop-blur border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF3B47]/[0.14] text-[#FF4D58] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 id="settings-modal-title" className="font-display font-bold text-base text-white">
                YouTube Data API & Chaînes
              </h2>
              <p className="text-xs text-[#8B92A5]">
                Stockage 100 % local sur votre appareil
              </p>
            </div>
          </div>
          <button
            id="btn-close-settings"
            type="button"
            onClick={onClose}
            aria-label="Fermer les réglages"
            className="p-2 rounded-lg text-[#8B92A5] hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Feedback banners */}
          {error && (
            <div className="p-3 rounded-xl bg-[#FF3B47]/[0.12] border border-[#FF3B47]/25 text-xs text-[#FF8B91] leading-relaxed">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-[#10B981]/[0.12] border border-[#10B981]/25 text-xs text-[#6EE7B7] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. API Key section */}
          <section className="space-y-3">
            <label htmlFor="yt-api-key-input" className="block text-sm font-semibold text-white">
              Clé YouTube Data API v3
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  id="yt-api-key-input"
                  type={showKey ? 'text' : 'password'}
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="studio-input w-full px-3.5 py-2.5 pr-10 text-sm font-mono-num"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6C7387] hover:text-white cursor-pointer"
                  aria-label="Afficher ou masquer la clé"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                id="btn-save-api-key"
                type="button"
                onClick={handleSaveKey}
                className="btn-secondary px-4 py-2.5 text-sm shrink-0 cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
            <p className="text-[11px] text-[#8B92A5] leading-relaxed">
              Votre clé n’est jamais envoyée vers un serveur tiers : elle appelle directement{' '}
              <span className="font-mono-num text-[#B5BAC9]">googleapis.com</span> depuis votre
              navigateur.
            </p>

            {/* Step by step guide */}
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="flex items-center gap-1.5 text-xs font-medium text-[#FFB020] hover:underline cursor-pointer"
            >
              {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              Comment obtenir une clé gratuite en 2 minutes ?
            </button>
            {showGuide && (
              <div className="p-3.5 rounded-xl bg-[#161923] border border-white/[0.06] space-y-2 text-xs text-[#C1C6D4] leading-relaxed">
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    Ouvrez{' '}
                    <a
                      href="https://console.cloud.google.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#38BDF8] inline-flex items-center gap-1 hover:underline"
                    >
                      Google Cloud Console <ExternalLink className="w-3 h-3" />
                    </a>{' '}
                    et créez un nouveau projet.
                  </li>
                  <li>
                    Dans <strong>API et services → Bibliothèque</strong>, activez{' '}
                    <strong>YouTube Data API v3</strong>.
                  </li>
                  <li>
                    Dans <strong>Identifiants → Créer des identifiants</strong>, cliquez sur{' '}
                    <strong>Clé API</strong>.
                  </li>
                  <li>Collez la clé obtenue ci-dessus puis ajoutez votre chaîne avec son @handle.</li>
                </ol>
              </div>
            )}
          </section>

          {/* 2. Add a live channel */}
          <section className="space-y-3 pt-4 border-t border-white/[0.07]">
            <label htmlFor="yt-channel-input" className="block text-sm font-semibold text-white">
              Connecter une vraie chaîne YouTube
            </label>
            <form onSubmit={handleConnectChannel} className="flex gap-2">
              <input
                id="yt-channel-input"
                type="text"
                value={channelInput}
                onChange={(e) => setChannelInput(e.target.value)}
                placeholder="@lehandle, URL ou ID (UC...)"
                className="studio-input flex-1 px-3.5 py-2.5 text-sm"
              />
              <button
                id="btn-connect-channel"
                type="submit"
                disabled={loading || !channelInput.trim()}
                className="btn-primary px-4 py-2.5 text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Analyser
              </button>
            </form>
          </section>

          {/* 3. Connected live channels */}
          {cachedChannels.length > 0 && (
            <section className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6C7387]">
                Chaînes connectées (API Live)
              </div>
              <div className="space-y-2">
                {cachedChannels.map((ch) => {
                  const selected = ch.id === activeChannelId
                  return (
                    <div
                      key={ch.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#FF3B47]/[0.08] border-[#FF3B47]/30'
                          : 'bg-[#161923] border-white/[0.06] hover:border-white/[0.14]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChannel(ch.id)
                          onClose()
                        }}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <img
                          src={ch.avatar}
                          alt={ch.title}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{ch.title}</div>
                          <div className="text-xs text-[#8B92A5] font-mono-num">
                            {ch.handle} · {formatCompactNumber(ch.subscriberCount)} abonnés
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveChannel(ch.id)}
                        className="p-2 rounded-lg text-[#6C7387] hover:text-[#FF4D58] hover:bg-white/[0.05] cursor-pointer"
                        title="Retirer cette chaîne"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* 4. Built-in Demo Channels */}
          <section className="space-y-2.5 pt-4 border-t border-white/[0.07]">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6C7387]">
              Chaînes Démo intégrées
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {DEMO_CHANNELS.map((demo) => {
                const selected = demo.id === activeChannelId
                return (
                  <button
                    key={demo.id}
                    id={`btn-select-${demo.id}`}
                    type="button"
                    onClick={() => {
                      onSelectChannel(demo.id)
                      onClose()
                    }}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#FFB020]/[0.09] border-[#FFB020]/35'
                        : 'bg-[#161923] border-white/[0.06] hover:border-white/[0.14]'
                    }`}
                  >
                    <img
                      src={demo.avatar}
                      alt={demo.title}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{demo.title}</div>
                      <div className="text-[11px] text-[#8B92A5] mt-0.5">
                        {demo.modeHint === 'faceless' ? 'Faceless · ' : 'Polyvalente · '}
                        {formatCompactNumber(demo.subscriberCount)} abo.
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 5. Reset */}
          <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#6C7387]">
              Réinitialiser toutes les données locales (idées, scripts, clé).
            </span>
            <button
              id="btn-reset-all"
              type="button"
              onClick={() => {
                onResetAll()
                setKeyInput('')
                setSuccessMsg('Données réinitialisées.')
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-[#A0A6B8] hover:text-[#FF4D58] shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
