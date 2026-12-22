import type { CreatorMode, GrowthGoal, VideoFormat, ViralIdea } from '../types'

export const NICHE_SUGGESTIONS = [
  'Création YouTube',
  'Tech & IA',
  'Finance personnelle',
  'Business & Entrepreneuriat',
  'Productivité & Discipline',
  'Gaming',
  'Sport & Fitness',
  'Histoires & Documentaires',
  'Cuisine rapide',
  'Développement personnel',
]

interface IdeaTemplate {
  angle: string
  scoreBase: number
  titles: {
    curiosity: (topic: string, niche: string) => string
    number: (topic: string, niche: string) => string
    contrast: (topic: string, niche: string) => string
  }
  hook: {
    shock: (topic: string, isFaceless: boolean, isShort: boolean) => string
    promise: (topic: string, isFaceless: boolean, isShort: boolean) => string
    openLoop: (topic: string, isFaceless: boolean, isShort: boolean) => string
  }
  thumbnail: (topic: string, isFaceless: boolean) => string
  triggers: string[]
}

const TEMPLATES_BY_GOAL: Record<GrowthGoal, IdeaTemplate[]> = {
  croissance: [
    {
      angle: 'Erreur invisible qui bloque les résultats',
      scoreBase: 91,
      titles: {
        curiosity: (t) => `La vraie raison pour laquelle « ${t} » vous bloque encore`,
        number: (t) => `5 erreurs sur « ${t} » qui vous coûtent 80 % de vos résultats`,
        contrast: (t) => `Oubliez les vieux conseils pour « ${t} » (faites plutôt ça)`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Arrêtez tout si vous faites encore ${t} de cette façon.`
            : faceless
              ? `90 % des débutants qui se lancent dans ${t} commettent la même erreur dès le premier jour — et personne ne leur dit.`
              : `Si vous essayez de réussir avec ${t} mais que rien ne décolle, regardez bien ce que vous faites probablement sans vous en rendre compte.`,
        promise: (t, _f, short) =>
          short
            ? `En 30 secondes, je vous montre le réglage qui change tout sur ${t}.`
            : `Dans cette vidéo, vous allez voir comment corriger ${t} étape par étape pour obtenir des résultats visibles beaucoup plus vite.`,
        openLoop: (t, faceless, short) =>
          short
            ? `Et le point numéro 3 est celui qui fait exploser le résultat.`
            : faceless
              ? `Restez bien jusqu’au point numéro 4 : c’est le levier contre-intuitif qui a tout renversé dans les études de cas sur ${t}.`
              : `Gardez bien en tête la 3e étape, parce que sans elle, même un excellent travail sur ${t} passe complètement inaperçu.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Fond anthracite très sombre + objet symbolique lié à ${t} coupé en deux (avant / après) + 2 mots max en jaune ambre : « FAUX ! » ou « L’ERREUR »`
          : `Portrait expressif dubitatif à gauche + preuve visuelle barrée d’une croix rouge sur ${t} à droite + 3 mots max ultra lisibles sur mobile.`,
      triggers: [
        'Contraste fort dans les 3 premières secondes',
        'Preuve ou exemple concret avant 1:00',
        'Boucle ouverte vers le point final',
      ],
    },
    {
      angle: 'Défi / Expérience réelle chiffrée',
      scoreBase: 89,
      titles: {
        curiosity: (t) => `J’ai testé ${t} pendant 30 jours… personne ne s’attendait à ça`,
        number: (t) => `30 jours de ${t} : voici les vrais chiffres (sans filtre)`,
        contrast: (t) => `${t} pour débutant vs pro : le choc en résultats réels`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Voici ce qui arrive vraiment après 30 jours de ${t}.`
            : faceless
              ? `Voici le graphique exact après 30 jours à appliquer ${t} tous les matins — et la chute au jour 14 a failli tout arrêter.`
              : `Au début, je pensais que ${t} était largement exagéré. Puis j’ai testé sérieusement pendant 30 jours et les résultats m’ont bluffé.`,
        promise: (t, _f, short) =>
          short
            ? `Je vous donne la vérité brute en 3 chiffres.`
            : `Je vais vous partager ce qui a réellement marché, ce qui a été une perte de temps totale, et comment répliquer uniquement les 20 % qui paient sur ${t}.`,
        openLoop: (_t, _f, short) =>
          short
            ? `Attendez de voir la courbe du dernier jour.`
            : `Mais le plus surprenant n’est pas le résultat final : c’est le changement imprévu survenu à la semaine 3.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Courbe ascendante rouge & or façon dashboard épuré + étiquette « JOUR 1 → 30 » + icône sobre évoquant ${t}.`
          : `Visage surpris / concentré + flèche rouge reliant un résultat faible à un résultat fort sur ${t}. Texte : « 30 JOURS ».`,
      triggers: [
        'Raconter un obstacle réel pour garder la tension',
        'Afficher un compteur de progression (Jour 1, 7, 14, 30)',
        'Chiffre final gardé pour le dernier quart de vidéo',
      ],
    },
    {
      angle: 'Raccourci « Débutant à Pro » sans budget',
      scoreBase: 86,
      titles: {
        curiosity: (t) => `Comment démarrer ${t} en partant de zéro (la méthode oubliée)`,
        number: (t) => `${t} : 3 étapes simples pour obtenir vos premiers résultats en 7 jours`,
        contrast: (t) => `Oubliez les conseils complexes : voici la version simple de ${t}`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Vous n’avez besoin de presque rien pour maîtriser ${t}.`
            : faceless
              ? `Tout le monde vous fait croire que ${t} demande des mois d’apprentissage. En réalité, 3 leviers suffisent pour faire mieux que 80 % des débutants.`
              : `Si je devais repartir totalement de zéro aujourd’hui avec ${t}, je supprimerais 90 % des conseils que l’on entend partout.`,
        promise: (t, _f, short) =>
          short
            ? `Copiez ce plan en 3 lignes dès aujourd’hui.`
            : `Dans les prochaines minutes, je vous donne un plan d’action concret et minimaliste pour passer à l’action sur ${t} dès ce soir.`,
        openLoop: (t, _f, short) =>
          short
            ? `La 3e étape est gratuite et presque personne ne l’utilise.`
            : `Et si vous appliquez l’astuce bonus à la fin, vous allez diviser votre temps d’apprentissage sur ${t} par deux.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Escalier minimaliste noir & corail allant de « 0 » à « PRO » autour de ${t}, zéro texte superflu.`
          : `Comparaison split-screen minimaliste : bureau encombré (complexe) vs solution simple sur ${t}. Texte : « DE 0 À PRO ».`,
      triggers: [
        'Structure numérotée ultra claire (1 → 2 → 3)',
        'Récapitulatif visuel rapide entre chaque étape',
        'CTA vers une vidéo complémentaire immédiate',
      ],
    },
  ],
  autorite: [
    {
      angle: 'Décryptage / Étude de cas approfondie',
      scoreBase: 88,
      titles: {
        curiosity: (t) => `Comment les meilleurs dominent secrètement ${t}`,
        number: (t) => `J’ai analysé 10 cas sur ${t} : voici le point commun caché`,
        contrast: (t) => `Ce que les experts de ${t} ne disent jamais aux débutants`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Les top créateurs sur ${t} jouent avec une règle invisible.`
            : faceless
              ? `Derrière les plus grands succès en ${t}, il existe un schéma silencieux qui revient presque à chaque fois.`
              : `J’ai passé plusieurs heures à décortiquer les meilleurs acteurs de ${t}. Et honnêtement, ce n’est pas le talent qui fait la différence.`,
        promise: (t, _f, short) =>
          short
            ? `Voici la mécanique exacte en une minute.`
            : `On va démonter cette mécanique ensemble pour que vous puissiez l’adapter immédiatement à votre propre approche de ${t}.`,
        openLoop: (_t, _f, short) =>
          short
            ? `Le dernier détail explique 70 % de la réussite.`
            : `C’est surtout le dernier critère — totalement invisible au premier regard — qui crée l’écart définitif.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Style documentaire sobre : image architecturale ou dossier confidentiel avec surlignage corail sur le concept de ${t}.`
          : `Fond sombre propre, gros plan sérieux + schéma minimal annoté d’une flèche rouge sur ${t}. Texte : « LE SECRET ».`,
      triggers: [
        'Annoncer un volume d’analyse crédible (ex. 10 cas étudiés)',
        'Schémas ou annotations rapides pour matérialiser les idées',
        'Conclusion synthétique mémorable',
      ],
    },
    {
      angle: 'Prise de position / Mythe démonté',
      scoreBase: 90,
      titles: {
        curiosity: (t) => `Pourquoi tout le monde a tort à propos de ${t}`,
        number: (t) => `3 mythes sur ${t} qui vous font perdre un temps fou`,
        contrast: (t) => `La vérité impopulaire sur ${t} en 2026`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Le pire conseil qu’on vous ait donné sur ${t}, c’est celui-là.`
            : faceless
              ? `Si vous suivez encore la règle classique sur ${t}, vous travaillez littéralement contre vos propres intérêts.`
              : `Je vais sans doute me faire quelques critiques avec cette vidéo, mais il faut arrêter de répéter ce mythe sur ${t}.`,
        promise: (t, _f, short) =>
          short
            ? `Je vous prouve pourquoi en 40 secondes.`
            : `Voici les faits concrets, pourquoi ce conseil fonctionnait avant mais plus aujourd’hui, et ce qui le remplace dans ${t}.`,
        openLoop: (_t, _f, short) =>
          short
            ? `La vraie alternative est beaucoup plus simple.`
            : `Et restez pour le 3e mythe, parce que c’est probablement celui qui explique votre frustration actuelle.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Slogan ultra-court « MENSONGE ? » ou « STOP » en blanc gras sur fond noir charbon avec accent rouge sur ${t}.`
          : `Geste stop / regard franc caméra + idée populaire barrée d’un trait rouge vif sur ${t}.`,
      triggers: [
        'Polarisation intelligente (génère des commentaires)',
        'Arguments factuels et structurés',
        'Question finale clivante en commentaire',
      ],
    },
  ],
  monetisation: [
    {
      angle: 'Rentabilité & Stratégie à fort levier',
      scoreBase: 92,
      titles: {
        curiosity: (t) => `Comment transformer ${t} en vrai levier de revenus`,
        number: (t) => `3 modèles simples pour monétiser ${t} même avec une petite audience`,
        contrast: (t) => `Vous n’avez pas besoin de 100k vues sur ${t} (voici pourquoi)`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `1 000 bonnes vues sur ${t} valent mieux que 50 000 vues au hasard.`
            : faceless
              ? `Deux chaînes sur ${t} peuvent faire exactement le même nombre de vues — et l’une gagne dix fois plus que l’autre.`
              : `On pense tous qu’il faut des centaines de milliers d’abonnés pour vivre de ${t}. C’est complètement faux, si vous choisissez le bon angle.`,
        promise: (t, _f, short) =>
          short
            ? `Je vous explique le modèle le plus rentable dès aujourd’hui.`
            : `Dans cette vidéo, je vous montre comment positionner vos sujets autour de ${t} pour attirer une audience qualifiée et créer de vrais revenus.`,
        openLoop: (_t, _f, short) =>
          short
            ? `Le 3e levier est celui que les petits créateurs ignorent.`
            : `Et ne manquez pas le 3e levier : c’est celui qui fonctionne même en partant d’une chaîne débutante.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Palette noir / or ambre : contraste « 1 000 vs 100 000 » minimaliste illustrant la valeur cachée de ${t}.`
          : `Fond sombre sobre + étiquette chiffrée contrastée en vert émeraude sur ${t}. Texte : « PETITE CHAÎNE ».`,
      triggers: [
        'Comparaison visuelle claire entre deux scénarios',
        'Exemples concrets de conversion ou de positionnement',
        'Enchaînement naturel vers une ressource ou vidéo suivante',
      ],
    },
    {
      angle: 'Outils & Système qui fait gagner du temps',
      scoreBase: 87,
      titles: {
        curiosity: (t) => `Le système exact qui me fait gagner 10h/semaine sur ${t}`,
        number: (t) => `4 outils indispensables pour automatiser ${t} en 2026`,
        contrast: (t) => `Ne faites plus ${t} à la main : laissez ce système bosser`,
      },
      hook: {
        shock: (t, faceless, short) =>
          short
            ? `Si vous faites encore ${t} manuellement, vous perdez 5h par semaine.`
            : faceless
              ? `Pendant que la majorité s’épuise sur des tâches répétitives liées à ${t}, une minorité produit deux fois plus vite grâce à un système en 4 briques.`
              : `J’ai failli abandonner ${t} tellement ça me prenait de temps. Puis j’ai mis en place ce flux de travail ultra simple.`,
        promise: (t, _f, short) =>
          short
            ? `Voici mon combo d’outils en moins d’une minute.`
            : `Je vous montre mon organisation complète, écran par écran, pour automatiser ${t} sans perdre en qualité.`,
        openLoop: (_t, _f, short) =>
          short
            ? `Le dernier outil est gratuit et bluffant.`
            : `Et le dernier maillon de la chaîne est 100 % gratuit — il remplace à lui seul deux abonnements payants.`,
      },
      thumbnail: (t, faceless) =>
        faceless
          ? `Disposition propre de 3 blocs connectés par une flèche lumineuse ambre symbolisant l’automatisation de ${t}.`
          : `Visuel « AVANT 8h » vs « APRÈS 45 min » avec icône simple sur ${t}.`,
      triggers: [
        'Démonstration concrète étape par étape',
        'Focus bénéfice temps / énergie économisés',
        'Appel à l’action vers la checklist ou suite',
      ],
    },
  ],
}

export function generateViralIdeas(params: {
  topic: string
  niche: string
  mode: CreatorMode
  format: VideoFormat
  goal: GrowthGoal
}): ViralIdea[] {
  const cleanTopic = params.topic.trim() || params.niche || 'la création YouTube'
  const isFaceless = params.mode === 'faceless'
  const isShort = params.format === 'short'
  const primaryPool = TEMPLATES_BY_GOAL[params.goal]
  const secondaryGoal: GrowthGoal = params.goal === 'croissance' ? 'autorite' : 'croissance'
  const templates = [...primaryPool, TEMPLATES_BY_GOAL[secondaryGoal][0]]

  const now = new Date().toISOString()

  return templates.map((tpl, index) => {
    const scoreJitter = (cleanTopic.length + index * 3) % 5
    const viralScore = Math.min(98, tpl.scoreBase + scoreJitter)
    return {
      id: `idea-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      topic: cleanTopic,
      niche: params.niche,
      mode: params.mode,
      format: params.format,
      goal: params.goal,
      angle: tpl.angle,
      viralScore,
      titles: [
        {
          style: 'Curiosité',
          title: tpl.titles.curiosity(cleanTopic, params.niche),
          score: Math.min(97, viralScore + 1),
        },
        {
          style: 'Chiffre & Preuve',
          title: tpl.titles.number(cleanTopic, params.niche),
          score: Math.max(82, viralScore - 2),
        },
        {
          style: 'Contraste / Erreur',
          title: tpl.titles.contrast(cleanTopic, params.niche),
          score: Math.max(84, viralScore - 1),
        },
      ],
      hook: {
        shock0to3s: tpl.hook.shock(cleanTopic, isFaceless, isShort),
        promise3to15s: tpl.hook.promise(cleanTopic, isFaceless, isShort),
        openLoop15to30s: tpl.hook.openLoop(cleanTopic, isFaceless, isShort),
      },
      thumbnailIdea: tpl.thumbnail(cleanTopic, isFaceless),
      retentionTriggers: tpl.triggers,
      createdAt: now,
    }
  })
}
