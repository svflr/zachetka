import { createApp } from 'vue'
import { IonicVue } from '@ionic/vue'
import App from './App.vue'
import { loadState } from './storage'

import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import './theme.css'

async function start() {
  // Сначала читаем сохранённые данные, чтобы роутер знал, показывать ли регистрацию.
  await loadState()
  const { default: router } = await import('./router')
  const app = createApp(App).use(IonicVue, { mode: 'ios', rippleEffect: false }).use(router)
  await router.isReady()
  app.mount('#app')
}

start()
