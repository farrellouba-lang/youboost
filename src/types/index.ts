export type AppTab = 'dashboard' | 'ideas' | 'scripts'

export type CreatorMode = 'polyvalent' | 'faceless'

export type VideoFormat = 'long' | 'short'

export type GrowthGoal = 'croissance' | 'autorite' | 'monetisation'

export interface ChannelVideo {
  id: string
  title: string
  publishedAt: string
  thumbnail: string
  views: number
  likes: number
  comments: number
  durationSeconds: number
  isShort: boolean
  /** Private YouTube Studio metrics (entered manually or provided in demo mode) */
  ctr?: number
  retention?: number
}

export interface ChannelData {
  id: string
  title: string
  handle: string
  description: string
  avatar: string
  subscriberCount: number
  viewCount: number
  videoCount: number
  source: 'demo' | 'youtube-api'
  modeHint?: CreatorMode
  fetchedAt: string
  videos: ChannelVideo[]
}

export interface ManualVideoMetrics {
  ctr?: number
  retention?: number
}

export interface TitleVariant {
  style: 'Curiosité' | 'Chiffre & Preuve' | 'Contraste / Erreur'
  title: string
  score: number
}

export interface HookSequence {
  shock0to3s: string
  promise3to15s: string
  openLoop15to30s: string
}

export interface ViralIdea {
  id: string
  topic: string
  niche: string
  mode: CreatorMode
  format: VideoFormat
  goal: GrowthGoal
  angle: string
  viralScore: number
  titles: TitleVariant[]
  hook: HookSequence
  thumbnailIdea: string
  retentionTriggers: string[]
  createdAt: string
  saved?: boolean
}

export type ScriptBlockType =
  | 'hook'
  | 'promise'
  | 'point'
  | 'climax'
  | 'cta'

export interface ScriptBlock {
  id: string
  type: ScriptBlockType
  label: string
  targetTime: string
  spokenText: string
  visualCue: string
  patternInterrupt: string
}

export interface VideoScript {
  id: string
  title: string
  mode: CreatorMode
  format: VideoFormat
  niche: string
  blocks: ScriptBlock[]
  updatedAt: string
  sourceIdeaId?: string
}

export interface DiagnosticItem {
  id: string
  severity: 'critical' | 'warning' | 'good' | 'info'
  metricLabel: string
  metricValue: string
  title: string
  explanation: string
  actionLabel: string
  actionTarget: AppTab
  actionPreset?: string
}

export interface ChannelStatsSummary {
  avgViews: number
  medianViews: number
  engagementRate: number
  uploadsPerMonth: number
  avgDurationSeconds: number
  avgCtr: number | null
  avgRetention: number | null
  outlierCount: number
  studioMetricsCount: number
  growthScore: number
}

export interface AppSettings {
  youtubeApiKey: string
  defaultMode: CreatorMode
  activeChannelId: string
  savedChannelIds: string[]
}
