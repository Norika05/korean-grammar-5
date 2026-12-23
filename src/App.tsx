import { useCallback, useEffect, useMemo, useState } from 'react'
import rawGrammarData from './data/grammarData.json'
import type { GrammarDataset } from './types/grammar'
import { useTheme } from './hooks/useTheme'
import { useStudyProgress } from './hooks/useStudyProgress'
import { Sidebar } from './components/Sidebar'
import { TopHeader } from './components/TopHeader'
import { DashboardView } from './components/DashboardView'
import { ChapterView } from './components/ChapterView'
import { PointDetailView } from './components/PointDetailView'
import { SearchModal } from './components/SearchModal'
import { ChillAudioWidget } from './components/ChillAudioWidget'
import { TtsToast } from './components/TtsControls'

const dataset = rawGrammarData as GrammarDataset

type RouteView =
  | { kind: 'home' }
  | { kind: 'chapter'; chapterId: string }
  | { kind: 'point'; pointId: string }

export function App() {
  const { isNight, toggleTheme, enable3D, toggle3D } = useTheme()
  const {
    progress,
    isMastered,
    isReview,
    toggleMastered,
    toggleReview,
    setLastVisited,
    setExerciseNote,
  } = useStudyProgress()

  const [view, setView] = useState<RouteView>({ kind: 'home' })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const allPoints = useMemo(
    () => dataset.chapters.flatMap((c) => c.points),
    [],
  )

  // Global Ctrl+K / Cmd+K quick search shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleGoHome = useCallback(() => {
    setView({ kind: 'home' })
    scrollTop()
  }, [])

  const handleSelectChapter = useCallback((chapterId: string) => {
    setView({ kind: 'chapter', chapterId })
    scrollTop()
  }, [])

  const handleSelectPoint = useCallback(
    (pointId: string) => {
      setView({ kind: 'point', pointId })
      setLastVisited(pointId)
      scrollTop()
    },
    [setLastVisited],
  )

  const activePoint =
    view.kind === 'point'
      ? allPoints.find((p) => p.id === view.pointId) ?? null
      : null

  const activeChapter =
    view.kind === 'chapter'
      ? dataset.chapters.find((c) => c.id === view.chapterId) ?? null
      : activePoint
        ? dataset.chapters.find((c) => c.id === activePoint.chapterId) ?? null
        : null

  const chapterIdx = activeChapter
    ? dataset.chapters.findIndex((c) => c.id === activeChapter.id)
    : -1
  const prevChapter = chapterIdx > 0 ? dataset.chapters[chapterIdx - 1] : null
  const nextChapter =
    chapterIdx >= 0 && chapterIdx < dataset.chapters.length - 1
      ? dataset.chapters[chapterIdx + 1]
      : null

  const pointIdx = activePoint
    ? allPoints.findIndex((p) => p.id === activePoint.id)
    : -1
  const prevPoint = pointIdx > 0 ? allPoints[pointIdx - 1] : null
  const nextPoint =
    pointIdx >= 0 && pointIdx < allPoints.length - 1 ? allPoints[pointIdx + 1] : null

  return (
    <div className="relative flex min-h-screen w-full text-primary">
      {/* Ambient soft pastel clouds (subtle & airy) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute -left-24 -top-24 h-96 w-96 rounded-full blur-3xl opacity-40"
          style={{
            background: isNight
              ? 'radial-gradient(circle, rgba(235,134,168,0.22), transparent 70%)'
              : 'radial-gradient(circle, rgba(255,205,224,0.65), transparent 70%)',
          }}
        />
        <div
          className="absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-40"
          style={{
            background: isNight
              ? 'radial-gradient(circle, rgba(125,185,240,0.2), transparent 70%)'
              : 'radial-gradient(circle, rgba(202,229,255,0.65), transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full blur-3xl opacity-35"
          style={{
            background: isNight
              ? 'radial-gradient(circle, rgba(181,168,230,0.2), transparent 70%)'
              : 'radial-gradient(circle, rgba(226,218,255,0.65), transparent 70%)',
          }}
        />
      </div>

      {/* Left Frosted Sidebar */}
      <Sidebar
        chapters={dataset.chapters}
        activeChapterId={activeChapter?.id ?? null}
        activePointId={activePoint?.id ?? null}
        masteredIds={progress.masteredIds}
        reviewIds={progress.reviewIds}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onGoHome={handleGoHome}
        onSelectChapter={handleSelectChapter}
        onSelectPoint={handleSelectPoint}
      />

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          activeChapter={activeChapter}
          activePoint={activePoint}
          isNight={isNight}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onGoHome={handleGoHome}
          onSelectChapter={handleSelectChapter}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 sm:px-6 lg:px-8">
          {view.kind === 'home' && (
            <DashboardView
              dataset={dataset}
              allPoints={allPoints}
              masteredIds={progress.masteredIds}
              reviewIds={progress.reviewIds}
              lastVisitedPointId={progress.lastVisitedPointId}
              isNight={isNight}
              enable3D={enable3D}
              onToggle3D={toggle3D}
              onSelectChapter={handleSelectChapter}
              onSelectPoint={handleSelectPoint}
              onOpenSearch={() => setSearchOpen(true)}
            />
          )}

          {view.kind === 'chapter' && activeChapter && (
            <ChapterView
              chapter={activeChapter}
              prevChapter={prevChapter}
              nextChapter={nextChapter}
              masteredIds={progress.masteredIds}
              reviewIds={progress.reviewIds}
              isNight={isNight}
              onGoHome={handleGoHome}
              onSelectChapter={handleSelectChapter}
              onSelectPoint={handleSelectPoint}
              onToggleMastered={toggleMastered}
              onToggleReview={toggleReview}
            />
          )}

          {view.kind === 'point' && activeChapter && activePoint && (
            <PointDetailView
              chapter={activeChapter}
              point={activePoint}
              prevPoint={prevPoint}
              nextPoint={nextPoint}
              appendixNote={dataset.meta.appendixNote}
              mastered={isMastered(activePoint.id)}
              review={isReview(activePoint.id)}
              isNight={isNight}
              exerciseNotes={progress.exerciseNotes}
              onBackToChapter={handleSelectChapter}
              onSelectPoint={handleSelectPoint}
              onToggleMastered={toggleMastered}
              onToggleReview={toggleReview}
              onSetExerciseNote={setExerciseNote}
            />
          )}
        </main>
      </div>

      {/* Ctrl+K Quick Search Modal */}
      <SearchModal
        open={searchOpen}
        chapters={dataset.chapters}
        allPoints={allPoints}
        masteredIds={progress.masteredIds}
        reviewIds={progress.reviewIds}
        onClose={() => setSearchOpen(false)}
        onSelectPoint={handleSelectPoint}
        onSelectChapter={handleSelectChapter}
      />

      {/* Floating Web Audio Chill Widget (Rain / Lo-fi / Mix) */}
      <ChillAudioWidget />

      {/* Pastel TTS Toast notification when ko-KR voice unavailable */}
      <TtsToast />
    </div>
  )
}

export default App
