import { z } from 'zod';

const STATUSES = ['draft', 'active', 'archived'] as const;

const nonBlank = (message: string) =>
  z.string().refine((v) => v.trim().length > 0, { message });

// Cierra el hueco conocido: PlanService.create() nunca validaba title.
export const createPlanSchema = z.object({
  domain_id: nonBlank('domain_id es obligatorio'),
  title: nonBlank('title es obligatorio'),
  content: z.string().optional(),
  status: z.enum(STATUSES).optional()
}).strict();

export const updatePlanSchema = z.object({
  title: nonBlank('title no puede quedar vacío').optional(),
  content: z.string().optional(),
  status: z.enum(STATUSES).optional()
}).strict();
