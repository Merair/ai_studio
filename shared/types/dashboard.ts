export interface DashboardStats {
  todayTasks: number
  completed: number
  agents: number
  runningWorkflows: number
  prompts: number
  memories: number
  mcpServers: number
  tokenUsed: number
  cpuUsage: number
  modelStatus: string
}

export interface NavItem {
  path: string
  label: string
  icon: string
}
