import { Fragment, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  HelpCircle,
  PenLine,
  Sparkles,
} from 'lucide-react'
import type { ExerciseType, GrammarPoint } from '../types/grammar'

interface ExercisesTabProps {
  point: GrammarPoint
  appendixNote: string
  exerciseNotes: Record<string, string>
  onSetExerciseNote: (noteKey: string, value: string) => void
}

const EXERCISE_TYPE_LABELS: Record<ExerciseType, { label: string; color: string }> = {
  fill_blank: { label: 'Điền từ gợi ý', color: '#EB86A8' },
  multiple_choice: { label: 'Chọn đáp án đúng', color: '#7DB9F0' },
  matching: { label: 'Nối vế câu', color: '#B5A8E6' },
  passage_fill: { label: 'Hoàn thành đoạn văn / hội thoại', color: '#6CC4A1' },
  transform: { label: 'Chuyển đổi / rút gọn', color: '#E597B8' },
  sentence_make: { label: 'Đặt câu / hoàn thành câu', color: '#F0A28A' },
}

function InteractiveChoiceLine({
  text,
  selectedMap,
  baseKey,
  onPick,
}: {
  text: string
  selectedMap: Record<string, string>
  baseKey: string
  onPick: (slotKey: string, choice: string) => void
}) {
  // Match parenthesized Korean choice pairs like (왔던데요, 오던데요)
  const parts = text.split(/(\([^()]+,\s*[^()]+\))/g)

  return (
    <span className="font-kr whitespace-pre-line text-sm leading-loose text-primary sm:text-[15.5px]">
      {parts.map((part, pIdx) => {
        const match = part.match(/^\(([^()]+,\s*[^()]+)\)$/)
        if (!match) {
          return <Fragment key={pIdx}>{part}</Fragment>
        }
        const choices = match[1].split(',').map((s) => s.trim())
        const slotKey = `${baseKey}-slot-${pIdx}`
        const picked = selectedMap[slotKey]

        return (
          <span
            key={pIdx}
            className="mx-1 inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-1.5 py-0.5 align-baseline"
          >
            {choices.map((ch, cIdx) => {
              const active = picked === ch
              return (
                <button
                  key={cIdx}
                  type="button"
                  onClick={() => onPick(slotKey, ch)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-[#EB86A8] text-white shadow-xs'
                      : 'text-secondary hover:bg-[#EB86A8]/12 hover:text-primary'
                  }`}
                >
                  {ch}
                </button>
              )
            })}
          </span>
        )
      })}
    </span>
  )
}

export function ExercisesTab({
  point,
  appendixNote,
  exerciseNotes,
  onSetExerciseNote,
}: ExercisesTabProps) {
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({})
  const [usedWords, setUsedWords] = useState<Record<string, boolean>>({})
  const [pickedChoices, setPickedChoices] = useState<Record<string, string>>({})
  const [showScratchpad, setShowScratchpad] = useState<Record<number, boolean>>({})

  const toggleAnswer = (exIdx: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [exIdx]: !prev[exIdx] }))
  }

  const toggleWordChip = (chipKey: string) => {
    setUsedWords((prev) => ({ ...prev, [chipKey]: !prev[chipKey] }))
  }

  return (
    <div className="space-y-6">
      {point.exercises.map((ex, exIdx) => {
        const typeMeta = EXERCISE_TYPE_LABELS[ex.type] ?? {
          label: 'Bài tập thực hành',
          color: '#EB86A8',
        }
        const answerBlock = point.answers[exIdx]
        const isAnswerVisible = !!revealedAnswers[exIdx]
        const isScratchOpen = !!showScratchpad[exIdx]

        return (
          <section key={exIdx} className="glass-card overflow-hidden rounded-3xl">
            {/* Exercise Header */}
            <div className="border-b border-[var(--border-pastel)] bg-[var(--surface-subtle)] px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold text-white"
                  style={{ background: typeMeta.color }}
                >
                  <ClipboardCheck className="h-3 w-3" />
                  {typeMeta.label}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setShowScratchpad((prev) => ({ ...prev, [exIdx]: !prev[exIdx] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1 text-[11px] font-semibold text-secondary transition hover:border-[#B5A8E6] hover:text-primary cursor-pointer"
                >
                  <PenLine className="h-3 w-3 text-[#B5A8E6]" />
                  <span>{isScratchOpen ? 'Ẩn ô tự ghi đáp án' : 'Mở ô tự ghi đáp án'}</span>
                </button>
              </div>

              <h3 className="font-kr mt-2.5 text-sm font-bold leading-relaxed text-primary sm:text-base">
                {ex.label}
              </h3>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              {/* Word Bank */}
              {ex.wordBank.length > 0 && (
                <div className="rounded-2xl border border-[var(--border-pastel)] bg-[var(--surface-lavender)] p-4">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-primary">
                      Từ gợi ý (nhấn vào từ để đánh dấu đã dùng)
                    </span>
                    <Sparkles className="h-3.5 w-3.5 text-[#B5A8E6]" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ex.wordBank.map((word, wIdx) => {
                      const chipKey = `${point.id}-${exIdx}-w-${wIdx}`
                      const used = !!usedWords[chipKey]
                      return (
                        <button
                          key={wIdx}
                          type="button"
                          onClick={() => toggleWordChip(chipKey)}
                          className={`font-kr rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                            used
                              ? 'border-[#6CC4A1]/40 bg-[#6CC4A1]/18 text-[#4AA682] line-through opacity-75'
                              : 'border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-primary hover:border-[#EB86A8]'
                          }`}
                        >
                          {word}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Sample / [보기] / [Đoạn gốc] */}
              {ex.sample && (
                <div className="rounded-2xl border border-[var(--border-sky)] bg-[var(--surface-sky)] px-4 py-3.5">
                  <p className="font-kr whitespace-pre-line text-xs font-medium leading-relaxed text-primary sm:text-sm">
                    {ex.sample}
                  </p>
                </div>
              )}

              {/* Exercise Items */}
              <div className="space-y-3">
                {ex.items.map((item, iIdx) => {
                  const noteKey = `${point.id}-ex${exIdx}-q${iIdx}`
                  const isMatching = ex.type === 'matching' && item.includes('•')

                  return (
                    <div
                      key={iIdx}
                      className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-card-strong)] px-4 py-3.5"
                    >
                      {ex.type === 'multiple_choice' ? (
                        <InteractiveChoiceLine
                          text={item}
                          selectedMap={pickedChoices}
                          baseKey={`${point.id}-${exIdx}-${iIdx}`}
                          onPick={(slotKey, choice) =>
                            setPickedChoices((prev) => ({ ...prev, [slotKey]: choice }))
                          }
                        />
                      ) : isMatching ? (
                        (() => {
                          const [left, right] = item.split(/•\s*•/)
                          return (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:items-center sm:gap-4">
                              <div className="font-kr flex items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-sm font-medium text-primary">
                                <span>{left.trim()}</span>
                                <span className="ml-2 text-[#EB86A8]">•</span>
                              </div>
                              <div className="font-kr flex items-center rounded-xl bg-[var(--surface-sky)] px-3 py-2 text-sm text-secondary">
                                <span className="mr-2 text-[#7DB9F0]">•</span>
                                <span>{right?.trim()}</span>
                              </div>
                            </div>
                          )
                        })()
                      ) : (
                        <p className="font-kr whitespace-pre-line text-sm leading-loose text-primary sm:text-[15.5px]">
                          {item}
                        </p>
                      )}

                      {isScratchOpen && (
                        <div className="mt-2.5">
                          <input
                            type="text"
                            value={exerciseNotes[noteKey] ?? ''}
                            onChange={(e) => onSetExerciseNote(noteKey, e.target.value)}
                            placeholder="Nhập câu trả lời tiếng Hàn của bạn để tự đối chiếu..."
                            className="font-kr w-full rounded-xl border border-[var(--border-pastel)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs text-primary placeholder:font-vn placeholder:text-muted focus:border-[#EB86A8] focus:outline-none sm:text-sm"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Answer Reveal Toggle & Panel */}
              {answerBlock && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(exIdx)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      isAnswerVisible
                        ? 'bg-[#6CC4A1] text-white shadow-xs'
                        : 'border border-[#6CC4A1]/45 bg-[#6CC4A1]/14 text-[#439F7B] hover:bg-[#6CC4A1] hover:text-white'
                    }`}
                  >
                    {isAnswerVisible ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Ẩn đáp án ({answerBlock.exerciseLabel})</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Xem đáp án tham khảo — {answerBlock.exerciseLabel} (모범 답안)</span>
                      </>
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isAnswerVisible && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 rounded-2xl border border-[#6CC4A1]/40 bg-[var(--surface-mint)] p-4">
                          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#3E9A76]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Đáp án đối chiếu · {answerBlock.exerciseLabel}</span>
                          </div>

                          <div className="space-y-1.5">
                            {answerBlock.items.map((ansItem, aIdx) => (
                              <div
                                key={aIdx}
                                className="font-kr rounded-xl bg-[var(--surface-card-strong)] px-3.5 py-2 text-sm leading-relaxed text-primary"
                              >
                                {ansItem}
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </section>
        )
      })}

      {/* Appendix Note verbatim from book */}
      <div className="glass-card flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-xs leading-relaxed text-secondary">
        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5A8E6]" />
        <span>{appendixNote}</span>
      </div>
    </div>
  )
}
