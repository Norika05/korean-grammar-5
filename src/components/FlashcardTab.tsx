import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react'
import type { GrammarPoint } from '../types/grammar'
import { stopKoreanSpeech } from '../utils/koreanTts'
import { KoreanSpeakerButton, TtsSpeedToggle } from './TtsControls'

interface FlashcardItem {
  id: string
  badge: string
  krMain: string
  krSub?: string
  vnMain: string
  vnSub?: string
}

interface FlashcardTabProps {
  point: GrammarPoint
}

export function FlashcardTab({ point }: FlashcardTabProps) {
  const baseDeck = useMemo<FlashcardItem[]>(() => {
    const cards: FlashcardItem[] = [
      {
        id: `${point.id}-core`,
        badge: `Cấu trúc chính · Trang ${point.page}`,
        krMain: point.title,
        krSub: point.structure,
        vnMain: point.vnTitle,
        vnSub: point.explanations[0],
      },
      ...point.examples.map((ex, i) => ({
        id: `${point.id}-ex-${i}`,
        badge: `Ví dụ sách ${i + 1}/${point.examples.length}`,
        krMain: ex.kr,
        krSub: point.title,
        vnMain: ex.vn,
        vnSub: `${point.id}. ${point.vnTitle}`,
      })),
    ]
    return cards
  }, [point])

  const [order, setOrder] = useState<number[]>(() => baseDeck.map((_, i) => i))
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [vnFirst, setVnFirst] = useState(false)

  useEffect(() => {
    setOrder(baseDeck.map((_, i) => i))
    setCurrentIdx(0)
    setFlipped(false)
    stopKoreanSpeech()
  }, [baseDeck])

  useEffect(() => {
    return () => {
      stopKoreanSpeech()
    }
  }, [])

  const total = order.length
  const activeCard = baseDeck[order[currentIdx] ?? 0] ?? baseDeck[0]

  const goPrev = useCallback(() => {
    stopKoreanSpeech()
    setFlipped(false)
    setCurrentIdx((prev) => (prev - 1 + total) % total)
  }, [total])

  const goNext = useCallback(() => {
    stopKoreanSpeech()
    setFlipped(false)
    setCurrentIdx((prev) => (prev + 1) % total)
  }, [total])

  const handleShuffle = () => {
    stopKoreanSpeech()
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setOrder(next)
    setCurrentIdx(0)
    setFlipped(false)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return

      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev])

  const frontIsKr = !vnFirst

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3.5 py-1.5 text-xs font-bold text-primary">
            Thẻ {currentIdx + 1} / {total}
          </span>
          <span className="text-xs text-muted hidden sm:inline">
            Nhấn thẻ hoặc phím Space để lật · ← → chuyển thẻ
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TtsSpeedToggle />

          <button
            type="button"
            onClick={() => {
              stopKoreanSpeech()
              setVnFirst((v) => !v)
              setFlipped(false)
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1.5 text-xs font-semibold text-secondary transition hover:border-[#7DB9F0] hover:text-primary cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#7DB9F0]" />
            <span>{vnFirst ? 'Việt → Hàn' : 'Hàn → Việt'}</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1.5 text-xs font-semibold text-secondary transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#EB86A8]" />
            <span>Trộn thẻ</span>
          </button>
        </div>
      </div>

      {/* 3D Flip Card Stage */}
      <div className="perspective-1200">
        <motion.div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              setFlipped((f) => !f)
            }
          }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 24 }}
          className="preserve-3d relative block min-h-[320px] w-full text-center cursor-pointer sm:min-h-[350px] focus:outline-none"
          aria-label="Lật thẻ Flashcard 3D"
        >
          {/* FRONT FACE */}
          <div className="backface-hidden glass-card-strong absolute inset-0 flex flex-col justify-between rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EB86A8]/15 px-3 py-1 font-semibold text-[#D96C92]">
                <Sparkles className="h-3 w-3" />
                {activeCard.badge}
              </span>
              <div className="flex items-center gap-2">
                <KoreanSpeakerButton
                  speechId={`fc-front-${activeCard.id}`}
                  text={activeCard.krMain}
                  showLabel
                  stopPropagation
                />
                <span className="hidden font-medium text-muted sm:inline">
                  Mặt trước · {frontIsKr ? 'Tiếng Hàn' : 'Tiếng Việt'}
                </span>
              </div>
            </div>

            <div className="my-auto py-6">
              {frontIsKr ? (
                <p className="font-kr text-xl font-bold leading-relaxed text-primary sm:text-2xl">
                  {activeCard.krMain}
                </p>
              ) : (
                <p className="text-lg font-semibold leading-relaxed text-primary sm:text-xl">
                  {activeCard.vnMain}
                </p>
              )}
            </div>

            <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
              <RotateCw className="h-3.5 w-3.5 text-[#B5A8E6]" />
              <span>Chạm vào thẻ để lật xem đáp án</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="backface-hidden rotate-y-180 glass-card-strong absolute inset-0 flex flex-col justify-between rounded-3xl border-[#7DB9F0]/45 bg-[var(--surface-sky)] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="rounded-full bg-[#6CC4A1]/20 px-3 py-1 font-semibold text-[#4AA682]">
                {activeCard.badge}
              </span>
              <div className="flex items-center gap-2">
                <KoreanSpeakerButton
                  speechId={`fc-back-${activeCard.id}`}
                  text={activeCard.krMain}
                  showLabel
                  stopPropagation
                />
                <span className="hidden font-medium text-muted sm:inline">
                  Mặt sau · {frontIsKr ? 'Nghĩa & Ghi chú' : 'Tiếng Hàn'}
                </span>
              </div>
            </div>

            <div className="my-auto space-y-3.5 py-4">
              {frontIsKr ? (
                <>
                  <p className="text-base font-bold leading-relaxed text-primary sm:text-xl">
                    {activeCard.vnMain}
                  </p>
                  {activeCard.krSub && (
                    <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-pastel)] bg-[var(--surface-card)] px-4 py-2.5 text-left">
                      <p className="font-kr whitespace-pre-line text-xs font-medium leading-relaxed text-secondary sm:text-sm">
                        {activeCard.krSub}
                      </p>
                    </div>
                  )}
                  {activeCard.vnSub && activeCard.id.endsWith('-core') && (
                    <p className="mx-auto max-w-lg text-xs leading-relaxed text-secondary">
                      {activeCard.vnSub}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="font-kr text-xl font-bold leading-relaxed text-primary sm:text-2xl">
                    {activeCard.krMain}
                  </p>
                  {activeCard.krSub && (
                    <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-pastel)] bg-[var(--surface-card)] px-4 py-2.5">
                      <p className="font-kr whitespace-pre-line text-xs font-medium leading-relaxed text-secondary sm:text-sm">
                        {activeCard.krSub}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
              <RotateCw className="h-3.5 w-3.5 text-[#6CC4A1]" />
              <span>Chạm để lật lại mặt trước</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Navigation controls & deck dots */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          className="glass-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-primary transition hover:border-[#EB86A8] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 text-[#EB86A8]" />
          Thẻ trước
        </button>

        <div className="flex items-center gap-1.5">
          {order.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Đi tới thẻ ${idx + 1}`}
              onClick={() => {
                stopKoreanSpeech()
                setCurrentIdx(idx)
                setFlipped(false)
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentIdx
                  ? 'w-6 bg-gradient-to-r from-[#EB86A8] to-[#B5A8E6]'
                  : 'w-2 bg-[#EB86A8]/25 hover:bg-[#EB86A8]/50'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={goNext}
          className="glass-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-primary transition hover:border-[#EB86A8] cursor-pointer"
        >
          Thẻ sau
          <ChevronRight className="h-4 w-4 text-[#EB86A8]" />
        </button>
      </div>
    </div>
  )
}
