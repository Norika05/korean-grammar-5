import { useEffect, useState } from 'react'
import { BookOpen, Eye, EyeOff, Layers, Sparkles } from 'lucide-react'
import type { GrammarPoint } from '../types/grammar'
import { stopKoreanSpeech } from '../utils/koreanTts'
import { KoreanSpeakerButton, TtsSpeedToggle } from './TtsControls'
import { PastelTable } from './PastelTable'

interface TheoryTabProps {
  point: GrammarPoint
  accentHex: string
}

export function TheoryTab({ point, accentHex }: TheoryTabProps) {
  const [hideVn, setHideVn] = useState(false)

  useEffect(() => {
    return () => {
      stopKoreanSpeech()
    }
  }, [point.id])

  return (
    <div className="space-y-6">
      {/* 1. Explanations */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[#EB86A8]/15 text-[#D96C92]">
            <Sparkles className="h-4 w-4" />
          </span>
          <h2 className="text-base font-bold text-primary sm:text-lg">
            1. Giải thích & Cách dùng
          </h2>
        </div>

        <ul className="space-y-3">
          {point.explanations.map((exp, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-subtle)] px-4 py-3.5 text-sm leading-relaxed text-primary sm:text-[15px]"
            >
              <span
                className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                style={{ background: accentHex }}
              >
                {idx + 1}
              </span>
              <span className="font-vn">{exp}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Structure & Optional Extra Table */}
      <section className="space-y-4">
        <div className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-3.5 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[#B5A8E6]/22 text-[#8876CE]">
              <Layers className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-primary sm:text-lg">
              2. Cấu trúc kết hợp
            </h2>
          </div>

          <div className="rounded-2xl border border-[#B5A8E6]/40 bg-[var(--surface-lavender)] px-5 py-4">
            <p className="font-kr whitespace-pre-line text-sm font-semibold leading-loose text-primary sm:text-[15.5px]">
              {point.structure}
            </p>
          </div>
        </div>

        {point.extraTable && (
          <PastelTable
            table={point.extraTable}
            caption={`Bảng tổng hợp chi tiết — Mục ${point.id}`}
            accentHex={accentHex}
          />
        )}
      </section>

      {/* 3. Book Examples */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[#7DB9F0]/20 text-[#4F92D3]">
              <BookOpen className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-primary sm:text-lg">
              3. Ví dụ tiêu biểu trong sách ({point.examples.length} câu)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TtsSpeedToggle />

            <button
              type="button"
              onClick={() => setHideVn((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3.5 py-1.5 text-xs font-semibold text-secondary transition hover:border-[#7DB9F0] hover:text-primary cursor-pointer"
            >
              {hideVn ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-[#7DB9F0]" />
                  <span>Hiện nghĩa tiếng Việt</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[#EB86A8]" />
                  <span>Ẩn nghĩa để tự dịch</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          {point.examples.map((ex, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-sky)] px-4 py-4 sm:px-5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-xl bg-[#7DB9F0]/22 text-xs font-bold text-[#4A8BCA]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-kr flex-1 text-base font-semibold leading-loose text-primary sm:text-[17.5px]">
                      {ex.kr}
                    </p>
                    <KoreanSpeakerButton
                      speechId={`theory-${point.id}-ex-${idx}`}
                      text={ex.kr}
                      className="mt-0.5"
                    />
                  </div>
                  <p
                    className={`text-sm leading-relaxed text-secondary transition-all duration-200 ${
                      hideVn ? 'select-none blur-sm opacity-45 hover:blur-none hover:opacity-100' : ''
                    }`}
                  >
                    → {ex.vn}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
