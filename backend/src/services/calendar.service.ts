import { ITaskRepository } from '../domain/interfaces/task.repository.interface.js';
import { IRoutineRepository } from '../domain/interfaces/routine.repository.interface.js';
import { ValidationError } from '../domain/errors.js';

const MONTH_RE = /^\d{4}-\d{2}$/;

export type CalendarEventType = 'task' | 'routine';

export interface CalendarEvent {
  date: string; // YYYY-MM-DD
  type: CalendarEventType;
  title: string;
  sourceId: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

// Agrega, sin tablas nuevas, las dos fuentes reales de "cosas con fecha" de
// Tareas/Rutinas — la pieza del grafo de vida que nunca se veía junta en
// ningún lado hasta este endpoint.
export class CalendarService {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly routineRepo: IRoutineRepository
  ) {}

  getMonth(userId: string, month: string): CalendarEvent[] {
    if (!MONTH_RE.test(month)) throw new ValidationError(`month inválido: ${month} (formato YYYY-MM)`);
    const [year, monthNum] = month.split('-').map(Number);
    const events: CalendarEvent[] = [];

    // --- Tareas ---
    for (const t of this.taskRepo.getAll(userId)) {
      if (t.due_date && t.due_date.startsWith(month)) {
        events.push({ date: t.due_date, type: 'task', title: t.title, sourceId: t.id });
      }
    }

    // --- Rutinas: un evento por cada día programado del mes ---
    const daysInMonth = new Date(year, monthNum, 0).getDate();
    for (const routine of this.routineRepo.getAll(userId)) {
      if (!routine.active) continue;
      const scheduledDays = routine.frequency === 'weekly'
        ? new Set((routine.weekly_days || '').split(',').map(Number))
        : null;
      for (let day = 1; day <= daysInMonth; day++) {
        const dow = new Date(year, monthNum - 1, day).getDay();
        if (scheduledDays === null || scheduledDays.has(dow)) {
          events.push({ date: `${year}-${pad(monthNum)}-${pad(day)}`, type: 'routine', title: routine.title, sourceId: routine.id });
        }
      }
    }

    return events.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  }
}
