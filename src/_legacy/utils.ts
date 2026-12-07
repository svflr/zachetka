import type { Question } from './types'
import { findQuestion } from './data/content'
import { state } from './storage'

export const LETTERS = ['А', 'Б', 'В', 'Г', 'Д']

export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n) % 100
  const b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} КБ`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Вопрос с учётом правок из редактора. */
export function resolveQuestion(id: string): Question | undefined {
  const base = findQuestion(id)
  if (!base) return undefined
  const edit = state.edits[id]
  if (!edit) return base
  return {
    ...base,
    text: edit.text,
    options: base.options.map((o) => ({
      ...o,
      text: edit.options.find((e) => e.id === o.id)?.text ?? o.text,
      is_correct: o.id === edit.correctId,
    })),
  }
}
