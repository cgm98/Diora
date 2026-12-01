import { request } from './api.client';
import type { Routine, RoutinePayload, RoutineWithStatus } from '../types/routine.types';

export const RoutineService = {
  getAll: () => request<RoutineWithStatus[]>('/api/routines'),
  getById: (id: string) => request<RoutineWithStatus>(`/api/routines/${id}`),
  getDag: () => request<{ layers: Routine[][]; sortedOrder: Routine[] }>('/api/routines/dag'),
  create: (data: RoutinePayload) => request<Routine>('/api/routines', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: RoutinePayload) => request<Routine>(`/api/routines/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/api/routines/${id}`, { method: 'DELETE' }),
  markDone: (id: string) => request<RoutineWithStatus>(`/api/routines/${id}/completions`, { method: 'POST' }),
  unmarkDone: (id: string, date: string) => request<void>(`/api/routines/${id}/completions/${date}`, { method: 'DELETE' })
};
