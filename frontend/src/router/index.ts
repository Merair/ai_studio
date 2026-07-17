import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../views/Dashboard/Index.vue'),
      },
      {
        path: 'chat',
        name: 'Chat',
        component: () => import('../views/Chat/Index.vue'),
      },
      {
        path: 'agents',
        name: 'Agents',
        component: () => import('../views/Agents/Index.vue'),
      },
      {
        path: 'workflow',
        name: 'Workflow',
        component: () => import('../views/Workflow/Index.vue'),
      },
      {
        path: 'prompt',
        name: 'Prompt',
        component: () => import('../views/Prompt/Index.vue'),
      },
      {
        path: 'memory',
        name: 'Memory',
        component: () => import('../views/Memory/Index.vue'),
      },
      {
        path: 'knowledge',
        name: 'Knowledge',
        component: () => import('../views/Knowledge/Index.vue'),
      },
      {
        path: 'mcp',
        name: 'MCP',
        component: () => import('../views/MCP/Index.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/Settings/Index.vue'),
      },
    ],
  },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
