<template>
  <Screen :back="kind === 'subscription'">
    <h1 class="z-title" :style="kind === 'registration' ? 'margin-top: 62px' : ''">
      {{ kind === 'registration' ? 'Согласование регистрации' : 'Согласование подписки' }}
    </h1>
    <p class="z-big" style="margin-top: 14px">День 1 из {{ kind === 'registration' ? 120 : 30 }}</p>

    <ul class="z-steps">
      <li v-for="s in steps" :key="s">{{ s }}</li>
    </ul>

    <div class="z-spacer" />
    <template v-if="kind === 'registration'">
      <button class="z-btn" type="button" @click="finish">Продолжить без согласования</button>
      <Upsell title="Ускорить рассмотрение заявления" :price="659" size="md" />
    </template>
    <template v-else>
      <button class="z-btn" type="button" @click="check">Проверить статус</button>
      <button class="z-btn ghost" type="button" @click="back">Назад</button>
    </template>
  </Screen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { toastController, useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { state } from '../storage'

const route = useRoute()
const ionRouter = useIonRouter()
const kind = computed(() => (route.params.kind === 'subscription' ? 'subscription' : 'registration'))

const steps = computed(() =>
  kind.value === 'registration'
    ? [
        'Проверка анкеты',
        'Идентификация пользователя',
        'Проверка документов',
        'Согласование кафедрой',
        'Рассмотрение учебной частью',
        'Подтверждение доступа',
        'Активация учётной записи',
      ]
    : [
        'Проверка заявления',
        'Уточнение тарифа',
        'Проверка комплектности сведений',
        'Согласование расчётного периода',
        'Подтверждение оплаты',
        'Активация доступа',
      ],
)

function finish() {
  state.session.registered = true
  ionRouter.navigate('/disciplines', 'root', 'replace')
}

async function check() {
  const t = await toastController.create({ message: 'Заявка на рассмотрении. День 1 из 30', duration: 2000, position: 'top' })
  await t.present()
}

function back() {
  if (ionRouter.canGoBack()) ionRouter.back()
  else ionRouter.navigate('/disciplines', 'back', 'replace')
}
</script>
