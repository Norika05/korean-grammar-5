import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Bookmark, CheckCircle2, Search, X } from 'lucide-react'
import type { GrammarChapter, GrammarPoint } from '../types/grammar'

interface SearchModalProps {
  open: boolean
  chapters: GrammarChapter[]
  allPoints: GrammarPoint[]
  masteredIds: string[]
  reviewIds: string[]
  onClose: () => void
  onSelectPoint: (pointId: string) => void
  onSelectChapter: (chapterId: string) => void
}

const QUICK_HINTS = ['더라니', '바에야', '모양이다', '높임', '바람에', '느니만 못하다', 'trích dẫn', 'giả định']

export function SearchModal({
  open,
  chapters,
  allPoints,
  masteredIds,
  reviewIds,
  onClose,
  onSelectPoint,
  onSelectChapter,
}: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return allPoints.slice(0, 8).map((pt) => ({
        kind: 'point' as const,
        id: pt.id,
        title: `${pt.id}. ${pt.title}`,
        subtitle: pt.vnTitle,
        meta: `Ch.${pt.chapterNum} · Tr.${pt.page}`,
        pointId: pt.id,
      }))
    }

    const matchedChapters = chapters
      .filter(
        (c) =>
          c.titleKr.toLowerCase().includes(q) ||
          c.titleVn.toLowerCase().includes(q) ||
          `chương ${c.num}`.includes(q),
      )
      .map((c) => ({
        kind: 'chapter' as const,
        id: c.id,
        title: `Chương ${c.num}: ${c.titleKr}`,
        subtitle: c.titleVn,
        meta: `Trang ${c.pages} · ${c.points.length} chủ điểm`,
        chapterId: c.id,
      }))

    const matchedPoints = allPoints
      .filter((pt) => {
        if (
          pt.id.toLowerCase().includes(q) ||
          pt.title.toLowerCase().includes(q) ||
          pt.vnTitle.toLowerCase().includes(q) ||
          pt.structure.toLowerCase().includes(q)
        ) {
          return true
        }
        if (pt.explanations.some((ex) => ex.toLowerCase().includes(q))) return true
        if (pt.examples.some((eg) => eg.kr.toLowerCase().includes(q) || eg.vn.toLowerCase().includes(q))) {
          return true
        }
        return false
      })
      .map((pt) => ({
        kind: 'point' as const,
        id: pt.id,
        title: `${pt.id}. ${pt.title}`,
        subtitle: pt.vnTitle,
        meta: `Ch.${pt.chapterNum} · Tr.${pt.page}`,
        pointId: pt.id,
      }))

    return [...matchedChapters, ...matchedPoints].slice(0, 18)
  }, [query, chapters, allPoints])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault()
      const picked = results[activeIndex]
      if (picked.kind === 'chapter') {
        onSelectChapter(picked.chapterId)
      } else {
        onSelectPoint(picked.pointId)
      }
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#3A3244]/35 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh ngữ pháp"
            className="glass-card-strong relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 border-b border-[var(--border-pastel)] px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[#EB86A8]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm cấu trúc tiếng Hàn (VD: 더라니, 바에야, 듯하다) hoặc nghĩa tiếng Việt..."
                className="font-kr w-full bg-transparent text-sm text-primary placeholder:font-vn placeholder:text-muted focus:outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-full p-1 text-muted hover:text-primary cursor-pointer"
                  aria-label="Xóa từ khóa"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[var(--border-pastel)] px-2 py-0.5 text-[11px] font-medium text-secondary hover:text-primary cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Quick Suggestion Chips */}
            {!query && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-soft)] bg-[var(--surface-subtle)] px-5 py-2.5">
                <span className="mr-1 text-[11px] font-medium text-muted">Gợi ý nhanh:</span>
                {QUICK_HINTS.map((hint) => (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => setQuery(hint)}
                    className="font-kr rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-2.5 py-0.5 text-xs text-secondary transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            )}

            {/* Results List */}
            <div className="max-h-[54vh] overflow-y-auto p-2.5">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-secondary">
                  Không tìm thấy kết quả nào cho "<span className="font-semibold text-primary">{query}</span>".
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => {
                    const isFocused = idx === activeIndex
                    const isMastered = item.kind === 'point' && masteredIds.includes(item.pointId)
                    const isReview = item.kind === 'point' && reviewIds.includes(item.pointId)

                    return (
                      <button
                        key={`${item.kind}-${item.id}`}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          if (item.kind === 'chapter') {
                            onSelectChapter(item.chapterId)
                          } else {
                            onSelectPoint(item.pointId)
                          }
                          onClose()
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition cursor-pointer ${
                          isFocused
                            ? 'bg-gradient-to-r from-[#EB86A8]/18 to-[#7DB9F0]/14'
                            : 'hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-kr truncate text-sm font-bold text-primary">
                              {item.title}
                            </span>
                            {isReview && (
                              <Bookmark className="h-3.5 w-3.5 shrink-0 fill-[#EB86A8] text-[#EB86A8]" />
                            )}
                            {isMastered && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#6CC4A1]" />
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-secondary">
                            {item.subtitle}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-muted">
                            {item.meta}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#EB86A8]" />
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[var(--border-soft)] bg-[var(--surface-subtle)] px-5 py-2 text-[11px] text-muted">
              <span>Dùng ↑ ↓ để chọn · Enter để mở</span>
              <span>36 chủ điểm · 8 chương</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
