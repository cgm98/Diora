import { TaskRepository } from '../infrastructure/repositories/task.repository.js';
import { RoutineRepository } from '../infrastructure/repositories/routine.repository.js';
import { EventRepository } from '../infrastructure/repositories/event.repository.js';
import { PlanRepository } from '../infrastructure/repositories/plan.repository.js';
import { PlanVersionRepository } from '../infrastructure/repositories/plan-version.repository.js';
import { DomainRepository } from '../infrastructure/repositories/domain.repository.js';

import { TaskService } from '../services/task.service.js';
import { RoutineService } from '../services/routine.service.js';
import { PlanService } from '../services/plan.service.js';
import { CalendarService } from '../services/calendar.service.js';
import { TaskKpiService } from '../services/task-kpi.service.js';

// Repositorios
export const taskRepo = new TaskRepository();
export const routineRepo = new RoutineRepository();
export const eventRepo = new EventRepository();
export const planRepo = new PlanRepository();
export const planVersionRepo = new PlanVersionRepository();
export const domainRepo = new DomainRepository();

// Servicios
export const taskService = new TaskService(taskRepo);
export const routineService = new RoutineService(routineRepo, eventRepo);
export const planService = new PlanService(planRepo, planVersionRepo, domainRepo);
export const calendarService = new CalendarService(taskRepo, routineRepo);
export const taskKpiService = new TaskKpiService(taskRepo);
