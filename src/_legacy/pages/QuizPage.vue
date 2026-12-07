<template>
  <Screen fallback="/disciplines">
    <!-- Пустой набор -->
    <template v-if="!questions.length">
      <h1 class="z-title">Нет вопросов</h1>
      <p class="z-sub">Здесь пока нечего проходить.</p>
      <div class="z-spacer" />
      <button class="z-btn" type="button" @click="toDisciplines">Вернуться к дисциплинам</button>
    </template>

    <!-- Итог -->
    <template v-else-if="finished">
      <h1 class="z-title">Протокол проверки</h1>
      <p class="z-sub" style="margin-top: 14px">{{ resultTitle }}</p>

      <p class="z-big ink" style="margin-top: 64px">{{ correctCount }} из {{ questions.length }}</p>
      <p class="z-verdict" :class="passed ? 'ok' : 'bad'" style="margin-top: 14px; font-size: 18px">
        {{ passed ? 'Зачтено' : 'Не зачтено' }}
      </p>
      <p class="z-note" style="margin-top: 6px">{{ percent }}% · для зачёта нужно 70%</p>

      <div class="z-stats">
        <div><div class="k">Верно</div><div class="v">{{ correctCount }}</div></div>
        <div><div class="k">Ошибки</div><div class="v">{{ wrongCount }}</div></div>
        <div><div class="k">Время</div><div class="v">{{ formatTime(seconds) }}</div></div>
      </div>

      <div class="z-spacer" />
      <button class="z-btn" type="button" :disabled="!wrongCount" @click="ionRouter.navigate('/errors', 'forward', 'push')">Работа над ошибками</button>
      <button class="z-btn ghost" type="button" @click="ionRouter.navigate('/review', 'forward', 'push')">Разбор всех ответов</button>
      <button class="z-btn ghost" type="button" @click="toDisciplines">Вернуться к дисциплинам</button>
      <Upsell title="Сохранить подробный результат" :price="479" size="sm" />
    </template>

    <!-- Вопрос -->
    <template v-else-if="current">
      <h1 class="z-title" style="margin-top: 26px">{{ current.text }}</h1>

      <template v-if="mode === 'errors'">
        <p class="z-sub">{{ setTitleOf(current.setId) }} · вопрос {{ index + 1 }} из {{ questions.length }}</p>
      </template>
      <template v-else>
        <div class="z-meta">
          <span>{{ set?.title }}</span>
          <span>{{ index + 1 }} из {{ questions.length }}</span>
        </div>
        <div class="z-progress"><i :style="{ width: ((index + 1) / questions.length) * 100 + '%' }" /></div>
      </template>

      <div style="margin-top: 22px">
        <AnswerOption
          v-for="(o, i) in current.options"
          :key="o.id"
          :letter="LETTERS[i]"
          :text="o.text"
          :state="optionState(o)"
          :locked="showFeedback"
          @pick="pick(o.id)"
        />
      </div>

      <template v-if="showFeedback">
        <p class="z-verdict" :class="isRight ? 'ok' : 'bad'">{{ isRight ? 'Показания приняты' : 'Не зачтено' }}</p>
        <p class="z-note">{{ current.explanation }}</p>
      </template>

      <button v-if="canContinue" class="z-btn" style="margin-top: 28px" type="button" @click="next">
        {{ isLast ? 'Получить результат' : 'Следующий вопрос' }}
      </button>
      <button v-if="index > 0" class="z-btn ghost" :style="{ marginTop: canContinue ? '0' : '28px' }" type="button" @click="prev">
        Предыдущий вопрос
      </button>

      <Upsell :title="upsell.title" :price="upsell.price" :size="upsell.size" />
    </template>
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import AnswerOption from '../components/AnswerOption.vue'
import { getSet } from '../data/content'
import { saveResult, state, updateWrong } from '../storage'
import { LETTERS, formatTime, resolveQuestion } from '../utils'
import type { Option, Question, QuizMode } from '../types'

const route = useRoute()
const ionRouter = useIonRouter()

const setId = String(route.params.id)
const queryMode = String(route.query.mode ?? 'test')
const mode: QuizMode = queryMode === 'prep' || queryMode === 'errors' ? queryMode : 'test'
const set = getSet(setId)

const setTitleOf = (id: string) => getSet(id)?.title ?? ''

// Продолжение начатого теста: набор вопросов и ответы берём из сохранённого состояния.
const saved = route.query.resume && state.active && state.active.setId === setId && state.active.mode === mode ? state.active : null

