<script setup lang="ts">
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { ROLE_LABEL, type MapSource } from '../../types/platform'

const store = usePlatformStore()
</script>

<template>
  <PageShell title="系统配置 · 全局参数" extra="地图 / 告警声光电 / 用户权限 / 存储策略">
    <div class="cols">
      <section>
        <h3>地图基础配置</h3>
        <label class="field">地图源
          <select :value="store.settings.mapSource" @change="store.updateSettings({ mapSource: ($event.target as HTMLSelectElement).value as MapSource })">
            <option value="offline">离线地图</option>
            <option value="online">在线地图</option>
            <option value="gis">GIS 图层</option>
          </select>
        </label>
        <label class="field">坐标系
          <input :value="store.settings.mapCrs" @change="store.updateSettings({ mapCrs: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="field">时区
          <input :value="store.settings.timezone" @change="store.updateSettings({ timezone: ($event.target as HTMLInputElement).value })" />
        </label>
      </section>
      <section>
        <h3>告警全局配置</h3>
        <label class="field">告警声音
          <select :value="String(store.settings.soundEnabled)" @change="store.updateSettings({ soundEnabled: ($event.target as HTMLSelectElement).value === 'true' })">
            <option value="true">开启（声）</option>
            <option value="false">静音</option>
          </select>
        </label>
        <label class="field">音量 {{ Math.round(store.settings.soundVolume * 100) }}%
          <input
            :value="store.settings.soundVolume"
            max="1"
            min="0"
            step="0.05"
            type="range"
            @input="store.updateSettings({ soundVolume: Number(($event.target as HTMLInputElement).value) })"
          />
        </label>
        <label class="field">弹窗时长 (ms)
          <input :value="store.settings.popupMs" type="number" @change="store.updateSettings({ popupMs: Number(($event.target as HTMLInputElement).value) })" />
        </label>
        <label class="field">同一目标告警抑制 (秒)
          <input :value="store.settings.suppressSec" type="number" @change="store.updateSettings({ suppressSec: Number(($event.target as HTMLInputElement).value) })" />
        </label>
      </section>
      <section>
        <h3>用户与权限</h3>
        <label class="field">当前值班账号
          <select :value="store.settings.currentUserId" @change="store.updateSettings({ currentUserId: ($event.target as HTMLSelectElement).value })">
            <option v-for="u in store.users" :key="u.id" :value="u.id">{{ u.name }} · {{ ROLE_LABEL[u.role] }}</option>
          </select>
        </label>
        <table class="kw-table">
          <thead><tr><th>账号</th><th>姓名</th><th>角色</th></tr></thead>
          <tbody>
            <tr v-for="u in store.users" :key="u.id">
              <td>{{ u.account }}</td>
              <td>{{ u.name }}</td>
              <td>{{ ROLE_LABEL[u.role] }}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h3>系统通用参数</h3>
        <label class="field">时间同步
          <select :value="String(store.settings.ntpSync)" @change="store.updateSettings({ ntpSync: ($event.target as HTMLSelectElement).value === 'true' })">
            <option value="true">NTP 已同步</option>
            <option value="false">本地时钟</option>
          </select>
        </label>
        <label class="field">归档保留天数
          <input :value="store.settings.retentionDays" type="number" @change="store.updateSettings({ retentionDays: Number(($event.target as HTMLInputElement).value) })" />
        </label>
        <p class="note">可视化大屏只读消费以上模块数据，不单独落库。设备管理上报探测 → 目标识别跟踪 → 告警事件处置 → 日志全量归档。</p>
      </section>
    </div>
  </PageShell>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
}
h3 {
  margin-bottom: 12px;
  font-size: 14px;
}
.field {
  margin-bottom: 10px;
}
.note {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}
@media (max-width: 900px) {
  .cols { grid-template-columns: 1fr; }
}
</style>
