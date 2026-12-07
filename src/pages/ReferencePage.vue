<template>
  <ion-page class="reference-page">
    <ion-content :fullscreen="true" :scroll-y="false">
      <iframe
        ref="frame"
        class="reference-frame"
        title="Зачётка"
        :srcdoc="referenceHtml"
        allow="camera; clipboard-read; clipboard-write"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import referenceHtmlBase64 from '../reference/etalon.html.base64?raw'

const referenceHtml = new TextDecoder().decode(
  Uint8Array.from(atob(referenceHtmlBase64.trim()), (char) => char.charCodeAt(0)),
)

const frame = ref<HTMLIFrameElement | null>(null)
</script>

<style scoped>
.reference-page,
.reference-page ion-content {
  --background: #eaf0f8;
  height: 100%;
}
.reference-frame {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  border: 0;
  background: #eaf0f8;
}
:deep(ion-content::part(scroll)) {
  overflow: hidden;
}
</style>
