<template>
  <Screen>
    <h1 class="z-title">Дата рождения</h1>

    <div class="z-cal">
      <h2>{{ MONTHS[month] }} 0001</h2>
      <div class="z-cal-grid">
        <span v-for="d in DOW" :key="d" class="dow">{{ d }}</span>
        <span v-for="n in offset" :key="'e' + n" />
        <button v-for="d in daysInMonth" :key="d" type="button" :class="{ on: d === day }" @click="day = d">{{ d }}</button>
      </div>
    </div>

    <button class="z-btn ghost" style="margin-top: 36px" type="button" :disabled="month >= 11" @click="nextMonth">
      На месяц вперёд
    </button>
    <button class="z-btn" type="button" @click="confirm">Подтвердить дату</button>
    <Upsell title="Выбрать дату без пролистывания" :price="249" size="sm" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { state } from '../storage'

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const DOW = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] // год 1 — не високосный

const ionRouter = useIonRouter()
const month = ref(0)
const day = ref(1)

// Date для лет 0–99 трактует их как 1900–1999, поэтому год выставляем отдельно.
const offset = computed(() => {
  const d = new Date(0)
  d.setUTCFullYear(1, month.value, 1)
  return (d.getUTCDay() + 6) % 7 // понедельник = 0
})
const daysInMonth = computed(() => DAYS[month.value])

function nextMonth() {
  month.value += 1
  if (day.value > DAYS[month.value]) day.value = DAYS[month.value]
}

function confirm() {
  const mm = String(month.value + 1).padStart(2, '0')
  const dd = String(day.value).padStart(2, '0')
  state.session.birth = `${dd}.${mm}.0001`
  ionRouter.push('/password')
}
</script>
