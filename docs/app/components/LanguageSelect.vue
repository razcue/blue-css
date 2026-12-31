<script setup lang="ts">
// The same language button as razcue/agent-kit. Docus's own is named by its flag emoji only.
const { locale, locales, switchLocalePath } = useDocusI18n()
const flags: Record<string, string> = { en: '🇬🇧', es: '🇪🇸' }
const text = useText({ en: { label: 'Change language' }, es: { label: 'Cambiar de idioma' } })
</script>

<template>
  <UPopover :content="{ align: 'end' }">
    <UButton color="neutral" variant="ghost" class="size-8" :aria-label="text.label">
      <template #trailing>
        <span class="text-lg" aria-hidden="true">{{ flags[locale] }}</span>
      </template>
    </UButton>

    <template #content="{ close }">
      <ul class="flex flex-col">
        <li v-for="item in locales" :key="item.code">
          <NuxtLink
            class="flex justify-between gap-1 px-2 py-1.5 hover:bg-muted"
            :to="switchLocalePath(item.code as 'en' | 'es')"
            :lang="item.code"
            :aria-current="item.code === locale"
            @click="close"
          >
            <span class="text-sm">{{ item.name }}</span>
            <span class="size-5 text-center" aria-hidden="true">{{ flags[item.code] }}</span>
          </NuxtLink>
        </li>
      </ul>
    </template>
  </UPopover>
</template>
