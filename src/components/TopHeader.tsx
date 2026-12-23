import { ChevronRight, Home, Menu, Moon, Search, Sun } from 'lucide-react'
import type { GrammarChapter, GrammarPoint } from '../types/grammar'
import { PomodoroMini } from './PomodoroMini'
import { TtsSpeedToggle } from './TtsControls'

interface TopHeaderProps {
  activeChapter: GrammarChapter | null
  activePoint: GrammarPoint | null
  isNight: boolean
  onToggleTheme: () => void
  onOpenMobileMenu: () => void
  onGoHome: () => void
  onSelectChapter: (chapterId: string) => void
  onOpenSearch: () => void
}

export function TopHeader({
  activeChapter,
  activePoint,
  isNight,
  onToggleTheme,
  onOpenMobileMenu,
  onGoHome,
  onSelectChapter,
  onOpenSearch,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-pastel)] bg-[var(--surface-card)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Left: Mobile drawer trigger + Breadcrumb */}
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở danh mục chương"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-primary transition hover:border-[#EB86A8] lg:hidden cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <nav
            aria-label="Đường dẫn"
            className="flex min-w-0 items-center gap-1 overflow-hidden text-xs sm:text-sm"
          >
            <button
              type="button"
              onClick={onGoHome}
              title="Trang chủ"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 font-semibold text-secondary transition hover:bg-[#EB86A8]/12 hover:text-primary cursor-pointer"
            >
              <Home className="h-3.5 w-3.5 text-[#EB86A8]" />
              {!activeChapter && <span className="hidden sm:inline">Trang chủ</span>}
            </button>

            {activeChapter && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                <button
                  type="button"
                  onClick={() => onSelectChapter(activeChapter.id)}
                  className={`inline-flex min-w-0 items-center gap-1 rounded-full px-2 py-1 transition cursor-pointer ${
                    activePoint
                      ? 'font-medium text-secondary hover:text-primary'
                      : 'font-bold text-primary'
                  }`}
                >
                  <span className="shrink-0">Ch.{activeChapter.num}</span>
                  {!activePoint && (
                    <span className="font-kr hidden truncate xl:inline">
                      {activeChapter.titleKr}
                    </span>
                  )}
                </button>
              </>
            )}

            {activePoint && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="font-kr truncate font-bold text-[#D96C92]">
                  Mục {activePoint.id}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Quick Search + TTS Speed + Mini Pomodoro + Soft Night Toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] px-3 py-1.5 text-xs text-secondary transition hover:border-[#EB86A8] hover:text-primary cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[#7DB9F0]" />
            <span className="hidden md:inline 2xl:hidden">Tìm ngữ pháp</span>
            <span className="hidden 2xl:inline">Tìm ngữ pháp (더라니, 바에야...)</span>
            <kbd className="hidden rounded bg-[#EB86A8]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#D96C92] sm:inline">
              Ctrl K
            </kbd>
          </button>

          <TtsSpeedToggle compact />

          <PomodoroMini />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isNight ? 'Chuyển sang Light Pastel' : 'Chuyển sang Soft Night Mode'}
            title={isNight ? 'Light Pastel (Mặc định)' : 'Soft Night Mode (Dịu mắt ban đêm)'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-pastel)] bg-[var(--surface-card-strong)] text-primary transition hover:border-[#B5A8E6] cursor-pointer"
          >
            {isNight ? (
              <Sun className="h-4 w-4 text-[#F4D08A]" />
            ) : (
              <Moon className="h-4 w-4 text-[#9B89D6]" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
