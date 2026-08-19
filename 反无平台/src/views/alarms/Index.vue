<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { ALARM_LEVEL_LABEL, ALARM_STATUS_LABEL, type AlarmLevel } from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const status = ref('open')

const list = computed(() => {
  if (status.value === 'all') return store.alarms
  if (status.value === 'open') return store.alarms.filter((a) => a.status === 'open' || a.status === 'acked')
  return store.alarms.filter((a) => a.status === status.value)
})

const levels: AlarmLevel[] = ['info', 'warn', 'danger', 'critical']
</script>

<template>
  <PageShell title="告警管理" extra="规则 · 触发 · 去重抑制 · 确认关闭">
    <div class="toolbar">
      <label class="field" style="width: 140px">
        状态
        <select v-model="status">
          <option value="open">待处理/已确认</option>
          <option value="all">全部</option>
          <option value="false_alarm">误报</option>
          <option value="closed">已关闭</option>
        </select>
      </label>
      <button class="btn" type="button" @click="store.addRule()">新建规则</button>
    </div>
    <table class="kw-table">
      <thead>
        <tr>
          <th>时间</th>
          <th>级别</th>
          <th>目标</th>
          <th>内容</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="a in list"
          :key="a.id"
          :class="{ active: store.selectedAlarmId === a.id }"
          @click="store.selectAlarm(a.id)"
        >
          <td>{{ formatTime(a.time, true) }}</td>
          <td><span class="chip" :class="a.level">{{ ALARM_LEVEL_LABEL[a.level] }}</span></td>
          <td>{{ store.targets.find((t) => t.id === a.targetId)?.callsign ?? a.targetId }}</td>
          <td>{{ a.message }}</td>
          <td>{{ ALARM_STATUS_LABEL[a.status] }}</td>
          <td>
            <button class="btn" type="button" @click.stop="store.ackAlarm(a.id)">确认</button>
            <button class="btn" type="button" @click.stop="store.markFalseAlarm(a.id)">误报</button>
            <button class="btn ghost" type="button" @click.stop="store.closeAlarm(a.id)">关闭</button>
          </td>
        </tr>
      </tbody>
    </table>

    <h3>告警规则</h3>
    <table class="kw-table">
      <thead>
        <tr>
          <th>名称</th>
          <th>级别</th>
          <th>区域</th>
          <th>速度≥</th>
          <th>高度</th>
          <th>时间窗</th>
          <th>启用</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in store.rules" :key="r.id">
          <td>
            <input :value="r.name" @change="store.updateRule(r.id, { name: ($event.target as HTMLInputElement).value })" />
          </td>
          <td>
            <select :value="r.level" @change="store.updateRule(r.id, { level: ($event.target as HTMLSelectElement).value as AlarmLevel })">
              <option v-for="lv in levels" :key="lv" :value="lv">{{ ALARM_LEVEL_LABEL[lv] }}</option>
            </select>
          </td>
          <td>
            <select :value="r.fenceId" @change="store.updateRule(r.id, { fenceId: ($event.target as HTMLSelectElement).value })">
              <option value="any">任意</option>
              <option v-for="f in store.fences" :key="f.id" :value="f.id">{{ f.name }}</option>
            </select>
          </td>
          <td>
            <input :value="r.minSpeed" type="number" style="width: 70px" @change="store.updateRule(r.id, { minSpeed: Number(($event.target as HTMLInputElement).value) })" />
          </td>
          <td>
            <input :value="r.minAlt" type="number" style="width: 70px" @change="store.updateRule(r.id, { minAlt: Number(($event.target as HTMLInputElement).value) })" />
            -
            <input :value="r.maxAlt" type="number" style="width: 70px" @change="store.updateRule(r.id, { maxAlt: Number(($event.target as HTMLInputElement).value) })" />
          </td>
          <td>{{ r.timeStart }}-{{ r.timeEnd }}</td>
          <td>
            <input :checked="r.enabled" type="checkbox" @change="store.updateRule(r.id, { enabled: ($event.target as HTMLInputElement).checked })" />
          </td>
        </tr>
      </tbody>
    </table>
  </PageShell>
</template>

<style scoped>
h3 {
  margin: 22px 0 10px;
  font-size: 13px;
  letter-spacing: 0.14em;
  color: var(--cyan-2);
}
input, select {
  background: rgba(2, 12, 27, 0.55);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 4px 6px;
}
.kw-table td .btn {
  margin-right: 4px;
}
</style>
