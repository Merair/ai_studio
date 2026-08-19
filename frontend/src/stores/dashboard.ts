import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { getDashboard } from '../api/dashboard'
import type { DashboardState } from '@shared/types/dashboard'

const emptyState = (): DashboardState => ({
  todayTasks: 0,
  completed: 0,
  agentCount: 0,
  workflowCount: 0,
  tokenUsed: 0,
  promptCount: 0,
  memoryCount: 0,
})

export const useDashboardStore = defineStore('dashboard', () => {
  const state = reactive<DashboardState>(emptyState())
  const loaded = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      const data = await getDashboard()
      Object.assign(state, data)
      loaded.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载失败'
    } finally {
      loading.value = false
    }
  }

  return { state, loaded, loading, error, load }
})
