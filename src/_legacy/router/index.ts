import { createRouter, createWebHashHistory, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { state } from '../storage'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: () => (state.session.registered ? '/disciplines' : '/register') },
  // Регистрация
  { path: '/register', component: () => import('../pages/RegisterPage.vue') },
  { path: '/documents', component: () => import('../pages/DocumentsPage.vue') },
  { path: '/attach/:doc', component: () => import('../pages/AttachPage.vue') },
  { path: '/attached/:doc', component: () => import('../pages/AttachedPage.vue') },
  { path: '/phone', component: () => import('../pages/PhonePage.vue') },
  { path: '/birth', component: () => import('../pages/BirthPage.vue') },
  { path: '/password', component: () => import('../pages/PasswordPage.vue') },
  // Подписка и согласования
  { path: '/offer', component: () => import('../pages/OfferPage.vue') },
  { path: '/subscription', component: () => import('../pages/SubscriptionPage.vue') },
  { path: '/agreement', component: () => import('../pages/AgreementPage.vue') },
  { path: '/approval/:kind', component: () => import('../pages/ApprovalPage.vue') },
  // Дисциплины и тесты
  { path: '/disciplines', component: () => import('../pages/DisciplinesPage.vue') },
  { path: '/discipline/:id', component: () => import('../pages/DisciplinePage.vue') },
  { path: '/exam/:id', component: () => import('../pages/ExamPage.vue') },
  { path: '/set/:id', component: () => import('../pages/SetPage.vue') },
  { path: '/quiz/:id', component: () => import('../pages/QuizPage.vue') },
  // Результаты и профиль
  { path: '/errors', component: () => import('../pages/ErrorsPage.vue') },
  { path: '/review', component: () => import('../pages/ReviewPage.vue') },
  { path: '/editor/:id', component: () => import('../pages/EditorPage.vue') },
  { path: '/statement', component: () => import('../pages/BlockedPage.vue'), meta: { kind: 'statement' } },
  { path: '/profile', component: () => import('../pages/BlockedPage.vue'), meta: { kind: 'profile' } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export default createRouter({
  // При открытии из файла (file://) обычная история браузера не работает — используем адреса вида #/путь.
  history: location.protocol === 'file:' ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes,
})
