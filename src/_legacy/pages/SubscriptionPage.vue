<template>
  <Screen>
    <h1 class="z-title">Прямой доступ</h1>
    <p class="z-big" style="margin-top: 44px; font-size: 34px">749 ₽ / месяц</p>

    <div style="margin-top: 32px">
      <div v-for="f in features" :key="f.t" class="z-row plain">
        <div class="grow">
          <div class="rt" style="font-size: 14px">{{ f.t }}</div>
          <div class="rs">{{ f.s }}</div>
        </div>
      </div>
    </div>

    <button class="z-btn" style="margin-top: 40px" type="button" @click="ionRouter.push('/agreement')">Оформить подписку</button>
    <button class="z-btn ghost" type="button" @click="back">Назад</button>
  </Screen>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'

const ionRouter = useIonRouter()
const features = [
  { t: 'Регистрация без ожидания', s: 'Доступ сразу после подключения' },
  { t: 'Все дисциплины', s: 'Лабораторные работы и экзамены' },
  { t: 'Подробный разбор', s: 'Объяснения к каждому ответу' },
  { t: 'Настройки профиля', s: 'Ручной ввод телефона и даты' },
]

function back() {
  if (ionRouter.canGoBack()) ionRouter.back()
  else ionRouter.navigate('/disciplines', 'back', 'replace')
}
</script>
