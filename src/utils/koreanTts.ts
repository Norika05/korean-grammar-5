import { useSyncExternalStore } from 'react'

export const DEFAULT_TTS_RATE = 0.9
export const TTS_RATE_SLOW = 0.75
export const TTS_RATE_NORMAL = 0.95

const RATE_STORAGE_KEY = 'gikg5_tts_rate_v1'

export interface KoreanTtsSnapshot {
  speakingId: string | null
  rate: number
  isSupported: boolean
  hasKoreanVoice: boolean
  voiceName: string | null
  toastMessage: string | null
}

const FEMALE_VOICE_PATTERNS = [
  'sunhi',
  'yuna',
  'google 한국의',
  'google korean',
  'heami',
  'sora',
  'narae',
  'seoyeon',
  'jiyun',
  'female',
]

function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

export function pickBestKoreanVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const koVoices = voices.filter((v) => {
    const lang = (v.lang || '').toLowerCase().replace('_', '-')
    return lang === 'ko' || lang.startsWith('ko-')
  })

  if (koVoices.length === 0) return null

  const scored = koVoices.map((voice, idx) => {
    const name = voice.name.toLowerCase()
    const lang = (voice.lang || '').toLowerCase().replace('_', '-')
    let score = 0

    for (let i = 0; i < FEMALE_VOICE_PATTERNS.length; i++) {
      if (name.includes(FEMALE_VOICE_PATTERNS[i])) {
        score += 100 - i * 8
        break
      }
    }

    if (name.includes('natural') || name.includes('online') || name.includes('neural')) {
      score += 20
    }
    if (lang === 'ko-kr') {
      score += 10
    }
    if (voice.default) {
      score += 2
    }

    return { voice, score, idx }
  })

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx)
  return scored[0]?.voice ?? null
}

/**
 * Clean Korean text before sending to Web Speech API:
 * - Removes dialogue speaker labels (가:, 나:, A:, B:)
 * - Replaces slash separators between turns with natural pauses
 * - Strips parenthetical Vietnamese notes (parentheses with no Hangul)
 * - Cleans grammar hyphens while keeping Hangul, numbers, and natural punctuation
 */
export function sanitizeKoreanForSpeech(raw: string): string {
  let text = raw.trim()

  // Remove parenthetical notes that do not contain any Hangul (e.g. "(Kính ngữ chủ thể)")
  text = text.replace(/\([^()]*\)/g, (match) => (/[가-힣]/.test(match) ? match : ''))

  // Remove speaker prefixes at start or right after "/" or newline: "가:", "나:", "A:", "B:"
  text = text.replace(/(?:^|[\n/])\s*(?:가|나|[A-Za-z])\s*:\s*/g, (match) =>
    match.includes('/') || match.includes('\n') ? '. ' : '',
  )

  // Replace remaining slash separators with natural pause
  text = text.replace(/\s*\/\s*/g, ', ')

  // Clean grammar prefix hyphens like "-더라고(요)" -> "더라고(요)"
  text = text.replace(/(?:^|\s)-+/g, ' ')
  text = text.replace(/-+(?=\s|$)/g, '')

  // Remove optional Korean grammar parentheses like "(요)" or "(으)" -> read fluidly without brackets
  text = text.replace(/[()]/g, '')

  // Remove residual standalone Vietnamese/Latin explanation words (keep short acronyms like TV, SNS, TOPIK)
  text = text.replace(/\b(?!(?:TV|SNS|TOPIK|IT|AI|K-POP)\b)[A-Za-zÀ-ỹ]{2,}\b/g, '')

  // Normalize punctuation & whitespace
  text = text.replace(/\s*([.,!?])\s*/g, '$1 ')
  text = text.replace(/([.,!?])\s*\./g, '$1')
  text = text.replace(/\s+/g, ' ').trim()

  return text
}

