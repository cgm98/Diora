import { Response } from 'express';
import { planService } from '../di/container.js';
import { asyncHandler } from '../http/middlewares/error-handler.js';
import { NotFoundError } from '../domain/errors.js';
import { AuthRequest } from '../http/middlewares/auth.middleware.js';
import { toPlanDto } from '../dto/plan.dto.js';
import { toPlanVersionDto, toPlanVersionSummaryDto } from '../dto/plan-version.dto.js';

export class PlanController {
  // domainId presente -> filtra por dominio (comportamiento previo sin cambios).
  // domainId ausente -> todos los planes del usuario.
  static getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const domainId = req.query.domainId as string | undefined;
    const plans = domainId
      ? planService.getByDomain(domainId, req.user!.userId)
      : planService.getAll(req.user!.userId);
    res.json(plans.map(toPlanDto));
  });

  static getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const item = planService.getById(req.params.id, req.user!.userId);
    if (!item) {
      throw new NotFoundError('Plan no encontrado');
    }
    res.json(toPlanDto(item));
  });

  static create = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.status(201).json(toPlanDto(planService.create(req.body, req.user!.userId)));
  });

  static update = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toPlanDto(planService.update(req.params.id, req.body, req.user!.userId)));
  });

  static delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    planService.delete(req.params.id, req.user!.userId);
    res.status(204).send();
  });

  static getVersions = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(planService.getVersions(req.params.id, req.user!.userId).map(toPlanVersionSummaryDto));
  });

  static getVersion = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toPlanVersionDto(planService.getVersion(req.params.id, req.params.versionId, req.user!.userId)));
  });

  static restoreVersion = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(toPlanDto(planService.restoreVersion(req.params.id, req.params.versionId, req.user!.userId)));
  });
}
