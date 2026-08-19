<script setup lang="ts">
import { reactive } from 'vue'
import PageShell from '../../components/PageShell.vue'
import { usePlatformStore } from '../../stores/platform'
import { CLASS_LABEL } from '../../types/platform'

const store = usePlatformStore()
const form = reactive({
  name: '',
  sn: '',
  brand: 'DJI',
  model: 'Matrice 30T',
  rule: 'SN 精确匹配',
  enabled: true,
})

function add() {
  if (!form.name || !form.sn) return
  store.addWhitelist({ ...form })
  form.name = ''
  form.sn = ''
}
</script>

<template>
  <PageShell title="目标库 / 机型 / 白名单" extra="分类 · 黑名单 · 合作无人机规则">
    <div class="cols">
      <section>
        <h3>机型库</h3>
        <table class="kw-table">
          <thead>
            <tr><th>品牌</th><th>型号</th><th>分类</th><th>黑名单</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="m in store.models" :key="m.id">
              <td>{{ m.brand }}</td>
              <td>{{ m.model }}</td>
              <td>{{ CLASS_LABEL[m.cls] }}</td>
              <td><span class="chip" :class="m.blacklisted ? 'danger' : 'ok'">{{ m.blacklisted ? '是' : '否' }}</span></td>
              <td><button class="btn" type="button" @click="store.toggleModelBlacklist(m.id)">切换</button></td>
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h3>白名单管理</h3>
        <table class="kw-table">
          <thead>
            <tr><th>名称</th><th>SN</th><th>机型</th><th>规则</th><th>状态</th></tr>
          </thead>
          <tbody>
            <tr v-for="w in store.whitelist" :key="w.id" @click="store.toggleWhitelist(w.id)">
              <td>{{ w.name }}</td>
              <td>{{ w.sn }}</td>
              <td>{{ w.brand }} {{ w.model }}</td>
              <td>{{ w.rule }}</td>
              <td><span class="chip" :class="w.enabled ? 'ok' : 'warn'">{{ w.enabled ? '启用' : '停用' }}</span></td>
            </tr>
          </tbody>
        </table>
        <div class="add">
          <label class="field">名称<input v-model="form.name" /></label>
          <label class="field">SN<input v-model="form.sn" /></label>
          <label class="field">匹配规则<input v-model="form.rule" /></label>
          <button class="btn primary" type="button" @click="add">新增白名单</button>
        </div>
      </section>
    </div>
  </PageShell>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
h3 {
  margin-bottom: 10px;
  font-size: 14px;
}
.add {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 16px;
}
@media (max-width: 1000px) {
  .cols { grid-template-columns: 1fr; }
}
</style>
