<script setup lang="ts">
import { computed } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import {
  DEVICE_STATUS_LABEL,
  DEVICE_TYPE_LABEL,
  HIGH_RISK_METHODS,
  METHOD_LABEL,
  RESULT_LABEL,
  type DisposalMethod,
} from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const effectors = computed(() => store.devices.filter((d) => ['jammer', 'spoof', 'gun'].includes(d.type)))
const methods: DisposalMethod[] = ['jam_gnss', 'jam_rc', 'spoof', 'gun', 'jam_full']
const live = computed(() => store.liveTargets.filter((t) => t.status === 'tracking'))
</script>

<template>
  <PageShell title="处置管理" extra="设备监控 · 预案推荐 · 二次确认 · 效果评估">
    <h3>处置设备</h3>
    <div class="cards">
      <article v-for="d in effectors" :key="d.id" class="card">
        <strong>{{ d.name }}</strong>
        <p>{{ DEVICE_TYPE_LABEL[d.type] }} · {{ d.model }}</p>
        <span class="chip" :class="d.status === 'online' ? 'ok' : 'danger'">{{ DEVICE_STATUS_LABEL[d.status] }}</span>
        <p>射程 {{ d.range }}m · 预置 {{ d.preset }}</p>
      </article>
    </div>
    <h3>可处置目标</h3>
    <table class="kw-table">
      <thead>
        <tr><th>目标</th><th>威胁</th><th>推荐预案</th><th>手段</th></tr>
      </thead>
      <tbody>
        <tr v-for="t in live" :key="t.id">
          <td>{{ t.callsign }} · {{ t.brand }} {{ t.model }}</td>
          <td><span class="chip" :class="t.threat">{{ t.threat }}</span></td>
          <td>{{ METHOD_LABEL[store.recommendMethod(t)] }}</td>
          <td>
            <button
              v-for="m in methods"
              :key="m"
              class="btn"
              :class="{ danger: HIGH_RISK_METHODS.includes(m) }"
              type="button"
              @click="store.executeDisposal(t.id, m)"
            >
              {{ METHOD_LABEL[m] }}{{ HIGH_RISK_METHODS.includes(m) ? ' ⚠' : '' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <h3>处置记录</h3>
    <table class="kw-table">
      <thead>
        <tr><th>时间</th><th>操作员</th><th>手段</th><th>设备</th><th>结果</th><th>备注</th></tr>
      </thead>
      <tbody>
        <tr v-for="a in store.actions" :key="a.id">
          <td>{{ formatTime(a.time, true) }}</td>
          <td>{{ a.operator }}</td>
          <td>{{ METHOD_LABEL[a.method] }}{{ a.highRisk ? ' · 高危' : '' }}</td>
          <td>{{ store.devices.find((d) => d.id === a.deviceId)?.name }}</td>
          <td>{{ RESULT_LABEL[a.result] }}</td>
          <td>{{ a.note }}</td>
        </tr>
      </tbody>
    </table>
  </PageShell>
</template>

<style scoped>
h3 {
  margin: 8px 0 10px;
  font-size: 13px;
  letter-spacing: 0.14em;
  color: var(--cyan-2);
}
.cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}
.card {
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(2, 12, 27, 0.35);
}
.card p {
  margin: 4px 0;
  color: var(--muted);
  font-size: 12px;
}
.kw-table .btn {
  margin: 2px 4px 2px 0;
}
@media (max-width: 1100px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
</style>
