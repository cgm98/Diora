import { Routine, RoutineWithStatus } from '../domain/entities/routine.entity.js';

// DTO de salida: camelCase, sin user_id (el caller ya conoce su propio id).
export interface RoutineDto {
  id: string;
  title: string;
  description: string | null;
  frequency: Routine['frequency'];
  weeklyDays: string | null;
  active: boolean;
  timeOfDay: string;
  durationMins: number;
  anchorCue: string | null;
  dependsOnId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineWithStatusDto extends RoutineDto {
  dueToday: boolean;
  doneToday: boolean;
  currentStreak: number;
  recentDays: { date: string; done: boolean }[];
}

export function toRoutineDto(routine: Routine): RoutineDto {
  return {
    id: routine.id,
    title: routine.title,
    description: routine.description,
    frequency: routine.frequency,
    weeklyDays: routine.weekly_days,
    active: routine.active,
    timeOfDay: routine.time_of_day,
    durationMins: routine.duration_mins,
    anchorCue: routine.anchor_cue,
    dependsOnId: routine.depends_on_id,
    createdAt: routine.created_at,
    updatedAt: routine.updated_at
  };
}

export function toRoutineWithStatusDto(routine: RoutineWithStatus): RoutineWithStatusDto {
  return {
    ...toRoutineDto(routine),
    dueToday: routine.dueToday,
    doneToday: routine.doneToday,
    currentStreak: routine.currentStreak,
    recentDays: routine.recentDays
  };
}
