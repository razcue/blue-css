<script setup lang="ts">
// Two links side by side: icon and title go home, the author goes to the portfolio.
// Docus wraps the whole logo in the home link, and a link can't contain another.
const { localePath } = useDocusI18n()
const text = useText({ en: { by: 'by' }, es: { by: 'por' } })
</script>

<template>
  <div class="relative flex flex-col ps-8 whitespace-nowrap sm:flex-row sm:items-baseline sm:gap-1.5">
    <NuxtLink :to="localePath('/')" class="leading-6">
      <AppHeaderLogo />
    </NuxtLink>
    <a
      href="https://razcue.github.io/"
      target="_blank"
      rel="noopener"
      class="text-xs leading-6 font-normal text-muted underline-offset-4 hover:text-primary hover:underline"
    >{{ text.by }} Rayko Azcue</a>
  </div>
</template>
