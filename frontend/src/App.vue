<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AlarmOverlay from './components/alert/AlarmOverlay.vue'
import HighRiskModal from './components/alert/HighRiskModal.vue'
import { usePlatformStore } from './stores/platform'

const store = usePlatformStore()

onMounted(() => {
  const arm = () => {
    store.armAudio()
    window.removeEventListener('pointerdown', arm)
  }
  window.addEventListener('pointerdown', arm)
})
</script>

<template>
  <div class="app-root" @click="store.armAudio">
    <RouterView />
    <AlarmOverlay />
    <HighRiskModal />
  </div>
</template>

<style scoped>
.app-root {
  height: 100%;
  min-height: 100vh;
  position: relative;
}
</style>
