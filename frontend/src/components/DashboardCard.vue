<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  subtitle?: string
  icon?: string
  accent?: string
}>()
</script>

<template>
  <article class="dashboard-card" :style="{ '--card-accent': accent ?? 'var(--accent)' }">
    <div class="card-header">
      <span v-if="icon" class="card-icon">{{ icon }}</span>
      <h3>{{ title }}</h3>
    </div>
    <p class="card-value">{{ value }}</p>
    <p v-if="subtitle" class="card-subtitle">{{ subtitle }}</p>
  </article>
</template>

<style scoped>
.dashboard-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  text-align: left;
  transition: box-shadow 0.2s, border-color 0.2s;
}

.dashboard-card:hover {
  border-color: var(--card-accent);
  box-shadow: var(--shadow);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.card-icon {
  font-size: 20px;
}

.card-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}

.card-value {
  margin: 0;
  font-size: 32px;
  font-weight: 600;
  color: var(--text-h);
  line-height: 1.2;
}

.card-subtitle {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}
</style>
