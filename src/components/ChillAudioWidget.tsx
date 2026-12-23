import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CloudRain,
  Headphones,
  Minimize2,
  Music2,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react'
import { ChillAudioEngine, type ChillAudioMode } from '../audio/chillAudioEngine'

const MODES: { id: ChillAudioMode; label: string; desc: string; icon: typeof CloudRain }[] = [
  { id: 'rain', label: 'Tiếng mưa', desc: 'Mưa rơi êm dịu', icon: CloudRain },
  { id: 'lofi', label: 'Lo-fi Chill', desc: 'Piano 68 BPM', icon: Music2 },
  { id: 'mix', label: 'Mix', desc: 'Mưa + Lo-fi', icon: SlidersHorizontal },
]

export function ChillAudioWidget() {
  const [expanded, setExpanded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [mode, setMode] = useState<ChillAudioMode>('mix')
  const [rainVolume, setRainVolume] = useState(0.55)
  const [lofiVolume, setLofiVolume] = useState(0.65)
  const [activeChord, setActiveChord] = useState('Fmaj7')

  const engineRef = useRef<ChillAudioEngine | null>(null)

  useEffect(() => {
    const engine = new ChillAudioEngine((chord) => setActiveChord(chord))
    engineRef.current = engine
    return () => {
      engine.dispose()
      engineRef.current = null
    }
  }, [])

  const handleTogglePlay = async () => {
    const engine = engineRef.current
    if (!engine) return
    if (isPlaying) {
      engine.pause()
      setIsPlaying(false)
    } else {
      engine.setMode(mode)
      engine.setRainVolume(rainVolume)
      engine.setLofiVolume(lofiVolume)
      await engine.play()
      setIsPlaying(true)
    }
  }

  const handleModeChange = async (nextMode: ChillAudioMode) => {
    setMode(nextMode)
    const engine = engineRef.current
    if (!engine) return
    engine.setMode(nextMode)
    if (!isPlaying) {
      engine.setRainVolume(rainVolume)
      engine.setLofiVolume(lofiVolume)
      await engine.play()
      setIsPlaying(true)
    }
  }

  const handleRainVolume = (val: number) => {
    setRainVolume(val)
    engineRef.current?.setRainVolume(val)
  }

  const handleLofiVolume = (val: number) => {
    setLofiVolume(val)
    engineRef.current?.setLofiVolume(val)
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      <AnimatePresence mode="wait">
        {expanded ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="glass-card-strong w-72 rounded-3xl p-4 sm:w-80"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EB86A8]/25 to-[#B5A8E6]/30 text-[#D96C92]">
                  <Headphones className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-xs font-bold text-primary">Góc Âm Thanh Chill</h3>
                  <p className="text-[11px] text-secondary">
                    {isPlaying
                      ? mode === 'rain'
                        ? 'Đang phát · Mưa xuân dịu nhẹ'
                        : `Đang phát · ${activeChord} · 68 BPM`
                      : 'Web Audio API · Không cần mạng'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Thu gọn bảng âm thanh"
                className="flex h-7 w-7 items-center justify-center rounded-full text-secondary hover:bg-[#EB86A8]/12 hover:text-primary transition cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Mode selector pills */}
            <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--surface-subtle)] p-1">
              {MODES.map((m) => {
                const Icon = m.icon
                const active = mode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => void handleModeChange(m.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-br from-[#EB86A8] to-[#C89AE6] text-white shadow-sm'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Volume sliders */}
            <div className="mt-4 space-y-3">
              {(mode === 'rain' || mode === 'mix') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-secondary">
                      <CloudRain className="h-3.5 w-3.5 text-[#7DB9F0]" />
                      Tiếng mưa nhẹ
                    </span>
                    <span className="tabular-nums text-muted">{Math.round(rainVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={rainVolume}
                    onChange={(e) => handleRainVolume(parseFloat(e.target.value))}
                    aria-label="Âm lượng tiếng mưa nhẹ"
                    className="pastel-slider pastel-slider-sky w-full"
                  />
                </div>
              )}

              {(mode === 'lofi' || mode === 'mix') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-secondary">
                      <Music2 className="h-3.5 w-3.5 text-[#EB86A8]" />
                      Lo-fi Piano (Fmaj7–Cmaj7)
                    </span>
                    <span className="tabular-nums text-muted">{Math.round(lofiVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={lofiVolume}
                    onChange={(e) => handleLofiVolume(parseFloat(e.target.value))}
                    aria-label="Âm lượng nhạc Lo-fi Chill"
                    className="pastel-slider w-full"
                  />
                </div>
              )}
            </div>

            {/* Play / Pause bar */}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
              <div className="flex items-center gap-2 text-[11px] text-secondary">
                <Volume2 className="h-3.5 w-3.5 text-[#B5A8E6]" />
                <div className="flex h-4 items-end gap-0.5">
                  <span
                    className={`w-0.5 rounded-full bg-[#EB86A8] transition-all ${
                      isPlaying ? 'h-4 animate-wave-1' : 'h-1.5 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-0.5 rounded-full bg-[#B5A8E6] transition-all ${
                      isPlaying ? 'h-4 animate-wave-2' : 'h-2 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-0.5 rounded-full bg-[#7DB9F0] transition-all ${
                      isPlaying ? 'h-4 animate-wave-3' : 'h-1.5 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-0.5 rounded-full bg-[#6CC4A1] transition-all ${
                      isPlaying ? 'h-4 animate-wave-4' : 'h-2 opacity-40'
                    }`}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleTogglePlay()}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EB86A8] to-[#B5A8E6] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-95 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Tạm dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Phát nhạc Chill</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="fab"
            type="button"
            onClick={() => setExpanded(true)}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Mở góc âm thanh Chill (Lo-fi & Tiếng mưa)"
            title="Âm thanh Chill (Lo-fi & Tiếng mưa)"
            className="glass-card-strong group relative flex h-13 w-13 items-center justify-center rounded-full shadow-[0_8px_28px_rgba(235,134,168,0.28)] cursor-pointer"
          >
            {isPlaying ? (
              <div className="flex h-5 items-end gap-[3px]">
                <span className="h-5 w-[3px] rounded-full bg-[#EB86A8] animate-wave-1" />
                <span className="h-5 w-[3px] rounded-full bg-[#B5A8E6] animate-wave-2" />
                <span className="h-5 w-[3px] rounded-full bg-[#7DB9F0] animate-wave-3" />
                <span className="h-5 w-[3px] rounded-full bg-[#6CC4A1] animate-wave-4" />
              </div>
            ) : (
              <Headphones className="h-5 w-5 text-[#EB86A8] transition-transform group-hover:scale-110" />
            )}

            {isPlaying && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6CC4A1] opacity-60" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#6CC4A1]" />
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
