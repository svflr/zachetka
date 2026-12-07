<template>
  <Screen>
    <h1 class="z-title">Согласование пароля</h1>

    <div class="z-field" style="margin-top: 36px">
      <label class="z-label" for="pw">Пароль</label>
      <input id="pw" v-model="password" class="z-input" autocomplete="off" autocapitalize="off" spellcheck="false" />
    </div>

    <ul class="z-rules">
      <li v-for="r in rules" :key="r.text" :class="r.ok ? 'ok' : 'bad'">{{ r.text }}</li>
    </ul>

    <p class="z-verdict" :class="allOk ? 'ok' : 'bad'" style="font-size: 13px; margin-top: 26px">
      {{ allOk ? 'Требования выполнены' : 'Требования не выполнены' }}
    </p>

    <button class="z-btn" style="margin-top: 36px" type="button" @click="confirm">Согласовать</button>
    <Upsell title="Создать пароль без ограничений" :price="289" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { toastController, useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'

const ionRouter = useIonRouter()
const password = ref('Сессия2026!')

const rules = computed(() => {
  const p = password.value
  return [
    { text: 'Не менее 10 символов', ok: p.length >= 10 },
    { text: 'Одна заглавная буква и цифра', ok: /\p{Lu}/u.test(p) && /\d/.test(p) },
    { text: 'Ровно три знака ! в конце', ok: /[^!]!!!$/.test(p) },
    { text: 'Знак ? непосредственно перед цифрой', ok: /\?\d/.test(p) },
  ]
})
const allOk = computed(() => rules.value.every((r) => r.ok))

async function confirm() {
  if (allOk.value) {
    ionRouter.push('/offer')
    return
  }
  const t = await toastController.create({ message: 'Пароль не соответствует требованиям', duration: 1800, position: 'top' })
  await t.present()
}
</script>
