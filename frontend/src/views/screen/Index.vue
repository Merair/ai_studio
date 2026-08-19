<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import TacticalMap from '../../components/map/TacticalMap.vue'
import Sparkline from '../../components/Sparkline.vue'
import { usePlatformStore } from '../../stores/platform'
import {
  ALARM_LEVEL_LABEL,
  ALARM_STATUS_LABEL,
  CLASS_LABEL,
  DEVICE_STATUS_LABEL,
  DEVICE_TYPE_LABEL,
  THREAT_LABEL,
} from '../../types/platform'
import { bearingLabel, formatKm, formatTime } from '../../utils/geo'

const store = usePlatformStore()
const router = useRouter()
const clock = ref('')
let timer = 0

const nav = [
  { to: '/', label: '态势大屏' },
  { to: '/devices', label: '设备管理' },
  { to: '/targets', label: '目标管理' },
  { to: '/alarms', label: '告警中心' },
  { to: '/events', label: '事件' },
  { to: '/disposal', label: '处置' },
  { to: '/audit', label: '审计' },
  { to: '/system', label: '配置' },
]

function tickClock() {
  const d = new Date()
  clock.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}  ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

onMounted(() => {
  tickClock()
  timer = window.setInterval(tickClock, 1000)
})
onUnmounted(() => window.clearInterval(timer))

const onlineRate = computed(() => {
  const n = store.devices.filter((d) => d.status === 'online').length
  return Math.round((n / store.devices.length) * 100)
})

const detectSeries = computed(() => store.hours.map((h) => h.detections))
const alarmSeries = computed(() => store.hours.map((h) => h.alarms))
const dispSeries = computed(() => store.hours.map((h) => h.disposals))
const layerItems = [
  { key: 'devices' as const, label: '设备' },
  { key: 'fences' as const, label: '围栏' },
  { key: 'trails' as const, label: '航迹' },
  { key: 'labels' as const, label: '标注' },
  { key: 'sweep' as const, label: '扫描' },
]

function statusClass(s: string) {
  if (s === 'online' || s === 'ok' || s === 'whitelist') return 'ok'
  if (s === 'fault' || s === 'critical' || s === 'danger' || s === 'high') return 'danger'
  if (s === 'maintenance' || s === 'warn' || s === 'medium') return 'warn'
  return ''
}

function goTarget() {
  void router.push('/targets')
}

function disposeSelected() {
  const t = store.selectedTarget
  if (!t) return
  store.executeDisposal(t.id, store.recommendMethod(t))
}
</script>

