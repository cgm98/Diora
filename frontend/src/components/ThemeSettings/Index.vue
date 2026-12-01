<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Palette, Sun, Moon, Monitor, X } from 'lucide-vue-next';

type ThemeChoice = 'light' | 'dark' | 'system';
const saved = localStorage.getItem('diora_theme');
const choice = ref<ThemeChoice>(saved === 'light' || saved === 'dark' ? saved : 'system');
const open = ref(false);
const system = window.matchMedia('(prefers-color-scheme: light)');
const apply = () => {
  document.documentElement.dataset.theme = choice.value === 'system' ? (system.matches ? 'light' : 'dark') : choice.value;
};
const select = (value: ThemeChoice) => {
  choice.value = value;
  localStorage.setItem('diora_theme', value);
  apply();
};
const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') open.value = false; };
onMounted(() => { apply(); system.addEventListener('change', apply); window.addEventListener('keydown', onKey); });
onUnmounted(() => { system.removeEventListener('change', apply); window.removeEventListener('keydown', onKey); });
</script>

<template>
  <div class="theme-settings">
    <button class="theme-toggle-btn" type="button" @click="open = !open" :aria-expanded="open" aria-controls="theme-panel" aria-label="Configuración de apariencia" title="Configuración de apariencia">
      <Palette :size="19" />
    </button>
    <div v-if="open" id="theme-panel" class="theme-panel" role="region" aria-label="Configuración de apariencia">
      <div class="theme-panel-heading"><div><strong>Apariencia</strong><p>Elige cómo se ve tu espacio.</p></div><button type="button" class="theme-close" aria-label="Cerrar configuración" @click="open = false"><X :size="17" /></button></div>
      <div class="theme-choices" role="group" aria-label="Tema de color">
        <button v-for="option in ([{ id: 'light', label: 'Claro', icon: Sun }, { id: 'dark', label: 'Oscuro', icon: Moon }, { id: 'system', label: 'Sistema', icon: Monitor }] as const)" :key="option.id" type="button" :class="{ selected: choice === option.id }" :aria-pressed="choice === option.id" @click="select(option.id)"><component :is="option.icon" :size="18" /><span>{{ option.label }}</span></button>
      </div>
      <small>Tu preferencia se guarda en este dispositivo.</small>
    </div>
  </div>
</template>
