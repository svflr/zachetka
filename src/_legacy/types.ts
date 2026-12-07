export interface Option {
  id: string
  text: string
  is_correct: boolean
}

export interface Question {
  id: string
  setId: string
  text: string
  options: Option[]
  explanation: string
}

export interface QuestionSet {
  id: string
  title: string
  kind: 'lab' | 'exam'
  subjectId: string
  questions: Question[]
}

export type Access = 'open' | 'denied' | 'approval'

export interface Discipline {
  id: string
  code: string
  title: string
  semester: number
  /** Формы контроля по учебному плану: «экзамен», «зачёт», … */
  assessments: string[]
  kind: string
  access: Access
  /** Наборы вкладки «Лабораторные» */
  labSetIds: string[]
  /** Наборы вкладки «Экзамен» (пусто — вкладки нет) */
  examSetIds: string[]
}

export interface AttachedDoc {
  name: string
  size: number
}

export interface Session {
  registered: boolean
  name: string
  group: string
  email: string
  phone: string
  birth: string
  docs: Record<string, AttachedDoc>
}

export interface Progress {
  best: Record<string, number>
  attempts: Record<string, number>
  totalAnswered: number
  totalCorrect: number
  streak: number
  lastDay: string
  wrong: string[]
  /** Вопросы, на которые хотя бы раз ответили верно (для «Допуска к сессии») */
  solved: string[]
}

export type QuizMode = 'prep' | 'test' | 'errors'

/** Начатый и не завершённый тест — его можно продолжить. */
export interface ActiveQuiz {
  setId: string
  mode: QuizMode
  ids: string[]
  index: number
  /** Выбранный вариант для каждого вопроса (по порядку), null — ещё не отвечено */
  picks: (string | null)[]
  /** Для режимов с мгновенной проверкой: ответ на текущий вопрос уже показан */
  checked: boolean
  elapsed: number
}

/** Итог последнего теста — нужен для экрана «Разбор ответов». */
export interface LastResult {
  setId: string
  title: string
  mode: QuizMode
  seconds: number
  items: { id: string; pick: string | null; ok: boolean }[]
}

export interface QuestionEdit {
  text: string
  options: { id: string; text: string }[]
  correctId: string
}

export interface AppState {
  session: Session
  progress: Progress
  edits: Record<string, QuestionEdit>
  active: ActiveQuiz | null
  last: LastResult | null
}
