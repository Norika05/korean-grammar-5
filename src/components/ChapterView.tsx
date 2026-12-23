import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Table2,
} from 'lucide-react'
import type { GrammarChapter } from '../types/grammar'
import { CHAPTER_THEMES } from '../constants/chapterThemes'
import { PastelTable } from './PastelTable'

interface ChapterViewProps {
  chapter: GrammarChapter
  prevChapter: GrammarChapter | null
  nextChapter: GrammarChapter | null
  masteredIds: string[]
  reviewIds: string[]
  isNight: boolean
  onGoHome: () => void
  onSelectChapter: (chapterId: string) => void
  onSelectPoint: (pointId: string) => void
  onToggleMastered: (pointId: string) => void
  onToggleReview: (pointId: string) => void
}

export function ChapterView({
  chapter,
  prevChapter,
  nextChapter,
  masteredIds,
  reviewIds,
  isNight,
  onGoHome,
  onSelectChapter,
  onSelectPoint,
  onToggleMastered,
  onToggleReview,
}: ChapterViewProps) {
  const theme = CHAPTER_THEMES[chapter.num] ?? CHAPTER_THEMES[1]
  const totalPoints = chapter.points.length
  const masteredCount = chapter.points.filter((p) => masteredIds.includes(p.id)).length
  const percent = totalPoints > 0 ? Math.round((masteredCount / totalPoints) * 100) : 0

  return (
    <motion.div
      key={chapter.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-7 pb-24"
    >
      {/* Chapter Hero Banner */}
      <section
        className="relative overflow-hidden rounded-3xl border border-[var(--border-pastel)] p-6 shadow-[var(--shadow-pastel)] sm:p-8"
        style={{
          background: isNight ? theme.softGradNight : theme.softGradLight,
        }}
      >
        <span
          aria-hidden="true"
          className="font-kr pointer-events-none absolute -right-3 -top-4 select-none text-[8.5rem] font-bold opacity-[0.07]"
          style={{ color: theme.accentHex }}
        >
          {theme.iconSymbol}
        </span>

        <div className="relative z-10">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3.5 py-1.5 text-xs font-semibold text-secondary transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về trang chủ
          </button>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span
              className="rounded-full px-3.5 py-1 text-xs font-bold text-white shadow-xs"
              style={{ background: theme.accentHex }}
            >
              Chương {chapter.num}
            </span>
            <span className="rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1 text-xs font-medium text-secondary">
              Trang {chapter.pages}
            </span>
            <span className="rounded-full bg-[#6CC4A1]/18 px-3 py-1 text-xs font-semibold text-[#4AA682]">
              Đã thuộc {masteredCount}/{totalPoints} ({percent}%)
            </span>
          </div>

          <h1 className="font-kr mt-3.5 text-2xl font-bold text-primary sm:text-3xl">
            {chapter.titleKr}
          </h1>
          <p className="mt-1 text-base font-medium text-secondary sm:text-lg">
            {chapter.titleVn}
          </p>

          {/* Progress Bar */}
          <div className="mt-5 h-2.5 max-w-md overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                background: `linear-gradient(90deg, ${theme.accentHex}, #6CC4A1)`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Comparison Matrix ("Bảng phân biệt nhanh") */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Table2 className="h-4.5 w-4.5 text-[#EB86A8]" />
          <h2 className="text-base font-bold text-primary sm:text-lg">
            Bảng phân biệt nhanh — Đối chiếu sắc thái Chương {chapter.num}
          </h2>
        </div>
        <PastelTable table={chapter.summaryTable} accentHex={theme.accentHex} />
      </section>

      {/* Grammar Points List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-primary sm:text-lg">
            Các chủ điểm ngữ pháp ({totalPoints} mục)
          </h2>
          <span className="text-xs text-muted">Nhấn vào từng chủ điểm để học chi tiết</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {chapter.points.map((pt) => {
            const mastered = masteredIds.includes(pt.id)
            const review = reviewIds.includes(pt.id)

            return (
              <motion.div
                key={pt.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                className="glass-card group relative flex flex-col justify-between rounded-3xl p-5 transition-shadow hover:shadow-[var(--shadow-hover)]"
              >
                <button
                  type="button"
                  onClick={() => onSelectPoint(pt.id)}
                  className="w-full text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-3 py-0.5 text-xs font-bold"
                      style={{
                        background: isNight ? theme.badgeBgNight : theme.badgeBgLight,
                        color: theme.accentHex,
                      }}
                    >
                      Mục {pt.id}
                    </span>
                    <span className="text-xs text-muted">Trang {pt.page}</span>
                  </div>

                  <h3 className="font-kr mt-3 text-lg font-bold leading-snug text-primary group-hover:text-[#D96C92] transition-colors">
                    {pt.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary">
                    {pt.vnTitle}
                  </p>
                </button>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3.5">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#7DB9F0]" />
                      {pt.examples.length} ví dụ
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ClipboardList className="h-3.5 w-3.5 text-[#B5A8E6]" />
                      {pt.exercises.length} bài tập
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleReview(pt.id)}
                      title="Đánh dấu Cần ôn lại"
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        review
                          ? 'bg-[#EB86A8] text-white'
                          : 'border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-secondary hover:border-[#EB86A8]'
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${review ? 'fill-current' : ''}`} />
                      <span>Ôn lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMastered(pt.id)}
                      title="Đánh dấu Đã thuộc"
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        mastered
                          ? 'bg-[#6CC4A1] text-white'
                          : 'border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-secondary hover:border-[#6CC4A1]'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Đã thuộc</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectPoint(pt.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EB86A8]/14 px-3 py-1 text-[11px] font-bold text-[#D96C92] transition hover:bg-[#EB86A8] hover:text-white cursor-pointer"
                    >
                      Học
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Prev / Next Chapter Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {prevChapter ? (
          <button
            type="button"
            onClick={() => onSelectChapter(prevChapter.id)}
            className="glass-card inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-xs font-semibold text-primary transition hover:border-[#EB86A8] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#EB86A8]" />
            <div>
              <div className="text-[10px] text-muted">Chương trước</div>
              <div className="font-kr">
                Ch.{prevChapter.num}: {prevChapter.titleKr}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextChapter && (
          <button
            type="button"
            onClick={() => onSelectChapter(nextChapter.id)}
            className="glass-card inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-right text-xs font-semibold text-primary transition hover:border-[#EB86A8] cursor-pointer"
          >
            <div>
              <div className="text-[10px] text-muted">Chương tiếp theo</div>
              <div className="font-kr">
                Ch.{nextChapter.num}: {nextChapter.titleKr}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#EB86A8]" />
          </button>
        )}
      </div>
    </motion.div>
  )
}
