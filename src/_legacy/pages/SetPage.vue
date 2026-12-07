<template>
  <Screen fallback="/disciplines">
    <h1 class="z-title">{{ set?.title }}</h1>
    <p class="z-sub">{{ set?.kind === 'exam' ? 'Экзамен' : 'Лабораторная' }} · {{ count }} {{ plural(count, 'вопрос', 'вопроса', 'вопросов') }}</p>

    <div style="margin-top: 32px">
      <button v-for="m in modes" :key="m.id" type="button" class="z-row" :class="{ sel: mode === m.id }" @click="mode = m.id">
        <div class="grow">
          <div class="rt">{{ m.title }}</div>
          <div class="rs">{{ m.hint }}</div>
        </div>
      </button>
    </div>

    <p v-if="mode === 'errors' && !wrongCount" class="z-error" style="margin-top: 14px">В этом наборе пока нет ошибок</p>

    <template v-if="unfinished">
      <p class="z-note" style="margin-top: 24px">Есть незавершённый тест</p>
      <button class="z-btn" style="margin-top: 12px" type="button" @click="resume">Продолжить начатый тест</button>
      <button class="z-btn ghost" type="button" @click="start">Начать заново</button>
    </template>
    <button v-else class="z-btn" style="margin-top: 40px" type="button" @click="start">Начать тест</button>
    <Upsell title="Подготовка без ограничений" :price="379" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { getSet } from '../data/content'
import { state } from '../storage'
import { plural } from '../utils'

type Mode = 'prep' | 'test' | 'errors'

const route = useRoute()
const ionRouter = useIonRouter()
const set = computed(() => getSet(String(route.params.id)))
const count = computed(() => set.value?.questions.length ?? 0)
const mode = ref<Mode>('test')

const modes: { id: Mode; title: string; hint: string }[] = [
  { id: 'prep', title: 'Подготовка', hint: 'Ответ и пояснение сразу' },
  { id: 'test', title: 'Проверка знаний', hint: 'Результат после всех вопросов' },
  { id: 'errors', title: 'Работа над ошибками', hint: 'Только вопросы с ошибками' },
]

const wrongCount = computed(() => set.value?.questions.filter((q) => state.progress.wrong.includes(q.id)).length ?? 0)

// Начатый тест именно этого набора можно продолжить.
const unfinished = computed(() => state.active?.setId === String(route.params.id))

function start() {
  if (mode.value === 'errors' && !wrongCount.value) return
  ionRouter.push(`/quiz/${route.params.id}?mode=${mode.value}`)
}

function resume() {
  const a = state.active
  if (a) ionRouter.push(`/quiz/${a.setId}?mode=${a.mode}&resume=1`)
}
</script>
