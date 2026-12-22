# Youboost — Studio de croissance YouTube (PWA)

Application Web Progressive (PWA) conçue en priorité pour mobile afin d'aider les **créateurs YouTube débutants** et les **chaînes Faceless** à exploser sur la plateforme.

## Fonctionnalités

- **Diagnostic & Suivi (YouTube Data API v3 + Mode Démo)** : connectez votre vraie chaîne (`@handle`, URL ou ID), analysez vos vidéos récentes, détectez vos *outliers*, saisissez votre CTR / rétention YouTube Studio et obtenez des recommandations actionnables.
- **Générateur d'idées virales, titres & hooks 30s** : idées adaptées aux modes **Polyvalent** et **Faceless** (formats *Vidéo longue* et *Short*), 3 variantes de titres optimisés, hook structuré `0–3s / 3–15s / 15–30s`, direction miniature et favoris locaux.
- **Constructeur de scripts de rétention & Téléprompteur** : éditeur bloc par bloc (Voix off / Facecam, B-roll, *Pattern Interrupts*), score de rétention en temps réel, export Markdown (`.md`) et téléprompteur plein écran mobile.
- **PWA installable** : manifeste, icônes `192×192`, `512×512`, `maskable`, service worker et cache hors-ligne.

## Lancer en local

```bash
npm install
npm run dev
```

Build de production :

```bash
npm run build
npm run preview
```

## Déploiement gratuit (Vercel / Netlify / Cloudflare Pages)

- **Commande de build** : `npm run build`
- **Dossier de sortie** : `dist`

Une fois déployée en HTTPS, ouvrez l'URL sur votre téléphone puis appuyez sur **Installer** (Android/Chrome) ou **Partager → Sur l'écran d'accueil** (iPhone/Safari).

## Confidentialité de la clé YouTube API

Votre clé **YouTube Data API v3** est saisie directement dans l'onglet **API** de l'application et conservée **uniquement dans le `localStorage` de votre navigateur**. Elle n'est jamais commitée dans ce dépôt ni envoyée à un serveur tiers.
