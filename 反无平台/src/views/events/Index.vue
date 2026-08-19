<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { EVENT_STATUS_LABEL, METHOD_LABEL, RESULT_LABEL } from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const st = ref('all')

const list = computed(() => (st.value === 'all' ? store.events : store.events.filter((e) => e.status === st.value)))
const current = computed(() => store.selectedEvent ?? list.value[0] ?? null)
const acts = computed(() => (current.value ? store.actions.filter((a) => a.eventId === current.value?.id) : []))
</script>

<template>
  <PageShell title="事件管理" extra="生命周期：生成 → 处置中 → 已闭环">
    <div class="toolbar">
      <label class="field" style="width: 160px">
        状态
        <select v-model="st">
          <option value="all">全部</option>
          <option value="created">已生成</option>
          <option value="handling">处置中</option>
          <option value="closed">已闭环</option>
        </select>
      </label>
    </div>
    <div class="grid">
      <table class="kw-table">
        <thead>
          <tr><th>事件</th><th>目标</th><th>状态</th><th>生成时间</th><th>结果</th></tr>
        </thead>
        <tbody>
          <tr
            v-for="e in list"
            :key="e.id"
            :class="{ active: current?.id === e.id }"
            @click="store.selectEvent(e.id)"
          >
            <td>{{ e.id }}</td>
            <td>{{ store.targets.find((t) => t.id === e.targetId)?.callsign ?? e.targetId }}</td>
            <td><span class="chip" :class="e.status === 'closed' ? 'ok' : 'warn'">{{ EVENT_STATUS_LABEL[e.status] }}</span></td>
            <td>{{ formatTime(e.createdAt, true) }}</td>
            <td>{{ e.result ? RESULT_LABEL[e.result] : '—' }}</td>
          </tr>
        </tbody>
      </table>
      <aside v-if="current">
        <h3>事件详情</h3>
        <p>{{ current.summary }}</p>
        <p>告警 {{ current.alarmId || '—' }}</p>
        <p>闭环 {{ current.closedAt ? formatTime(current.closedAt, true) : '未闭环' }}</p>
        <h4>处置动作</h4>
        <ul>
          <li v-for="a in acts" :key="a.id">
            {{ formatTime(a.time) }} · {{ METHOD_LABEL[a.method] }} · {{ a.operator }} · {{ RESULT_LABEL[a.result] }}
            <div>{{ a.note }}</div>
          </li>
        </ul>
        <div class="toolbar">
          <button class="btn" type="button" @click="store.startPlayback(current.id)">航迹回放</button>
          <button class="btn primary" type="button" @click="store.exportEventReport(current.id)">导出报告</button>
        </div>
      </aside>
    </div>
  </PageShell>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;
}
p, li {
  color: var(--muted);
  font-size: 13px;
}
ul {
  padding-left: 16px;
}
h4 {
  margin: 12px 0 6px;
  font-size: 12px;
  color: var(--cyan-2);
}
@media (max-width: 1000px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
