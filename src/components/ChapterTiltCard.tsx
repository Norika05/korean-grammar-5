import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react'
import type { GrammarChapter } from '../types/grammar'
import { CHAPTER_THEMES } from '../constants/chapterThemes'

interface ChapterTiltCardProps {
  chapter: GrammarChapter
  masteredCount: number
  reviewCount: number
  isNight: boolean
  onSelect: (chapterId: string) => void
}

export function ChapterTiltCard({
  chapter,
  masteredCount,
  reviewCount,
  isNight,
  onSelect,
}: ChapterTiltCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null)
  const theme = CHAPTER_THEMES[chapter.num] ?? CHAPTER_THEMES[1]

  const totalPoints = chapter.points.length
  const totalExercises = chapter.points.reduce((sum, pt) => sum + pt.exercises.length, 0)
  const percent = totalPoints > 0 ? Math.round((masteredCount / totalPoints) * 100) : 0

  const mouseX = useMotionValue(0.5)
  const mouseY = useMotionValue(0.5)

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [5.5, -5.5]), {
    stiffness: 220,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-5.5, 5.5]), {
    stiffness: 220,
    damping: 22,
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width)
    mouseY.set((e.clientY - rect.top) / rect.height)
  }

  const handleMouseLeave = () => {
    mouseX.set(0.5)
    mouseY.set(0.5)
  }

  return (
    <div style={{ perspective: 950 }} className="h-full">
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(chapter.id)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          background: isNight ? theme.softGradNight : theme.softGradLight,
        }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.2 }}
        className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-pastel)] p-5 text-left backdrop-blur-md shadow-[var(--shadow-pastel)] hover:shadow-[var(--shadow-hover)] transition-shadow cursor-pointer"
      >
        {/* Subtle decorative Hangul syllable watermark */}
        <span
          aria-hidden="true"
          className="font-kr pointer-events-none absolute -right-2 -top-3 select-none text-7xl font-bold opacity-[0.07] transition-transform duration-300 group-hover:scale-110"
          style={{ color: theme.accentHex }}
        >
          {theme.iconSymbol}
        </span>

        {/* Top row: Chapter badge & pages */}
        <div className="relative z-10 w-full">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                background: isNight ? theme.badgeBgNight : theme.badgeBgLight,
                color: theme.accentHex,
              }}
            >
              Chương {chapter.num}
            </span>
            <span className="text-xs font-medium text-muted">Trang {chapter.pages}</span>
          </div>

          <h3 className="font-kr text-xl font-bold leading-snug text-primary">
            {chapter.titleKr}
          </h3>
          <p className="mt-1 text-sm font-medium text-secondary leading-relaxed">
            {chapter.titleVn}
          </p>
        </div>

        {/* Bottom stats & progress bar */}
        <div className="relative z-10 mt-5 w-full space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
            <span>
              {totalPoints} chủ điểm · {totalExercises} bài tập
            </span>
            <div className="flex items-center gap-2">
              {reviewCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EB86A8]/15 px-2 py-0.5 text-[11px] font-medium text-[#D96C92] dark:text-[#F09BB8]">
                  <Bookmark className="h-3 w-3 fill-current" />
                  {reviewCount}
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-semibold text-[#55B38E]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {masteredCount}/{totalPoints}
              </span>
            </div>
          </div>

          {/* Rounded pastel progress bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{
                background:
                  percent === 100
                    ? 'linear-gradient(90deg, #6CC4A1, #7DB9F0)'
                    : `linear-gradient(90deg, ${theme.accentHex}, #6CC4A1)`,
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-0.5 text-xs font-medium">
            <span className="text-muted">
              {percent === 100 ? 'Đã hoàn thành chương ✨' : `Tiến độ ${percent}%`}
            </span>
            <span
              className="inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-1"
              style={{ color: theme.accentHex }}
            >
              Vào học
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </motion.button>
    </div>
  )
}
