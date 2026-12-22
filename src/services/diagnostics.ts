import type {
  ChannelData,
  ChannelStatsSummary,
  ChannelVideo,
  DiagnosticItem,
  ManualVideoMetrics,
} from '../types'
import { formatDuration } from './youtubeApi'

export function mergeManualMetrics(
  videos: ChannelVideo[],
  manualMetrics: Record<string, ManualVideoMetrics>
): ChannelVideo[] {
  return videos.map((v) => {
    const override = manualMetrics[v.id]
    if (!override) return v
    return {
      ...v,
      ctr: override.ctr !== undefined ? override.ctr : v.ctr,
      retention: override.retention !== undefined ? override.retention : v.retention,
    }
  })
}

export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

export function computeChannelStats(channel: ChannelData): ChannelStatsSummary {
  const videos = channel.videos
  if (videos.length === 0) {
    return {
      avgViews: 0,
      medianViews: 0,
      engagementRate: 0,
      uploadsPerMonth: 0,
      avgDurationSeconds: 0,
      avgCtr: null,
      avgRetention: null,
      outlierCount: 0,
      studioMetricsCount: 0,
      growthScore: 40,
    }
  }

  const viewsArr = videos.map((v) => v.views)
  const totalViews = viewsArr.reduce((sum, v) => sum + v, 0)
  const avgViews = totalViews / videos.length
  const medianViews = computeMedian(viewsArr)

  const totalInteractions = videos.reduce((sum, v) => sum + v.likes + v.comments, 0)
  const engagementRate = totalViews > 0 ? (totalInteractions / totalViews) * 100 : 0

  const timestamps = videos.map((v) => new Date(v.publishedAt).getTime()).sort((a, b) => a - b)
  const spanDays =
    timestamps.length >= 2
      ? Math.max(7, (timestamps[timestamps.length - 1] - timestamps[0]) / (1000 * 60 * 60 * 24))
      : 30
  const uploadsPerMonth = Number(((videos.length / spanDays) * 30).toFixed(1))

  const avgDurationSeconds =
    videos.reduce((sum, v) => sum + v.durationSeconds, 0) / videos.length

  const ctrVideos = videos.filter((v) => typeof v.ctr === 'number')
  const retVideos = videos.filter((v) => typeof v.retention === 'number')
  const avgCtr =
    ctrVideos.length > 0
      ? ctrVideos.reduce((s, v) => s + (v.ctr as number), 0) / ctrVideos.length
      : null
  const avgRetention =
    retVideos.length > 0
      ? retVideos.reduce((s, v) => s + (v.retention as number), 0) / retVideos.length
      : null

  const outlierCount = videos.filter((v) => medianViews > 0 && v.views >= medianViews * 1.8).length
  const studioMetricsCount = videos.filter(
    (v) => typeof v.ctr === 'number' || typeof v.retention === 'number'
  ).length

  // Growth Score (0–100) weighted for beginners
  let score = 45
  if (uploadsPerMonth >= 4) score += 16
  else if (uploadsPerMonth >= 2) score += 10
  else score += 4

  if (engagementRate >= 5) score += 15
  else if (engagementRate >= 3) score += 10
  else if (engagementRate >= 1.5) score += 5

  if (avgCtr !== null) {
    if (avgCtr >= 7) score += 12
    else if (avgCtr >= 4.5) score += 8
    else score += 2
  } else {
    score += 5
  }

  if (avgRetention !== null) {
    if (avgRetention >= 50) score += 12
    else if (avgRetention >= 38) score += 8
    else score += 2
  } else {
    score += 5
  }

  return {
    avgViews: Math.round(avgViews),
    medianViews: Math.round(medianViews),
    engagementRate: Number(engagementRate.toFixed(2)),
    uploadsPerMonth,
    avgDurationSeconds: Math.round(avgDurationSeconds),
    avgCtr: avgCtr !== null ? Number(avgCtr.toFixed(1)) : null,
    avgRetention: avgRetention !== null ? Number(avgRetention.toFixed(1)) : null,
    outlierCount,
    studioMetricsCount,
    growthScore: Math.min(100, Math.max(15, Math.round(score))),
  }
}

