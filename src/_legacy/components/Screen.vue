<template>
  <ion-page>
    <ion-content class="z-content" :fullscreen="true">
      <div class="z-screen">
        <button v-if="back" class="z-back" type="button" @click="goBack">Назад</button>
        <div v-else class="z-back-spacer" />
        <slot />
      </div>
    </ion-content>
    <ion-footer v-if="tabs" class="ion-no-border z-footer">
      <TabBar />
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonFooter, IonPage, useIonRouter } from '@ionic/vue'
import TabBar from './TabBar.vue'

const props = withDefaults(defineProps<{ back?: boolean; tabs?: boolean; fallback?: string }>(), {
  back: true,
  tabs: false,
  fallback: '/',
})

const ionRouter = useIonRouter()

function goBack() {
  if (ionRouter.canGoBack()) ionRouter.back()
  else ionRouter.navigate(props.fallback, 'back', 'replace')
}
</script>
