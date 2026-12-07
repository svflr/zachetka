<template>
  <Screen :back="false">
    <h1 class="z-title" style="margin-top: 48px">Документ прикреплён</h1>

    <div class="z-center">
      <IconCheck class="z-bigicon ok" style="margin-top: 60px; width: 44px; height: 44px" />
      <h2 class="z-state-title" style="margin-top: 52px">{{ title }}</h2>
      <p class="z-hint" style="font-size: 13px">{{ info }}</p>
    </div>

    <div class="z-spacer" />
    <button class="z-btn" type="button" @click="toDocs">Вернуться к документам</button>
    <button class="z-btn ghost" type="button" @click="replaceFile">Заменить файл</button>
    <input ref="file" type="file" accept=".pdf,image/jpeg,image/png" hidden @change="picked" />
    <Upsell title="Пропустить остальные документы" :price="709" size="sm" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { IconCheck } from '../components/Icons'
import { DOC_TITLES } from './docs'
import { state } from '../storage'
import { formatSize } from '../utils'

const route = useRoute()
const ionRouter = useIonRouter()
const docId = String(route.params.doc)
const file = ref<HTMLInputElement | null>(null)
const title = computed(() => DOC_TITLES[docId] ?? 'Документ')
const info = computed(() => {
  const d = state.session.docs[docId]
  return d ? `${d.name} · ${formatSize(d.size)}` : 'Файл не выбран'
})

const toDocs = () => ionRouter.navigate('/documents', 'back', 'replace')
const replaceFile = () => file.value?.click()

function picked(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (f) state.session.docs[docId] = { name: f.name, size: f.size }
}
</script>
