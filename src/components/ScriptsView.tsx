import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Pause,
  Play,
  Plus,
  Trash2,
  Tv,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  auditScriptRetention,
  createBlankTemplate,
  scriptToMarkdown,
} from '../data/scriptTemplates'
import { formatDuration } from '../services/youtubeApi'
import type { CreatorMode, ScriptBlock, ScriptBlockType, VideoFormat, VideoScript } from '../types'

interface ScriptsViewProps {
  scripts: VideoScript[]
  activeScriptId: string
  mode: CreatorMode
  onSelectScript: (id: string) => void
  onCreateScript: (script: VideoScript) => void
  onUpdateScript: (script: VideoScript) => void
  onDeleteScript: (id: string) => void
  onNotify: (msg: string) => void
}

const BLOCK_TYPE_OPTIONS: Array<{ type: ScriptBlockType; label: string; badge: string }> = [
  { type: 'hook', label: 'Hook (0–30s)', badge: 'text-[#FF5D66] bg-[#FF3B47]/[0.14]' },
  { type: 'promise', label: 'Promesse & Enjeu', badge: 'text-[#FFB020] bg-[#FFB020]/[0.14]' },
  { type: 'point', label: 'Point clé / Acte', badge: 'text-[#38BDF8] bg-[#38BDF8]/[0.14]' },
  { type: 'climax', label: 'Climax / Preuve', badge: 'text-[#10B981] bg-[#10B981]/[0.14]' },
  { type: 'cta', label: 'CTA stratégique', badge: 'text-[#D2D6E2] bg-white/[0.1]' },
]

