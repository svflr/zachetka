<template>
  <button type="button" class="z-opt" :class="state" :disabled="locked" @click="$emit('pick')">
    <span class="l">{{ letter }}</span>
    <span>{{ text }}</span>
  </button>
</template>

<script setup lang="ts">
defineProps<{
  letter: string
  text: string
  state?: 'idle' | 'selected' | 'correct' | 'wrong'
  locked?: boolean
}>()
defineEmits<{ (e: 'pick'): void }>()
</script>
