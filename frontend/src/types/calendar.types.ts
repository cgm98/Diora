export type CalendarEventType = 'task' | 'routine';

export interface CalendarEvent {
  date: string; // YYYY-MM-DD
  type: CalendarEventType;
  title: string;
  sourceId: string;
}
