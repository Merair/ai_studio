import type { DashboardState } from '@shared/types/dashboard'
import { request } from './client'

export function getDashboard() {
  return request<DashboardState>('/dashboard')
}
