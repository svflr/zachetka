<template>
  <Screen :back="false" :tabs="true">
    <h1 class="z-title" style="margin-top: 52px">Дисциплины</h1>

    <div ref="seg" class="z-seg scroll">
      <button v-for="s in semesters" :key="s" type="button" :data-sem="s" :class="{ on: semester === s }" @click="semester = s">
        {{ s }} семестр
      </button>
    </div>

    <p class="z-sub" style="margin-top: 28px; font-size: 12px">Допуск к сессии</p>
    <p class="z-big ink" style="margin: 8px 0 0; font-size: 26px">{{ got }} из {{ need }}</p>
    <p class="z-sub" style="margin-top: 6px; font-size: 12px">правильных ответов</p>

    <template v-if="state.active">
      <p class="z-note" style="margin-top: 16px">Есть незавершённый тест</p>
      <button class="z-btn ghost" style="margin-top: 8px" type="button" @click="resume">Продолжить начатый тест</button>
    </template>
    <p v-if="storageError" class="z-error" style="margin-top: 12px">{{ storageError }}</p>

    <div style="margin-top: 20px">
      <button v-for="d in list" :key="d.id" type="button" class="z-row" style="padding: 24px 0" @click="open(d)">
        <div class="grow">
          <div class="rt ell">{{ d.title }}</div>
          <div class="rs">{{ d.labSetIds.length }} {{ plural(d.labSetIds.length, 'набор', 'набора', 'наборов') }} · {{ statusText(d) }}</div>
        </div>
        <IconCheck v-if="d.access === 'open'" class="z-ico ok" />
        <IconCross v-else class="z-ico bad" />
      </button>
      <p v-if="!list.length" class="z-sub">В этом семестре дисциплин нет</p>
    </div>

    <div class="z-spacer" />
    <Upsell title="Открыть все дисциплины" :price="319" size="sm" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { onIonViewDidEnter, toastController, useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { IconCheck, IconCross } from '../components/Icons'
import { disciplines, semesterQuestionIds, semesters } from '../data/content'
import { state, storageError } from '../storage'
import { plural } from '../utils'
import type { Discipline } from '../types'

const ionRouter = useIonRouter()
const semester = ref(7)
const seg = ref<HTMLElement | null>(null)

const list = computed(() => disciplines.filter((d) => d.semester === semester.value))

// «Допуск к сессии»: сколько вопросов семестра уже отвечено верно.
const semesterIds = computed(() => semesterQuestionIds(semester.value))
const need = computed(() => semesterIds.value.length)
const got = computed(() => {
  const solved = new Set(state.progress.solved)
  return semesterIds.value.filter((id) => solved.has(id)).length
})

const statusText = (d: Discipline) =>
  d.access === 'open' ? 'доступ открыт' : d.access === 'denied' ? 'допуск не получен' : 'требуется согласование'

function centerActive(smooth = true) {
  nextTick(() => {
    const el = seg.value?.querySelector<HTMLElement>(`[data-sem="${semester.value}"]`)
    const box = seg.value
    if (el && box) {
      const x = el.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft
      box.scrollTo({ left: x - (box.clientWidth - el.clientWidth) / 2, behavior: smooth ? 'smooth' : 'auto' })
    }
  })
}
// Страница ещё может быть скрыта анимацией перехода, поэтому повторяем после неё.
onMounted(() => {
  centerActive(false)
  setTimeout(() => centerActive(false), 150)
  setTimeout(() => centerActive(false), 500)
})
onIonViewDidEnter(() => centerActive(false))
watch(semester, () => centerActive(true))

function resume() {
  const a = state.active
  if (a) ionRouter.push(`/quiz/${a.setId}?mode=${a.mode}&resume=1`)
}

async function open(d: Discipline) {
  if (d.access === 'open') {
    ionRouter.push(`/discipline/${d.id}`)
    return
  }
  const t = await toastController.create({
    message: d.access === 'denied' ? 'Допуск не получен' : 'Требуется согласование доступа',
    duration: 1800,
    position: 'top',
  })
  await t.present()
}
</script>
