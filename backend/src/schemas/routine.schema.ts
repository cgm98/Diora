import { z } from 'zod';

// Espejo de las reglas hand-rolled en routine.service.ts (FREQUENCIES, WEEKLY_DAYS_RE).
const FREQUENCIES = ['daily', 'weekly'] as const;
const WEEKLY_DAYS_RE = /^[0-6](,[0-6])*$/;

const nonBlank = (message: string) =>
  z.string().refine((v) => v.trim().length > 0, { message });

// Acepta boolean (contrato nuevo) o 0/1 (contrato legacy, mientras el
// frontend no migre) — el servicio ya normaliza con `!!data.active`.
const activeSchema = z.union([z.boolean(), z.literal(0), z.literal(1)]);

const weeklyDaysField = z.string().regex(WEEKLY_DAYS_RE, 'weekly_days debe tener el formato "1,3,5"').nullable().optional();

export const createRoutineSchema = z
  .object({
    id: z.string().optional(),
    title: nonBlank('title es obligatorio'),
    description: z.string().nullable().optional(),
    frequency: z.enum(FREQUENCIES, { message: 'frequency inválida' }),
    weekly_days: weeklyDaysField,
    active: activeSchema.optional(),
    time_of_day: z.string().optional(),
    duration_mins: z.number().optional(),
    anchor_cue: z.string().nullable().optional(),
    depends_on_id: z.string().nullable().optional()
  })
  .strict()
  .refine(
    (data) => data.frequency !== 'weekly' || (typeof data.weekly_days === 'string' && WEEKLY_DAYS_RE.test(data.weekly_days)),
    {
      message: 'weekly_days es obligatorio cuando frequency es "weekly" (formato: "1,3,5")',
      path: ['weekly_days']
    }
  );

export const updateRoutineSchema = z
  .object({
    title: nonBlank('title no puede quedar vacío').optional(),
    description: z.string().nullable().optional(),
    frequency: z.enum(FREQUENCIES).optional(),
    weekly_days: weeklyDaysField,
    active: activeSchema.optional(),
    time_of_day: z.string().optional(),
    duration_mins: z.number().optional(),
    anchor_cue: z.string().nullable().optional(),
    depends_on_id: z.string().nullable().optional()
  })
  .strict()
  .refine(
    (data) => data.frequency !== 'weekly' || (typeof data.weekly_days === 'string' && WEEKLY_DAYS_RE.test(data.weekly_days)),
    {
      message: 'weekly_days es obligatorio cuando frequency es "weekly" (formato: "1,3,5")',
      path: ['weekly_days']
    }
  );
