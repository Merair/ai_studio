<script setup lang="ts">
import PageSkeleton from '../../components/PageSkeleton.vue'
</script>

<template>
  <PageSkeleton title="MCP Center" description="MCP 工具管理 — Sprint 5" icon="🔌">
    <p>注册 MCP Server、查看可用工具、测试调用。</p>
    <ul>
      <li>file.read — 文件读取</li>
      <li>http.request — HTTP 请求</li>
      <li>fastapi.invoke — 内部 API 调用</li>
    </ul>
  </PageSkeleton>
</template>
