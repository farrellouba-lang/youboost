import type { CreatorMode, ScriptBlock, VideoFormat, VideoScript, ViralIdea } from '../types'

export function createScriptFromIdea(idea: ViralIdea, selectedTitle?: string): VideoScript {
  const isFaceless = idea.mode === 'faceless'
  const isShort = idea.format === 'short'
  const title = selectedTitle || idea.titles[0]?.title || idea.topic

  const blocks: ScriptBlock[] = isShort
    ? [
        {
          id: `b-${Date.now()}-1`,
          type: 'hook',
          label: 'Hook instantané (0–3s)',
          targetTime: '0:00 – 0:03',
          spokenText: idea.hook.shock0to3s,
          visualCue: isFaceless
            ? 'Plan B-roll fort + sous-titre central gras dès la frame 1'
            : 'Plan serré dynamique, contact visuel direct, aucun bonjour',
          patternInterrupt: 'Coupe franche + SFX whoosh court',
        },
        {
          id: `b-${Date.now()}-2`,
          type: 'promise',
          label: 'Tension / Promesse (3–12s)',
          targetTime: '0:03 – 0:12',
          spokenText: idea.hook.promise3to15s,
          visualCue: isFaceless
            ? '2 coupes visuelles rapides + mots clés en ambre'
            : 'Zoom progressif subtil + encadré texte minimal',
          patternInterrupt: 'Changement de plan toutes les 2,5 secondes',
        },
        {
          id: `b-${Date.now()}-3`,
          type: 'point',
          label: 'Cœur de la valeur (12–40s)',
          targetTime: '0:12 – 0:40',
          spokenText: `${idea.hook.openLoop15to30s}\n\nDéveloppez ici 2 à 3 phrases courtes et percutantes sur « ${idea.topic} ». Supprimez tout mot inutile.`,
          visualCue: isFaceless
            ? 'Schéma minimal / capture / footage cinéma rythmé'
            : 'Démonstration directe facecam + insert écran',
          patternInterrupt: 'Effet sonore pop sur chaque chiffre clé',
        },
        {
          id: `b-${Date.now()}-4`,
          type: 'cta',
          label: 'Chute & Boucle (40–55s)',
          targetTime: '0:40 – 0:55',
          spokenText:
            'Enregistrez ce Short pour ne pas l’oublier — et regardez ma vidéo longue épinglée pour copier la méthode complète.',
          visualCue: 'Dernière phrase qui boucle naturellement vers le début',
          patternInterrupt: 'Arrêt net sans silence final',
        },
      ]
    : [
        {
          id: `b-${Date.now()}-1`,
          type: 'hook',
          label: 'Hook choc (0–30s)',
          targetTime: '0:00 – 0:30',
          spokenText: `${idea.hook.shock0to3s}\n\n${idea.hook.promise3to15s}`,
          visualCue: isFaceless
            ? `Voix off posée + montage rapide de 3 plans sombres liés à « ${idea.topic} »`
            : `Plan serré énergétique, zéro intro « salut tout le monde », preuve visuelle immédiate`,
          patternInterrupt: 'SFX discret + mot clé choc à l’écran avant la seconde 4',
        },
        {
          id: `b-${Date.now()}-2`,
          type: 'promise',
          label: 'Boucle ouverte & Enjeu',
          targetTime: '0:30 – 1:00',
          spokenText: idea.hook.openLoop15to30s,
          visualCue: isFaceless
            ? 'Timeline animée 1 → 2 → 3 avec accent corail/ambre'
            : 'Plan moyen + affichage clair du bénéfice final',
          patternInterrupt: 'Transition musicale rythmée',
        },
        {
          id: `b-${Date.now()}-3`,
          type: 'point',
          label: 'Point clé #1 — Le problème racine',
          targetTime: '1:00 – 2:45',
          spokenText: `Commencez par montrer pourquoi la majorité échoue sur « ${idea.topic} » avec un exemple concret ou un chiffre parlant.`,
          visualCue: isFaceless
            ? 'B-roll contextuel renouvelé toutes les 5 secondes + graphique épuré'
            : 'Facecam alterné avec capture d’écran / exemple réel',
          patternInterrupt: 'Coupe franche + texte contrasté « Erreur #1 »',
        },
        {
          id: `b-${Date.now()}-4`,
          type: 'point',
          label: 'Point clé #2 — La méthode actionnable',
          targetTime: '2:45 – 5:00',
          spokenText: `Détaillez la solution en 2 ou 3 sous-étapes simples à copier dès aujourd’hui. Terminez par une phrase qui annonce la révélation finale.`,
          visualCue: isFaceless
            ? 'Cartes numérotées + voix off claire + sous-titres clés'
            : 'Démonstration facecam + incrustation checklist',
          patternInterrupt: 'Changement de cadrage / zoom + SFX pop léger',
        },
        {
          id: `b-${Date.now()}-5`,
          type: 'climax',
          label: 'Climax / Pépite finale',
          targetTime: '5:00 – 6:15',
          spokenText: `Fermez enfin la boucle ouverte en début de vidéo : partagez l’astuce contre-intuitive ou le résultat final le plus fort.`,
          visualCue: isFaceless
            ? 'Plan lent plus cinématographique, musique qui respire'
            : 'Ralentissement léger du débit pour ancrer la phrase clé',
          patternInterrupt: 'Micro-silence de 1 seconde avant la révélation',
        },
        {
          id: `b-${Date.now()}-6`,
          type: 'cta',
          label: 'CTA stratégique (Session Time)',
          targetTime: '6:15 – 6:45',
          spokenText: `Maintenant que vous maîtrisez « ${idea.topic} », passez à l’étape suivante : cliquez sur cette vidéo qui complète exactement ce que vous venez de voir.`,
          visualCue: 'Carte de fin claire vers une seule vidéo recommandée',
          patternInterrupt: 'Enchaînement direct sans dire « merci d’avoir regardé »',
        },
      ]

  return {
    id: `script-${Date.now()}`,
    title,
    mode: idea.mode,
    format: idea.format,
    niche: idea.niche,
    blocks,
    updatedAt: new Date().toISOString(),
    sourceIdeaId: idea.id,
  }
}

