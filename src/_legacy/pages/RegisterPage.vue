<template>
  <Screen :back="false">
    <h1 class="z-title center" style="margin-top: 52px">Сначала формальности</h1>
    <p class="z-sub center" style="margin-top: 40px; font-size: 14px">Заявление на доступ к заданиям</p>

    <div class="z-field">
      <label class="z-label" for="f-name">Как к вам обращаться</label>
      <input id="f-name" v-model.trim="name" class="z-input" :class="{ err: errors.name }" autocomplete="name" />
      <p v-if="errors.name" class="z-error">{{ errors.name }}</p>
    </div>
    <div class="z-field">
      <label class="z-label" for="f-group">Группа</label>
      <input id="f-group" v-model.trim="group" class="z-input" :class="{ err: errors.group }" />
      <p v-if="errors.group" class="z-error">{{ errors.group }}</p>
    </div>
    <div class="z-field">
      <label class="z-label" for="f-mail">Электронная почта</label>
      <input id="f-mail" v-model.trim="email" type="email" class="z-input" :class="{ err: errors.email }" autocomplete="email" />
      <p v-if="errors.email" class="z-error">{{ errors.email }}</p>
    </div>

    <button class="z-btn" style="margin-top: 28px" type="button" @click="submit">Подать заявление</button>
    <Upsell title="Регистрация без согласований" :price="149" size="sm" />
  </Screen>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { state } from '../storage'

const ionRouter = useIonRouter()
const name = ref(state.session.name)
const group = ref(state.session.group)
const email = ref(state.session.email)
const errors = reactive({ name: '', group: '', email: '' })

function submit() {
  errors.name = name.value ? '' : 'Укажите, как к вам обращаться'
  errors.group = group.value ? '' : 'Укажите группу'
  errors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Проверьте адрес электронной почты'
  if (errors.name || errors.group || errors.email) return
  state.session.name = name.value
  state.session.group = group.value
  state.session.email = email.value
  ionRouter.push('/documents')
}
</script>
