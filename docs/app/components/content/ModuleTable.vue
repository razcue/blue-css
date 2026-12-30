<script setup lang="ts">
// Every CSS module and what triggers it, read from the manifests when the docs were built.
const props = withDefaults(defineProps<{ manifest?: string }>(), { manifest: '@razcue/blue-css' })
interface Mod { id: string, manifest: string, layer: string, always: boolean, triggers: string[], deps: string[] }
const modules = computed(() => ((useAppConfig().blue as { modules: Mod[] }).modules).filter(m => m.manifest === props.manifest))
const text = useText({
  en: { module: 'Module', layer: 'Layer', ships: 'Ships when the output contains', needs: 'Needs', always: 'always', dependency: 'only as a dependency' },
  es: { module: 'Módulo', layer: 'Capa', ships: 'Se incluye cuando la salida contiene', needs: 'Necesita', always: 'siempre', dependency: 'solo como dependencia' },
})
</script>

<template>
  <div class="not-prose my-5 overflow-x-auto rounded-xl border border-default">
    <table class="w-full text-left text-sm">
      <thead class="bg-elevated text-xs uppercase tracking-wide text-muted">
        <tr>
          <th class="px-4 py-2.5 font-semibold">{{ text.module }}</th>
          <th class="px-4 py-2.5 font-semibold">{{ text.layer }}</th>
          <th class="px-4 py-2.5 font-semibold">{{ text.ships }}</th>
          <th class="px-4 py-2.5 font-semibold">{{ text.needs }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in modules" :key="m.id" class="border-t border-default align-top">
          <td class="px-4 py-2.5 font-mono text-highlighted">{{ m.id }}</td>
          <td class="px-4 py-2.5 font-mono text-muted">blue.{{ m.layer }}</td>
          <td class="px-4 py-2.5">
            <UBadge v-if="m.always" :label="text.always" color="primary" variant="subtle" />
            <span v-else-if="!m.triggers.length" class="text-muted">{{ text.dependency }}</span>
            <span class="flex flex-wrap gap-1">
              <code v-for="t in m.triggers" :key="t" class="rounded bg-accented px-1.5 py-0.5 font-mono text-xs text-toned">{{ t }}</code>
            </span>
          </td>
          <td class="px-4 py-2.5 font-mono text-xs text-muted">{{ m.deps.join(', ') || '—' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
