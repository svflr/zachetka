<template>
  <button type="button" class="z-upsell" :class="size" @click="open">
    <span class="t">{{ title }}</span>
    <span class="s">{{ price }} ₽ / месяц · подключить</span>
  </button>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue'

withDefaults(defineProps<{ title: string; price: number; size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })

const ionRouter = useIonRouter()
function open() {
  ionRouter.push('/subscription')
}
</script>
