import { PlanVersion, PlanVersionSummary } from '../entities/plan-version.entity.js';

export interface IPlanVersionRepository {
  getByPlan(planId: string, userId: string): PlanVersionSummary[];
  findById(id: string, planId: string, userId: string): PlanVersion | undefined;
  create(version: PlanVersion): void;
  /** created_at de la versión más reciente de un plan, o undefined si no tiene ninguna. */
  getLatestCreatedAt(planId: string, userId: string): string | undefined;
}
