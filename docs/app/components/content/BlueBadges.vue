<script setup lang="ts">
// Facts from this build of Blue CSS (computed by modules/blue-css.ts), shown as hero badges.
const blue = useAppConfig().blue as {
  version: string
  full: { gzip: number, modules: number }
}
const kb = (n: number) => `${(n / 1024).toFixed(1)} kB`
const text = useText({
  en: { all: 'gzip, everything', modules: 'modules', classes: 'classes' },
  es: { all: 'gzip, todo incluido', modules: 'módulos', classes: 'clases' },
})
const items = computed(() => [
  { icon: 'i-lucide-tag', label: `v${blue.version}` },
  { icon: 'i-lucide-package', label: `${kb(blue.full.gzip)} ${text.value.all}` },
  { icon: 'i-lucide-boxes', label: `${blue.full.modules} ${text.value.modules}` },
  { icon: 'i-lucide-ban', label: `0 ${text.value.classes}` },
])
</script>

<template>
  <div class="flex min-h-7 flex-wrap items-center justify-start gap-2">
    <UBadge
      v-for="item in items"
      :key="item.label"
      :icon="item.icon"
      :label="item.label"
      color="neutral"
      variant="outline"
      size="lg"
      class="tabular-nums"
    />
  </div>
</template>