function loadSavedRate(): number {
  if (typeof window === 'undefined') return DEFAULT_TTS_RATE
  try {
    const raw = localStorage.getItem(RATE_STORAGE_KEY)
    if (!raw) return DEFAULT_TTS_RATE
    const parsed = parseFloat(raw)
    if (parsed === TTS_RATE_SLOW || parsed === TTS_RATE_NORMAL || parsed === DEFAULT_TTS_RATE) {
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TTS_RATE
}

class KoreanTtsStore {
  private speakingId: string | null = null
  private rate: number = loadSavedRate()
  private voices: SpeechSynthesisVoice[] = []
  private bestVoice: SpeechSynthesisVoice | null = null
  private toastMessage: string | null = null
  private toastTimer: number | null = null
  private speechToken = 0
  private initialized = false
  private listeners = new Set<() => void>()
  private snapshot: KoreanTtsSnapshot

  constructor() {
    this.snapshot = this.buildSnapshot()
    this.initVoices()
  }

  private buildSnapshot(): KoreanTtsSnapshot {
    return {
      speakingId: this.speakingId,
      rate: this.rate,
      isSupported: isSpeechSupported(),
      hasKoreanVoice: this.bestVoice !== null,
      voiceName: this.bestVoice?.name ?? null,
      toastMessage: this.toastMessage,
    }
  }

  private emit() {
    this.snapshot = this.buildSnapshot()
    this.listeners.forEach((fn) => fn())
  }

  private refreshVoices() {
    if (!isSpeechSupported()) return
    const loaded = window.speechSynthesis.getVoices()
    if (loaded.length > 0) {
      this.voices = loaded
      this.bestVoice = pickBestKoreanVoice(loaded)
      this.emit()
    }
  }

  private initVoices() {
    if (this.initialized || !isSpeechSupported()) return
    this.initialized = true
    this.refreshVoices()

    const handleVoicesChanged = () => {
      this.refreshVoices()
    }

    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged)
    } else {
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged
    }
  }

  private waitForVoicesOnce(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
    if (!isSpeechSupported()) return Promise.resolve([])
    const existing = window.speechSynthesis.getVoices()
    if (existing.length > 0) {
      this.voices = existing
      this.bestVoice = pickBestKoreanVoice(existing)
      return Promise.resolve(existing)
    }

    return new Promise((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        const list = window.speechSynthesis.getVoices()
        this.voices = list
        this.bestVoice = pickBestKoreanVoice(list)
        this.emit()
        resolve(list)
      }

      const timer = window.setTimeout(finish, timeoutMs)
      const onVoices = () => {
        window.clearTimeout(timer)
        window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices)
        finish()
      }
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoices)
    })
  }

  showToast(message: string) {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer)
    }
    this.toastMessage = message
    this.emit()
    this.toastTimer = window.setTimeout(() => {
      this.toastMessage = null
      this.toastTimer = null
      this.emit()
    }, 5500)
  }

  dismissToast() {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer)
      this.toastTimer = null
    }
    if (this.toastMessage !== null) {
      this.toastMessage = null
      this.emit()
    }
  }

  setRate(nextRate: number) {
    this.rate = nextRate
    try {
      localStorage.setItem(RATE_STORAGE_KEY, String(nextRate))
    } catch {
      // ignore
    }
    this.emit()
  }

  toggleRate() {
    const next = this.rate <= TTS_RATE_SLOW ? TTS_RATE_NORMAL : TTS_RATE_SLOW
    this.setRate(next)
  }

  stop() {
    this.speechToken += 1
    if (isSpeechSupported()) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore cancel errors
      }
    }
    if (this.speakingId !== null) {
      this.speakingId = null
      this.emit()
    }
  }

  async speak(id: string, rawText: string, customRate?: number) {
    // Clicking the currently speaking item stops playback immediately
    if (this.speakingId === id) {
      this.stop()
      return
    }

    if (!isSpeechSupported()) {
      this.showToast(
        'Trình duyệt hiện tại chưa hỗ trợ Web Speech API. Bạn hãy mở bằng Microsoft Edge hoặc Google Chrome để nghe phát âm tiếng Hàn nhé!',
      )
      return
    }

    // Cancel any ongoing speech before starting a new sentence
    this.stop()
    const token = this.speechToken

    // Ensure voice list has loaded
    if (this.voices.length === 0) {
      await this.waitForVoicesOnce()
    } else {
      this.refreshVoices()
    }

    // Another call interrupted while waiting for voices
    if (token !== this.speechToken) return

    if (!this.bestVoice) {
      this.showToast(
        'Thiết bị chưa có giọng đọc tiếng Hàn (ko-KR). Hãy mở bằng Microsoft Edge / Google Chrome hoặc cài thêm gói giọng tiếng Hàn trong cài đặt hệ thống nhé!',
      )
      return
    }

    const cleaned = sanitizeKoreanForSpeech(rawText)
    if (!cleaned) return

    const utterance = new SpeechSynthesisUtterance(cleaned)
    utterance.voice = this.bestVoice
    utterance.lang = this.bestVoice.lang || 'ko-KR'
    utterance.rate = customRate ?? this.rate
    utterance.pitch = 1.0

    utterance.onstart = () => {
      if (token !== this.speechToken) return
      this.speakingId = id
      this.emit()
    }

    utterance.onend = () => {
      if (token !== this.speechToken) return
      this.speakingId = null
      this.emit()
    }

    utterance.onerror = (event) => {
      if (token !== this.speechToken) return
      this.speakingId = null
      this.emit()
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        this.showToast(
          'Không thể phát âm tiếng Hàn trên trình duyệt này. Hãy thử mở bằng Edge/Chrome hoặc kiểm tra gói giọng ko-KR nhé!',
        )
      }
    }

    // Optimistically reflect active state right away for crisp visual feedback
    this.speakingId = id
    this.emit()

    try {
      window.speechSynthesis.speak(utterance)
    } catch {
      if (token === this.speechToken) {
        this.speakingId = null
        this.emit()
        this.showToast(
          'Không thể khởi chạy giọng đọc tiếng Hàn. Hãy thử mở bằng Microsoft Edge hoặc Google Chrome nhé!',
        )
      }
    }
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = () => this.snapshot
}

const ttsStore = new KoreanTtsStore()

export function speakKorean(id: string, text: string, rate?: number) {
  return ttsStore.speak(id, text, rate)
}

export function stopKoreanSpeech() {
  ttsStore.stop()
}

export function setKoreanTtsRate(rate: number) {
  ttsStore.setRate(rate)
}

export function toggleKoreanTtsRate() {
  ttsStore.toggleRate()
}

export function dismissKoreanTtsToast() {
  ttsStore.dismissToast()
}

export function useKoreanTts() {
  const state = useSyncExternalStore(ttsStore.subscribe, ttsStore.getSnapshot, ttsStore.getSnapshot)

  return {
    ...state,
    speak: speakKorean,
    stop: stopKoreanSpeech,
    setRate: setKoreanTtsRate,
    toggleRate: toggleKoreanTtsRate,
    dismissToast: dismissKoreanTtsToast,
  }
}
