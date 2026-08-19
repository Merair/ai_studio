<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import menu from '../config/menu'
import { resolveMenuIcon } from '../config/icons'
import { useAppStore } from '../stores/app'

const route = useRoute()
const appStore = useAppStore()

const pageTitle = computed(() => {
  return menu.find((item) => item.path === route.path)?.title ?? 'LuluStudio'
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
        <span class="brand-name">LuluStudio</span>
      </div>
      <div class="header-right">
        <span class="user-badge">{{ appStore.username }}</span>
      </div>
    </header>

    <div class="layout-body">
      <aside class="sidebar">
        <nav>
          <RouterLink
            v-for="item in menu"
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="{ active: isActive(item.path) }"
          >
            <span class="nav-icon">{{ resolveMenuIcon(item.icon) }}</span>
            <span class="nav-label">{{ item.title }}</span>
          </RouterLink>
        </nav>
      </aside>

      <main class="main-content">
        <p class="page-breadcrumb">{{ pageTitle }}</p>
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
  padding: 0 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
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

.brand-name {
  font-weight: 600;
  font-size: 16px;
  color: var(--text-h);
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
  width: 200px;
  border-right: 1px solid var(--border);
  background: var(--surface);
  padding: 16px 10px;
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
  gap: 2px;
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
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  padding: 24px 32px;
  overflow: auto;
  text-align: left;
}

.page-breadcrumb {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--text-muted);
}
</style>
