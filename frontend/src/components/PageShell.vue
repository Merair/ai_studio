<script setup lang="ts">
defineProps<{
  title: string
  extra?: string
}>()
</script>

<template>
  <section class="page">
    <header class="glass-title">
      <span>{{ title }}</span>
      <small v-if="extra">{{ extra }}</small>
    </header>
    <div class="glass body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 100%;
}
.body {
  padding: 16px;
  border-radius: 14px;
  min-height: 420px;
}
small {
  color: var(--muted);
  letter-spacing: 0;
  text-transform: none;
  font-size: 12px;
}
</style>
