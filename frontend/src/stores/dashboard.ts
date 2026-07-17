import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchDashboardStats } from '../api/dashboard'
import type { DashboardStats } from '@shared/types/dashboard'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      stats.value = await fetchDashboardStats()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载失败'
    } finally {
      loading.value = false
    }
  }

  return { stats, loading, error, load }
})
