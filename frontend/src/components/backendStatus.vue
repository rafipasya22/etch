<script setup lang="ts">
import { backendState, warmUpBackend } from "../lib/backend";
import { API_BASE } from "../lib/api";
</script>

<template>
  <div
    v-if="backendState === 'waking' || backendState === 'failed'"
    class="fixed bottom-4 left-1/2 z-9999 -translate-x-1/2 flex items-center gap-3 rounded-lg border border-neutral-700 bg-neutral-900/95 px-4 py-2 text-sm text-neutral-200 shadow-lg"
  >
    <template v-if="backendState === 'waking'">
      <span
        class="h-3 w-3 animate-spin rounded-full border-2 border-neutral-500 border-t-transparent"
      />
      <span>Waking up server…</span>
    </template>
    <template v-else>
      <span>Server unreachable.</span>
      <button class="underline" @click="warmUpBackend(true)">Retry</button>
      <a class="underline" :href="API_BASE" target="_blank" rel="noopener"
        >Open backend</a
      >
    </template>
  </div>
</template>
