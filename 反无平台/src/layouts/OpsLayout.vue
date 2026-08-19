<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { usePlatformStore } from '../stores/platform'

const store = usePlatformStore()
const route = useRoute()

const groups = [
  {
    title: '态势',
    items: [{ to: '/', label: '可视化大屏' }],
  },
  {
    title: '数据源接入',
    items: [{ to: '/devices', label: '设备管理' }],
  },
  {
    title: '检测识别',
    items: [
      { to: '/targets', label: '目标跟踪' },
      { to: '/library', label: '目标库 / 白名单' },
    ],
  },
  {
    title: '告警事件中心',
    items: [
      { to: '/alarms', label: '告警管理' },
      { to: '/events', label: '事件管理' },
      { to: '/disposal', label: '处置管理' },
    ],
  },
  {
    title: '归档留痕',
    items: [
      { to: '/audit', label: '日志审计' },
      { to: '/playback', label: '回放与报表' },
    ],
  },
  {
    title: '全局参数',
    items: [{ to: '/system', label: '系统配置' }],
  },
]

const title = computed(() => {
  for (const g of groups) {
    const hit = g.items.find((i) => i.to === route.path)
    if (hit) return hit.label
  }
  return '业务工作台'
})
const collapsed = ref(false)
</script>

<template>
  <div class="ops">
    <header class="top glass">
      <div class="brand" @click="$router.push('/')">
        <i />
        <div>
          <strong>科为反无</strong>
          <small>KEWEI C-UAS</small>
        </div>
      </div>
      <h1>{{ title }}</h1>
      <div class="right">
        <span class="chip ok">{{ store.operatorName }} · {{ store.currentUser.role }}</span>
        <button class="btn ghost" type="button" @click="$router.push('/')">返回大屏</button>
      </div>
    </header>
    <div class="body">
      <aside class="side glass" :class="{ collapsed }">
        <button class="btn ghost fold" type="button" @click="collapsed = !collapsed">{{ collapsed ? '»' : '« 收起' }}</button>
        <nav>
          <section v-for="g in groups" :key="g.title">
            <p v-if="!collapsed">{{ g.title }}</p>
            <RouterLink
              v-for="item in g.items"
              :key="item.to"
              :to="item.to"
              :class="{ active: route.path === item.to }"
            >
              {{ collapsed ? item.label.slice(0, 2) : item.label }}
            </RouterLink>
          </section>
        </nav>
      </aside>
      <main>
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.ops {
  height: 100%;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(1200px 600px at 10% -10%, rgba(14, 116, 144, 0.25), transparent 50%),
    radial-gradient(900px 500px at 100% 100%, rgba(30, 64, 175, 0.2), transparent 50%),
    #020617;
}
.top {
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-radius: 0;
  border-left: none;
  border-right: none;
  border-top: none;
}
.brand {
  display: flex;
  gap: 10px;
  align-items: center;
  cursor: pointer;
}
.brand i {
  width: 28px;
  height: 28px;
  border: 2px solid var(--cyan);
  border-radius: 50%;
  box-shadow: 0 0 12px var(--cyan);
}
.brand small {
  display: block;
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 0.16em;
}
h1 {
  font-size: 15px;
  letter-spacing: 0.12em;
}
.right {
  display: flex;
  gap: 10px;
  align-items: center;
}
.body {
  flex: 1;
  display: flex;
  min-height: 0;
}
.side {
  width: 210px;
  margin: 10px 0 10px 10px;
  border-radius: 14px;
  padding: 12px 10px;
  overflow: auto;
  transition: width 0.2s;
}
.side.collapsed {
  width: 72px;
}
.fold {
  width: 100%;
  margin-bottom: 10px;
}
nav section {
  margin-bottom: 14px;
}
nav p {
  margin: 0 0 6px;
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--muted);
}
nav a {
  display: block;
  text-decoration: none;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text);
  margin-bottom: 2px;
}
nav a:hover,
nav a.active {
  background: rgba(34, 211, 238, 0.12);
  color: var(--cyan-2);
}
main {
  flex: 1;
  overflow: auto;
  padding: 14px 16px 20px;
}
</style>
