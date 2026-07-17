import type { DashboardStats } from '@shared/types/dashboard'
import { request } from './client'

export function fetchDashboardStats() {
  return request<DashboardStats>('/dashboard')
}
