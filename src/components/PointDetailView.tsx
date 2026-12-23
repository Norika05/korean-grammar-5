import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Layers,
} from 'lucide-react'
import type { GrammarChapter, GrammarPoint } from '../types/grammar'
import { CHAPTER_THEMES } from '../constants/chapterThemes'
import { TheoryTab } from './TheoryTab'
import { FlashcardTab } from './FlashcardTab'
import { ExercisesTab } from './ExercisesTab'

type DetailTabId = 'theory' | 'flashcard' | 'exercises'

interface PointDetailViewProps {
  chapter: GrammarChapter
  point: GrammarPoint
  prevPoint: GrammarPoint | null
  nextPoint: GrammarPoint | null
  appendixNote: string
  mastered: boolean
  review: boolean
  isNight: boolean
  exerciseNotes: Record<string, string>
  onBackToChapter: (chapterId: string) => void
  onSelectPoint: (pointId: string) => void
  onToggleMastered: (pointId: string) => void
  onToggleReview: (pointId: string) => void
  onSetExerciseNote: (noteKey: string, value: string) => void
}

export function PointDetailView({
  chapter,
  point,
  prevPoint,
  nextPoint,
  appendixNote,
  mastered,
  review,
  isNight,
  exerciseNotes,
  onBackToChapter,
  onSelectPoint,
  onToggleMastered,
  onToggleReview,
  onSetExerciseNote,
}: PointDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTabId>('theory')
  const theme = CHAPTER_THEMES[chapter.num] ?? CHAPTER_THEMES[1]

  useEffect(() => {
    setActiveTab('theory')
  }, [point.id])

  const tabs: { id: DetailTabId; label: string; icon: typeof BookOpen; badge?: number }[] = [
    { id: 'theory', label: 'Lý thuyết & Ví dụ', icon: BookOpen },
    { id: 'flashcard', label: 'Flashcard 3D', icon: Layers, badge: point.examples.length + 1 },
    {
      id: 'exercises',
      label: 'Bài tập trong sách',
      icon: ClipboardList,
      badge: point.exercises.length,
    },
  ]

  return (
    <motion.div
      key={point.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6 pb-24"
    >
      {/* Grammar Point Header Card */}
      <section
        className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7"
        style={{
          background: isNight ? theme.softGradNight : theme.softGradLight,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onBackToChapter(chapter.id)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3.5 py-1.5 text-xs font-semibold text-secondary transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Chương {chapter.num}: <span className="font-kr">{chapter.titleKr}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Cần ôn lại (Bookmark - Sakura Pink #EB86A8) */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onToggleReview(point.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                review
                  ? 'bg-[#EB86A8] text-white shadow-[0_6px_18px_rgba(235,134,168,0.36)]'
                  : 'border border-[#EB86A8]/45 bg-[var(--surface-card-strong)] text-[#D96C92] hover:bg-[#EB86A8]/12'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${review ? 'fill-current' : ''}`} />
              <span>{review ? 'Đang ghim ôn lại' : 'Cần ôn lại'}</span>
            </motion.button>

            {/* Đã thuộc (Mint Green #6CC4A1) */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onToggleMastered(point.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                mastered
                  ? 'bg-[#6CC4A1] text-white shadow-[0_6px_18px_rgba(108,196,161,0.38)]'
                  : 'border border-[#6CC4A1]/50 bg-[var(--surface-card-strong)] text-[#429E7A] hover:bg-[#6CC4A1]/14'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{mastered ? 'Đã thuộc ✓' : 'Đánh dấu Đã thuộc'}</span>
            </motion.button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-0.5 text-xs font-bold text-white"
            style={{ background: theme.accentHex }}
          >
            Chủ điểm {point.id}
          </span>
          <span className="rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-0.5 text-xs font-medium text-secondary">
            Trang {point.page}
          </span>
        </div>

        <h1 className="font-kr mt-3 text-2xl font-bold leading-snug text-primary sm:text-3xl">
          {point.title}
        </h1>
        <p className="mt-2 text-sm font-medium leading-relaxed text-secondary sm:text-base">
          {point.vnTitle}
        </p>
      </section>

      {/* 3 Rounded Pill Tabs */}
      <div
        role="tablist"
        aria-label="Chế độ học chủ điểm"
        className="glass-card inline-flex w-full flex-wrap gap-1.5 rounded-full p-1.5 sm:w-auto"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon
          const selected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={selected}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition sm:flex-none sm:px-5 sm:text-sm cursor-pointer ${
                selected ? 'text-white' : 'text-secondary hover:text-primary'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="point-tab-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EB86A8] to-[#B5A8E6] shadow-sm"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    selected ? 'bg-white/25 text-white' : 'bg-[#EB86A8]/15 text-[#D96C92]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Active Tab Body */}
      <div>
        {activeTab === 'theory' && <TheoryTab point={point} accentHex={theme.accentHex} />}
        {activeTab === 'flashcard' && <FlashcardTab point={point} />}
        {activeTab === 'exercises' && (
          <ExercisesTab
            point={point}
            appendixNote={appendixNote}
            exerciseNotes={exerciseNotes}
            onSetExerciseNote={onSetExerciseNote}
          />
        )}
      </div>

      {/* Bottom Prev / Next Point Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-5">
        {prevPoint ? (
          <button
            type="button"
            onClick={() => onSelectPoint(prevPoint.id)}
            className="glass-card inline-flex max-w-[48%] items-center gap-2.5 rounded-2xl px-4 py-3 text-left transition hover:border-[#EB86A8] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#EB86A8]" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-medium text-muted">Chủ điểm trước</div>
              <div className="font-kr truncate text-xs font-bold text-primary sm:text-sm">
                {prevPoint.id}. {prevPoint.title}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextPoint && (
          <button
            type="button"
            onClick={() => onSelectPoint(nextPoint.id)}
            className="glass-card inline-flex max-w-[48%] items-center gap-2.5 rounded-2xl px-4 py-3 text-right transition hover:border-[#EB86A8] cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-medium text-muted">Chủ điểm tiếp theo</div>
              <div className="font-kr truncate text-xs font-bold text-primary sm:text-sm">
                {nextPoint.id}. {nextPoint.title}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#EB86A8]" />
          </button>
        )}
      </div>
    </motion.div>
  )
}
