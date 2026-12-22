import {
  Bookmark,
  BookmarkCheck,
  Check,
  Clapperboard,
  Copy,
  Flame,
  Image,
  Sparkles,
  Trash2,
  UserRound,
  VideoOff,
} from 'lucide-react'
import { useState } from 'react'
import { generateViralIdeas, NICHE_SUGGESTIONS } from '../data/ideaEngine'
import type { CreatorMode, GrowthGoal, VideoFormat, ViralIdea } from '../types'

interface IdeasViewProps {
  mode: CreatorMode
  onModeChange: (mode: CreatorMode) => void
  savedIdeas: ViralIdea[]
  onToggleSaveIdea: (idea: ViralIdea) => void
  onDeleteSavedIdea: (ideaId: string) => void
  onSendToScript: (idea: ViralIdea, selectedTitle?: string) => void
  onNotify: (msg: string) => void
}

export function IdeasView({
  mode,
  onModeChange,
  savedIdeas,
  onToggleSaveIdea,
  onDeleteSavedIdea,
  onSendToScript,
  onNotify,
}: IdeasViewProps) {
  const [subTab, setSubTab] = useState<'generator' | 'saved'>('generator')
  const [topic, setTopic] = useState('')
  const [niche, setNiche] = useState('Création YouTube')
  const [format, setFormat] = useState<VideoFormat>('long')
  const [goal, setGoal] = useState<GrowthGoal>('croissance')
  const [results, setResults] = useState<ViralIdea[]>(() =>
    generateViralIdeas({
      topic: 'augmenter sa rétention sur YouTube',
      niche: 'Création YouTube',
      mode,
      format: 'long',
      goal: 'croissance',
    })
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault()
    const generated = generateViralIdeas({
      topic: topic.trim() || niche,
      niche,
      mode,
      format,
      goal,
    })
    setResults(generated)
    setSubTab('generator')
    onNotify(`${generated.length} concepts viraux générés (${mode === 'faceless' ? 'Faceless' : 'Polyvalent'})`)
  }

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      onNotify('Copié dans le presse-papiers !')
      setTimeout(() => setCopiedKey(null), 1800)
    } catch {
      onNotify('Sélectionnez le texte manuellement pour le copier.')
    }
  }

  const isSaved = (id: string) => savedIdeas.some((i) => i.id === id)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white">
            Idées, Titres & Hooks
          </h1>
          <p className="text-sm text-[#8B92A5] mt-1">
            Générez des concepts à fort potentiel de clic et vos accroches des 30 premières secondes.
          </p>
        </div>

        <div className="flex p-1 rounded-xl bg-[#12141C] border border-white/[0.08] self-start sm:self-auto">
          <button
            id="ideas-subtab-generator"
            type="button"
            onClick={() => setSubTab('generator')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'generator' ? 'bg-[#222634] text-white' : 'text-[#8B92A5] hover:text-white'
            }`}
          >
            Générateur
          </button>
          <button
            id="ideas-subtab-saved"
            type="button"
            onClick={() => setSubTab('saved')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              subTab === 'saved' ? 'bg-[#222634] text-white' : 'text-[#8B92A5] hover:text-white'
            }`}
          >
            <span>Sauvegardées</span>
            <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-white/[0.08]">
              {savedIdeas.length}
            </span>
          </button>
        </div>
      </div>

      {subTab === 'generator' ? (
        <>
          {/* Generator Form */}
          <form onSubmit={handleGenerate} className="studio-hero-sheen p-5 space-y-4">
            <div className="grid md:grid-cols-12 gap-3.5">
              <div className="md:col-span-7">
                <label
                  htmlFor="idea-topic-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#8B92A5] mb-1.5"
                >
                  Sujet ou problème de votre audience
                </label>
                <input
                  id="idea-topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ex. faire ses 1 000 premiers abonnés, monter sans PC puissant..."
                  className="studio-input w-full px-3.5 py-3 text-sm"
                />
              </div>

              <div className="md:col-span-5">
                <label
                  htmlFor="idea-niche-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#8B92A5] mb-1.5"
                >
                  Niche
                </label>
                <select
                  id="idea-niche-select"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="studio-input w-full px-3.5 py-3 text-sm cursor-pointer"
                >
                  {NICHE_SUGGESTIONS.map((n) => (
                    <option key={n} value={n} className="bg-[#12141C]">
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Option Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {/* Mode */}
              <div className="flex p-1 rounded-xl bg-[#0B0C10] border border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onModeChange('polyvalent')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    mode === 'polyvalent'
                      ? 'bg-[#222634] text-white'
                      : 'text-[#8B92A5] hover:text-white'
                  }`}
                >
                  <UserRound className="w-3.5 h-3.5" />
                  Polyvalent
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange('faceless')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    mode === 'faceless'
                      ? 'bg-[#2B2318] text-[#FFB020]'
                      : 'text-[#8B92A5] hover:text-white'
                  }`}
                >
                  <VideoOff className="w-3.5 h-3.5" />
                  Faceless
                </button>
              </div>

              {/* Format */}
              <div className="flex p-1 rounded-xl bg-[#0B0C10] border border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setFormat('long')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    format === 'long' ? 'bg-[#222634] text-white' : 'text-[#8B92A5] hover:text-white'
                  }`}
                >
                  Vidéo longue
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('short')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    format === 'short' ? 'bg-[#222634] text-white' : 'text-[#8B92A5] hover:text-white'
                  }`}
                >
                  Short vertical
                </button>
              </div>

              {/* Goal */}
              <div className="flex p-1 rounded-xl bg-[#0B0C10] border border-white/[0.07] overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'croissance', label: 'Croissance' },
                    { id: 'autorite', label: 'Autorité' },
                    { id: 'monetisation', label: 'Monétisation' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      goal === g.id ? 'bg-[#222634] text-white' : 'text-[#8B92A5] hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <button
                id="btn-generate-ideas"
                type="submit"
                className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2 ml-auto cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Générer des idées
              </button>
            </div>
          </form>

          {/* Generated Results */}
          <div className="space-y-4">
            {results.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                saved={isSaved(idea.id)}
                copiedKey={copiedKey}
                onCopy={copyText}
                onToggleSave={() => onToggleSaveIdea(idea)}
                onSendToScript={(title) => onSendToScript(idea, title)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {savedIdeas.length === 0 ? (
            <div className="studio-card p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#191C26] border border-white/[0.08] flex items-center justify-center mx-auto text-[#8B92A5]">
                <Bookmark className="w-5 h-5" />
              </div>
              <h2 className="font-display font-semibold text-base text-white">
                Aucune idée sauvegardée pour l’instant
              </h2>
              <p className="text-sm text-[#8B92A5] max-w-sm mx-auto">
                Enregistrez vos meilleurs concepts depuis le générateur pour bâtir votre calendrier de tournage.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('generator')}
                className="btn-primary px-4 py-2 text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5" />
                Ouvrir le générateur
              </button>
            </div>
          ) : (
            savedIdeas.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                saved
                copiedKey={copiedKey}
                onCopy={copyText}
                onToggleSave={() => onDeleteSavedIdea(idea.id)}
                onSendToScript={(title) => onSendToScript(idea, title)}
                deleteMode
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function IdeaCard({
  idea,
  saved,
  copiedKey,
  onCopy,
  onToggleSave,
  onSendToScript,
  deleteMode,
}: {
  idea: ViralIdea
  saved: boolean
  copiedKey: string | null
  onCopy: (text: string, key: string) => void
  onToggleSave: () => void
  onSendToScript: (selectedTitle?: string) => void
  deleteMode?: boolean
}) {
  const [selectedTitleIdx, setSelectedTitleIdx] = useState(0)
  const chosenTitle = idea.titles[selectedTitleIdx]?.title || idea.titles[0]?.title

  return (
    <article className="studio-card p-5 space-y-5">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FF3B47]/[0.14] text-[#FF5D66]">
              <Flame className="w-3 h-3" />
              {idea.angle}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/[0.06] text-[#A0A6B8]">
              {idea.format === 'short' ? 'Short' : 'Vidéo longue'} ·{' '}
              {idea.mode === 'faceless' ? 'Faceless' : 'Polyvalent'}
            </span>
          </div>
          <p className="text-xs text-[#8B92A5]">
            Niche : <span className="text-[#D2D6E2]">{idea.niche}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-[#6C7387]">Potentiel</div>
            <div className="font-mono-num font-bold text-lg text-[#10B981] leading-tight">
              {idea.viralScore}
              <span className="text-xs text-[#6C7387]">/100</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleSave}
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
              deleteMode
                ? 'bg-[#151821] border-white/[0.08] text-[#8B92A5] hover:text-[#FF4D58]'
                : saved
                  ? 'bg-[#FFB020]/[0.14] border-[#FFB020]/30 text-[#FFB020]'
                  : 'bg-[#151821] border-white/[0.08] text-[#A0A6B8] hover:text-white'
            }`}
            title={deleteMode ? 'Supprimer' : saved ? 'Retirer des favoris' : 'Sauvegarder'}
          >
            {deleteMode ? (
              <Trash2 className="w-4 h-4" />
            ) : saved ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* 3 Title Variants */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7387]">
          3 variantes de titres optimisés (cliquez pour choisir)
        </div>
        <div className="space-y-2">
          {idea.titles.map((variant, idx) => {
            const active = selectedTitleIdx === idx
            const key = `${idea.id}-t-${idx}`
            return (
              <div
                key={key}
                onClick={() => setSelectedTitleIdx(idx)}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1B1F2C] border-[#FF3B47]/40'
                    : 'bg-[#0E1017] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#FFB020]">
                      {variant.style}
                    </span>
                    <span className="text-[10px] font-mono-num text-[#6C7387]">
                      Score CTR {variant.score}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white leading-snug">
                    {variant.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onCopy(variant.title, key)
                  }}
                  className="p-2 rounded-lg text-[#8B92A5] hover:text-white hover:bg-white/[0.06] shrink-0 cursor-pointer"
                  title="Copier ce titre"
                >
                  {copiedKey === key ? (
                    <Check className="w-4 h-4 text-[#10B981]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* 30-second Hook Timeline */}
      <div className="p-4 rounded-xl bg-[#0E1017] border border-white/[0.06] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF5D66]">
            Hook structuré (30 premières secondes)
          </span>
          <button
            type="button"
            onClick={() =>
              onCopy(
                `[0-3s] ${idea.hook.shock0to3s}\n[3-15s] ${idea.hook.promise3to15s}\n[15-30s] ${idea.hook.openLoop15to30s}`,
                `${idea.id}-hook`
              )
            }
            className="text-[11px] font-medium text-[#A0A6B8] hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            {copiedKey === `${idea.id}-hook` ? (
              <Check className="w-3.5 h-3.5 text-[#10B981]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            Copier le hook
          </button>
        </div>

        <div className="space-y-2.5 text-sm">
          <HookStep time="0–3s" label="Choc" text={idea.hook.shock0to3s} tone="coral" />
          <HookStep time="3–15s" label="Promesse" text={idea.hook.promise3to15s} tone="amber" />
          <HookStep time="15–30s" label="Boucle ouverte" text={idea.hook.openLoop15to30s} tone="sky" />
        </div>
      </div>

      {/* Thumbnail direction + Action button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="flex items-start gap-2.5 text-xs text-[#A0A6B8] leading-relaxed max-w-xl">
          <Image className="w-4 h-4 text-[#FFB020] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#E4E7F0]">Idée miniature : </strong>
            {idea.thumbnailIdea}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSendToScript(chosenTitle)}
          className="btn-primary px-4 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Clapperboard className="w-4 h-4" />
          Envoyer vers le Script
        </button>
      </div>
    </article>
  )
}

function HookStep({
  time,
  label,
  text,
  tone,
}: {
  time: string
  label: string
  text: string
  tone: 'coral' | 'amber' | 'sky'
}) {
  const pill =
    tone === 'coral'
      ? 'bg-[#FF3B47]/[0.14] text-[#FF5D66]'
      : tone === 'amber'
        ? 'bg-[#FFB020]/[0.14] text-[#FFB020]'
        : 'bg-[#38BDF8]/[0.14] text-[#38BDF8]'
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3">
      <div className="flex items-center gap-1.5 shrink-0 sm:w-36">
        <span className={`font-mono-num text-[10px] font-bold px-2 py-0.5 rounded ${pill}`}>
          {time}
        </span>
        <span className="text-[11px] font-semibold text-[#A0A6B8]">{label}</span>
      </div>
      <p className="text-[#E8EAF2] leading-relaxed text-[13px]">{text}</p>
    </div>
  )
}
