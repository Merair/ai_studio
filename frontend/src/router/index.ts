import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import OpsLayout from '../layouts/OpsLayout.vue'

function ops(path: string, name: string, component: NonNullable<RouteRecordRaw['component']>): RouteRecordRaw {
  return {
    path,
    component: OpsLayout,
    children: [{ path: '', name, component }],
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Screen',
    component: () => import('../views/screen/Index.vue'),
  },
  ops('/devices', 'Devices', () => import('../views/devices/Index.vue')),
  ops('/targets', 'Targets', () => import('../views/targets/Index.vue')),
  ops('/library', 'Library', () => import('../views/targets/Library.vue')),
  ops('/alarms', 'Alarms', () => import('../views/alarms/Index.vue')),
  ops('/events', 'Events', () => import('../views/events/Index.vue')),
  ops('/disposal', 'Disposal', () => import('../views/disposal/Index.vue')),
  ops('/audit', 'Audit', () => import('../views/audit/Index.vue')),
  ops('/playback', 'Playback', () => import('../views/audit/Playback.vue')),
  ops('/system', 'System', () => import('../views/system/Index.vue')),
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
