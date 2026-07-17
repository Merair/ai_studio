<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAppStore } from '../stores/app'
import type { NavItem } from '@shared/types/dashboard'

const route = useRoute()
const appStore = useAppStore()

const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/chat', label: 'Chat', icon: '💬' },
  { path: '/agents', label: 'Agents', icon: '🤖' },
  { path: '/workflow', label: 'Workflow', icon: '⚙️' },
  { path: '/prompt', label: 'Prompt', icon: '📝' },
  { path: '/memory', label: 'Memory', icon: '🧠' },
  { path: '/knowledge', label: 'Knowledge', icon: '📚' },
  { path: '/mcp', label: 'MCP', icon: '🔌' },
  { path: '/settings', label: 'Settings', icon: '⚡' },
]

const pageTitle = computed(() => {
  return navItems.find((item) => item.path === route.path)?.label ?? 'LuluStudio'
})

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="layout" :class="{ collapsed: appStore.sidebarCollapsed }">
    <header class="layout-header">
      <div class="header-left">
        <button class="sidebar-toggle" type="button" @click="appStore.toggleSidebar">☰</button>
        <div class="brand">
          <span class="brand-logo">✦</span>
          <span class="brand-name">LuluStudio</span>
        </div>
        <span class="page-title">{{ pageTitle }}</span>
      </div>
      <div class="header-right">
        <span class="user-badge">{{ appStore.username }}</span>
      </div>
    </header>

    <div class="layout-body">
      <aside class="sidebar">
        <nav>
          <RouterLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="{ active: isActive(item.path) }"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label">{{ item.label }}</span>
          </RouterLink>
        </nav>
      </aside>

      <main class="main-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}

.layout-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sidebar-toggle {
  border: none;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
  color: var(--text-h);
  padding: 4px 8px;
  border-radius: 6px;
}

.sidebar-toggle:hover {
  background: var(--accent-bg);
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-logo {
  color: var(--accent);
  font-size: 18px;
}

.brand-name {
  font-weight: 600;
  color: var(--text-h);
}

.page-title {
  color: var(--text-muted);
  font-size: 14px;
  padding-left: 16px;
  border-left: 1px solid var(--border);
}

.user-badge {
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-bg);
  color: var(--accent);
}

.layout-body {
  flex: 1;
  display: flex;
  min-height: 0;
}

.sidebar {
  width: 220px;
  border-right: 1px solid var(--border);
  background: var(--surface);
  padding: 16px 12px;
  transition: width 0.2s;
}

.layout.collapsed .sidebar {
  width: 64px;
}

.layout.collapsed .nav-label {
  display: none;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--text);
  font-size: 14px;
  transition: background 0.15s, color 0.15s;
}

.nav-item:hover {
  background: var(--accent-bg);
  color: var(--text-h);
}

.nav-item.active {
  background: var(--accent-bg);
  color: var(--accent);
  font-weight: 500;
}

.nav-icon {
  width: 20px;
  text-align: center;
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow: auto;
  text-align: left;
}
</style>
