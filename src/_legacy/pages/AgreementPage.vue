<template>
  <Screen>
    <h1 class="z-title">Оформление подписки</h1>
    <p class="z-lead">Прямой доступ</p>

    <h3 class="ag-h">1. Предмет соглашения</h3>
    <p class="ag-p">
      Предоставление права использования расширенных функциональных возможностей приложения осуществляется на условиях простой
      неисключительной лицензии в пределах оплаченного расчётного периода.
    </p>
    <h3 class="ag-h" style="margin-top: 36px">2. Порядок акцепта</h3>
    <p class="ag-p">
      Направление заявления подтверждает ознакомление пользователя с условиями предоставления доступа. Стоимость и расчётный
      период определяются выбранным предложением и подлежат отдельному подтверждению до оплаты.
    </p>

    <h3 class="ag-h" style="margin-top: 36px">3. Активация</h3>
    <p class="ag-p">
      Отправка заявления не означает активации доступа. Срок рассмотрения определяется порядком согласования.
    </p>
    <h3 class="ag-h" style="margin-top: 36px">4. Расчётный период</h3>
    <p class="ag-p">
      Расчётный период подлежит дополнительному согласованию после рассмотрения заявления.
    </p>

    <div class="z-spacer" />
    <button class="z-btn" type="button" @click="ionRouter.push('/approval/subscription')">Передать на согласование</button>
    <button class="z-btn ghost" type="button" @click="ionRouter.back()">Назад</button>
  </Screen>
</template>

<script setup lang="ts">
import { useIonRouter } from '@ionic/vue'
import Screen from '../components/Screen.vue'

const ionRouter = useIonRouter()
</script>

<style scoped>
.ag-h {
  margin: 36px 0 0;
  font-size: 14px;
  font-weight: 600;
}
.ag-p {
  margin: 16px 0 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--z-ink);
}
</style>
