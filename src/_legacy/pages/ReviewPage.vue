<template>
  <Screen :tabs="true" fallback="/disciplines">
    <h1 class="z-title">Разбор ответов</h1>
    <p class="z-sub" style="margin-top: 14px">
      {{ last?.title }}<template v-if="last"> · верно {{ okCount }} из {{ rows.length }}</template>
    </p>

    <div style="margin-top: 24px">
      <div v-for="(r, i) in rows" :key="r.q.id" class="z-review">
        <div class="q">{{ i + 1 }}. {{ r.q.text }}</div>
        <div class="a" :class="r.ok ? 'ok' : 'bad'">
          <b>Ваш ответ</b>
          <span>{{ r.pick ? r.pick.text : 'Ответа нет' }}</span>
        </div>
        <div v-if="!r.ok" class="a ok">
          <b>Правильный ответ</b>
          <span>{{ r.right?.text }}</span>
        </div>
        <div class="e">{{ r.q.explanation }}</div>
        <button class="edit" type="button" @click="ionRouter.push(`/editor/${r.q.id}`)">Изменить вопрос и ответы</button>
      </div>
      <p v-if="!rows.length" class="z-note" style="margin-top: 0">Пройдите тест, и здесь появится разбор ответов.</p>
    </div>

    <button class="z-btn ghost" style="margin-top: 28px" type="button" @click="ionRouter.navigate('/disciplines', 'root', 'replace')">
      Вернуться к дисциплинам
    </button>
  </Screen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import { state } from '../storage'
import { resolveQuestion } from '../utils'

const ionRouter = useIonRouter()
const last = computed(() => state.last)

const rows = computed(() =>
  (last.value?.items ?? []).flatMap((it) => {
    const q = resolveQuestion(it.id)
    if (!q) return []
    return [{ q, ok: it.ok, pick: q.options.find((o) => o.id === it.pick), right: q.options.find((o) => o.is_correct) }]
  }),
)
const okCount = computed(() => rows.value.filter((r) => r.ok).length)
</script>
