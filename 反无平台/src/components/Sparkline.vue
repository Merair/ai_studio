<script setup lang="ts">
defineProps<{
  values: number[]
  color?: string
}>()
</script>

<template>
  <svg viewBox="0 0 120 36" class="spark" preserveAspectRatio="none">
    <polyline
      :points="
        values
          .map((v, i) => {
            const max = Math.max(...values, 1)
            const x = (i / Math.max(values.length - 1, 1)) * 120
            const y = 34 - (v / max) * 30
            return `${x},${y}`
          })
          .join(' ')
      "
      fill="none"
      :stroke="color || '#22d3ee'"
      stroke-width="1.6"
    />
  </svg>
</template>

<style scoped>
.spark {
  width: 100%;
  height: 36px;
  display: block;
}
</style>
