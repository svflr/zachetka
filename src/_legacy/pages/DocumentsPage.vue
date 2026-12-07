<template>
  <Screen>
    <h1 class="z-title">Пакет документов</h1>
    <p class="z-sub">Приложения к заявлению</p>

    <div style="margin-top: 28px">
      <button v-for="d in docs" :key="d.id" type="button" class="z-row small" @click="open(d.id)">
        <div class="grow">
          <div class="rt">{{ d.title }}</div>
          <div class="rs" :class="{ ok: attached(d.id) }">
            {{ attached(d.id) ? `Прикреплён · ${state.session.docs[d.id].name}` : d.hint }}
          </div>
        </div>
        <IconClip class="z-ico ink" />
      </button>
    </div>

    <button class="z-btn" style="margin-top: 28px" type="button" @click="next">Продолжить</button>
    <Upsell title="Пропустить проверку документов" :price="179" size="md" />
  </Screen>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { IconClip } from '../components/Icons'
import { state } from '../storage'
import { DOCS as docs } from './docs'

const ionRouter = useIonRouter()

const attached = (id: string) => !!state.session.docs[id]
const open = (id: string) => ionRouter.push(attached(id) ? `/attached/${id}` : `/attach/${id}`)
const next = () => ionRouter.push('/phone')
</script>
