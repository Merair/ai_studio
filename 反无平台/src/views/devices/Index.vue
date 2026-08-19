<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import {
  DEVICE_STATUS_LABEL,
  DEVICE_TYPE_LABEL,
  type DeviceStatus,
  type Protocol,
} from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const q = ref('')
const typeFilter = ref('all')

const list = computed(() =>
  store.devices.filter((d) => {
    const hit = !q.value || `${d.name}${d.model}${d.id}`.includes(q.value)
    const t = typeFilter.value === 'all' || d.type === typeFilter.value
    return hit && t
  }),
)

const current = computed(() => store.selectedDevice ?? list.value[0] ?? null)
const logs = computed(() => store.deviceLogs.filter((l) => l.deviceId === current.value?.id).slice(0, 12))

function select(id: string) {
  store.selectedDeviceSet(id)
}

const statuses: DeviceStatus[] = ['online', 'offline', 'fault', 'maintenance']
const protocols: Protocol[] = ['TCP', 'UDP', 'HTTP', 'SDK', 'PRIVATE']
</script>

<template>
  <PageShell title="设备管理 · 数据源接入域" extra="台账 / 围栏 / 探测配置 / 健康检查">
    <div class="toolbar">
      <label class="field" style="width: 200px">
        检索
        <input v-model="q" placeholder="名称 / 型号" />
      </label>
      <label class="field" style="width: 160px">
        类型
        <select v-model="typeFilter">
          <option value="all">全部</option>
          <option v-for="(lab, k) in DEVICE_TYPE_LABEL" :key="k" :value="k">{{ lab }}</option>
        </select>
      </label>
    </div>
    <div class="grid">
      <div class="table-wrap">
        <table class="kw-table">
          <thead>
            <tr>
              <th>设备</th>
              <th>类型</th>
              <th>协议</th>
              <th>状态</th>
              <th>探测范围</th>
              <th>自动处置</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="d in list"
              :key="d.id"
              :class="{ active: current?.id === d.id }"
              @click="select(d.id)"
            >
              <td>
                <strong>{{ d.name }}</strong>
                <div style="color: var(--muted); font-size: 11px">{{ d.model }} · {{ d.params }}</div>
              </td>
              <td>{{ DEVICE_TYPE_LABEL[d.type] }}</td>
              <td>{{ d.protocol }}</td>
              <td><span class="chip" :class="d.status === 'online' ? 'ok' : d.status === 'fault' ? 'danger' : 'warn'">{{ DEVICE_STATUS_LABEL[d.status] }}</span></td>
              <td>{{ d.range }} m</td>
              <td>{{ d.autoDispose ? '是' : '否' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <aside v-if="current" class="editor">
        <h3>{{ current.name }}</h3>
        <div class="fields">
          <label class="field">状态
            <select :value="current.status" @change="store.setDeviceStatus(current.id, ($event.target as HTMLSelectElement).value as DeviceStatus)">
              <option v-for="s in statuses" :key="s" :value="s">{{ DEVICE_STATUS_LABEL[s] }}</option>
            </select>
          </label>
          <label class="field">协议
            <select :value="current.protocol" @change="store.updateDevice(current.id, { protocol: ($event.target as HTMLSelectElement).value as Protocol })">
              <option v-for="p in protocols" :key="p" :value="p">{{ p }}</option>
            </select>
          </label>
          <label class="field">探测范围 (m)
            <input :value="current.range" type="number" @change="store.updateDevice(current.id, { range: Number(($event.target as HTMLInputElement).value) })" />
          </label>
          <label class="field">扫描速度
            <input :value="current.scanSpeed" type="number" @change="store.updateDevice(current.id, { scanSpeed: Number(($event.target as HTMLInputElement).value) })" />
          </label>
          <label class="field">预置位
            <input :value="current.preset" @change="store.updateDevice(current.id, { preset: ($event.target as HTMLInputElement).value })" />
          </label>
          <label class="field">关联围栏
            <select :value="current.fenceId" @change="store.updateDevice(current.id, { fenceId: ($event.target as HTMLSelectElement).value })">
              <option v-for="f in store.fences" :key="f.id" :value="f.id">{{ f.name }}</option>
            </select>
          </label>
          <label class="field">自动处置
            <select :value="String(current.autoDispose)" @change="store.updateDevice(current.id, { autoDispose: ($event.target as HTMLSelectElement).value === 'true' })">
              <option value="true">开启</option>
              <option value="false">关闭</option>
            </select>
          </label>
        </div>
        <p class="hint">位置 {{ current.x.toFixed(0) }}, {{ current.y.toFixed(0) }} · CPU {{ current.cpu.toFixed(0) }}% · 温度 {{ current.temp.toFixed(1) }}℃ · 心跳 {{ formatTime(current.heartbeatAt, true) }}</p>
        <h4>设备日志</h4>
        <ul>
          <li v-for="l in logs" :key="l.id">
            <span :class="l.level">{{ formatTime(l.time) }}</span>
            {{ l.message }}
          </li>
        </ul>
        <h4>电子围栏</h4>
        <div v-for="f in store.fences" :key="f.id" class="fence">
          <div>
            <strong>{{ f.name }}</strong>
            <em>{{ f.kind }} · {{ f.autoDispose ? '默认自动处置' : '仅告警' }}</em>
          </div>
          <button class="btn" type="button" @click="store.updateFence(f.id, { autoDispose: !f.autoDispose })">
            {{ f.autoDispose ? '关闭自动处置' : '开启自动处置' }}
          </button>
        </div>
        <h4>网络拓扑</h4>
        <svg viewBox="0 0 320 140" class="topo">
          <line v-for="d in store.devices" :key="d.id + 'l'" x1="160" y1="70" :x2="160 + d.x / 30" :y2="70 - d.y / 40" stroke="rgba(34,211,238,.35)" />
          <circle cx="160" cy="70" r="10" fill="#22d3ee" />
          <circle
            v-for="d in store.devices"
            :key="d.id"
            :cx="160 + d.x / 30"
            :cy="70 - d.y / 40"
            r="5"
            :fill="d.status === 'online' ? '#34d399' : d.status === 'fault' ? '#fb7185' : '#fbbf24'"
          />
        </svg>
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
.table-wrap {
  overflow: auto;
  max-height: 70vh;
}
.editor h3 {
  margin-bottom: 10px;
}
.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.hint,
em {
  color: var(--muted);
  font-size: 12px;
  font-style: normal;
}
ul {
  padding-left: 0;
  list-style: none;
  font-size: 12px;
}
li {
  margin-bottom: 4px;
}
.error {
  color: var(--danger);
}
.warn {
  color: var(--warn);
}
.fence {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(56, 189, 248, 0.12);
}
.topo {
  width: 100%;
  height: 140px;
  background: rgba(2, 12, 27, 0.4);
  border-radius: 8px;
}
h4 {
  margin: 16px 0 8px;
  font-size: 12px;
  letter-spacing: 0.14em;
  color: var(--cyan-2);
}
@media (max-width: 1100px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
