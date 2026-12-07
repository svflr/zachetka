<template>
  <Screen :tabs="true" fallback="/disciplines">
    <h1 class="z-title" style="margin-top: 36px">{{ discipline?.title ?? 'Дисциплина' }}</h1>

    <div v-if="discipline?.examSetIds.length" class="z-seg" style="margin-top: 14px">
      <button type="button" class="on">Лабораторные</button>
      <button type="button" @click="ionRouter.push(`/exam/${discipline.id}`)">Экзамен</button>
    </div>
    <p v-else-if="discipline" class="z-sub" style="margin-top: 14px">{{ discipline.assessments.join(', ') }}</p>

    <Upsell title="Все лабораторные работы" :price="349" size="sm" style="margin-top: 20px" />

    <div style="margin-top: 24px">
      <button v-for="s in sets" :key="s.id" type="button" class="z-row" @click="ionRouter.push(`/set/${s.id}`)">
        <div class="grow">
          <div class="rt">{{ s.title }}</div>
          <div class="rs">{{ s.questions.length }} {{ plural(s.questions.length, 'вопрос', 'вопроса', 'вопросов') }}</div>
        </div>
      </button>
      <p v-if="!sets.length" class="z-sub">Наборов пока нет</p>
    </div>
  </Screen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { getDiscipline, getSet } from '../data/content'
import { plural } from '../utils'
import type { QuestionSet } from '../types'

const route = useRoute()
const ionRouter = useIonRouter()
const discipline = computed(() => getDiscipline(String(route.params.id)))
const sets = computed(() =>
  (discipline.value?.labSetIds ?? []).map(getSet).filter((s): s is QuestionSet => !!s),
)
</script>
