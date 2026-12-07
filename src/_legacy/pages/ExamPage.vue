<template>
  <Screen :tabs="true" fallback="/disciplines">
    <h1 class="z-title">Экзамен</h1>
    <p class="z-sub" style="margin-top: 14px">{{ discipline?.title }}</p>

    <div style="margin-top: 40px">
      <button v-for="s in sets" :key="s.id" type="button" class="z-row" :class="{ sel: picked === s.id }" @click="picked = s.id">
        <div class="grow">
          <div class="rt">{{ s.title }}</div>
          <div class="rs">{{ s.questions.length }} {{ plural(s.questions.length, 'вопрос', 'вопроса', 'вопросов') }}</div>
        </div>
      </button>
      <p v-if="!sets.length" class="z-sub">Для этой дисциплины экзамена нет</p>
    </div>

    <button class="z-btn" style="margin-top: 40px" type="button" :disabled="!picked" @click="start">Начать экзамен</button>
    <Upsell title="Открыть все экзаменационные вопросы" :price="739" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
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
const sets = computed(() => (discipline.value?.examSetIds ?? []).map(getSet).filter((s): s is QuestionSet => !!s))
// Предвыбран последний набор — «Вопросы к экзамену», как в макете.
const picked = ref(sets.value[sets.value.length - 1]?.id ?? '')

const start = () => picked.value && ionRouter.push(`/quiz/${picked.value}?mode=test`)
</script>
