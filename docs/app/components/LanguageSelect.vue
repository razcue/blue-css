<script setup lang="ts">
// Replaces the Docus language button, whose only name is a flag emoji. Adapted from razcue/agent-kit.
const { locale, locales, switchLocalePath } = useDocusI18n()
const text = useText({ en: { label: 'Change language' }, es: { label: 'Cambiar de idioma' } })
</script>

<template>
  <UPopover :content="{ align: 'end' }">
    <UButton color="neutral" variant="ghost" icon="i-lucide-languages" :label="locale.toUpperCase()" :aria-label="`${text.label} (${locale.toUpperCase()})`" />

    <template #content="{ close }">
      <ul class="flex min-w-32 flex-col p-1">
        <li v-for="item in locales" :key="item.code">
          <NuxtLink
            class="block rounded px-2 py-1.5 text-sm hover:bg-muted aria-[current=true]:font-semibold"
            :to="switchLocalePath(item.code as 'en' | 'es')"
            :lang="item.code"
            :aria-current="item.code === locale"
            @click="close"
          >
            {{ item.name }}
          </NuxtLink>
        </li>
      </ul>
    </template>
  </UPopover>
</template>
