<script setup lang="ts">
import { ref } from 'vue'
import { usePlatformStore } from '../../stores/platform'
import { METHOD_LABEL } from '../../types/platform'

const store = usePlatformStore()
const code = ref('')

function submit() {
  const ok = store.confirmHighRisk(code.value)
  if (ok) code.value = ''
}
</script>

<template>
  <div v-if="store.pendingHighRisk" class="mask">
    <section class="box glass">
      <p class="kicker">高危操作双重授权</p>
      <h3>{{ METHOD_LABEL[store.pendingHighRisk.method] }}</h3>
      <p>该手段可能影响周边无线电环境，需输入动态验证码后执行。</p>
      <p class="code">验证码 {{ store.pendingHighRisk.code }}</p>
      <label class="field">
        输入验证码
        <input v-model="code" maxlength="4" @keyup.enter="submit" />
      </label>
      <div class="row">
        <button class="btn danger" type="button" @click="submit">授权执行</button>
        <button class="btn ghost" type="button" @click="store.cancelHighRisk()">取消</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.mask {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(2, 6, 23, 0.55);
  display: grid;
  place-items: center;
}
.box {
  width: min(420px, calc(100vw - 32px));
  padding: 22px;
}
.kicker {
  letter-spacing: 0.2em;
  color: var(--danger);
  font-size: 11px;
  margin: 0 0 8px;
}
h3 {
  margin-bottom: 8px;
}
p {
  color: var(--muted);
  font-size: 13px;
}
.code {
  font-family: var(--mono);
  font-size: 28px;
  color: var(--warn);
  letter-spacing: 0.4em;
  margin: 12px 0;
}
.row {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
</style>
