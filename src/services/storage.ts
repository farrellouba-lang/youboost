import type {
  AppSettings,
  ChannelData,
  ManualVideoMetrics,
  VideoScript,
  ViralIdea,
} from '../types'

const KEYS = {
  settings: 'youboost_settings_v1',
  savedIdeas: 'youboost_saved_ideas_v1',
  savedScripts: 'youboost_saved_scripts_v1',
  manualMetrics: 'youboost_manual_metrics_v1',
  cachedChannels: 'youboost_cached_channels_v1',
} as const

export const DEFAULT_SETTINGS: AppSettings = {
  youtubeApiKey: '',
  defaultMode: 'polyvalent',
  activeChannelId: 'demo-polyvalent',
  savedChannelIds: [],
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...safeRead<Partial<AppSettings>>(KEYS.settings, {}) }
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings)
}

export function loadSavedIdeas(): ViralIdea[] {
  return safeRead<ViralIdea[]>(KEYS.savedIdeas, [])
}

export function saveIdeas(ideas: ViralIdea[]): void {
  safeWrite(KEYS.savedIdeas, ideas)
}

export function loadSavedScripts(seed: VideoScript[]): VideoScript[] {
  const stored = safeRead<VideoScript[] | null>(KEYS.savedScripts, null)
  if (!stored || stored.length === 0) return seed
  return stored
}

export function saveScripts(scripts: VideoScript[]): void {
  safeWrite(KEYS.savedScripts, scripts)
}

export function loadManualMetrics(): Record<string, ManualVideoMetrics> {
  return safeRead<Record<string, ManualVideoMetrics>>(KEYS.manualMetrics, {})
}

export function saveManualMetrics(metrics: Record<string, ManualVideoMetrics>): void {
  safeWrite(KEYS.manualMetrics, metrics)
}

export function loadCachedChannels(): ChannelData[] {
  return safeRead<ChannelData[]>(KEYS.cachedChannels, [])
}

export function saveCachedChannels(channels: ChannelData[]): void {
  safeWrite(KEYS.cachedChannels, channels)
}

export function clearAllYouboostData(): void {
  Object.values(KEYS).forEach((k) => {
    try {
      window.localStorage.removeItem(k)
    } catch {
      // ignore
    }
  })
}
