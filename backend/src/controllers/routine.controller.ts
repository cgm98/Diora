import { Response } from 'express';
import { routineService } from '../di/container.js';
import { asyncHandler } from '../http/middlewares/error-handler.js';
import { AuthRequest } from '../http/middlewares/auth.middleware.js';
import { toRoutineDto, toRoutineWithStatusDto } from '../dto/routine.dto.js';

export class RoutineController {
  static getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(routineService.getWithStatus(req.user!.userId).map(toRoutineWithStatusDto));
  });

  static getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toRoutineWithStatusDto(routineService.getById(req.user!.userId, req.params.id as string)));
  });

  static create = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.status(201).json(toRoutineDto(routineService.create(req.user!.userId, req.body)));
  });

  static update = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toRoutineDto(routineService.update(req.user!.userId, req.params.id, req.body)));
  });

  static delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    routineService.delete(req.user!.userId, req.params.id);
    res.status(204).send();
  });

  static markDone = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toRoutineWithStatusDto(routineService.markDone(req.user!.userId, req.params.id as string)));
  });

  static unmarkDone = asyncHandler(async (req: AuthRequest, res: Response) => {
    routineService.unmarkDone(req.user!.userId, req.params.id as string, req.params.date as string);
    res.status(204).send();
  });

  static getDag = asyncHandler(async (req: AuthRequest, res: Response) => {
    const dag = routineService.getDag(req.user!.userId);
    res.json({
      layers: dag.layers.map(layer => layer.map(toRoutineDto)),
      sortedOrder: dag.sortedOrder.map(toRoutineDto)
    });
  });
}
