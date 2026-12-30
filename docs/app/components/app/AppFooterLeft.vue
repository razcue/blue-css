<script setup lang="ts">
const text = useText({ en: { madeBy: 'Made by' }, es: { madeBy: 'Hecho por' } })
</script>

<template>
  <p class="text-sm text-muted">
    © {{ new Date().getFullYear() }} Blue CSS · MIT · {{ text.madeBy }}
    <ULink to="https://razcue.github.io/" target="_blank" class="text-muted underline-offset-4 hover:text-highlighted hover:underline">
      Rayko Azcue
    </ULink>
  </p>
</template>
