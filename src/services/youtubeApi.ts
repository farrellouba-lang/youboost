import type { ChannelData, ChannelVideo } from '../types'

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3'

export class YouTubeApiError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'YouTubeApiError'
    this.status = status
  }
}

/**
 * Parse ISO 8601 duration (e.g. PT12M34S, PT45S, PT1H2M10S) into seconds.
 */
export function parseIsoDuration(iso: string | undefined): number {
  if (!iso) return 0
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0
  const hours = Number(match[1] || 0)
  const minutes = Number(match[2] || 0)
  const seconds = Number(match[3] || 0)
  return hours * 3600 + minutes * 60 + seconds
}

interface ParsedIdentifier {
  type: 'handle' | 'id' | 'username' | 'search'
  value: string
}

/**
 * Accepts:
 * - UCxxxxxxxxxxxxxxxxxxxxxx
 * - @handle
 * - https://www.youtube.com/@handle
 * - https://www.youtube.com/channel/UC...
 * - https://www.youtube.com/c/Name or /user/Name
 * - Plain channel name search query
 */
export function parseChannelInput(raw: string): ParsedIdentifier {
  const input = raw.trim()
  if (!input) {
    throw new YouTubeApiError('Veuillez saisir un @handle, une URL YouTube ou un ID de chaîne.')
  }

  // Direct channel ID
  if (/^UC[\w-]{20,24}$/.test(input)) {
    return { type: 'id', value: input }
  }

  // Direct @handle
  if (input.startsWith('@')) {
    return { type: 'handle', value: input.replace(/\s+/g, '') }
  }

  // URL forms
  try {
    if (input.includes('youtube.com') || input.includes('youtu.be')) {
      const normalized = input.startsWith('http') ? input : `https://${input}`
      const url = new URL(normalized)
      const pathParts = url.pathname.split('/').filter(Boolean)

      if (pathParts[0]?.startsWith('@')) {
        return { type: 'handle', value: decodeURIComponent(pathParts[0]) }
      }
      if (pathParts[0] === 'channel' && pathParts[1]) {
        return { type: 'id', value: pathParts[1] }
      }
      if (pathParts[0] === 'user' && pathParts[1]) {
        return { type: 'username', value: decodeURIComponent(pathParts[1]) }
      }
      if (pathParts[0] === 'c' && pathParts[1]) {
        return { type: 'search', value: decodeURIComponent(pathParts[1]) }
      }
    }
  } catch {
    // Fallback to search query
  }

  return { type: 'search', value: input }
}

async function fetchJson<T>(url: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new YouTubeApiError(
      'Impossible de contacter l’API YouTube. Vérifiez votre connexion internet.'
    )
  }

  if (!response.ok) {
    let detail = ''
    try {
      const body = await response.json()
      detail = body?.error?.message || ''
    } catch {
      // ignore
    }

    if (response.status === 400 && detail.toLowerCase().includes('api key')) {
      throw new YouTubeApiError('Clé YouTube Data API v3 invalide. Vérifiez-la dans les Réglages.', 400)
    }
    if (response.status === 403) {
      throw new YouTubeApiError(
        detail.toLowerCase().includes('quota')
          ? 'Quota quotidien de votre clé YouTube API atteint. Réessayez demain ou utilisez une autre clé.'
          : 'Accès refusé par YouTube API (vérifiez que « YouTube Data API v3 » est bien activée et sans restriction bloquante).',
        403
      )
    }
    throw new YouTubeApiError(detail || `Erreur YouTube API (${response.status})`, response.status)
  }

  return response.json() as Promise<T>
}

interface YtChannelListResponse {
  items?: Array<{
    id: string
    snippet?: {
      title?: string
      customUrl?: string
      description?: string
      thumbnails?: {
        high?: { url?: string }
        medium?: { url?: string }
        default?: { url?: string }
      }
    }
    statistics?: {
      subscriberCount?: string
      viewCount?: string
      videoCount?: string
    }
    contentDetails?: {
      relatedPlaylists?: {
        uploads?: string
      }
    }
  }>
}

interface YtSearchResponse {
  items?: Array<{
    id?: { channelId?: string }
  }>
}

interface YtPlaylistItemsResponse {
  items?: Array<{
    contentDetails?: { videoId?: string }
  }>
}

interface YtVideosResponse {
  items?: Array<{
    id: string
    snippet?: {
      title?: string
      publishedAt?: string
      thumbnails?: {
        maxres?: { url?: string }
        high?: { url?: string }
        medium?: { url?: string }
      }
    }
    statistics?: {
      viewCount?: string
      likeCount?: string
      commentCount?: string
    }
    contentDetails?: {
      duration?: string
    }
  }>
}

