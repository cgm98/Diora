import { Router } from 'express';
import { TaskController } from '../../controllers/task.controller.js';
import { RoutineController } from '../../controllers/routine.controller.js';
import { PlanController } from '../../controllers/plan.controller.js';
import { CalendarController } from '../../controllers/calendar.controller.js';
import { TaskKpiController } from '../../controllers/task-kpi.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { createTaskSchema, updateTaskSchema } from '../../schemas/task.schema.js';
import { createRoutineSchema, updateRoutineSchema } from '../../schemas/routine.schema.js';
import { createPlanSchema, updatePlanSchema } from '../../schemas/plan.schema.js';

export const apiRouter = Router();

// Health check público (sin auth)
apiRouter.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Middleware de autenticación/espacio de usuario obligatorio para el resto de rutas
apiRouter.use(authMiddleware);

// Rutas de Tareas
apiRouter.get('/tasks', TaskController.getAll);
apiRouter.post('/tasks', validateBody(createTaskSchema), TaskController.create);
apiRouter.get('/tasks/:id', TaskController.getById);
apiRouter.patch('/tasks/:id', validateBody(updateTaskSchema), TaskController.update);
apiRouter.delete('/tasks/:id', TaskController.delete);

// Rutas de Rutinas
apiRouter.get('/routines', RoutineController.getAll);
apiRouter.get('/routines/dag', RoutineController.getDag);
apiRouter.get('/routines/:id', RoutineController.getById);
apiRouter.post('/routines', validateBody(createRoutineSchema), RoutineController.create);
apiRouter.patch('/routines/:id', validateBody(updateRoutineSchema), RoutineController.update);
apiRouter.delete('/routines/:id', RoutineController.delete);
apiRouter.post('/routines/:id/completions', RoutineController.markDone);
apiRouter.delete('/routines/:id/completions/:date', RoutineController.unmarkDone);

// Rutas de Planes
apiRouter.get('/plans', PlanController.getAll);
apiRouter.post('/plans', validateBody(createPlanSchema), PlanController.create);
apiRouter.get('/plans/:id', PlanController.getById);
apiRouter.patch('/plans/:id', validateBody(updatePlanSchema), PlanController.update);
apiRouter.delete('/plans/:id', PlanController.delete);
apiRouter.get('/plans/:id/versions', PlanController.getVersions);
apiRouter.get('/plans/:id/versions/:versionId', PlanController.getVersion);
apiRouter.post('/plans/:id/versions/:versionId/restore', PlanController.restoreVersion);

// Rutas de Calendario y KPIs
apiRouter.get('/calendar', CalendarController.getMonth);
apiRouter.get('/kpis', TaskKpiController.get);