// Набор вопросов фиксируем на старте: так ответы не «прыгают» во время прохождения.
function collect(): Question[] {
  let ids: string[]
  if (saved) {
    ids = saved.ids
  } else if (mode === 'errors') {
    ids = setId === 'errors' ? [...state.progress.wrong] : (set?.questions ?? []).filter((q) => state.progress.wrong.includes(q.id)).map((q) => q.id)
  } else {
    ids = (set?.questions ?? []).map((q) => q.id)
  }
  return ids.map(resolveQuestion).filter((q): q is Question => !!q)
}
const questions = collect()

const index = ref(saved ? Math.min(saved.index, Math.max(0, questions.length - 1)) : 0)
const picks = ref<(string | null)[]>(questions.map((_, i) => (saved ? saved.picks[i] ?? null : null)))
const immediate = mode !== 'test'
const checked = ref(saved ? saved.checked : false)
const finished = ref(false)
const seconds = ref(0)
const elapsedBase = saved?.elapsed ?? 0
const startedAt = Date.now()
const elapsedNow = () => elapsedBase + Math.round((Date.now() - startedAt) / 1000)

const current = computed(() => questions[index.value])
const selected = computed(() => picks.value[index.value] ?? null)
const isLast = computed(() => index.value === questions.length - 1)
const showFeedback = computed(() => immediate && checked.value)
const isRight = computed(() => !!current.value?.options.find((o) => o.id === selected.value)?.is_correct)
const canContinue = computed(() => (immediate ? checked.value : selected.value !== null))

const okAt = (i: number) => !!questions[i]?.options.find((o) => o.id === picks.value[i])?.is_correct
const correctCount = computed(() => questions.filter((_, i) => okAt(i)).length)
const wrongCount = computed(() => questions.length - correctCount.value)
const percent = computed(() => (questions.length ? Math.round((correctCount.value / questions.length) * 100) : 0))
const passed = computed(() => questions.length > 0 && correctCount.value / questions.length >= 0.7)
const resultTitle = computed(() => (mode === 'errors' ? 'Работа над ошибками' : set?.title ?? ''))

/** Сохраняем ход теста, чтобы его можно было продолжить после выхода. */
function persist() {
  if (finished.value || !questions.length) return
  state.active = {
    setId,
    mode,
    ids: questions.map((q) => q.id),
    index: index.value,
    picks: [...picks.value],
    checked: checked.value,
    elapsed: elapsedNow(),
  }
}

function pick(optionId: string) {
  if (showFeedback.value) return
  picks.value[index.value] = optionId
  if (immediate) checked.value = true
  persist()
}

function optionState(o: Option): 'idle' | 'selected' | 'correct' | 'wrong' {
  if (showFeedback.value) {
    if (o.is_correct) return 'correct'
    if (o.id === selected.value) return 'wrong'
    return 'idle'
  }
  return o.id === selected.value ? 'selected' : 'idle'
}

function goTo(i: number) {
  index.value = i
  // Вернувшись к уже отвеченному вопросу в режиме с проверкой, показываем ответ и пояснение.
  checked.value = immediate && picks.value[i] !== null
  persist()
}

function next() {
  if (!canContinue.value || !current.value) return
  if (isLast.value) {
    finish()
    return
  }
  goTo(index.value + 1)
}

function prev() {
  if (index.value > 0) goTo(index.value - 1)
}

function finish() {
  seconds.value = elapsedNow()
  const asked = questions.map((q) => q.id)
  const wrong = questions.filter((_, i) => !okAt(i)).map((q) => q.id)
  if (mode === 'errors') updateWrong(asked, wrong)
  else saveResult(setId, correctCount.value, questions.length, asked, wrong)
  state.last = {
    setId,
    title: resultTitle.value,
    mode,
    seconds: seconds.value,
    items: questions.map((q, i) => ({ id: q.id, pick: picks.value[i], ok: okAt(i) })),
  }
  state.active = null
  finished.value = true
}

const upsell = computed<{ title: string; price: number; size: 'sm' | 'md' | 'lg' }>(() => {
  if (mode === 'errors') {
    return index.value % 2 === 1
      ? { title: 'Открыть пояснения к протоколам', price: 769, size: 'lg' }
      : { title: 'Тренироваться без ограничений', price: 789, size: 'lg' }
  }
  if (showFeedback.value) {
    return isRight.value
      ? { title: 'Дополнительные задания', price: 449, size: 'md' }
      : { title: 'Подробные объяснения ошибок', price: 429, size: 'md' }
  }
  return { title: 'Отключить предложения подписки', price: 399, size: 'lg' }
})

const toDisciplines = () => ionRouter.navigate('/disciplines', 'root', 'replace')
</script>
