import { createRouter, createWebHashHistory, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/reference' },
  { path: '/reference', component: () => import('../pages/ReferencePage.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/reference' },
]

export default createRouter({
  // Hash history нужна для офлайн-HTML и открытия приложения из file://.
  history: location.protocol === 'file:'
    ? createWebHashHistory()
    : createWebHistory(import.meta.env.BASE_URL),
  routes,
})