export function ScriptsView({
  scripts,
  activeScriptId,
  mode,
  onSelectScript,
  onCreateScript,
  onUpdateScript,
  onDeleteScript,
  onNotify,
}: ScriptsViewProps) {
  const [teleprompterOpen, setTeleprompterOpen] = useState(false)
  const [copiedMd, setCopiedMd] = useState(false)

  const currentScript = useMemo(
    () => scripts.find((s) => s.id === activeScriptId) || scripts[0],
    [scripts, activeScriptId]
  )

  const audit = useMemo(
    () => (currentScript ? auditScriptRetention(currentScript) : null),
    [currentScript]
  )

  if (!currentScript || !audit) {
    return (
      <div className="studio-card p-10 text-center space-y-4">
        <FileText className="w-8 h-8 mx-auto text-[#8B92A5]" />
        <h1 className="font-display font-bold text-xl text-white">Aucun script actif</h1>
        <button
          type="button"
          onClick={() => onCreateScript(createBlankTemplate(mode, 'long'))}
          className="btn-primary px-4 py-2.5 text-sm cursor-pointer"
        >
          Créer mon premier script
        </button>
      </div>
    )
  }

  const updateBlock = (blockId: string, patch: Partial<ScriptBlock>) => {
    onUpdateScript({
      ...currentScript,
      updatedAt: new Date().toISOString(),
      blocks: currentScript.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    })
  }

  const addBlock = () => {
    const idx = currentScript.blocks.length + 1
    const newBlock: ScriptBlock = {
      id: `b-${Date.now()}`,
      type: 'point',
      label: `Point clé #${idx}`,
      targetTime: '—',
      spokenText: '',
      visualCue: '',
      patternInterrupt: '',
    }
    const ctaIdx = currentScript.blocks.findIndex((b) => b.type === 'cta')
    const blocks = [...currentScript.blocks]
    if (ctaIdx >= 0) blocks.splice(ctaIdx, 0, newBlock)
    else blocks.push(newBlock)

    onUpdateScript({ ...currentScript, updatedAt: new Date().toISOString(), blocks })
    onNotify('Nouveau bloc ajouté au script.')
  }

  const removeBlock = (blockId: string) => {
    if (currentScript.blocks.length <= 2) {
      onNotify('Gardez au moins 2 blocs (Hook + Conclusion).')
      return
    }
    onUpdateScript({
      ...currentScript,
      updatedAt: new Date().toISOString(),
      blocks: currentScript.blocks.filter((b) => b.id !== blockId),
    })
  }

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(scriptToMarkdown(currentScript))
      setCopiedMd(true)
      onNotify('Script Markdown copié !')
      setTimeout(() => setCopiedMd(false), 1800)
    } catch {
      onNotify('Impossible de copier automatiquement.')
    }
  }

  const handleDownloadMarkdown = () => {
    const md = scriptToMarkdown(currentScript)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentScript.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 48)}.md`
    a.click()
    URL.revokeObjectURL(url)
    onNotify('Fichier .md téléchargé.')
  }

  const handleNewScript = (format: VideoFormat) => {
    onCreateScript(createBlankTemplate(mode, format))
    onNotify(`Nouveau script ${format === 'short' ? 'Short' : 'long'} créé.`)
  }

  const scoreTone =
    audit.score >= 82
      ? 'text-[#10B981]'
      : audit.score >= 62
        ? 'text-[#FFB020]'
        : 'text-[#FF5D66]'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white">
            Constructeur de scripts
          </h1>
          <p className="text-sm text-[#8B92A5] mt-1">
            Structurez chaque bloc pour la rétention ({currentScript.mode === 'faceless' ? 'Voix off & B-roll' : 'Facecam & Rythme'}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-new-script-long"
            type="button"
            onClick={() => handleNewScript('long')}
            className="btn-secondary px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Script long
          </button>
          <button
            id="btn-new-script-short"
            type="button"
            onClick={() => handleNewScript('short')}
            className="btn-secondary px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Short
          </button>
          <button
            id="btn-open-teleprompter"
            type="button"
            onClick={() => setTeleprompterOpen(true)}
            className="btn-primary px-3.5 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Tv className="w-3.5 h-3.5" />
            Téléprompteur
          </button>
        </div>
      </div>

      {/* Horizontal Script Selector Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {scripts.map((s) => {
          const active = s.id === currentScript.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectScript(s.id)}
              className={`shrink-0 max-w-[260px] flex items-center gap-2 px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FF3B47]/[0.12] border-[#FF3B47]/35 text-white'
                  : 'bg-[#12141C] border-white/[0.08] text-[#A0A6B8] hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs font-medium truncate">{s.title}</span>
              <span className="text-[10px] font-mono-num uppercase text-[#6C7387] shrink-0">
                {s.format === 'short' ? 'S' : 'L'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Top Script Meta & Live Retention Audit */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="studio-hero-sheen p-5 lg:col-span-2 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="script-title-input"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7387]"
            >
              Titre de travail
            </label>
            <input
              id="script-title-input"
              type="text"
              value={currentScript.title}
              onChange={(e) =>
                onUpdateScript({
                  ...currentScript,
                  title: e.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="studio-input w-full px-3.5 py-2.5 text-base font-display font-semibold"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateScript({
                    ...currentScript,
                    mode: currentScript.mode === 'faceless' ? 'polyvalent' : 'faceless',
                  })
                }
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                  currentScript.mode === 'faceless'
                    ? 'bg-[#2B2318] border-[#FFB020]/30 text-[#FFB020]'
                    : 'bg-[#191C26] border-white/[0.08] text-[#D2D6E2]'
                }`}
              >
                {currentScript.mode === 'faceless' ? 'Mode Faceless' : 'Mode Polyvalent'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateScript({
                    ...currentScript,
                    format: currentScript.format === 'short' ? 'long' : 'short',
                  })
                }
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#191C26] border border-white/[0.08] text-[#D2D6E2] cursor-pointer"
              >
                {currentScript.format === 'short' ? 'Format Short' : 'Format Long'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {copiedMd ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                Copier
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .md
              </button>
              {scripts.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteScript(currentScript.id)}
                  className="p-2 rounded-lg text-[#6C7387] hover:text-[#FF4D58] hover:bg-white/[0.05] cursor-pointer"
                  title="Supprimer ce script"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Live stats */}
          <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-white/[0.07] font-mono-num text-xs">
            <div className="flex items-center gap-1.5 text-[#C1C6D4]">
              <Clock className="w-3.5 h-3.5 text-[#FFB020]" />
              <span>Durée estimée :</span>
              <strong className="text-white">{formatDuration(audit.estimatedSeconds)}</strong>
            </div>
            <div className="text-[#C1C6D4]">
              <span>Mots : </span>
              <strong className="text-white">{audit.wordCount}</strong>
            </div>
            <div className="text-[#C1C6D4]">
              <span>Blocs : </span>
              <strong className="text-white">{currentScript.blocks.length}</strong>
            </div>
          </div>
        </div>

        {/* Retention Audit Panel */}
        <aside className="studio-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-sm text-white">Score de rétention</h2>
            <span className={`font-mono-num font-bold text-2xl leading-none ${scoreTone}`}>
              {audit.score}
              <span className="text-xs text-[#6C7387]">/100</span>
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                audit.score >= 82
                  ? 'bg-[#10B981]'
                  : audit.score >= 62
                    ? 'bg-[#FFB020]'
                    : 'bg-[#FF3B47]'
              }`}
              style={{ width: `${audit.score}%` }}
            />
          </div>

          <ul className="space-y-2 pt-1">
            {audit.checks.map((check) => (
              <li key={check.label} className="flex items-start gap-2 text-[11px] leading-snug">
                {check.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-[#FFB020] shrink-0 mt-0.5" />
                )}
                <div>
                  <span className={check.ok ? 'text-[#D2D6E2]' : 'text-white font-medium'}>
                    {check.label}
                  </span>
                  {!check.ok && <div className="text-[#8B92A5] mt-0.5">{check.tip}</div>}
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Script Blocks Editor */}
      <div className="space-y-4">
        {currentScript.blocks.map((block, index) => {
          const meta =
            BLOCK_TYPE_OPTIONS.find((o) => o.type === block.type) || BLOCK_TYPE_OPTIONS[2]
          return (
            <div key={block.id} className="studio-card p-4 sm:p-5 space-y-3.5">
              {/* Block header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${meta.badge}`}>
                    {index + 1}. {meta.label}
                  </span>
                  <input
                    type="text"
                    value={block.label}
                    onChange={(e) => updateBlock(block.id, { label: e.target.value })}
                    className="bg-transparent text-sm font-semibold text-white focus:outline-none border-b border-transparent focus:border-[#FF3B47]/50 min-w-[140px] flex-1"
                    aria-label="Nom du bloc"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={block.targetTime}
                    onChange={(e) => updateBlock(block.id, { targetTime: e.target.value })}
                    className="studio-input px-2.5 py-1 text-[11px] font-mono-num w-28 text-center"
                    placeholder="0:00 – 0:30"
                    aria-label="Repère temporel"
                  />
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1.5 rounded-lg text-[#6C7387] hover:text-[#FF4D58] cursor-pointer"
                    title="Retirer ce bloc"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Spoken Text */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6C7387] mb-1.5">
                  {currentScript.mode === 'faceless' ? 'Texte voix off' : 'Texte facecam à dire'}
                </label>
                <textarea
                  rows={3}
                  value={block.spokenText}
                  onChange={(e) => updateBlock(block.id, { spokenText: e.target.value })}
                  placeholder="Écrivez exactement ce que vous allez dire, avec des phrases courtes et rythmées..."
                  className="studio-input w-full px-3.5 py-2.5 text-sm leading-relaxed resize-y"
                />
              </div>

              {/* Visual Cue & Pattern Interrupt */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#8B92A5] mb-1">
                    {currentScript.mode === 'faceless'
                      ? 'Visuel / B-roll & sous-titres'
                      : 'Cadrage / B-roll / Écran'}
                  </label>
                  <input
                    type="text"
                    value={block.visualCue}
                    onChange={(e) => updateBlock(block.id, { visualCue: e.target.value })}
                    placeholder={
                      currentScript.mode === 'faceless'
                        ? 'Ex. Footage sombre + chiffre clé en ambre'
                        : 'Ex. Plan serré puis capture d’écran'
                    }
                    className="studio-input w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#8B92A5] mb-1">
                    Pattern interrupt / Relance attention
                  </label>
                  <input
                    type="text"
                    value={block.patternInterrupt}
                    onChange={(e) => updateBlock(block.id, { patternInterrupt: e.target.value })}
                    placeholder="Ex. Zoom rapide + SFX whoosh + question ouverte"
                    className="studio-input w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )
        })}

        <button
          id="btn-add-script-block"
          type="button"
          onClick={addBlock}
          className="w-full py-3.5 rounded-2xl border border-dashed border-white/[0.15] hover:border-[#FF3B47]/50 hover:bg-[#FF3B47]/[0.04] text-sm font-medium text-[#A0A6B8] hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Ajouter un bloc / point clé
        </button>
      </div>

      {/* Fullscreen Teleprompter Modal */}
      {teleprompterOpen &&
        createPortal(
          <TeleprompterModal
            script={currentScript}
            onClose={() => setTeleprompterOpen(false)}
          />,
          document.body
        )}
    </div>
  )
}

function TeleprompterModal({
  script,
  onClose,
}: {
  script: VideoScript
  onClose: () => void
}) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2)
  const [fontSize, setFontSize] = useState(28)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop += speed * 0.9
      }
    }, 24)
    return () => window.clearInterval(timer)
  }, [playing, speed])

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#07080B] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Téléprompteur plein écran"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.1] bg-[#0D0F15] pt-safe">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#FF5D66] uppercase tracking-wider">
            Téléprompteur
          </div>
          <div className="text-sm font-semibold text-white truncate">{script.title}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.12] cursor-pointer"
          aria-label="Fermer le téléprompteur"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Reading Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 sm:px-14 lg:px-32 py-20 space-y-12"
      >
        <div className="max-w-3xl mx-auto space-y-10 pb-[50vh]">
          {script.blocks.map((block) => (
            <div key={block.id} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#FFB020]">
                <span>{block.targetTime}</span>
                <span>•</span>
                <span>{block.label}</span>
              </div>
              <p
                style={{ fontSize: `${fontSize}px`, lineHeight: 1.48 }}
                className="font-display font-medium text-white whitespace-pre-line"
              >
                {block.spokenText || '(Texte vide)'}
              </p>
              {block.visualCue && (
                <p className="text-xs text-[#6C7387] italic">
                  [Note : {block.visualCue}]
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-white/[0.1] bg-[#0D0F15] px-4 py-3 pb-safe">
        <div className="max-w-xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2 cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? 'Pause' : 'Démarrer'}
          </button>

          <div className="flex items-center gap-4 text-xs text-[#C1C6D4]">
            <label className="flex items-center gap-2">
              <span>Vitesse</span>
              <input
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-20 accent-[#FF3B47]"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Taille</span>
              <input
                type="range"
                min={20}
                max={42}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-20 accent-[#FFB020]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
