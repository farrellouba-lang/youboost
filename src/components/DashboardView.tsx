import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Info,
  KeyRound,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DEMO_CHANNELS } from '../data/demoData'
import { buildDiagnostics, computeChannelStats } from '../services/diagnostics'
import { formatCompactNumber, formatDuration, formatRelativeDate } from '../services/youtubeApi'
import type { AppTab, ChannelData, ChannelVideo, ManualVideoMetrics } from '../types'

interface DashboardViewProps {
  channel: ChannelData
  onNavigate: (tab: AppTab, presetTopic?: string) => void
  onOpenSettings: () => void
  onSelectChannel: (channelId: string) => void
  onUpdateManualMetric: (videoId: string, metrics: ManualVideoMetrics) => void
}

export function DashboardView({
  channel,
  onNavigate,
  onOpenSettings,
  onSelectChannel,
  onUpdateManualMetric,
}: DashboardViewProps) {
  const [chartTab, setChartTab] = useState<'views' | 'matrix'>('views')
  const [editingVideo, setEditingVideo] = useState<ChannelVideo | null>(null)
  const [ctrDraft, setCtrDraft] = useState('')
  const [retDraft, setRetDraft] = useState('')

  const stats = useMemo(() => computeChannelStats(channel), [channel])
  const diagnostics = useMemo(() => buildDiagnostics(channel, stats), [channel, stats])

  const viewsChartData = useMemo(() => {
    return [...channel.videos]
      .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
      .map((v, idx) => ({
        name: `V${idx + 1}`,
        shortTitle: v.title.length > 34 ? `${v.title.slice(0, 34)}…` : v.title,
        views: v.views,
        isOutlier: stats.medianViews > 0 && v.views >= stats.medianViews * 1.8,
        ctr: v.ctr ?? null,
        retention: v.retention ?? null,
      }))
  }, [channel.videos, stats.medianViews])

  const openMetricEditor = (video: ChannelVideo) => {
    setEditingVideo(video)
    setCtrDraft(video.ctr !== undefined ? String(video.ctr) : '')
    setRetDraft(video.retention !== undefined ? String(video.retention) : '')
  }

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingVideo) return
    const ctrVal = ctrDraft.trim() !== '' ? Number(ctrDraft.replace(',', '.')) : undefined
    const retVal = retDraft.trim() !== '' ? Number(retDraft.replace(',', '.')) : undefined
    onUpdateManualMetric(editingVideo.id, {
      ctr: ctrVal !== undefined && !Number.isNaN(ctrVal) ? Math.min(100, Math.max(0, ctrVal)) : undefined,
      retention:
        retVal !== undefined && !Number.isNaN(retVal) ? Math.min(100, Math.max(0, retVal)) : undefined,
    })
    setEditingVideo(null)
  }

  const scoreColor =
    stats.growthScore >= 78
      ? 'text-[#10B981]'
      : stats.growthScore >= 58
        ? 'text-[#FFB020]'
        : 'text-[#FF4D58]'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Channel Hero Summary */}
      <section className="studio-hero-sheen p-5 lg:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={channel.avatar}
              alt={channel.title}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-1 ring-white/15 shrink-0 bg-[#1B1F2B]"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white truncate">
                  {channel.title}
                </h1>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    channel.source === 'youtube-api'
                      ? 'bg-[#10B981]/[0.14] text-[#34D399]'
                      : 'bg-[#FFB020]/[0.14] text-[#FFB020]'
                  }`}
                >
                  {channel.source === 'youtube-api' ? 'API Live' : 'Mode Démo'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#8B92A5] mt-1 font-mono-num">
                {channel.handle} · {formatCompactNumber(channel.viewCount)} vues totales ·{' '}
                {channel.videoCount} vidéos
              </p>
            </div>
          </div>

          {/* Growth Score */}
          <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/[0.07]">
            <div className="sm:text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7387]">
                Score Youboost
              </div>
              <div className="flex items-baseline sm:justify-end gap-1 mt-0.5">
                <span className={`font-display font-bold text-3xl leading-none font-mono-num ${scoreColor}`}>
                  {stats.growthScore}
                </span>
                <span className="text-xs text-[#6C7387] font-mono-num">/100</span>
              </div>
            </div>
            <button
              id="hero-connect-api-btn"
              type="button"
              onClick={onOpenSettings}
              className="btn-primary px-3.5 py-2.5 text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{channel.source === 'demo' ? 'Connecter ma chaîne' : 'Gérer API'}</span>
            </button>
          </div>
        </div>

        {/* Quick demo switcher strip when in demo mode */}
        {channel.source === 'demo' && (
          <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs text-[#8B92A5]">
              Aperçu démo actif. Essayez une autre chaîne ou branchez votre clé YouTube Data API v3 :
            </span>
            <div className="flex items-center gap-1.5">
              {DEMO_CHANNELS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectChannel(d.id)}
                  className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    d.id === channel.id
                      ? 'bg-white/[0.1] border-white/[0.2] text-white'
                      : 'bg-transparent border-white/[0.08] text-[#8B92A5] hover:text-white'
                  }`}
                >
                  {d.modeHint === 'faceless' ? 'Démo Faceless' : 'Démo Polyvalente'}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Primary KPI Grid */}
      <section aria-label="Indicateurs clés" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiTile
          icon={<Users className="w-4 h-4 text-[#FF4D58]" />}
          label="Abonnés"
          value={formatCompactNumber(channel.subscriberCount)}
          sub={`Engagement ${stats.engagementRate}%`}
        />
        <KpiTile
          icon={<TrendingUp className="w-4 h-4 text-[#FFB020]" />}
          label="CTR moyen"
          value={stats.avgCtr !== null ? `${stats.avgCtr}%` : '—'}
          sub={stats.avgCtr !== null ? 'Cible débutant : > 6 %' : 'Saisir depuis Studio'}
          highlight={
            stats.avgCtr === null
              ? undefined
              : stats.avgCtr >= 6.5
                ? 'good'
                : stats.avgCtr < 4.5
                  ? 'bad'
                  : 'warn'
          }
        />
        <KpiTile
          icon={<Clock className="w-4 h-4 text-[#38BDF8]" />}
          label="Rétention moy."
          value={stats.avgRetention !== null ? `${stats.avgRetention}%` : '—'}
          sub={stats.avgRetention !== null ? 'Cible débutant : > 48 %' : 'Saisir depuis Studio'}
          highlight={
            stats.avgRetention === null
              ? undefined
              : stats.avgRetention >= 48
                ? 'good'
                : stats.avgRetention < 38
                  ? 'bad'
                  : 'warn'
          }
        />
        <KpiTile
          icon={<Video className="w-4 h-4 text-[#10B981]" />}
          label="Régularité"
          value={`${stats.uploadsPerMonth}/mois`}
          sub={`Médiane : ${formatCompactNumber(stats.medianViews)} vues`}
          highlight={stats.uploadsPerMonth >= 3 ? 'good' : stats.uploadsPerMonth < 2 ? 'warn' : undefined}
        />
      </section>

      {/* Chart + Actionable Diagnostic */}
      <div className="grid lg:grid-cols-5 gap-5">
        {/* Chart Card */}
        <section className="studio-card p-5 lg:col-span-3 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#FF4D58] shrink-0" />
                <span>Performance des vidéos récentes</span>
              </h2>
              <p className="text-xs text-[#8B92A5] mt-0.5">
                {chartTab === 'views'
                  ? `Ligne pointillée = médiane (${formatCompactNumber(stats.medianViews)} vues) · Rouge = outlier viral`
                  : 'Comparez votre CTR (%) et rétention (%) sur chaque vidéo'}
              </p>
            </div>
            <div className="flex p-1 rounded-lg bg-[#0E1017] border border-white/[0.07] shrink-0">
              <button
                id="chart-tab-views"
                type="button"
                onClick={() => setChartTab('views')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  chartTab === 'views' ? 'bg-[#222634] text-white' : 'text-[#8B92A5]'
                }`}
              >
                Vues
              </button>
              <button
                id="chart-tab-matrix"
                type="button"
                onClick={() => setChartTab('matrix')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  chartTab === 'matrix' ? 'bg-[#222634] text-white' : 'text-[#8B92A5]'
                }`}
              >
                CTR / Rét.
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartTab === 'views' ? (
                <BarChart data={viewsChartData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#6C7387"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#6C7387"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCompactNumber(v)}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#141722',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F4F5F8',
                    }}
                    formatter={(val: unknown) => [`${formatCompactNumber(Number(val))} vues`, 'Vues']}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.shortTitle || ''}
                  />
                  {stats.medianViews > 0 && (
                    <ReferenceLine
                      y={stats.medianViews}
                      stroke="#FFB020"
                      strokeDasharray="4 4"
                      strokeOpacity={0.65}
                    />
                  )}
                  <Bar dataKey="views" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {viewsChartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.isOutlier ? '#FF3B47' : '#2E3446'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <AreaChart data={viewsChartData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ctrGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFB020" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#FFB020" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF3B47" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#FF3B47" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" stroke="#6C7387" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6C7387" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141722',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F4F5F8',
                    }}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.shortTitle || ''}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention"
                    name="Rétention (%)"
                    stroke="#FF3B47"
                    strokeWidth={2}
                    fill="url(#retGrad)"
                    connectNulls
                  />
                  <Area
                    type="monotone"
                    dataKey="ctr"
                    name="CTR (%)"
                    stroke="#FFB020"
                    strokeWidth={2}
                    fill="url(#ctrGrad)"
                    connectNulls
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>

        {/* Intelligent Diagnostic Feed */}
        <section className="studio-card p-5 lg:col-span-2 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display font-semibold text-base text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFB020]" />
              Diagnostic de croissance
            </h2>
            <p className="text-xs text-[#8B92A5] mt-0.5">
              Actions prioritaires détectées sur vos chiffres
            </p>
          </div>

          <div className="space-y-3 flex-1">
            {diagnostics.map((item) => {
              const Icon =
                item.severity === 'good'
                  ? CheckCircle2
                  : item.severity === 'info'
                    ? Info
                    : AlertTriangle
              const badgeClass =
                item.severity === 'critical'
                  ? 'text-[#FF5A63] bg-[#FF3B47]/[0.12]'
                  : item.severity === 'warning'
                    ? 'text-[#FFB020] bg-[#FFB020]/[0.12]'
                    : item.severity === 'good'
                      ? 'text-[#10B981] bg-[#10B981]/[0.12]'
                      : 'text-[#38BDF8] bg-[#38BDF8]/[0.12]'

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#0E1017] border border-white/[0.06] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`p-1 rounded-md ${badgeClass}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-semibold text-white">{item.metricLabel}</span>
                    </div>
                    <span className={`text-[11px] font-mono-num font-semibold px-2 py-0.5 rounded-md ${badgeClass}`}>
                      {item.metricValue}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#F0F2F7] leading-snug">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-[#8B92A5] leading-relaxed">{item.explanation}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.actionTarget)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5D66] hover:text-[#FF8288] pt-0.5 cursor-pointer"
                  >
                    {item.actionLabel}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* Videos Table / Mobile Card List */}
      <section className="studio-card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display font-semibold text-base text-white">
              Dernières vidéos analysées ({channel.videos.length})
            </h2>
            <p className="text-xs text-[#8B92A5] mt-0.5">
              Appuyez sur <strong className="text-[#D2D6E2]">Studio CTR</strong> pour ajuster le CTR ou la rétention d’une vidéo depuis YouTube Studio.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {channel.videos.map((video) => {
            const isOutlier = stats.medianViews > 0 && video.views >= stats.medianViews * 1.8
            const mult =
              stats.medianViews > 0 ? (video.views / stats.medianViews).toFixed(1) : '1.0'
            return (
              <div
                key={video.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-[#0E1017] border border-white/[0.06] hover:border-white/[0.12] transition-colors"
              >
                {/* Thumbnail */}
                <div className="relative w-full sm:w-32 aspect-video rounded-lg overflow-hidden shrink-0 bg-[#1B1F2B]">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono-num font-semibold text-white">
                    {formatDuration(video.durationSeconds)}
                  </span>
                  {video.isShort && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#FF3B47] text-[9px] font-bold uppercase tracking-wider text-white">
                      Short
                    </span>
                  )}
                </div>

                {/* Meta */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug">
                      {video.title}
                    </h3>
                    {isOutlier && (
                      <span className="shrink-0 text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-[#FF3B47]/[0.16] text-[#FF5D66]">
                        {mult}×
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8B92A5] mt-1.5 font-mono-num">
                    <span className="text-[#E2E6F0] font-semibold">
                      {formatCompactNumber(video.views)} vues
                    </span>
                    <span>{formatCompactNumber(video.likes)} likes</span>
                    <span>{formatRelativeDate(video.publishedAt)}</span>
                  </div>
                </div>

                {/* Studio Metrics + Action */}
                <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/[0.06] shrink-0">
                  <div className="flex items-center gap-3 font-mono-num text-xs">
                    <div>
                      <span className="block text-[10px] uppercase text-[#6C7387]">CTR</span>
                      <span
                        className={
                          video.ctr === undefined
                            ? 'text-[#6C7387]'
                            : video.ctr >= 6.5
                              ? 'text-[#10B981] font-semibold'
                              : video.ctr < 4.5
                                ? 'text-[#FF5A63] font-semibold'
                                : 'text-[#FFB020] font-semibold'
                        }
                      >
                        {video.ctr !== undefined ? `${video.ctr}%` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-[#6C7387]">Rét.</span>
                      <span
                        className={
                          video.retention === undefined
                            ? 'text-[#6C7387]'
                            : video.retention >= 48
                              ? 'text-[#10B981] font-semibold'
                              : video.retention < 38
                                ? 'text-[#FF5A63] font-semibold'
                                : 'text-[#FFB020] font-semibold'
                        }
                      >
                        {video.retention !== undefined ? `${video.retention}%` : '—'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openMetricEditor(video)}
                    className="btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Studio CTR
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Edit Manual Studio Metrics Modal */}
      {editingVideo &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleSaveMetrics}
              className="w-full max-w-sm bg-[#12141C] border border-white/[0.12] rounded-2xl p-5 space-y-4 animate-fade-in"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-white">
                    Métriques YouTube Studio
                  </h3>
                  <p className="text-xs text-[#8B92A5] mt-1 line-clamp-2">{editingVideo.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-[#8B92A5] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#C1C6D4] mb-1.5">
                    CTR (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={ctrDraft}
                    onChange={(e) => setCtrDraft(e.target.value)}
                    placeholder="ex. 6.4"
                    className="studio-input w-full px-3 py-2.5 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#C1C6D4] mb-1.5">
                    Rétention (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={retDraft}
                    onChange={(e) => setRetDraft(e.target.value)}
                    placeholder="ex. 48.5"
                    className="studio-input w-full px-3 py-2.5 text-sm font-mono-num"
                  />
                </div>
              </div>

              <p className="text-[11px] text-[#6C7387] leading-relaxed">
                L’API publique YouTube ne donne pas accès aux métriques privées. Ces valeurs mettent immédiatement à jour votre score et votre diagnostic local.
              </p>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="btn-secondary px-4 py-2 text-xs cursor-pointer"
                >
                  Annuler
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-xs cursor-pointer">
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  )
}

function KpiTile({
  icon,
  label,
  value,
  sub,
  highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  highlight?: 'good' | 'warn' | 'bad'
}) {
  const valueClass =
    highlight === 'good'
      ? 'text-[#34D399]'
      : highlight === 'bad'
        ? 'text-[#FF5D66]'
        : highlight === 'warn'
          ? 'text-[#FFB020]'
          : 'text-white'

  return (
    <div className="studio-card p-4 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#8B92A5]">{label}</span>
        {icon}
      </div>
      <div>
        <div className={`font-display font-bold text-2xl sm:text-[26px] leading-none font-mono-num ${valueClass}`}>
          {value}
        </div>
        <div className="text-[11px] text-[#6C7387] mt-1.5 truncate">{sub}</div>
      </div>
    </div>
  )
}
