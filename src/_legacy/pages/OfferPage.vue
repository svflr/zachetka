<template>
  <Screen>
    <h1 class="z-title">Прямой доступ</h1>
    <p class="z-sub" style="margin-top: 36px; font-size: 15px; color: var(--z-ink)">Все дисциплины и разбор ошибок</p>
    <p class="z-big" style="margin-top: 36px; font-size: 34px">629 ₽ / месяц</p>

    <button class="z-btn" style="margin-top: 44px" type="button" @click="ionRouter.push('/subscription')">Подключить доступ</button>
    <button class="z-btn ghost" type="button" @click="ionRouter.push('/approval/registration')">Продолжить</button>
  </Screen>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'

const ionRouter = useIonRouter()
</script>
