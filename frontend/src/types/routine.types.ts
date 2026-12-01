export type RoutineFrequency = 'daily' | 'weekly';
export type RoutineTimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';

export interface RoutineMetadata {
  circadianWindow?: RoutineTimeOfDay;
  complexity?: number;
  tags?: string[];
  [key: string]: any;
}

/** Response shape for routine entities (camelCase DTO, no user_id, active is a real boolean). */
export interface Routine {
  id: string;
  title: string;
  description: string | null;
  frequency: RoutineFrequency;
  weeklyDays: string | null;
  active: boolean;
  timeOfDay: string;
  durationMins: number;
  anchorCue: string | null;
  dependsOnId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineWithStatus extends Routine {
  dueToday: boolean;
  doneToday: boolean;
  currentStreak: number;
  recentDays: { date: string; done: boolean }[];
}

/** Request body shape for POST/PATCH /api/routines — unchanged snake_case contract. */
export interface RoutinePayload {
  title?: string;
  description?: string | null;
  frequency?: RoutineFrequency;
  weekly_days?: string | null;
  active?: boolean;
  time_of_day?: string;
  duration_mins?: number;
  anchor_cue?: string | null;
  depends_on_id?: string | null;
}
