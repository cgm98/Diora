<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue';

defineProps<{
  modelValue: T;
  options: readonly { id: T; label: string; count?: number; icon?: Component | null }[];
  label: string;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: T] }>();
</script>

<template>
  <div class="filter-chips" role="group" :aria-label="label">
    <button v-for="option in options" :key="option.id" type="button" class="filter-chip" :class="{ active: modelValue === option.id }" :aria-pressed="modelValue === option.id" @click="emit('update:modelValue', option.id)">
      <component :is="option.icon" v-if="option.icon" :size="15" />
      <span>{{ option.label }}</span>
      <span v-if="option.count !== undefined" class="filter-count">{{ option.count }}</span>
    </button>
  </div>
</template>

<style scoped>
.filter-chips { display:flex; flex-wrap:wrap; gap:8px; }
.filter-chip { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:40px; padding:8px 14px; border:1px solid var(--border); border-radius:10px; font-size:14px; font-weight:700; transition:background .18s, border-color .18s, color .18s, transform .18s; }
.filter-chip:hover { border-color:var(--accent) !important; color:var(--accent) !important; }
.filter-chip.active:hover { color:var(--on-primary) !important; }
.filter-chip:active { transform:scale(.97); }
.filter-count { display:grid; place-items:center; min-width:21px; height:21px; padding:0 5px; border-radius:6px; background:color-mix(in srgb,currentColor 14%,transparent); font-size:12px; }
@media (prefers-reduced-motion:reduce) { .filter-chip { transition:none; } }
</style>
