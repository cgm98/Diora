<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  LayoutDashboard, CheckSquare2, Workflow, CalendarDays,
  Activity, ArrowUpRight, Command, PanelLeftClose, PanelLeftOpen
} from 'lucide-vue-next';

import ThemeSettings from './components/ThemeSettings/Index.vue';

const route = useRoute();
const healthOk = ref(true);
const dateLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
const sectionName = computed(() => ({
  overview: 'Vista general',
  tasks: 'Tareas',
  routines: 'Rutinas',
  calendar: 'Calendario'
})[String(route.name)] || 'Vista general');

let healthTimer: ReturnType<typeof setInterval> | undefined;

// --- Sidebar Colapsable ---
const isSidebarCollapsed = ref(localStorage.getItem('diora_sidebar_collapsed') === 'true');
const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
  localStorage.setItem('diora_sidebar_collapsed', String(isSidebarCollapsed.value));
};

const checkHealth = async () => {
  try {
    healthOk.value = (await fetch('/api/health')).ok;
  } catch {
    healthOk.value = false;
  }
};

onMounted(() => {
  checkHealth();
  healthTimer = setInterval(checkHealth, 30000);
});

onUnmounted(() => {
  if (healthTimer) clearInterval(healthTimer);
});
</script>

<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
    <!-- Sidebar Navegación Principal -->
    <aside class="sidebar" aria-label="Navegación principal">
      <div class="sidebar-brand-row">
        <div class="brand-lockup">
          <span class="brand-mark"><Activity :size="23" :stroke-width="2.4" /></span>
          <span v-if="!isSidebarCollapsed" class="brand-copy"><strong>diora</strong><small>TU ESPACIO DIARIO</small></span>
        </div>
        <button class="sidebar-toggle" type="button" @click="toggleSidebar" :aria-expanded="!isSidebarCollapsed" aria-controls="sidebar-navigation" :aria-label="isSidebarCollapsed ? 'Desplegar menú lateral' : 'Contraer menú lateral'" :title="isSidebarCollapsed ? 'Desplegar menú' : 'Contraer menú'">
          <PanelLeftOpen v-if="isSidebarCollapsed" :size="19" /><PanelLeftClose v-else :size="19" />
        </button>
      </div>

      <div v-if="!isSidebarCollapsed" class="sidebar-section-label">ESPACIO DE TRABAJO</div>
      <nav id="sidebar-navigation" class="sidebar-nav" aria-label="Secciones">
        <RouterLink
          to="/"
          class="sidebar-link"
          active-class="active"
          exact-active-class="active"
          :title="isSidebarCollapsed ? 'Resumen' : undefined"
        >
          <LayoutDashboard :size="19" />
          <span v-if="!isSidebarCollapsed">Resumen</span>
        </RouterLink>

        <RouterLink
          to="/tasks"
          class="sidebar-link"
          active-class="active"
          :title="isSidebarCollapsed ? 'Tareas' : undefined"
        >
          <CheckSquare2 :size="19" />
          <span v-if="!isSidebarCollapsed">Tareas</span>
        </RouterLink>

        <RouterLink
          to="/routines"
          class="sidebar-link"
          active-class="active"
          :title="isSidebarCollapsed ? 'Rutinas' : undefined"
        >
          <Workflow :size="19" />
          <span v-if="!isSidebarCollapsed">Rutinas</span>
        </RouterLink>

        <RouterLink
          to="/calendar"
          class="sidebar-link"
          active-class="active"
          :title="isSidebarCollapsed ? 'Calendario' : undefined"
        >
          <CalendarDays :size="19" />
          <span v-if="!isSidebarCollapsed">Calendario</span>
        </RouterLink>
      </nav>

      <div class="sidebar-spacer"></div>

      <div v-if="!isSidebarCollapsed" class="sidebar-note">
        <span class="note-kicker"><Command :size="14" /> TU DÍA EN ORDEN</span>
        <p>Del plan a la acción, con cada dependencia a la vista.</p>
        <RouterLink to="/routines">Explorar rutinas <ArrowUpRight :size="15" /></RouterLink>
      </div>

      <div class="sidebar-footer">
        <span class="status-light" :class="{ online: healthOk }" :title="healthOk ? 'Conectado al servidor' : 'Sin conexión'"></span>
        <span v-if="!isSidebarCollapsed">{{ healthOk ? 'Sistema conectado' : 'Sin conexión' }}</span>
        <span v-if="!isSidebarCollapsed" class="sidebar-version">v0.1</span>
      </div>
    </aside>

    <!-- Contenido Principal -->
    <div class="shell-main">
      <header class="topbar">
        <div class="topbar-context">
          <span>DIORA</span>
          <span class="breadcrumb-slash">/</span>
          <strong>{{ sectionName }}</strong>
        </div>

        <div class="topbar-right">
          <span class="topbar-date">{{ dateLabel }}</span>

          <ThemeSettings />
        </div>
      </header>

      <main class="app-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
@import './assets/styles/diora-design.css';
</style>
