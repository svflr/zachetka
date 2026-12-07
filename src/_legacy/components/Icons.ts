import { h, defineComponent } from 'vue'

const svg = (children: ReturnType<typeof h>[], extra: Record<string, unknown> = {}) =>
  h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra },
    children,
  )

export const IconClip = defineComponent({
  render: () => svg([h('path', { d: 'M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l8.9-8.9a3.7 3.7 0 115.2 5.2l-8.9 8.9a1.8 1.8 0 01-2.6-2.6l8.2-8.2' })]),
})

export const IconCheck = defineComponent({
  render: () => svg([h('path', { d: 'M4 12.5l5 5L20 6.5' })], { 'stroke-width': 2.6 }),
})

export const IconCross = defineComponent({
  render: () => svg([h('path', { d: 'M5 5l14 14M19 5L5 19' })], { 'stroke-width': 2.6 }),
})
