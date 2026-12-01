import { request } from './api.client';
import type { Task, TaskPayload } from '../types/task.types';

export const TaskService = {
  getAll: () => request<Task[]>('/api/tasks'),
  getById: (id: string) => request<Task>(`/api/tasks/${id}`),
  create: (data: TaskPayload) => request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: TaskPayload) => request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/api/tasks/${id}`, { method: 'DELETE' })
};
