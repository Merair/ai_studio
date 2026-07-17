<script setup lang="ts">
import { onMounted } from 'vue'
import DashboardCard from '../../components/DashboardCard.vue'
import { useDashboardStore } from '../../stores/dashboard'

const dashboardStore = useDashboardStore()

onMounted(() => {
  dashboardStore.load()
})
</script>

<template>
  <section class="dashboard-page">
    <header class="dashboard-header">
      <div>
        <h1>Dashboard</h1>
        <p>个人驾驶舱 — 平台总览与快捷入口</p>
      </div>
      <button class="refresh-btn" type="button" :disabled="dashboardStore.loading" @click="dashboardStore.load()">
        {{ dashboardStore.loading ? '加载中...' : '刷新' }}
      </button>
    </header>

    <p v-if="dashboardStore.error" class="error-msg">{{ dashboardStore.error }}</p>

    <div v-if="dashboardStore.stats" class="card-grid">
      <DashboardCard
        title="今日任务"
        :value="dashboardStore.stats.todayTasks"
        :subtitle="`已完成 ${dashboardStore.stats.completed} 项`"
        icon="📋"
        accent="#6366f1"
      />
      <DashboardCard
        title="AI 对话"
        value="最近聊天"
        subtitle="Chat Center 即将接入"
        icon="💬"
        accent="#0ea5e9"
      />
      <DashboardCard
        title="Agent 状态"
        :value="dashboardStore.stats.agents"
        subtitle="在线 Agent 数量"
        icon="🤖"
        accent="#8b5cf6"
      />
      <DashboardCard
        title="Workflow"
        :value="dashboardStore.stats.runningWorkflows"
        subtitle="运行中的工作流"
        icon="⚙️"
        accent="#f59e0b"
      />
      <DashboardCard
        title="Prompt"
        :value="dashboardStore.stats.prompts"
        subtitle="Prompt 模板总数"
        icon="📝"
        accent="#10b981"
      />
      <DashboardCard
        title="Memory"
        :value="dashboardStore.stats.memories"
        subtitle="长期记忆条目"
        icon="🧠"
        accent="#ec4899"
      />
      <DashboardCard
        title="MCP"
        :value="dashboardStore.stats.mcpServers"
        subtitle="已连接 MCP 服务"
        icon="🔌"
        accent="#14b8a6"
      />
      <DashboardCard
        title="System"
        :value="dashboardStore.stats.tokenUsed.toLocaleString()"
        :subtitle="`CPU ${dashboardStore.stats.cpuUsage}% · 模型 ${dashboardStore.stats.modelStatus}`"
        icon="📈"
        accent="#ef4444"
      />
    </div>

    <div v-else-if="dashboardStore.loading" class="loading-state">正在加载 Dashboard 数据...</div>

    <section class="recent-section">
      <h2>最近项目</h2>
      <ul class="recent-list">
        <li>Sprint 4 — Dashboard 框架搭建</li>
        <li>Chat Center — 统一 AI 对话（待开发）</li>
        <li>Agent Center — Agent 管理（待开发）</li>
        <li>MCP Center — 工具注册与调用（待开发）</li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dashboard-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.dashboard-header h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.dashboard-header p {
  margin: 0;
  color: var(--text-muted);
}

.refresh-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-h);
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.refresh-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-msg {
  color: #ef4444;
  margin: 0;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

@media (max-width: 1200px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}

.loading-state {
  padding: 48px;
  text-align: center;
  color: var(--text-muted);
}

.recent-section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
}

.recent-section h2 {
  margin: 0 0 16px;
  font-size: 16px;
}

.recent-list {
  margin: 0;
  padding-left: 20px;
  color: var(--text);
  line-height: 2;
}
</style>
