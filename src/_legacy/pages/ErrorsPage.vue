<template>
  <Screen :tabs="true" fallback="/disciplines">
    <h1 class="z-title">Работа над ошибками</h1>
    <p class="z-sub" style="margin-top: 14px">
      {{ items.length }} {{ plural(items.length, 'вопрос', 'вопроса', 'вопросов') }} для повторения
    </p>

    <div style="margin-top: 40px">
      <button v-for="q in items" :key="q.id" type="button" class="z-row" @click="ionRouter.push(`/editor/${q.id}`)">
        <div class="grow">
          <div class="rt" style="font-size: 14px">{{ q.text }}</div>
          <div class="rs">{{ titleOf(q.setId) }}</div>
        </div>
      </button>
      <p v-if="!items.length" class="z-note" style="margin-top: 0">Ошибок нет. Пройдите тест, и вопросы с ошибками появятся здесь.</p>
    </div>

    <button class="z-btn" style="margin-top: 36px" type="button" :disabled="!items.length" @click="ionRouter.push('/quiz/errors?mode=errors')">
      Повторить вопросы
    </button>
    <Upsell title="Неограниченное повторение" :price="499" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { getSet } from '../data/content'
import { state } from '../storage'
import { plural, resolveQuestion } from '../utils'
import type { Question } from '../types'

const ionRouter = useIonRouter()
const items = computed(() => state.progress.wrong.map(resolveQuestion).filter((q): q is Question => !!q))
const titleOf = (id: string) => getSet(id)?.title ?? ''
</script>
