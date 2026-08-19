<script setup lang="ts">
import { computed } from 'vue'
import PageShell from '../../components/PageShell.vue'
import Sparkline from '../../components/Sparkline.vue'
import { usePlatformStore } from '../../stores/platform'
import { formatDuration } from '../../utils/geo'

const store = usePlatformStore()
const pb = computed(() => store.playback)
const dur = computed(() => {
  if (pb.value.points.length < 2) return 1
  return (pb.value.points[pb.value.points.length - 1].t - pb.value.points[0].t) / 1000
})
const progress = computed(() => Math.min(100, (pb.value.cursor / dur.value) * 100))
</script>

<template>
  <PageShell title="回放 · 导出 · 统计报表" extra="航迹快进 / 原始回播 / 事件报告">
    <div class="grid">
      <section>
        <h3>轨迹回放</h3>
        <p>选择已产生航迹的事件，在态势大屏上回放。支持 1x / 4x / 8x。</p>
        <table class="kw-table">
          <thead>
            <tr><th>事件</th><th>摘要</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="e in store.events" :key="e.id">
              <td>{{ e.id }}</td>
              <td>{{ e.summary }}</td>
              <td>
                <button class="btn" type="button" @click="store.startPlayback(e.id)">回放</button>
                <button class="btn" type="button" @click="store.exportEventReport(e.id)">导出 HTML</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="pb.active" class="play">
          <p>{{ pb.title }} · {{ formatDuration(pb.cursor * 1000) }} / {{ formatDuration(dur * 1000) }}</p>
          <div class="bar"><i :style="{ width: progress + '%' }" /></div>
          <div class="toolbar">
            <button class="btn" type="button" @click="store.playback.speed = 1">1x</button>
            <button class="btn" type="button" @click="store.playback.speed = 4">4x</button>
            <button class="btn" type="button" @click="store.playback.speed = 8">8x</button>
            <button class="btn ghost" type="button" @click="store.stopPlayback()">停止</button>
            <button class="btn primary" type="button" @click="$router.push('/')">到大屏观看</button>
          </div>
        </div>
      </section>
      <section>
        <h3>事件统计（近 12 小时）</h3>
        <p>探测 <Sparkline :values="store.hours.map((h) => h.detections)" /></p>
        <p>告警 <Sparkline :values="store.hours.map((h) => h.alarms)" color="#fb7185" /></p>
        <p>处置 <Sparkline :values="store.hours.map((h) => h.disposals)" color="#34d399" /></p>
        <table class="kw-table">
          <thead>
            <tr><th>小时</th><th>探测</th><th>告警</th><th>处置</th></tr>
          </thead>
          <tbody>
            <tr v-for="h in store.hours" :key="h.hour">
              <td>{{ h.hour }}</td>
              <td>{{ h.detections }}</td>
              <td>{{ h.alarms }}</td>
              <td>{{ h.disposals }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </PageShell>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 20px;
}
h3 {
  margin-bottom: 8px;
  font-size: 14px;
}
p {
  color: var(--muted);
  font-size: 13px;
}
.bar {
  height: 6px;
  background: rgba(34, 211, 238, 0.15);
  border-radius: 6px;
  overflow: hidden;
  margin: 8px 0;
}
.bar i {
  display: block;
  height: 100%;
  background: #22d3ee;
}
@media (max-width: 1000px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
