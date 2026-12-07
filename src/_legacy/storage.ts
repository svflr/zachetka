import { reactive, ref, watch } from 'vue'
import { Preferences } from '@capacitor/preferences'
import type { AppState, Progress, Session } from './types'

const KEY = 'zachetka_state_v2'

export function emptyProgress(): Progress {
  return { best: {}, attempts: {}, totalAnswered: 0, totalCorrect: 0, streak: 0, lastDay: '', wrong: [], solved: [] }
}

export function emptySession(): Session {
  return {
    registered: false,
    name: 'Студент Обыкновенный',
    group: 'АС-23-04',
    email: 'student@example.com',
    phone: '',
    birth: '',
    docs: {},
  }
}

/** Единое реактивное состояние приложения. */
export const state = reactive<AppState>({
  session: emptySession(),
  progress: emptyProgress(),
  edits: {},
  active: null,
  last: null,
})

/** Текст ошибки сохранения: показывается на экране «Дисциплины» (как «Не удалось сохранить прогресс на устройстве»). */
export const storageError = ref('')

let ready = false

export async function loadState(): Promise<void> {
  try {
    const { value } = await Preferences.get({ key: KEY })
    if (value) {
      const saved = JSON.parse(value) as Partial<AppState>
      state.session = { ...emptySession(), ...saved.session }
      state.progress = { ...emptyProgress(), ...saved.progress }
      state.edits = saved.edits ?? {}
      state.active = saved.active ?? null
      state.last = saved.last ?? null
    }
  } catch (e) {
    console.error('Не удалось прочитать сохранённые данные', e)
    storageError.value = 'Не удалось восстановить сохранённый прогресс'
  }
  ready = true
  watch(
    state,
    async () => {
      if (!ready) return
      try {
        await Preferences.set({ key: KEY, value: JSON.stringify(state) })
        storageError.value = ''
      } catch (e) {
        console.error('Не удалось сохранить данные', e)
        storageError.value = 'Не удалось сохранить прогресс на устройстве'
      }
    },
    { deep: true },
  )
}

function dayString(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/** Сохраняет итог теста: лучший результат, серию дней и список ошибок. */
export function saveResult(setId: string, correct: number, total: number, askedIds: string[], wrongIds: string[]): void {
  const p = state.progress
  markSolved(askedIds.filter((id) => !wrongIds.includes(id)))
  p.best[setId] = Math.max(p.best[setId] ?? 0, correct)
  p.attempts[setId] = (p.attempts[setId] ?? 0) + 1
  p.totalAnswered += total
  p.totalCorrect += correct

  const today = dayString(new Date())
  if (p.lastDay !== today) {
    const y = new Date()
    y.setDate(y.getDate() - 1)
    p.streak = p.lastDay === dayString(y) ? p.streak + 1 : 1
    p.lastDay = today
  }
  updateWrong(askedIds, wrongIds)
}

/** Запоминает вопросы, на которые ответили верно. */
export function markSolved(ids: string[]): void {
  const have = new Set(state.progress.solved)
  for (const id of ids) have.add(id)
  state.progress.solved = [...have]
}

/** Убирает из списка ошибок вопросы, на которые ответили верно, и добавляет новые ошибки. */
export function updateWrong(askedIds: string[], wrongIds: string[]): void {
  markSolved(askedIds.filter((id) => !wrongIds.includes(id)))
  const keep = state.progress.wrong.filter((id) => !askedIds.includes(id))
  state.progress.wrong = [...keep, ...wrongIds.filter((id) => !keep.includes(id))]
}

export function resetAll(): void {
  state.session = emptySession()
  state.progress = emptyProgress()
  state.edits = {}
  state.active = null
  state.last = null
}
