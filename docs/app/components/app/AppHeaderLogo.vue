<script setup lang="ts">
// The razcue.github.io icon and the title (replaces Docus's text-only logo). The icon sits at the
// start of AppHeaderLeft, centered on the title and the author.
const appConfig = useAppConfig()
const { app } = useRuntimeConfig()
</script>

<template>
  <img :src="`${app.baseURL}favicon.svg`" alt="" class="absolute start-0 top-1/2 size-6 -translate-y-1/2" width="24" height="24">
  <span class="font-semibold">{{ appConfig.header?.title }}</span>
</template>
