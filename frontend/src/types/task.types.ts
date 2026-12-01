export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

/** Response shape for GET/POST/PATCH /api/tasks (camelCase DTO, no user_id). */
export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  projectId: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Request body shape for POST/PATCH /api/tasks — unchanged snake_case contract. */
export interface TaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: string | null;
  project_id?: string | null;
  due_date?: string | null;
}
