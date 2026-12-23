import { useEffect, useState } from 'react'
import { Coffee, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import { playSoftPomodoroChime } from '../audio/chillAudioEngine'

type PomodoroPhase = 'focus' | 'break'

const FOCUS_SEC = 25 * 60
const BREAK_SEC = 5 * 60

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function PomodoroMini() {
  const [phase, setPhase] = useState<PomodoroPhase>('focus')
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SEC)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playSoftPomodoroChime()
          const nextPhase: PomodoroPhase = phase === 'focus' ? 'break' : 'focus'
          setPhase(nextPhase)
          setRunning(false)
          return nextPhase === 'focus' ? FOCUS_SEC : BREAK_SEC
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [running, phase])

  const handleSwitchPhase = () => {
    const nextPhase: PomodoroPhase = phase === 'focus' ? 'break' : 'focus'
    setPhase(nextPhase)
    setSecondsLeft(nextPhase === 'focus' ? FOCUS_SEC : BREAK_SEC)
    setRunning(false)
  }

  const handleReset = () => {
    setRunning(false)
    setSecondsLeft(phase === 'focus' ? FOCUS_SEC : BREAK_SEC)
  }

  return (
    <div
      className="flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-2.5 py-1 shadow-sm backdrop-blur-md"
      title={phase === 'focus' ? 'Pomodoro: 25 phút tập trung' : 'Pomodoro: 5 phút thư giãn'}
    >
      <button
        type="button"
        onClick={handleSwitchPhase}
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
          phase === 'focus'
            ? 'bg-[#EB86A8]/16 text-[#D96C92]'
            : 'bg-[#6CC4A1]/20 text-[#4BA681]'
        }`}
        title="Đổi giữa 25 phút học / 5 phút nghỉ"
      >
        {phase === 'focus' ? (
          <Sparkles className="h-3 w-3" />
        ) : (
          <Coffee className="h-3 w-3" />
        )}
        <span className="hidden sm:inline">{phase === 'focus' ? 'Học' : 'Nghỉ'}</span>
      </button>

      <span className="min-w-[44px] text-center text-xs font-bold tabular-nums text-primary">
        {formatTime(secondsLeft)}
      </span>

      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? 'Tạm dừng Pomodoro' : 'Bắt đầu Pomodoro'}
        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EB86A8]/15 text-[#D96C92] transition hover:bg-[#EB86A8] hover:text-white cursor-pointer"
      >
        {running ? (
          <Pause className="h-3 w-3 fill-current" />
        ) : (
          <Play className="h-3 w-3 fill-current ml-0.5" />
        )}
      </button>

      <button
        type="button"
        onClick={handleReset}
        aria-label="Đặt lại đồng hồ Pomodoro"
        className="flex h-6 w-6 items-center justify-center rounded-full text-secondary transition hover:bg-black/[0.05] hover:text-primary cursor-pointer"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  )
}
