import { useCallback, useEffect, useState } from 'react'

export interface StudyProgressState {
  masteredIds: string[]
  reviewIds: string[]
  lastVisitedPointId: string | null
  exerciseNotes: Record<string, string>
}

const STORAGE_KEY = 'gikg5_study_progress_v1'

const DEFAULT_STATE: StudyProgressState = {
  masteredIds: [],
  reviewIds: [],
  lastVisitedPointId: null,
  exerciseNotes: {},
}

function loadInitialProgress(): StudyProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      reviewIds: Array.isArray(parsed.reviewIds) ? parsed.reviewIds : [],
      lastVisitedPointId: typeof parsed.lastVisitedPointId === 'string' ? parsed.lastVisitedPointId : null,
      exerciseNotes:
        parsed.exerciseNotes && typeof parsed.exerciseNotes === 'object' ? parsed.exerciseNotes : {},
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgressState>(loadInitialProgress)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress])

  const toggleMastered = useCallback((pointId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredIds.includes(pointId)
      const masteredIds = exists
        ? prev.masteredIds.filter((id) => id !== pointId)
        : [...prev.masteredIds, pointId]
      return { ...prev, masteredIds }
    })
  }, [])

  const toggleReview = useCallback((pointId: string) => {
    setProgress((prev) => {
      const exists = prev.reviewIds.includes(pointId)
      const reviewIds = exists
        ? prev.reviewIds.filter((id) => id !== pointId)
        : [...prev.reviewIds, pointId]
      return { ...prev, reviewIds }
    })
  }, [])

  const setLastVisited = useCallback((pointId: string) => {
    setProgress((prev) =>
      prev.lastVisitedPointId === pointId ? prev : { ...prev, lastVisitedPointId: pointId },
    )
  }, [])

  const setExerciseNote = useCallback((noteKey: string, value: string) => {
    setProgress((prev) => ({
      ...prev,
      exerciseNotes: { ...prev.exerciseNotes, [noteKey]: value },
    }))
  }, [])

  const isMastered = useCallback(
    (pointId: string) => progress.masteredIds.includes(pointId),
    [progress.masteredIds],
  )

  const isReview = useCallback(
    (pointId: string) => progress.reviewIds.includes(pointId),
    [progress.reviewIds],
  )

  return {
    progress,
    isMastered,
    isReview,
    toggleMastered,
    toggleReview,
    setLastVisited,
    setExerciseNote,
  }
}
