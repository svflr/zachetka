<template>
  <Screen>
    <h1 class="z-title">Прикрепить документ</h1>
    <p class="z-lead">{{ title }}</p>

    <div style="margin-top: 52px">
      <button type="button" class="z-row" @click="file?.click()">
        <div class="grow">
          <div class="rt">Выбрать файл</div>
          <div class="rs">PDF, JPG или PNG · до 20 МБ</div>
        </div>
      </button>
      <button type="button" class="z-row" @click="photo?.click()">
        <div class="grow">
          <div class="rt">Сделать фото</div>
          <div class="rs">Открыть камеру</div>
        </div>
      </button>
    </div>
    <p v-if="error" class="z-error">{{ error }}</p>

    <input ref="file" type="file" accept=".pdf,image/jpeg,image/png" hidden @change="picked" />
    <input ref="photo" type="file" accept="image/*" capture="environment" hidden @change="picked" />

    <button class="z-btn ghost" style="margin-top: 36px" type="button" @click="cancel">Отмена</button>
    <Upsell title="Продолжить без приложений" :price="689" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { DOC_TITLES } from './docs'
import { state } from '../storage'

const route = useRoute()
const ionRouter = useIonRouter()
const docId = String(route.params.doc)
const title = computed(() => DOC_TITLES[docId] ?? 'Документ')
const file = ref<HTMLInputElement | null>(null)
const photo = ref<HTMLInputElement | null>(null)
const error = ref('')

function picked(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  if (f.size > 20 * 1024 * 1024) {
    error.value = 'Выберите файл размером до 20 МБ'
    return
  }
  state.session.docs[docId] = { name: f.name, size: f.size }
  ionRouter.navigate(`/attached/${docId}`, 'forward', 'replace')
}

function cancel() {
  if (ionRouter.canGoBack()) ionRouter.back()
  else ionRouter.navigate('/documents', 'back', 'replace')
}
</script>
