import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Home,
  Sparkles,
  X,
} from 'lucide-react'
import type { GrammarChapter } from '../types/grammar'
import { CHAPTER_THEMES } from '../constants/chapterThemes'

type SidebarFilter = 'all' | 'review' | 'mastered'

interface SidebarProps {
  chapters: GrammarChapter[]
  activeChapterId: string | null
  activePointId: string | null
  masteredIds: string[]
  reviewIds: string[]
  isOpenMobile: boolean
  onCloseMobile: () => void
  onGoHome: () => void
  onSelectChapter: (chapterId: string) => void
  onSelectPoint: (pointId: string) => void
}

export function Sidebar({
  chapters,
  activeChapterId,
  activePointId,
  masteredIds,
  reviewIds,
  isOpenMobile,
  onCloseMobile,
  onGoHome,
  onSelectChapter,
  onSelectPoint,
}: SidebarProps) {
  const [filter, setFilter] = useState<SidebarFilter>('all')
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    chapters.forEach((c) => {
      initial[c.id] = c.num === 1
    })
    return initial
  })

  // Auto-open the currently viewed chapter
  useEffect(() => {
    if (activeChapterId) {
      setOpenChapters((prev) => ({ ...prev, [activeChapterId]: true }))
    }
  }, [activeChapterId])

  const totalPoints = chapters.reduce((acc, c) => acc + c.points.length, 0)
  const overallPercent = totalPoints > 0 ? Math.round((masteredIds.length / totalPoints) * 100) : 0

  const toggleChapterOpen = (chId: string) => {
    setOpenChapters((prev) => ({ ...prev, [chId]: !prev[chId] }))
  }

  const renderContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-pastel)] px-4 py-4">
        <button
          type="button"
          onClick={() => {
            onGoHome()
            onCloseMobile()
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EB86A8] to-[#B5A8E6] font-kr text-base font-bold text-white shadow-sm">
            한
          </span>
          <div>
            <div className="text-sm font-bold leading-tight text-primary">
              Korean Grammar 5
            </div>
            <div className="font-kr text-[11px] text-secondary">경희 한국어 문법 5</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng thanh điều hướng"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-secondary hover:bg-[#EB86A8]/12 hover:text-primary lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mini progress & Home shortcut */}
      <div className="space-y-3 border-b border-[var(--border-soft)] px-4 py-3.5">
        <button
          type="button"
          onClick={() => {
            onGoHome()
            onCloseMobile()
          }}
          className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
            !activeChapterId && !activePointId
              ? 'bg-gradient-to-r from-[#EB86A8]/20 to-[#B5A8E6]/20 text-primary border border-[#EB86A8]/35'
              : 'text-secondary hover:bg-[var(--surface-subtle)] hover:text-primary'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Home className="h-3.5 w-3.5 text-[#EB86A8]" />
            Trang chủ & 8 Chương
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#B5A8E6]" />
        </button>

        {/* Progress strip */}
        <div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-secondary">Đã thuộc</span>
            <span className="font-bold text-[#52B08A]">
              {masteredIds.length}/{totalPoints} ({overallPercent}%)
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#EB86A8] to-[#6CC4A1] transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* Filter pills */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-subtle)] p-1">
          {(
            [
              { id: 'all', label: `Tất cả` },
              { id: 'review', label: `Ôn (${reviewIds.length})` },
              { id: 'mastered', label: `Thuộc (${masteredIds.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg py-1 text-[11px] font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-[var(--surface-card-strong)] text-primary shadow-xs'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chapter + 36 Points Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
        {chapters.map((ch) => {
          const theme = CHAPTER_THEMES[ch.num] ?? CHAPTER_THEMES[1]
          const visiblePoints = ch.points.filter((pt) => {
            if (filter === 'review') return reviewIds.includes(pt.id)
            if (filter === 'mastered') return masteredIds.includes(pt.id)
            return true
          })

          if (filter !== 'all' && visiblePoints.length === 0) return null

          const isExpanded = filter !== 'all' || !!openChapters[ch.id]
          const isChSelected = activeChapterId === ch.id && !activePointId

          return (
            <div key={ch.id} className="rounded-2xl">
              <div
                className={`flex items-center justify-between gap-1 rounded-2xl px-2.5 py-2 transition ${
                  isChSelected
                    ? 'bg-[#EB86A8]/15 text-primary'
                    : 'hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(ch.id)
                    onCloseMobile()
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                    style={{ background: theme.accentHex }}
                  >
                    {ch.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-kr truncate text-xs font-bold text-primary">
                      {ch.titleKr}
                    </div>
                    <div className="truncate text-[10.5px] text-secondary">{ch.titleVn}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toggleChapterOpen(ch.id)}
                  aria-label={`Thu gọn hoặc mở rộng Chương ${ch.num}`}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-muted hover:text-primary cursor-pointer"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden pl-4 pr-1 pt-1"
                  >
                    <div className="space-y-0.5 border-l-2 border-[var(--border-soft)] pl-2.5 pb-1.5">
                      {visiblePoints.map((pt) => {
                        const selected = activePointId === pt.id
                        const mastered = masteredIds.includes(pt.id)
                        const review = reviewIds.includes(pt.id)

                        return (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() => {
                              onSelectPoint(pt.id)
                              onCloseMobile()
                            }}
                            className={`flex w-full items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
                              selected
                                ? 'bg-gradient-to-r from-[#EB86A8]/22 to-[#B5A8E6]/18 font-semibold text-primary'
                                : 'text-secondary hover:bg-[var(--surface-subtle)] hover:text-primary'
                            }`}
                          >
                            <span className="font-kr truncate text-[12px]">
                              <span className="mr-1 font-vn text-[11px] font-semibold text-muted">
                                {pt.id}
                              </span>
                              {pt.title}
                            </span>

                            <span className="flex shrink-0 items-center gap-1">
                              {review && (
                                <Bookmark className="h-3 w-3 fill-[#EB86A8] text-[#EB86A8]" />
                              )}
                              {mastered && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#6CC4A1]" />
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}

        {filter !== 'all' &&
          chapters.every(
            (c) =>
              c.points.filter((pt) =>
                filter === 'review' ? reviewIds.includes(pt.id) : masteredIds.includes(pt.id),
              ).length === 0,
          ) && (
            <div className="rounded-2xl border border-dashed border-[var(--border-pastel)] p-4 text-center text-xs text-secondary">
              {filter === 'review'
                ? 'Chưa có mục nào trong danh sách Cần ôn lại.'
                : 'Chưa có mục nào được đánh dấu Đã thuộc.'}
            </div>
          )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sticky Frosted Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-76 lg:shrink-0 border-r border-[var(--border-pastel)] bg-[var(--surface-card)] backdrop-blur-xl">
        {renderContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {isOpenMobile && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-[#3A3244]/35 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative h-full w-80 max-w-[85vw] border-r border-[var(--border-pastel)] bg-[var(--surface-card-strong)] backdrop-blur-xl shadow-2xl"
            >
              {renderContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
