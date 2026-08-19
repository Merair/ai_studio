<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { ALARM_STATUS_LABEL, EVENT_STATUS_LABEL } from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const q = ref('')
const logs = computed(() =>
  store.logs.filter((l) => !q.value || `${l.operator}${l.type}${l.detail}`.includes(q.value)),
)
</script>

<template>
  <PageShell title="日志审计 · 归档留痕" extra="操作日志 / 告警历史 / 处置历史 / 事件档案">
    <div class="toolbar">
      <label class="field" style="width: 240px">检索<input v-model="q" placeholder="操作人 / 类型 / 详情" /></label>
    </div>
    <h3>操作日志</h3>
    <table class="kw-table">
      <thead>
        <tr><th>时间</th><th>操作人</th><th>类型</th><th>详情</th><th>结果</th></tr>
      </thead>
      <tbody>
        <tr v-for="l in logs.slice(0, 80)" :key="l.id">
          <td>{{ formatTime(l.time, true) }}</td>
          <td>{{ l.operator }}</td>
          <td>{{ l.type }}</td>
          <td>{{ l.detail }}</td>
          <td><span class="chip" :class="l.result === 'ok' ? 'ok' : 'danger'">{{ l.result }}</span></td>
        </tr>
      </tbody>
    </table>
    <div class="cols">
      <section>
        <h3>告警历史</h3>
        <ul>
          <li v-for="a in store.alarms.slice(0, 20)" :key="a.id">
            {{ formatTime(a.time) }} {{ a.message }} · {{ ALARM_STATUS_LABEL[a.status] }}
          </li>
        </ul>
      </section>
      <section>
        <h3>事件档案</h3>
        <ul>
          <li v-for="e in store.events.slice(0, 20)" :key="e.id">
            {{ e.id }} {{ EVENT_STATUS_LABEL[e.status] }} · {{ e.summary }}
          </li>
        </ul>
      </section>
    </div>
  </PageShell>
</template>

<style scoped>
h3 {
  margin: 16px 0 8px;
  font-size: 13px;
  color: var(--cyan-2);
  letter-spacing: 0.12em;
}
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
ul {
  font-size: 12px;
  color: var(--muted);
  padding-left: 16px;
  max-height: 240px;
  overflow: auto;
}
@media (max-width: 900px) {
  .cols { grid-template-columns: 1fr; }
}
</style>
