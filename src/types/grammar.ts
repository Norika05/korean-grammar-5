export interface TableData {
  title?: string
  headers: string[]
  rows: string[][]
}

export interface GrammarExample {
  kr: string
  vn: string
}

export type ExerciseType =
  | 'fill_blank'
  | 'multiple_choice'
  | 'matching'
  | 'passage_fill'
  | 'transform'
  | 'sentence_make'

export interface GrammarExercise {
  label: string
  shortLabel: string
  type: ExerciseType
  sample: string | null
  wordBank: string[]
  items: string[]
}

export interface GrammarAnswerBlock {
  exerciseLabel: string
  raw: string
  items: string[]
}

export interface GrammarPoint {
  id: string
  chapterId: string
  chapterNum: number
  title: string
  vnTitle: string
  page: string
  explanations: string[]
  structure: string
  extraTable: TableData | null
  examples: GrammarExample[]
  exercises: GrammarExercise[]
  answers: GrammarAnswerBlock[]
}

export interface GrammarChapter {
  id: string
  num: number
  titleKr: string
  titleVn: string
  pages: string
  summaryTable: TableData
  points: GrammarPoint[]
}

export interface GrammarDatasetMeta {
  title: string
  subtitle: string
  tagline: string
  guideTitle: string
  guideItems: string[]
  tocTitle: string
  appendixTitle: string
  appendixNote: string
  sourceFile: string
  stats: {
    chapters: number
    points: number
    exercises: number
    answers: number
    examples: number
    extraTables: number
  }
}

export interface GrammarDataset {
  meta: GrammarDatasetMeta
  chapters: GrammarChapter[]
}
