<template>
  <Screen fallback="/errors">
    <template v-if="base">
      <h1 class="z-title">Редактор вопроса</h1>
      <p class="z-sub">{{ setTitle }} · вопрос {{ number }}</p>

      <div class="z-field" style="margin-top: 22px">
        <label class="z-label" for="q-text">Вопрос</label>
        <input id="q-text" v-model="text" class="z-input" />
      </div>

      <div style="margin-top: 22px">
        <div v-for="(o, i) in options" :key="o.id" class="z-edit-opt" :class="{ correct: o.id === correctId }">
          <button type="button" :aria-label="`Сделать вариант ${LETTERS[i]} правильным`" @click="correctId = o.id">{{ LETTERS[i] }}</button>
          <input v-model="o.text" :aria-label="`Вариант ${LETTERS[i]}`" />
        </div>
      </div>
      <p class="z-verdict ok" style="margin-top: 16px; font-size: 11px; font-weight: 500">Правильный вариант: {{ LETTERS[correctIndex] }}</p>
      <p class="z-note" style="margin-top: 6px">Нажмите на букву, чтобы отметить правильный вариант.</p>

      <button class="z-btn" style="margin-top: 28px" type="button" :disabled="!valid" @click="save">Сохранить вопрос</button>
      <Upsell title="Публиковать собственные задания" :price="579" size="md" />
    </template>
    <template v-else>
      <h1 class="z-title">Вопрос не найден</h1>
    </template>
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { getSet, questionNumber } from '../data/content'
import { state } from '../storage'
import { LETTERS, resolveQuestion } from '../utils'

const route = useRoute()
const ionRouter = useIonRouter()
const base = resolveQuestion(String(route.params.id))

const text = ref(base?.text ?? '')
const options = ref((base?.options ?? []).map((o) => ({ id: o.id, text: o.text })))
const correctId = ref(base?.options.find((o) => o.is_correct)?.id ?? '')

const setTitle = computed(() => getSet(base?.setId ?? '')?.title ?? '')
const number = computed(() => (base ? questionNumber(base) : 0))
const correctIndex = computed(() => Math.max(0, options.value.findIndex((o) => o.id === correctId.value)))
const valid = computed(() => text.value.trim() !== '' && options.value.every((o) => o.text.trim() !== ''))

function save() {
  if (!base || !valid.value) return
  state.edits[base.id] = {
    text: text.value.trim(),
    options: options.value.map((o) => ({ id: o.id, text: o.text.trim() })),
    correctId: correctId.value,
  }
  if (ionRouter.canGoBack()) ionRouter.back()
  else ionRouter.navigate('/errors', 'back', 'replace')
}
</script>
