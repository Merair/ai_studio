<script setup lang="ts">
import { computed, onMounted } from 'vue'
import StatCard from '../../components/dashboard/StatCard.vue'
import { useDashboardStore } from '../../stores/dashboard'

const dashboardStore = useDashboardStore()

const pendingTasks = computed(() => {
  return dashboardStore.state.todayTasks - dashboardStore.state.completed
})

onMounted(() => {
  dashboardStore.load()
})
</script>

<template>
  <section class="dashboard">
    <header class="welcome">
      <h1>欢迎回来</h1>
      <p v-if="dashboardStore.loading">正在加载数据...</p>
      <p v-else-if="dashboardStore.error" class="error">{{ dashboardStore.error }}</p>
    </header>

    <div v-if="dashboardStore.loaded" class="stats-row">
      <StatCard
        title="今日任务"
        :value="dashboardStore.state.todayTasks"
        icon="📋"
        color="#6366f1"
        :trend="`↑ +${dashboardStore.state.completed} 已完成`"
      />
      <StatCard
        title="Agent 状态"
        :value="dashboardStore.state.agentCount"
        icon="🤖"
        color="#8b5cf6"
        trend="在线"
      />
      <StatCard
        title="Token"
        :value="dashboardStore.state.tokenUsed.toLocaleString()"
        icon="📈"
        color="#ef4444"
        :trend="`${pendingTasks} 项待办`"
      />
    </div>

    <div class="panels-row">
      <section class="panel">
        <h2>最近项目</h2>
        <ul>
          <li>LuluStudio Dashboard 框架</li>
          <li>Sprint 4.1 — Layout & API</li>
          <li>Sprint 4.2 — 实时数据（待开发）</li>
        </ul>
      </section>
      <section class="panel">
        <h2>最近聊天</h2>
        <ul>
          <li class="empty">暂无聊天记录</li>
        </ul>
      </section>
    </div>
  </section>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome h1 {
  margin: 0;
  font-size: 28px;
}

.welcome p {
  margin: 8px 0 0;
  color: var(--text-muted);
  font-size: 14px;
}

.error {
  color: #ef4444;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.panels-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
}

.panel h2 {
  margin: 0 0 16px;
  font-size: 15px;
  font-weight: 600;
}

.panel ul {
  margin: 0;
  padding-left: 20px;
  line-height: 2;
  color: var(--text);
}

.panel .empty {
  list-style: none;
  padding-left: 0;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .stats-row,
  .panels-row {
    grid-template-columns: 1fr;
  }
}
</style>
