<template>
  <nav class="z-tabbar">
    <button v-for="t in items" :key="t.path" type="button" :class="{ on: active === t.path }" @click="go(t.path)">
      {{ t.label }}
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'

const items = [
  { path: '/disciplines', label: 'Предметы' },
  { path: '/statement', label: 'Ведомость' },
  { path: '/profile', label: 'Профиль' },
]

const route = useRoute()
const ionRouter = useIonRouter()

const active = computed(() => {
  if (route.path.startsWith('/statement')) return '/statement'
  if (route.path.startsWith('/profile')) return '/profile'
  return '/disciplines'
})

function go(path: string) {
  if (path === active.value && route.path === path) return
  ionRouter.navigate(path, 'root', 'replace')
}
</script>
