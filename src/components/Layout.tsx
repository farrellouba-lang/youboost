import {
  Activity,
  Clapperboard,
  Download,
  Flame,
  RefreshCw,
  Settings,
  UserRound,
  VideoOff,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { AppTab, ChannelData, CreatorMode } from '../types'

interface LayoutProps {
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
  mode: CreatorMode
  onModeChange: (mode: CreatorMode) => void
  activeChannel: ChannelData
  onOpenSettings: () => void
  onRefreshChannel?: () => void
  isRefreshing?: boolean
  canInstallPwa: boolean
  onInstallPwa: () => void
  children: ReactNode
}

const NAV_ITEMS: Array<{ id: AppTab; label: string; shortLabel: string; icon: typeof Activity }> = [
  { id: 'dashboard', label: 'Diagnostic & Suivi', shortLabel: 'Suivi', icon: Activity },
  { id: 'ideas', label: 'Idées, Titres & Hooks', shortLabel: 'Idées', icon: Flame },
  { id: 'scripts', label: 'Constructeur Scripts', shortLabel: 'Scripts', icon: Clapperboard },
]

export function Layout({
  activeTab,
  onTabChange,
  mode,
  onModeChange,
  activeChannel,
  onOpenSettings,
  onRefreshChannel,
  isRefreshing,
  canInstallPwa,
  onInstallPwa,
  children,
}: LayoutProps) {
  const isLiveApi = activeChannel.source === 'youtube-api'

  return (
    <div className="min-h-screen bg-[#0B0C10] text-[#F4F5F8] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0E1017] border-r border-white/[0.07] p-4">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 py-2 mb-6">
          <img
            src="/pwa-192x192.png"
            alt="Youboost"
            className="w-9 h-9 rounded-xl object-cover ring-1 ring-white/10"
          />
          <div>
            <div className="font-display font-bold text-lg tracking-tight leading-none">
              You<span className="text-[#FF3B47]">boost</span>
            </div>
            <div className="text-[11px] text-[#6C7387] mt-1 font-medium">
              Studio Créateur PWA
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7387] px-2 mb-2">
            Mode de création
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#151821] border border-white/[0.06]">
            <button
              id="desktop-mode-polyvalent"
              type="button"
              onClick={() => onModeChange('polyvalent')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'polyvalent'
                  ? 'bg-[#222634] text-white'
                  : 'text-[#8B92A5] hover:text-white'
              }`}
            >
              <UserRound className="w-3.5 h-3.5" />
              Polyvalent
            </button>
            <button
              id="desktop-mode-faceless"
              type="button"
              onClick={() => onModeChange('faceless')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'faceless'
                  ? 'bg-[#2B2318] text-[#FFB020]'
                  : 'text-[#8B92A5] hover:text-white'
              }`}
            >
              <VideoOff className="w-3.5 h-3.5" />
              Faceless
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1" aria-label="Navigation principale">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7387] px-2 mb-2">
            Outils
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                id={`nav-desktop-${item.id}`}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-[#FF3B47]/[0.12] text-[#FF5D66] border border-[#FF3B47]/20'
                    : 'text-[#A0A6B8] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Active Channel Mini Card + Settings */}
        <div className="mt-auto space-y-2 pt-4 border-t border-white/[0.07]">
          {canInstallPwa && (
            <button
              id="btn-install-pwa-desktop"
              type="button"
              onClick={onInstallPwa}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#FFB020]/[0.12] text-[#FFB020] hover:bg-[#FFB020]/[0.18] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Installer l’app (PWA)
            </button>
          )}

          <button
            id="btn-desktop-channel-switch"
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#151821] hover:bg-[#1C202C] border border-white/[0.06] transition-colors text-left cursor-pointer"
          >
            <img
              src={activeChannel.avatar}
              alt={activeChannel.title}
              className="w-8 h-8 rounded-full object-cover shrink-0 bg-[#222634]"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">
                {activeChannel.title}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide ${
                    isLiveApi ? 'text-[#10B981]' : 'text-[#FFB020]'
                  }`}
                >
                  {isLiveApi ? 'API Live' : 'Mode Démo'}
                </span>
              </div>
            </div>
            <Settings className="w-4 h-4 text-[#6C7387] shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (compact on desktop, native header on mobile) */}
        <header className="sticky top-0 z-30 bg-[#0B0C10]/90 backdrop-blur-md border-b border-white/[0.07] pt-safe">
          <div className="max-w-5xl mx-auto px-4 lg:px-8 h-14 flex items-center justify-between gap-3">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <img
                src="/pwa-192x192.png"
                alt="Youboost"
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-white/10"
              />
              <span className="font-display font-bold text-base tracking-tight">
                You<span className="text-[#FF3B47]">boost</span>
              </span>
            </div>

            {/* Desktop Page Title */}
            <div className="hidden lg:flex items-center gap-2.5">
              <span className="text-sm font-medium text-[#A0A6B8]">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </span>
              <span className="text-white/15">•</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                  isLiveApi
                    ? 'bg-[#10B981]/[0.12] text-[#10B981]'
                    : 'bg-[#FFB020]/[0.12] text-[#FFB020]'
                }`}
              >
                {isLiveApi ? 'YouTube Data API connectée' : 'Données Démo actives'}
              </span>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Mobile mode toggle pill */}
              <button
                id="mobile-mode-toggle"
                type="button"
                onClick={() => onModeChange(mode === 'polyvalent' ? 'faceless' : 'polyvalent')}
                className={`lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  mode === 'faceless'
                    ? 'bg-[#2B2318] border-[#FFB020]/30 text-[#FFB020]'
                    : 'bg-[#151821] border-white/[0.08] text-[#D2D6E2]'
                }`}
                title="Basculer entre Polyvalent et Faceless"
              >
                {mode === 'faceless' ? (
                  <VideoOff className="w-3.5 h-3.5" />
                ) : (
                  <UserRound className="w-3.5 h-3.5" />
                )}
                <span>{mode === 'faceless' ? 'Faceless' : 'Classique'}</span>
              </button>

              {isLiveApi && onRefreshChannel && (
                <button
                  id="btn-refresh-channel"
                  type="button"
                  onClick={onRefreshChannel}
                  disabled={isRefreshing}
                  className="p-2 rounded-lg bg-[#151821] hover:bg-[#1E222E] border border-white/[0.08] text-[#A0A6B8] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  title="Actualiser les données YouTube"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
              )}

              {canInstallPwa && (
                <button
                  id="btn-install-pwa-mobile"
                  type="button"
                  onClick={onInstallPwa}
                  className="lg:hidden p-2 rounded-lg bg-[#FFB020]/[0.14] text-[#FFB020] border border-[#FFB020]/25 cursor-pointer"
                  title="Installer Youboost"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}

              <button
                id="btn-open-settings"
                type="button"
                onClick={onOpenSettings}
                aria-label="Ouvrir les réglages YouTube API"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151821] hover:bg-[#1E222E] border border-white/[0.08] text-xs font-medium text-[#E4E7F0] transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#A0A6B8]" />
                <span className="hidden sm:inline">YouTube API</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 lg:px-8 pt-5 pb-28 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0E1017]/95 backdrop-blur-lg border-t border-white/[0.08] pb-safe"
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                id={`nav-mobile-${item.id}`}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-[#FF4D58]' : 'text-[#7C8499]'
                }`}
              >
                <div
                  className={`flex items-center justify-center w-10 h-6 rounded-full transition-colors ${
                    active ? 'bg-[#FF3B47]/[0.14]' : ''
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[11px] font-medium leading-none">{item.shortLabel}</span>
              </button>
            )
          })}
          <button
            id="nav-mobile-settings"
            type="button"
            onClick={onOpenSettings}
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[#7C8499] hover:text-white transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-center w-10 h-6 rounded-full">
              <Settings className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[11px] font-medium leading-none">API</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
