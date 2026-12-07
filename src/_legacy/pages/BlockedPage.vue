<template>
  <Screen :back="false" :tabs="true">
    <h1 class="z-title" style="margin-top: 52px">{{ kind === 'statement' ? 'Ведомость' : 'Профиль' }}</h1>

    <div class="z-center">
      <IconCross class="z-bigicon bad" style="margin-top: 80px" />
      <h2 class="z-state-title" style="margin-top: 60px">Доступ не согласован</h2>
      <p class="z-hint" style="font-size: 13px">Дождитесь подтверждения учётной записи</p>
    </div>

    <div class="z-spacer" />
    <button class="z-btn" type="button" @click="ionRouter.push('/approval/subscription')">Проверить статус</button>
    <Upsell
      :title="kind === 'statement' ? 'Открыть расширенную статистику' : 'Открыть настройки профиля'"
      :price="kind === 'statement' ? 529 : 549"
      size="md"
    />
  </Screen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'
import Upsell from '../components/Upsell.vue'
import { IconCross } from '../components/Icons'

const route = useRoute()
const ionRouter = useIonRouter()
const kind = computed(() => (route.meta.kind === 'profile' ? 'profile' : 'statement'))
</script>