<template>
  <div class="screen">
    <div class="bg" />
    <div class="scan" />
    <header class="head glass">
      <div class="brand">
        <div class="logo" />
        <div>
          <h1>科为反无指挥平台</h1>
          <p>KEWEI COUNTER-UAS COMMAND · 探测 / 识别 / 告警 / 处置</p>
        </div>
      </div>
      <nav>
        <button v-for="item in nav" :key="item.to" class="btn ghost" type="button" @click="$router.push(item.to)">
          {{ item.label }}
        </button>
      </nav>
      <div class="meta">
        <div>
          <b>{{ clock }}</b>
          <span>{{ store.settings.timezone }}</span>
        </div>
        <span class="chip ok">{{ store.operatorName }} 值班</span>
        <span class="chip">点击解锁声光电</span>
      </div>
    </header>

    <div class="stage">
      <TacticalMap />

      <aside class="panel left glass">
        <div class="glass-title">
          设备状态
          <span class="chip" :class="onlineRate > 70 ? 'ok' : 'warn'">在线率 {{ onlineRate }}%</span>
        </div>
        <ul class="dev-list">
          <li
            v-for="d in store.devices"
            :key="d.id"
            :class="{ active: store.selectedDeviceId === d.id }"
            @click="store.selectedDeviceSet(d.id)"
          >
            <i :class="d.status" />
            <div>
              <strong>{{ d.name }}</strong>
              <em>{{ DEVICE_TYPE_LABEL[d.type] }} · {{ DEVICE_STATUS_LABEL[d.status] }}</em>
            </div>
            <small>{{ d.cpu.toFixed(0) }}%</small>
          </li>
        </ul>
        <div class="glass-title" style="margin-top: 12px">今日统计</div>
        <div class="stats">
          <div>
            <b>{{ store.todayStats.detections }}</b>
            <span>探测</span>
            <Sparkline :values="detectSeries" />
          </div>
          <div>
            <b>{{ store.todayStats.alarms }}</b>
            <span>告警</span>
            <Sparkline :values="alarmSeries" color="#fb7185" />
          </div>
          <div>
            <b>{{ store.todayStats.disposals }}</b>
            <span>处置</span>
            <Sparkline :values="dispSeries" color="#34d399" />
          </div>
        </div>
      </aside>

      <aside class="panel right glass">
        <div class="glass-title">
          实时目标
          <span class="chip">{{ store.liveTargets.length }}</span>
        </div>
        <div class="list">
          <button
            v-for="t in store.liveTargets"
            :key="t.id"
            class="row"
            :class="{ active: store.selectedTargetId === t.id }"
            type="button"
            @click="store.selectTarget(t.id)"
          >
            <div>
              <strong>{{ t.callsign }}</strong>
              <em>{{ CLASS_LABEL[t.cls] }} {{ t.brand }} {{ t.model }}</em>
            </div>
            <span class="chip" :class="statusClass(t.threat)">{{ THREAT_LABEL[t.threat] }}</span>
          </button>
        </div>
        <div class="glass-title" style="margin-top: 10px">实时告警</div>
        <div class="list">
          <button
            v-for="a in store.openAlarms.slice(0, 8)"
            :key="a.id"
            class="row"
            :class="{ active: store.selectedAlarmId === a.id }"
            type="button"
            @click="store.selectAlarm(a.id)"
          >
            <div>
              <strong>{{ ALARM_LEVEL_LABEL[a.level] }} · {{ formatTime(a.time) }}</strong>
              <em>{{ a.message }}</em>
            </div>
            <span class="chip" :class="a.level">{{ ALARM_STATUS_LABEL[a.status] }}</span>
          </button>
          <p v-if="!store.openAlarms.length" class="empty">暂无未闭环告警</p>
        </div>
      </aside>

      <section v-if="store.selectedTarget" class="detail glass">
        <div class="glass-title">
          目标详情
          <button class="btn ghost" type="button" @click="store.selectTarget(null)">关闭</button>
        </div>
        <h3>{{ store.selectedTarget.callsign }}</h3>
        <dl>
          <div><dt>识别</dt><dd>{{ CLASS_LABEL[store.selectedTarget.cls] }} / {{ store.selectedTarget.brand }} {{ store.selectedTarget.model }}</dd></div>
          <div><dt>SN</dt><dd>{{ store.selectedTarget.sn }}</dd></div>
          <div><dt>位置</dt><dd>{{ formatKm(store.selectedTarget.x) }}, {{ formatKm(store.selectedTarget.y) }}</dd></div>
          <div><dt>高度/速度</dt><dd>{{ Math.round(store.selectedTarget.alt) }} m · {{ store.selectedTarget.speed.toFixed(1) }} m/s</dd></div>
          <div><dt>航向</dt><dd>{{ bearingLabel(store.selectedTarget.heading) }}</dd></div>
          <div>
            <dt>多源融合</dt>
            <dd>
              <span class="chip" :class="store.selectedTarget.sensors.radar ? 'ok' : ''">雷达</span>
              <span class="chip" :class="store.selectedTarget.sensors.spectrum ? 'ok' : ''">频谱</span>
              <span class="chip" :class="store.selectedTarget.sensors.eo ? 'ok' : ''">光电</span>
            </dd>
          </div>
          <div><dt>标签</dt><dd>{{ store.selectedTarget.tags.join(' / ') || '—' }}</dd></div>
        </dl>
        <div class="actions">
          <button class="btn primary" type="button" @click="disposeSelected">推荐处置</button>
          <button class="btn" type="button" @click="store.manualAlarm(store.selectedTarget.id)">手动告警</button>
          <button class="btn" type="button" @click="goTarget">业务详情页</button>
          <button class="btn ghost" type="button" @click="store.markTarget(store.selectedTarget.id, 'critical', '重点关注')">标为重点</button>
        </div>
      </section>

      <div class="layers glass">
        <div class="glass-title">图层</div>
        <label v-for="item in layerItems" :key="item.key">
          <input v-model="store.layers[item.key]" type="checkbox" /> {{ item.label }}
        </label>
        <div class="split">
          <button class="btn" :class="{ primary: store.mapMode === '2d' }" type="button" @click="store.mapMode = '2d'">2D</button>
          <button class="btn" :class="{ primary: store.mapMode === '3d' }" type="button" @click="store.mapMode = '3d'">3D</button>
        </div>
        <button class="btn" type="button" @click="store.toggleRunning()">{{ store.running ? '暂停推演' : '继续推演' }}</button>
        <button class="btn danger" type="button" @click="store.injectRaid()">模拟突防</button>
        <button class="btn" type="button" @click="store.spawnTarget()">注入目标</button>
      </div>

      <footer class="foot glass">
        <span>探测设备 {{ store.todayStats.devicesOnline }}/{{ store.todayStats.devicesTotal }}</span>
        <span>跟踪 {{ store.todayStats.tracking }}</span>
        <span>未闭环告警 {{ store.todayStats.openAlarms }}</span>
        <span>处置中事件 {{ store.handlingEvents.length }}</span>
        <span class="ticker">{{ store.logs[0]?.detail ?? '系统运行正常' }}</span>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.screen {
  height: 100%;
  position: relative;
  overflow: hidden;
  color: var(--text);
}
.bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(1000px 500px at 50% -10%, rgba(14, 165, 233, 0.16), transparent 50%),
    radial-gradient(800px 400px at 90% 110%, rgba(79, 70, 229, 0.16), transparent 50%),
    repeating-linear-gradient(0deg, rgba(34, 211, 238, 0.04) 0 1px, transparent 1px 48px),
    repeating-linear-gradient(90deg, rgba(34, 211, 238, 0.04) 0 1px, transparent 1px 48px),
    #020617;
}
.scan {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(180deg, rgba(255, 255, 255, 0.015) 0 1px, transparent 1px 3px);
  z-index: 5;
  mix-blend-mode: overlay;
}
.head {
  position: relative;
  z-index: 6;
  height: 64px;
  display: grid;
  grid-template-columns: 280px 1fr 280px;
  align-items: center;
  padding: 0 16px;
  border-radius: 0;
  border-left: 0;
  border-right: 0;
  border-top: 0;
}
.brand {
  display: flex;
  gap: 10px;
  align-items: center;
}
.logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid var(--cyan);
  box-shadow: 0 0 18px var(--cyan), inset 0 0 10px rgba(34, 211, 238, 0.6);
  background: conic-gradient(from 120deg, transparent, #22d3ee, transparent 40%);
}
h1 {
  font-size: 18px;
  letter-spacing: 0.12em;
}
.brand p {
  margin: 0;
  font-size: 10px;
  color: var(--muted);
  letter-spacing: 0.12em;
}
nav {
  display: flex;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
}
.meta {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  align-items: center;
  font-family: var(--mono);
}
.meta span {
  display: block;
  color: var(--muted);
  font-size: 11px;
}
.stage {
  position: absolute;
  inset: 64px 0 0;
}
.panel {
  position: absolute;
  top: 12px;
  width: 300px;
  max-height: calc(100% - 86px);
  overflow: auto;
  padding: 14px;
  border-radius: 16px;
  z-index: 4;
}
.panel.left {
  left: 12px;
}
.panel.right {
  right: 12px;
}
.dev-list,
.list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dev-list li,
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 10px;
  background: rgba(2, 12, 27, 0.35);
  border: 1px solid transparent;
  text-align: left;
  width: 100%;
  color: inherit;
}
.dev-list li.active,
.row.active {
  border-color: var(--cyan);
}
.dev-list i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
}
.dev-list i.online {
  background: var(--ok);
  box-shadow: 0 0 8px var(--ok);
}
.dev-list i.fault {
  background: var(--danger);
}
.dev-list i.maintenance {
  background: var(--warn);
}
strong {
  display: block;
  font-size: 12px;
}
em {
  display: block;
  font-style: normal;
  color: var(--muted);
  font-size: 11px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.stats div {
  background: rgba(2, 12, 27, 0.35);
  border-radius: 10px;
  padding: 8px;
}
.stats b {
  font-family: var(--mono);
  font-size: 20px;
  color: var(--cyan-2);
}
.stats span {
  display: block;
  font-size: 11px;
  color: var(--muted);
}
.detail {
  position: absolute;
  left: 324px;
  bottom: 64px;
  width: 360px;
  padding: 14px;
  border-radius: 16px;
  z-index: 4;
}
.detail h3 {
  margin-bottom: 8px;
}
dl {
  margin: 0;
}
dl > div {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
}
dt {
  width: 64px;
  color: var(--muted);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.layers {
  position: absolute;
  right: 324px;
  top: 12px;
  width: 168px;
  padding: 12px;
  border-radius: 14px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.layers label {
  font-size: 12px;
  color: var(--muted);
  display: flex;
  gap: 6px;
  text-transform: capitalize;
}
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.foot {
  position: absolute;
  left: 324px;
  right: 324px;
  bottom: 12px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 0 16px;
  font-size: 12px;
  z-index: 4;
}
.ticker {
  margin-left: auto;
  color: var(--cyan-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.empty {
  color: var(--muted);
  font-size: 12px;
}
@media (max-width: 1280px) {
  .head {
    grid-template-columns: 1fr;
    height: auto;
    padding: 8px 12px;
    gap: 8px;
  }
  .panel {
    width: 240px;
  }
}
</style>
