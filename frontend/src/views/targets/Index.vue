<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { CLASS_LABEL, THREAT_LABEL, type TargetClass, type ThreatLevel } from '../../types/platform'
import { bearingLabel, formatTime } from '../../utils/geo'

const store = usePlatformStore()
const cls = ref<'all' | TargetClass>('all')
const status = ref('all')
const checked = ref<string[]>([])

const list = computed(() =>
  store.targets.filter((t) => {
    if (cls.value !== 'all' && t.cls !== cls.value) return false
    if (status.value !== 'all' && t.status !== status.value) return false
    return true
  }),
)

function toggle(id: string) {
  checked.value = checked.value.includes(id) ? checked.value.filter((x) => x !== id) : [...checked.value, id]
}

const current = computed(() => store.selectedTarget ?? list.value[0] ?? null)
</script>

<template>
  <PageShell title="目标管理 · 检测识别业务域" extra="跟踪 / 多源融合 / 标记检索 / 批量操作">
    <div class="toolbar">
      <label class="field" style="width: 140px">
        类型
        <select v-model="cls">
          <option value="all">全部</option>
          <option v-for="(lab, k) in CLASS_LABEL" :key="k" :value="k">{{ lab }}</option>
        </select>
      </label>
      <label class="field" style="width: 140px">
        状态
        <select v-model="status">
          <option value="all">全部</option>
          <option value="tracking">跟踪中</option>
          <option value="whitelist">白名单</option>
          <option value="disposed">已处置</option>
        </select>
      </label>
      <button class="btn" type="button" @click="store.batchMark(checked, 'high', '重点关注')">批量标记重点</button>
      <button class="btn" type="button" @click="checked.forEach((id) => store.markTarget(id, 'low', '已确认'))">批量确认</button>
      <button class="btn primary" type="button" @click="store.spawnTarget()">模拟发现目标</button>
    </div>
    <div class="grid">
      <table class="kw-table">
        <thead>
          <tr>
            <th></th>
            <th>呼号</th>
            <th>识别</th>
            <th>威胁</th>
            <th>高度/速度</th>
            <th>传感器</th>
            <th>状态</th>
            <th>首次发现</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="t in list"
            :key="t.id"
            :class="{ active: current?.id === t.id }"
            @click="store.selectTarget(t.id)"
          >
            <td @click.stop>
              <input :checked="checked.includes(t.id)" type="checkbox" @change="toggle(t.id)" />
            </td>
            <td>{{ t.callsign }}</td>
            <td>{{ CLASS_LABEL[t.cls] }} {{ t.brand }} {{ t.model }}</td>
            <td><span class="chip" :class="t.threat">{{ THREAT_LABEL[t.threat] }}</span></td>
            <td>{{ Math.round(t.alt) }}m / {{ t.speed.toFixed(0) }}m/s</td>
            <td>{{ [['雷达', t.sensors.radar], ['频谱', t.sensors.spectrum], ['光电', t.sensors.eo]].filter((x) => x[1]).map((x) => x[0]).join(' ') }}</td>
            <td>{{ t.status }}</td>
            <td>{{ formatTime(t.firstSeen, true) }}</td>
          </tr>
        </tbody>
      </table>
      <aside v-if="current" class="card">
        <h3>{{ current.callsign }}</h3>
        <p>{{ CLASS_LABEL[current.cls] }} · SN {{ current.sn }} · {{ bearingLabel(current.heading) }}</p>
        <p>航迹点 {{ current.trail.length }} · 标签 {{ current.tags.join(', ') || '无' }}</p>
        <div class="toolbar">
          <button class="btn danger" type="button" @click="store.executeDisposal(current.id, store.recommendMethod(current))">执行推荐处置</button>
          <button class="btn" type="button" @click="store.manualAlarm(current.id)">手动告警</button>
        </div>
        <label class="field">威胁等级
          <select :value="current.threat" @change="store.markTarget(current.id, ($event.target as HTMLSelectElement).value as ThreatLevel)">
            <option v-for="(lab, k) in THREAT_LABEL" :key="k" :value="k">{{ lab }}</option>
          </select>
        </label>
        <h4>历史航迹（最近）</h4>
        <ol>
          <li v-for="p in current.trail.slice(-8).reverse()" :key="p.t">
            {{ formatTime(p.t) }} · x{{ p.x.toFixed(0) }} y{{ p.y.toFixed(0) }} · {{ p.alt.toFixed(0) }}m
          </li>
        </ol>
      </aside>
    </div>
  </PageShell>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1.6fr 0.9fr;
  gap: 16px;
}
.card p {
  color: var(--muted);
  font-size: 12px;
}
ol {
  font-size: 12px;
  color: var(--muted);
  padding-left: 18px;
}
h4 {
  margin: 12px 0 6px;
  font-size: 12px;
  color: var(--cyan-2);
}
@media (max-width: 1100px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
