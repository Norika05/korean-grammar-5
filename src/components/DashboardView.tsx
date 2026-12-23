import { lazy, Suspense, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  Play,
  Box,
} from 'lucide-react'
import type { GrammarDataset, GrammarPoint } from '../types/grammar'
import { ChapterTiltCard } from './ChapterTiltCard'

const HeroSakuraCanvas = lazy(() =>
  import('./HeroSakuraCanvas').then((m) => ({ default: m.HeroSakuraCanvas })),
)

interface DashboardViewProps {
  dataset: GrammarDataset
  allPoints: GrammarPoint[]
  masteredIds: string[]
  reviewIds: string[]
  lastVisitedPointId: string | null
  isNight: boolean
  enable3D: boolean
  onToggle3D: () => void
  onSelectChapter: (chapterId: string) => void
  onSelectPoint: (pointId: string) => void
  onOpenSearch: () => void
}

export function DashboardView({
  dataset,
  allPoints,
  masteredIds,
  reviewIds,
  lastVisitedPointId,
  isNight,
  enable3D,
  onToggle3D,
  onSelectChapter,
  onSelectPoint,
  onOpenSearch,
}: DashboardViewProps) {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 })
  const [heroImgFailed, setHeroImgFailed] = useState(false)
  const [catImgFailed, setCatImgFailed] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)

  const totalPoints = allPoints.length
  const masteredCount = masteredIds.length
  const masteryPercent = totalPoints > 0 ? Math.round((masteredCount / totalPoints) * 100) : 0

  const lastVisitedPoint = lastVisitedPointId
    ? allPoints.find((p) => p.id === lastVisitedPointId) ?? null
    : null

  const reviewPoints = allPoints.filter((p) => reviewIds.includes(p.id))

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enable3D) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    setMouseOffset({ x: nx, y: ny })
  }

  return (
    <div className="space-y-8 pb-24">
      {/* HERO SECTION */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setMouseOffset({ x: 0, y: 0 })}
        className="relative overflow-hidden rounded-3xl border border-[var(--border-pastel)] shadow-[var(--shadow-pastel)]"
        style={{
          background: isNight
            ? 'linear-gradient(135deg, rgba(44, 34, 66, 0.92), rgba(33, 43, 68, 0.88))'
            : 'linear-gradient(135deg, #FFEFF5 0%, #F8F3FF 50%, #EDF6FF 100%)',
        }}
      >
        {/* Optional Hero Sky background artwork with graceful pastel fallback */}
        {!heroImgFailed && (
          <img
            src={`${import.meta.env.BASE_URL}images/hero-sky.jpg`}
            alt=""
            aria-hidden="true"
            onError={() => setHeroImgFailed(true)}
            style={{ opacity: 'var(--hero-img-opacity)' }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
          />
        )}

        {/* Soft bottom gradient fade into page background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, rgba(31,27,46,0.18) 0%, rgba(31,27,46,0.52) 65%, rgba(31,27,46,0.92) 100%)'
              : 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,247,250,0.6) 68%, rgba(255,247,250,0.96) 100%)',
          }}
        />

        {/* Light 3D Sakura Petals + Pastel Frosted Hangul Cubes */}
        {enable3D && (
          <Suspense fallback={null}>
            <HeroSakuraCanvas isNight={isNight} mouseOffset={mouseOffset} />
          </Suspense>
        )}

        {/* Toggle 3D corner pill */}
        <div className="relative z-20 flex justify-end px-5 pt-4">
          <button
            type="button"
            onClick={onToggle3D}
            title="Bật hoặc tắt hiệu ứng hoa anh đào & khối Hangul 3D"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1.5 text-xs font-medium text-secondary backdrop-blur-md transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
          >
            <Box className="h-3.5 w-3.5 text-[#EB86A8]" />
            <span>3D: {enable3D ? 'Bật' : 'Tắt'}</span>
          </button>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 mx-auto max-w-2xl px-6 pb-12 pt-3 text-center sm:px-12 sm:pb-14 sm:pt-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-4 py-1.5 text-xs font-semibold text-[#D96C92] shadow-sm backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#EB86A8]" />
            <span className="font-kr">경희 한국어 문법 5</span>
            <span className="opacity-50">·</span>
            <span>Get It Korean Grammar 5</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="mt-5 text-balance text-2xl font-bold tracking-tight text-primary sm:text-3xl lg:text-[2.25rem] leading-tight"
          >
            Ngữ Pháp Tiếng Hàn Cao Cấp
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-2 font-kr text-balance text-sm font-semibold text-secondary sm:text-base"
          >
            8 Chương · 36 Chủ Điểm · 109 Ví Dụ · 51 Khối Bài Tập Chuẩn Giáo Trình
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mx-auto mt-3.5 max-w-lg text-balance text-sm leading-relaxed text-secondary"
          >
            Góc học tiếng Hàn dịu nhẹ cho tâm trí thật thư thái — nắm rõ sắc thái ngữ pháp, lật
            flashcard 3D và tự luyện toàn bộ bài tập trích nguyên văn kèm đáp án đối chiếu.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() =>
                lastVisitedPoint
                  ? onSelectPoint(lastVisitedPoint.id)
                  : onSelectChapter(dataset.chapters[0].id)
              }
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EB86A8] to-[#D984C4] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(235,134,168,0.35)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              {lastVisitedPoint
                ? `Học tiếp Mục ${lastVisitedPoint.id}`
                : 'Bắt đầu từ Chương 1'}
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-5 py-3 text-sm font-medium text-primary backdrop-blur-md transition hover:border-[#EB86A8] cursor-pointer"
            >
              <Search className="h-4 w-4 text-[#7DB9F0]" />
              <span>Tra nhanh ngữ pháp</span>
              <kbd className="rounded-md bg-[#EB86A8]/12 px-1.5 py-0.5 text-[11px] font-semibold text-[#D96C92]">
                Ctrl K
              </kbd>
            </button>
          </motion.div>
        </div>
      </section>

      {/* PROGRESS & STUDY CAT WIDGET */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card flex flex-col overflow-hidden rounded-3xl sm:flex-row lg:col-span-8">
          {/* Cozy Cat Cover Banner (with smooth pastel fallback) */}
          <div
            className="relative h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-56"
            style={{
              background: isNight
                ? 'linear-gradient(135deg, #433252, #2B3B5A)'
                : 'linear-gradient(135deg, #FFDCE8 0%, #ECE4FF 55%, #D9EEFF 100%)',
            }}
          >
            {!catImgFailed ? (
              <img
                src={`${import.meta.env.BASE_URL}images/study-cat.jpg`}
                alt="Góc học tập cùng mèo con"
                onError={() => setCatImgFailed(true)}
                className="h-full w-full object-cover object-[74%_75%]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                <span className="font-kr text-4xl font-bold text-[#EB86A8]/70">열공</span>
                <span className="mt-1 text-xs font-medium text-secondary">Chăm chỉ mỗi ngày</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3A3244]/55 via-[#3A3244]/15 to-transparent px-3.5 pb-2.5 pt-8">
              <p className="text-xs font-medium text-white/95">
                Chill nhẹ · Học sâu mỗi ngày
              </p>
            </div>
          </div>

          {/* Progress Metrics */}
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-primary sm:text-lg">
                  Tiến độ chinh phục quyển 5
                </h2>
                <span className="rounded-full bg-[#6CC4A1]/18 px-3 py-1 text-xs font-bold text-[#4AA682]">
                  {masteryPercent}% hoàn thành
                </span>
              </div>

              <div className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${masteryPercent}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#EB86A8] via-[#B5A8E6] to-[#6CC4A1]"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-[var(--surface-mint)] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-secondary">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#6CC4A1]" />
                    <span>Đã thuộc</span>
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-primary">
                    {masteredCount}
                    <span className="text-xs font-normal text-muted">/{totalPoints}</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-subtle)] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-secondary">
                    <Bookmark className="h-3.5 w-3.5 text-[#EB86A8]" />
                    <span>Cần ôn lại</span>
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-primary">{reviewIds.length}</div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-sky)] px-3.5 py-2.5">
                  <div className="text-xs text-secondary">Ví dụ chuẩn</div>
                  <div className="mt-0.5 text-lg font-bold text-primary">
                    {dataset.meta.stats.examples}
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-lavender)] px-3.5 py-2.5">
                  <div className="text-xs text-secondary">Khối bài tập</div>
                  <div className="mt-0.5 text-lg font-bold text-primary">
                    {dataset.meta.stats.exercises}
                  </div>
                </div>
              </div>
            </div>

            {/* Study guide collapsible toggle */}
            <div className="mt-4 border-t border-[var(--border-soft)] pt-3">
              <button
                type="button"
                onClick={() => setGuideOpen((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold text-secondary hover:text-primary transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#B5A8E6]" />
                  {dataset.meta.guideTitle}
                </span>
                {guideOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {guideOpen && (
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-secondary">
                  {dataset.meta.guideItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Review Bookmarks Card */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-primary">
                <Bookmark className="h-4 w-4 text-[#EB86A8] fill-[#EB86A8]/30" />
                Danh sách cần ôn lại
              </h2>
              <span className="rounded-full bg-[#EB86A8]/15 px-2.5 py-0.5 text-xs font-semibold text-[#D96C92]">
                {reviewPoints.length} mục
              </span>
            </div>

            {reviewPoints.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-pastel)] bg-[var(--surface-subtle)] p-4 text-center">
                <p className="text-xs leading-relaxed text-secondary">
                  Chưa có chủ điểm nào được đánh dấu. Khi gặp cấu trúc dễ nhầm, hãy bấm{' '}
                  <strong className="text-[#D96C92]">Cần ôn lại</strong> để ghim nhanh tại đây nhé!
                </p>
              </div>
            ) : (
              <div className="mt-3.5 max-h-44 space-y-2 overflow-y-auto pr-1">
                {reviewPoints.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => onSelectPoint(pt.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-subtle)] px-3.5 py-2 text-left transition hover:border-[#EB86A8] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-kr truncate text-xs font-semibold text-primary">
                        {pt.id}. {pt.title}
                      </div>
                      <div className="truncate text-[11px] text-secondary">{pt.vnTitle}</div>
                    </div>
                    <Bookmark className="h-3.5 w-3.5 shrink-0 fill-[#EB86A8] text-[#EB86A8]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Toàn bộ trạng thái học và ghi chú làm bài được lưu tự động trên trình duyệt của bạn.
          </p>
        </div>
      </section>

      {/* 8 CHAPTER CARDS GRID */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-primary sm:text-2xl">
              8 Chương Ngữ Pháp
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Chọn một chương để xem bảng phân biệt nhanh và từng chủ điểm chi tiết
            </p>
          </div>
          <span className="rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-medium text-secondary">
            Tổng {dataset.chapters.length} chương · {totalPoints} chủ điểm
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {dataset.chapters.map((chapter) => {
            const chMastered = chapter.points.filter((p) => masteredIds.includes(p.id)).length
            const chReview = chapter.points.filter((p) => reviewIds.includes(p.id)).length
            return (
              <ChapterTiltCard
                key={chapter.id}
                chapter={chapter}
                masteredCount={chMastered}
                reviewCount={chReview}
                isNight={isNight}
                onSelect={onSelectChapter}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