export function buildDiagnostics(
  channel: ChannelData,
  stats: ChannelStatsSummary
): DiagnosticItem[] {
  const items: DiagnosticItem[] = []

  // 1. CTR Diagnostic
  if (stats.avgCtr !== null) {
    if (stats.avgCtr < 4.5) {
      items.push({
        id: 'ctr-low',
        severity: 'critical',
        metricLabel: 'CTR moyen',
        metricValue: `${stats.avgCtr}%`,
        title: 'Vos titres et miniatures freinent vos clics',
        explanation:
          'Sous 4,5 % de CTR, l’algorithme teste moins vos vidéos. Travailler un angle de curiosité net et une miniature lisible à 3 mots max peut doubler vos vues.',
        actionLabel: 'Générer de meilleurs titres',
        actionTarget: 'ideas',
        actionPreset: 'titre',
      })
    } else if (stats.avgCtr < 7) {
      items.push({
        id: 'ctr-mid',
        severity: 'warning',
        metricLabel: 'CTR moyen',
        metricValue: `${stats.avgCtr}%`,
        title: 'CTR correct, gros potentiel de percée',
        explanation:
          'Entre 4,5 % et 7 %, vos sujets intéressent mais manquent parfois de tension. Testez des contrastes forts et des promesses chiffrées.',
        actionLabel: 'Optimiser mes prochains titres',
        actionTarget: 'ideas',
      })
    } else {
      items.push({
        id: 'ctr-good',
        severity: 'good',
        metricLabel: 'CTR moyen',
        metricValue: `${stats.avgCtr}%`,
        title: 'Excellent pouvoir d’attraction au clic',
        explanation:
          'Votre couple titre + miniature surperforme la moyenne des débutants. Dupliquez les angles de vos meilleures vidéos.',
        actionLabel: 'Créer des idées similaires',
        actionTarget: 'ideas',
      })
    }
  } else {
    items.push({
      id: 'ctr-missing',
      severity: 'info',
      metricLabel: 'CTR Studio',
      metricValue: 'À saisir',
      title: 'Ajoutez votre CTR pour un diagnostic complet',
      explanation:
        'La YouTube Data API v3 ne fournit pas les données privées de YouTube Studio. Saisissez le CTR de 1 à 3 vidéos pour débloquer l’analyse croisée.',
      actionLabel: 'Ouvrir les idées de titres',
      actionTarget: 'ideas',
    })
  }

  // 2. Retention Diagnostic
  if (stats.avgRetention !== null) {
    if (stats.avgRetention < 38) {
      items.push({
        id: 'ret-low',
        severity: 'critical',
        metricLabel: 'Rétention moy.',
        metricValue: `${stats.avgRetention}%`,
        title: 'Chute d’audience probable dans les 30 premières secondes',
        explanation:
          'Une rétention inférieure à 38 % signale un hook trop lent ou un rythme trop linéaire. Ajoutez une promesse dès la seconde 3 et un changement visuel toutes les 6 à 8 secondes.',
        actionLabel: 'Structurer un script rétention',
        actionTarget: 'scripts',
      })
    } else if (stats.avgRetention < 50) {
      items.push({
        id: 'ret-mid',
        severity: 'warning',
        metricLabel: 'Rétention moy.',
        metricValue: `${stats.avgRetention}%`,
        title: 'Rétention solide, passez au palier viral',
        explanation:
          'Insérez des boucles ouvertes (« open loops ») avant chaque transition et supprimez les intros inutiles pour dépasser les 50 %.',
        actionLabel: 'Améliorer mes scripts',
        actionTarget: 'scripts',
      })
    } else {
      items.push({
        id: 'ret-good',
        severity: 'good',
        metricLabel: 'Rétention moy.',
        metricValue: `${stats.avgRetention}%`,
        title: 'Rétention digne d’une vidéo poussée par l’algo',
        explanation:
          'Vos spectateurs restent accrochés ! Si les vues plafonnent encore, concentrez vos efforts sur le CTR (titre & idée) plutôt que sur le montage.',
        actionLabel: 'Chercher une idée virale',
        actionTarget: 'ideas',
      })
    }
  }

  // 3. Regularity Diagnostic
  if (stats.uploadsPerMonth < 2) {
    items.push({
      id: 'reg-low',
      severity: 'warning',
      metricLabel: 'Régularité',
      metricValue: `${stats.uploadsPerMonth}/mois`,
      title: 'Rythme de publication insuffisant pour l’effet boule de neige',
      explanation:
        'En dessous de 2 vidéos/mois, il est difficile de tester vite ce qui plaît. Visez 1 vidéo longue par semaine (ou 3 Shorts) grâce à des scripts pré-structurés.',
      actionLabel: 'Préparer un script rapide',
      actionTarget: 'scripts',
    })
  } else {
    items.push({
      id: 'reg-good',
      severity: 'good',
      metricLabel: 'Régularité',
      metricValue: `${stats.uploadsPerMonth}/mois`,
      title: 'Excellente constance de publication',
      explanation: `Vous publiez environ ${stats.uploadsPerMonth} vidéos/mois (durée moy. ${formatDuration(
        stats.avgDurationSeconds
      )}). L’algorithme dispose de suffisamment de signaux pour apprendre votre audience.`,
      actionLabel: 'Garder l’avance avec 1 script',
      actionTarget: 'scripts',
    })
  }

  // 4. Engagement / Outlier insight
  if (stats.outlierCount > 0) {
    const topVideo = [...channel.videos].sort((a, b) => b.views - a.views)[0]
    items.push({
      id: 'outlier-found',
      severity: 'good',
      metricLabel: 'Outliers',
      metricValue: `${stats.outlierCount} vidéo${stats.outlierCount > 1 ? 's' : ''}`,
      title: 'Vous tenez déjà un format gagnant à dupliquer',
      explanation: topVideo
        ? `« ${topVideo.title} » dépasse fortement votre médiane (${Math.round(
            topVideo.views / Math.max(1, stats.medianViews)
          )}×). Créez une suite ou un angle jumeau dès cette semaine.`
        : 'Certaines vidéos surperforment largement votre moyenne : répliquez leur structure.',
      actionLabel: 'Décliner cet angle viral',
      actionTarget: 'ideas',
    })
  } else if (stats.engagementRate < 2.2) {
    items.push({
      id: 'eng-low',
      severity: 'warning',
      metricLabel: 'Engagement',
      metricValue: `${stats.engagementRate}%`,
      title: 'Peu d’interactions (likes / commentaires)',
      explanation:
        'Posez une question clivante ou précise dans votre vidéo (ex. « Équipe A ou B ? ») plutôt qu’un simple « n’oubliez pas de liker ».',
      actionLabel: 'Travailler mes CTA scriptés',
      actionTarget: 'scripts',
    })
  }

  return items
}
