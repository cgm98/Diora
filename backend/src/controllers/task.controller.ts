import { Response } from 'express';
import { taskService } from '../di/container.js';
import { asyncHandler } from '../http/middlewares/error-handler.js';
import { NotFoundError } from '../domain/errors.js';
import { AuthRequest } from '../http/middlewares/auth.middleware.js';
import { toTaskDto } from '../dto/task.dto.js';

export class TaskController {
  static getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(taskService.getAll(req.user!.userId).map(toTaskDto));
  });

  static getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const item = taskService.getById(req.params.id, req.user!.userId);
    if (!item) {
      throw new NotFoundError('Tarea no encontrada');
    }
    res.json(toTaskDto(item));
  });

  static create = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.status(201).json(toTaskDto(taskService.create(req.body, req.user!.userId)));
  });

  static update = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toTaskDto(taskService.update(req.params.id, req.body, req.user!.userId)));
  });

  static delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    taskService.delete(req.params.id, req.user!.userId);
    res.status(204).send();
  });
}