export function createBlankTemplate(mode: CreatorMode, format: VideoFormat): VideoScript {
  const isFaceless = mode === 'faceless'
  const dummyIdea: ViralIdea = {
    id: 'blank',
    topic: 'votre sujet principal',
    niche: isFaceless ? 'Faceless / Storytelling' : 'Polyvalent',
    mode,
    format,
    goal: 'croissance',
    angle: 'Nouveau script',
    viralScore: 85,
    titles: [{ style: 'Curiosité', title: format === 'short' ? 'Nouveau Short viral' : 'Nouvelle vidéo YouTube', score: 85 }],
    hook: {
      shock0to3s:
        format === 'short'
          ? 'Écrivez ici votre phrase choc de 8 à 12 mots maximum.'
          : 'Écrivez ici la tension immédiate qui prouve au spectateur qu’il est au bon endroit.',
      promise3to15s: 'Annoncez exactement le bénéfice concret que le spectateur va obtenir.',
      openLoop15to30s: 'Ouvrez une question ou promettez une pépite finale pour verrouiller la rétention.',
    },
    thumbnailIdea: '',
    retentionTriggers: [],
    createdAt: new Date().toISOString(),
  }
  return createScriptFromIdea(dummyIdea, format === 'short' ? 'Nouveau Short Youboost' : 'Nouveau Script Youboost')
}

export interface ScriptRetentionAudit {
  score: number
  wordCount: number
  estimatedSeconds: number
  checks: Array<{ label: string; ok: boolean; tip: string }>
}

export function auditScriptRetention(script: VideoScript): ScriptRetentionAudit {
  const fullText = script.blocks.map((b) => b.spokenText.trim()).join(' ')
  const words = fullText ? fullText.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length
  // Average French creator speaking rate: ~145 words/minute (faster for Shorts: ~165 wpm)
  const wpm = script.format === 'short' ? 165 : 145
  const estimatedSeconds = Math.round((wordCount / wpm) * 60)

  const hookBlock = script.blocks.find((b) => b.type === 'hook')
  const hookWords = hookBlock?.spokenText.trim().split(/\s+/).filter(Boolean).length || 0
  const hasCta = script.blocks.some((b) => b.type === 'cta' && b.spokenText.trim().length > 20)
  const hasNoBoringIntro = !/(bonjour tout le monde|salut tout le monde|bienvenue sur ma chaîne)/i.test(
    hookBlock?.spokenText || ''
  )
  const interruptsFilled = script.blocks.filter((b) => b.patternInterrupt.trim().length > 5).length
  const visualCuesFilled = script.blocks.filter((b) => b.visualCue.trim().length > 5).length

  const checks = [
    {
      label: 'Hook sans intro « salut / bienvenue »',
      ok: hasNoBoringIntro && hookWords > 6,
      tip: 'Éliminez les politesses du début et démarrez sur la tension.',
    },
    {
      label: script.format === 'short' ? 'Hook ultra court (≤ 22 mots)' : 'Hook dense et calibré (25–85 mots)',
      ok: script.format === 'short' ? hookWords > 4 && hookWords <= 24 : hookWords >= 22 && hookWords <= 95,
      tip:
        script.format === 'short'
          ? 'Un hook de Short doit passer en moins de 3 secondes.'
          : 'Visez 20 à 30 secondes pour lancer la promesse sans traîner.',
    },
    {
      label: `Rythme visuel défini (${visualCuesFilled}/${script.blocks.length} blocs)`,
      ok: visualCuesFilled >= Math.max(2, script.blocks.length - 1),
      tip:
        script.mode === 'faceless'
          ? 'En faceless, notez un B-roll / visuel fort pour chaque bloc.'
          : 'Notez vos changements de cadrage ou incrustations d’écran.',
    },
    {
      label: `Ruptures de rythme / pattern interrupts (${interruptsFilled}/${script.blocks.length})`,
      ok: interruptsFilled >= Math.max(2, Math.floor(script.blocks.length * 0.7)),
      tip: 'Ajoutez un zoom, un SFX ou un texte choc pour réveiller l’attention.',
    },
    {
      label: 'CTA orienté vidéo suivante',
      ok: hasCta,
      tip: 'Prolongez la session sur votre chaîne plutôt que de conclure par « merci ».',
    },
  ]

  const passed = checks.filter((c) => c.ok).length
  const score = Math.round(35 + (passed / checks.length) * 63)

  return {
    score,
    wordCount,
    estimatedSeconds,
    checks,
  }
}

export function scriptToMarkdown(script: VideoScript): string {
  const header = `# ${script.title}\n\n- **Mode** : ${
    script.mode === 'faceless' ? 'Chaîne Faceless (Voix off)' : 'Créateur Polyvalent'
  }\n- **Format** : ${script.format === 'short' ? 'YouTube Short' : 'Vidéo longue'}\n- **Niche** : ${
    script.niche
  }\n\n---\n\n`
  const body = script.blocks
    .map(
      (b) =>
        `## ${b.label} (${b.targetTime})\n\n**Texte à dire :**\n${b.spokenText}\n\n- *Visuel / ${
          script.mode === 'faceless' ? 'B-roll' : 'Cadrage'
        }* : ${b.visualCue || '—'}\n- *Pattern interrupt* : ${b.patternInterrupt || '—'}\n`
    )
    .join('\n')
  return header + body
}
