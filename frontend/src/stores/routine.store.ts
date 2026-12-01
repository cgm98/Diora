import { defineStore } from 'pinia';
import { ref } from 'vue';
import { RoutineService } from '../services/routine.service';
import type { RoutineWithStatus, RoutinePayload } from '../types/routine.types';
import { todayLocal } from '../lib/recurrence';

export const useRoutineStore = defineStore('routine', () => {
  const routines = ref<RoutineWithStatus[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchRoutines() {
    loading.value = true;
    error.value = null;
    try {
      routines.value = await RoutineService.getAll();
    } catch (e: any) {
      error.value = e.message || 'Error al cargar rutinas';
    } finally {
      loading.value = false;
    }
  }

  async function createRoutine(data: RoutinePayload) {
    loading.value = true;
    try {
      await RoutineService.create(data);
      await fetchRoutines();
    } finally {
      loading.value = false;
    }
  }

  async function updateRoutine(id: string, data: RoutinePayload) {
    loading.value = true;
    try {
      await RoutineService.update(id, data);
      await fetchRoutines();
    } finally {
      loading.value = false;
    }
  }

  async function deleteRoutine(id: string) {
    loading.value = true;
    try {
      await RoutineService.delete(id);
      routines.value = routines.value.filter(r => r.id !== id);
    } finally {
      loading.value = false;
    }
  }

  // Orquesta el nuevo contrato basado en completions: si la rutina ya está
  // marcada hoy, la desmarca (DELETE .../completions/:date) y refresca su
  // estado desde el servidor; si no, la marca (POST .../completions), que ya
  // devuelve el objeto routine-with-status completo y actualizado.
  async function toggleToday(id: string) {
    const existing = routines.value.find(item => item.id === id);
    const wasDone = existing?.doneToday ?? false;
    try {
      let updated: RoutineWithStatus;
      if (wasDone) {
        await RoutineService.unmarkDone(id, todayLocal());
        updated = await RoutineService.getById(id);
      } else {
        updated = await RoutineService.markDone(id);
      }
      const idx = routines.value.findIndex(item => item.id === id);
      if (idx !== -1) {
        routines.value[idx] = updated;
      }
      return updated;
    } catch (e) {
      await fetchRoutines();
      throw e;
    }
  }

  return { routines, loading, error, fetchRoutines, createRoutine, updateRoutine, deleteRoutine, toggleToday };
});
