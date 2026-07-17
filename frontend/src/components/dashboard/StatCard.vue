<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  icon?: string
  color?: string
  trend?: string
}>()
</script>

<template>
  <article class="stat-card" :style="{ '--card-color': color ?? 'var(--accent)' }">
    <div class="stat-header">
      <span v-if="icon" class="stat-icon">{{ icon }}</span>
      <h3>{{ title }}</h3>
    </div>
    <p class="stat-value">{{ value }}</p>
    <p v-if="trend" class="stat-trend">{{ trend }}</p>
  </article>
</template>

<style scoped>
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  text-align: left;
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.stat-icon {
  font-size: 18px;
}

.stat-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}

.stat-value {
  margin: 0;
  font-size: 32px;
  font-weight: 600;
  color: var(--text-h);
  line-height: 1.2;
}

.stat-trend {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--card-color);
}
</style>
