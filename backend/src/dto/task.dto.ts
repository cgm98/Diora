import { Task } from '../domain/entities/task.entity.js';

// DTO de salida: camelCase, sin user_id (el caller ya conoce su propio id).
export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  status: Task['status'];
  priority: Task['priority'];
  assigneeId: string | null;
  projectId: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toTaskDto(task: Task): TaskDto {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    assigneeId: task.assignee_id,
    projectId: task.project_id,
    dueDate: task.due_date,
    createdAt: task.created_at,
    updatedAt: task.updated_at
  };
}
