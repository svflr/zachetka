<template>
  <Screen>
    <h1 class="z-title">Это ваш номер?</h1>
    <p class="z-phone">{{ phone }}</p>

    <button class="z-btn" type="button" @click="phone = randomPhone()">Нет, попробовать ещё раз</button>
    <button class="z-btn ghost" type="button" @click="confirm">Подтвердить номер</button>
    <Upsell title="Ввести номер самостоятельно" :price="199" size="lg" />
  </Screen>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { state } from '../storage'

const ionRouter = useIonRouter()

const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')
function randomPhone(): string {
  const d = digits(7)
  return `+7 (9${digits(2)}) ${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5, 7)}`
}

const phone = ref(randomPhone())

function confirm() {
  state.session.phone = phone.value
  ionRouter.push('/birth')
}
</script>

<style scoped>
.z-phone {
  margin: 56px 0 44px;
  text-align: center;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.2px;
}
</style>
