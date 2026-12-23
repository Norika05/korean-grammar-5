import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Gauge, Square, Volume2, X } from 'lucide-react'
import { TTS_RATE_NORMAL, TTS_RATE_SLOW, useKoreanTts } from '../utils/koreanTts'

interface KoreanSpeakerButtonProps {
  speechId: string
  text: string
  size?: 'sm' | 'md'
  showLabel?: boolean
  stopPropagation?: boolean
  className?: string
}

export function KoreanSpeakerButton({
  speechId,
  text,
  size = 'sm',
  showLabel = false,
  stopPropagation = false,
  className = '',
}: KoreanSpeakerButtonProps) {
  const { speakingId, speak } = useKoreanTts()
  const isSpeaking = speakingId === speechId

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      e.stopPropagation()
    }
    void speak(speechId, text)
  }

  const sizeClass = showLabel
    ? 'h-8 px-3 gap-1.5 text-xs'
    : size === 'md'
      ? 'h-9 w-9'
      : 'h-8 w-8'

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isSpeaking ? 'Dừng phát âm tiếng Hàn' : 'Nghe phát âm tiếng Hàn'}
      title={isSpeaking ? 'Đang đọc — nhấn để dừng' : 'Nghe phát âm tiếng Hàn'}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border font-semibold transition cursor-pointer ${sizeClass} ${
        isSpeaking
          ? 'border-[#EB86A8] bg-gradient-to-br from-[#EB86A8] to-[#B5A8E6] text-white shadow-[0_4px_14px_rgba(235,134,168,0.4)]'
          : 'border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-[#D96C92] hover:border-[#EB86A8] hover:bg-[#EB86A8]/14 hover:text-[#C5557D]'
      } ${className}`}
    >
      {isSpeaking && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full bg-[#EB86A8]/30 animate-ping"
        />
      )}

      {isSpeaking ? (
        <span className="relative z-10 flex items-center gap-1">
          <span className="flex h-3.5 items-end gap-[2px]">
            <span className="h-3.5 w-[2.5px] rounded-full bg-white animate-wave-1" />
            <span className="h-3.5 w-[2.5px] rounded-full bg-white animate-wave-2" />
            <span className="h-3.5 w-[2.5px] rounded-full bg-white animate-wave-3" />
          </span>
          {showLabel && (
            <>
              <Square className="h-2.5 w-2.5 fill-current ml-0.5" />
              <span>Dừng</span>
            </>
          )}
        </span>
      ) : (
        <span className="relative z-10 flex items-center gap-1.5">
          <Volume2 className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
          {showLabel && <span>Nghe</span>}
        </span>
      )}
    </button>
  )
}

interface TtsSpeedToggleProps {
  compact?: boolean
}

export function TtsSpeedToggle({ compact = false }: TtsSpeedToggleProps) {
  const { rate, setRate, toggleRate } = useKoreanTts()
  const isSlow = rate <= TTS_RATE_SLOW

  if (compact) {
    const label =
      rate === TTS_RATE_SLOW
        ? 'Chậm 0.75x'
        : rate === TTS_RATE_NORMAL
          ? 'Chuẩn 0.95x'
          : `${rate}x`

    return (
      <button
        type="button"
        onClick={toggleRate}
        title={`Tốc độ đọc tiếng Hàn: ${label} — Nhấn để đổi Chậm (0.75x) / Chuẩn (0.95x)`}
        aria-label={`Tốc độ đọc tiếng Hàn hiện tại ${label}. Nhấn để chuyển đổi.`}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
          isSlow
            ? 'border-[#B5A8E6]/60 bg-[#B5A8E6]/18 text-[#7B6AC2]'
            : 'border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-secondary hover:border-[#EB86A8] hover:text-primary'
        }`}
      >
        <Gauge className="h-3.5 w-3.5 text-[#B5A8E6]" />
        <span className="hidden xl:inline tabular-nums">{label}</span>
        <span className="xl:hidden tabular-nums">{rate}x</span>
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label="Tốc độ phát âm tiếng Hàn"
      className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] p-0.5 text-[11px] font-semibold"
    >
      <button
        type="button"
        onClick={() => setRate(TTS_RATE_SLOW)}
        className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
          isSlow
            ? 'bg-gradient-to-r from-[#B5A8E6] to-[#7DB9F0] text-white shadow-xs'
            : 'text-secondary hover:text-primary'
        }`}
      >
        Chậm (0.75x)
      </button>
      <button
        type="button"
        onClick={() => setRate(TTS_RATE_NORMAL)}
        className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
          !isSlow
            ? 'bg-gradient-to-r from-[#EB86A8] to-[#B5A8E6] text-white shadow-xs'
            : 'text-secondary hover:text-primary'
        }`}
      >
        {rate === TTS_RATE_NORMAL ? 'Chuẩn (0.95x)' : `Chuẩn (${rate}x)`}
      </button>
    </div>
  )
}

export function TtsToast() {
  const { toastMessage, dismissToast } = useKoreanTts()

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 sm:left-auto sm:right-5 sm:translate-x-0"
        >
          <div className="glass-card-strong flex items-start gap-3 rounded-2xl border-[#EB86A8]/50 px-4 py-3.5 shadow-[0_12px_34px_rgba(235,134,168,0.22)]">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EB86A8]/16 text-[#D96C92]">
              <AlertCircle className="h-4 w-4" />
            </span>
            <p className="flex-1 text-xs leading-relaxed text-primary">{toastMessage}</p>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Đóng thông báo"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted hover:bg-[#EB86A8]/12 hover:text-primary cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