export async function fetchYouTubeChannelData(
  channelInput: string,
  apiKey: string,
  maxVideos = 15
): Promise<ChannelData> {
  const cleanKey = apiKey.trim()
  if (!cleanKey) {
    throw new YouTubeApiError('Aucune clé YouTube Data API v3 configurée.')
  }

  const parsed = parseChannelInput(channelInput)
  let channelUrl = ''

  if (parsed.type === 'id') {
    channelUrl = `${YT_API_BASE}/channels?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
      parsed.value
    )}&key=${encodeURIComponent(cleanKey)}`
  } else if (parsed.type === 'handle') {
    channelUrl = `${YT_API_BASE}/channels?part=snippet,statistics,contentDetails&forHandle=${encodeURIComponent(
      parsed.value
    )}&key=${encodeURIComponent(cleanKey)}`
  } else if (parsed.type === 'username') {
    channelUrl = `${YT_API_BASE}/channels?part=snippet,statistics,contentDetails&forUsername=${encodeURIComponent(
      parsed.value
    )}&key=${encodeURIComponent(cleanKey)}`
  } else {
    const searchUrl = `${YT_API_BASE}/search?part=snippet&type=channel&maxResults=1&q=${encodeURIComponent(
      parsed.value
    )}&key=${encodeURIComponent(cleanKey)}`
    const searchData = await fetchJson<YtSearchResponse>(searchUrl)
    const foundId = searchData.items?.[0]?.id?.channelId
    if (!foundId) {
      throw new YouTubeApiError(`Aucune chaîne trouvée pour « ${parsed.value} ». Essayez avec son @handle exact.`)
    }
    channelUrl = `${YT_API_BASE}/channels?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
      foundId
    )}&key=${encodeURIComponent(cleanKey)}`
  }

  const channelRes = await fetchJson<YtChannelListResponse>(channelUrl)
  const item = channelRes.items?.[0]
  if (!item) {
    throw new YouTubeApiError('Chaîne introuvable. Vérifiez le @handle, l’URL ou l’ID saisi.')
  }

  const uploadsPlaylistId = item.contentDetails?.relatedPlaylists?.uploads
  let videos: ChannelVideo[] = []

  if (uploadsPlaylistId) {
    const playlistUrl = `${YT_API_BASE}/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(
      uploadsPlaylistId
    )}&maxResults=${Math.min(maxVideos, 25)}&key=${encodeURIComponent(cleanKey)}`
    const playlistRes = await fetchJson<YtPlaylistItemsResponse>(playlistUrl)
    const videoIds = (playlistRes.items || [])
      .map((entry) => entry.contentDetails?.videoId)
      .filter((id): id is string => Boolean(id))

    if (videoIds.length > 0) {
      const videosUrl = `${YT_API_BASE}/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
        videoIds.join(',')
      )}&key=${encodeURIComponent(cleanKey)}`
      const videosRes = await fetchJson<YtVideosResponse>(videosUrl)
      videos = (videosRes.items || [])
        .map((vid): ChannelVideo => {
          const durationSeconds = parseIsoDuration(vid.contentDetails?.duration)
          return {
            id: vid.id,
            title: vid.snippet?.title || 'Sans titre',
            publishedAt: vid.snippet?.publishedAt || new Date().toISOString(),
            thumbnail:
              vid.snippet?.thumbnails?.high?.url ||
              vid.snippet?.thumbnails?.medium?.url ||
              '/images/demo-studio.jpg',
            views: Number(vid.statistics?.viewCount || 0),
            likes: Number(vid.statistics?.likeCount || 0),
            comments: Number(vid.statistics?.commentCount || 0),
            durationSeconds,
            isShort: durationSeconds > 0 && durationSeconds <= 62,
          }
        })
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    }
  }

  return {
    id: item.id,
    title: item.snippet?.title || 'Chaîne YouTube',
    handle: item.snippet?.customUrl || `@${(item.snippet?.title || 'chaine').toLowerCase().replace(/\s+/g, '')}`,
    description: item.snippet?.description || '',
    avatar:
      item.snippet?.thumbnails?.medium?.url ||
      item.snippet?.thumbnails?.default?.url ||
      '/images/demo-studio.jpg',
    subscriberCount: Number(item.statistics?.subscriberCount || 0),
    viewCount: Number(item.statistics?.viewCount || 0),
    videoCount: Number(item.statistics?.videoCount || 0),
    source: 'youtube-api',
    fetchedAt: new Date().toISOString(),
    videos,
  }
}

export function formatCompactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace('.0', '')}k`
  return Math.round(n).toString()
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatRelativeDate(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
  if (days === 0) return "Aujourd'hui"
  if (days === 1) return 'Hier'
  if (days < 7) return `Il y a ${days} j`
  if (days < 30) return `Il y a ${Math.floor(days / 7)} sem.`
  if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`
  return `Il y a ${Math.floor(days / 365)} an(s)`
}
