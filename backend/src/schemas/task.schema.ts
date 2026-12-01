import { z } from 'zod';

// Espejo de los enums hand-rolled en task.service.ts (STATUSES/PRIORITIES).
// Si esos arrays cambian, actualizar también aquí.
const STATUSES = ['todo', 'in_progress', 'blocked', 'done'] as const;
const PRIORITIES = ['low', 'medium', 'high'] as const;

const nonBlank = (message: string) =>
  z.string().refine((v) => v.trim().length > 0, { message });

export const createTaskSchema = z.object({
  id: z.string().optional(),
  title: nonBlank('title es obligatorio'),
  description: z.string().nullable().optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignee_id: z.string().nullable().optional(),
  project_id: z.string().nullable().optional(),
  due_date: z.string().nullable().optional()
}).strict();

export const updateTaskSchema = z.object({
  title: nonBlank('title no puede quedar vacío').optional(),
  description: z.string().nullable().optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignee_id: z.string().nullable().optional(),
  project_id: z.string().nullable().optional(),
  due_date: z.string().nullable().optional()
}).strict();
