<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlatformStore } from '../../stores/platform'
import { ALARM_LEVEL_LABEL, CLASS_LABEL } from '../../types/platform'
import { formatTime } from '../../utils/geo'

const store = usePlatformStore()
const router = useRouter()
const visible = computed(() => store.latestAlert != null)
const remain = ref(100)
let timer: number | null = null

const target = computed(() => {
  const id = store.latestAlert?.targetId
  return store.targets.find((t) => t.id === id) ?? null
})

const level = computed(() => store.latestAlert?.level ?? 'info')

watch(
  () => store.latestAlert?.id,
  (id) => {
    if (timer) window.clearInterval(timer)
    if (!id) return
    const start = Date.now()
    const total = store.settings.popupMs
    timer = window.setInterval(() => {
      remain.value = Math.max(0, 100 - ((Date.now() - start) / total) * 100)
      if (remain.value <= 0) store.dismissLatest()
    }, 80)
  },
  { immediate: true },
)

onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})

function ack() {
  if (store.latestAlert) store.ackAlarm(store.latestAlert.id)
  store.dismissLatest()
}

function jump() {
  if (store.latestAlert) {
    store.ackAlarm(store.latestAlert.id)
    store.selectAlarm(store.latestAlert.id)
  }
  store.dismissLatest()
  void router.push('/alarms')
}

function dispose() {
  const t = target.value
  if (!t) return
  store.executeDisposal(t.id, store.recommendMethod(t))
  if (store.latestAlert) store.ackAlarm(store.latestAlert.id)
  store.dismissLatest()
}
</script>

<template>
  <div class="fx" :class="{ on: visible, [level]: true }">
    <div class="flash" />
    <div class="frame" />
    <transition name="pop">
      <aside v-if="store.latestAlert && target" class="toast glass">
        <div class="toast-h">
          <span>声光电告警</span>
          <span class="chip" :class="level">{{ ALARM_LEVEL_LABEL[store.latestAlert.level] }}</span>
        </div>
        <h3>{{ target.callsign }} 发现目标</h3>
        <p>
          {{ CLASS_LABEL[target.cls] }} · {{ target.brand }} {{ target.model }} · 高度 {{ Math.round(target.alt) }}m ·
          速度 {{ target.speed.toFixed(0) }}m/s
        </p>
        <p class="msg">{{ store.latestAlert.message }}</p>
        <p class="time">{{ formatTime(store.latestAlert.time, true) }}</p>
        <div class="bar"><i :style="{ width: remain + '%' }" /></div>
        <div class="row">
          <button class="btn" type="button" @click="ack">确认</button>
          <button class="btn ghost" type="button" @click="jump">跳转事件</button>
          <button class="btn danger" type="button" @click="dispose">立即处置</button>
          <button class="btn ghost" type="button" @click="store.dismissLatest()">关闭弹窗</button>
        </div>
      </aside>
    </transition>
  </div>
</template>

<style scoped>
.fx {
  pointer-events: none;
  position: fixed;
  inset: 0;
  z-index: 40;
}
.fx.on {
  pointer-events: none;
}
.flash,
.frame {
  position: absolute;
  inset: 0;
  opacity: 0;
}
.fx.on.danger .flash,
.fx.on.critical .flash {
  animation: flash 0.28s linear 10;
  background: radial-gradient(circle at 50% 20%, rgba(251, 113, 133, 0.22), transparent 55%);
}
.fx.on.warn .flash {
  animation: flash 0.4s linear 6;
  background: radial-gradient(circle at 50% 20%, rgba(251, 191, 36, 0.16), transparent 55%);
}
.frame {
  box-shadow: inset 0 0 0 3px transparent;
}
.fx.on.critical .frame,
.fx.on.danger .frame {
  animation: frame 0.28s linear 10;
}
@keyframes flash {
  50% {
    opacity: 1;
  }
}
@keyframes frame {
  50% {
    box-shadow: inset 0 0 0 3px #fb7185, inset 0 0 80px rgba(251, 113, 133, 0.25);
  }
}
.toast {
  pointer-events: auto;
  position: absolute;
  top: 78px;
  left: 50%;
  transform: translateX(-50%);
  width: min(520px, calc(100vw - 40px));
  padding: 16px 18px 14px;
  z-index: 50;
}
.toast-h {
  display: flex;
  justify-content: space-between;
  letter-spacing: 0.2em;
  font-size: 11px;
  color: var(--danger);
}
h3 {
  margin: 8px 0 4px;
  font-size: 18px;
}
p {
  margin: 0 0 4px;
  color: var(--muted);
  font-size: 12px;
}
.msg {
  color: #fecdd3;
}
.time {
  font-family: var(--mono);
}
.bar {
  height: 3px;
  background: rgba(251, 113, 133, 0.2);
  margin: 10px 0;
}
.bar i {
  display: block;
  height: 100%;
  background: #fb7185;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pop-enter-active,
.pop-leave-active {
  transition: 0.2s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translate(-50%, -12px);
}
</style>
