<script setup>
import { ref } from 'vue'

const input = ref('')
const output = ref('')

const send = async () => {
  const res = await fetch('http://127.0.0.1:8000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: input.value
    })
  })

  const data = await res.json()
  output.value = data.response
}
</script>

<template>
  <router-view />
</template>