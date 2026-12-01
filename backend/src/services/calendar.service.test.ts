import { test, describe, before } from 'node:test';
import assert from 'node:assert';

process.env.DB_PATH = ':memory:';

describe('CalendarService.getMonth (Fase 2: solo tareas y rutinas)', () => {
  let db: any;
  let usersTable: any;
  let CalendarService: any;
  let TaskRepository: any, TaskService: any;
  let RoutineRepository: any, RoutineService: any, EventRepository: any;
  let userId: string;
  let month: string;
  let year: number, monthNum: number;

  before(async () => {
    const connection = await import('../infrastructure/database/connection.js');
    connection.initDb();
    db = connection.db;

    const schema = await import('../infrastructure/database/schemas/auth.schema.js');
    usersTable = schema.usersTable;

    ({ CalendarService } = await import('./calendar.service.js'));
    ({ TaskRepository } = await import('../infrastructure/repositories/task.repository.js'));
    ({ TaskService } = await import('./task.service.js'));
    ({ EventRepository } = await import('../infrastructure/repositories/event.repository.js'));
    ({ RoutineRepository } = await import('../infrastructure/repositories/routine.repository.js'));
    ({ RoutineService } = await import('./routine.service.js'));

    userId = 'user-calendar-1';
    await db.insert(usersTable).values({ id: userId, email: 'calendar1@example.com', provider: 'local' }).run();

    const now = new Date();
    year = now.getFullYear();
    monthNum = now.getMonth() + 1;
    month = `${year}-${String(monthNum).padStart(2, '0')}`;
  });

  test('agrega tarea con due_date y rutina diaria del mes consultado', () => {
    const day15 = `${month}-15`;

    const taskService = new TaskService(new TaskRepository());
    taskService.create({ title: 'Entregar informe', due_date: day15 }, userId);

    const routineService = new RoutineService(new RoutineRepository(), new EventRepository());
    routineService.create(userId, { title: 'Meditar', frequency: 'daily' });

    const service = new CalendarService(new TaskRepository(), new RoutineRepository());
    const events = service.getMonth(userId, month);

    const task = events.find((e: any) => e.type === 'task');
    assert.ok(task, 'debe incluir la tarea');
    assert.strictEqual(task.date, day15);
    assert.strictEqual(task.title, 'Entregar informe');

    const daysInMonth = new Date(year, monthNum, 0).getDate();
    const routineEvents = events.filter((e: any) => e.type === 'routine');
    assert.strictEqual(routineEvents.length, daysInMonth, 'rutina diaria: un evento por cada día del mes');
  });

  test('month inválido lanza ValidationError', () => {
    const service = new CalendarService(new TaskRepository(), new RoutineRepository());
    assert.throws(() => service.getMonth(userId, '2026/07'), /inválido/);
  });
});
