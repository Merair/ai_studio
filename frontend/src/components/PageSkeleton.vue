<script setup lang="ts">
defineProps<{
  title: string
  description: string
  icon?: string
}>()
</script>

<template>
  <section class="page-skeleton">
    <header class="page-header">
      <div>
        <h1>{{ icon ? `${icon} ` : '' }}{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <slot name="actions" />
    </header>
    <div class="page-body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-skeleton {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-header h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: var(--text-muted);
  font-size: 15px;
}

.page-body {
  background: var(--surface);
  border: 1px dashed var(--border);
  border-radius: 12px;
  padding: 32px;
  color: var(--text-muted);
  min-height: 240px;
}
</style>
