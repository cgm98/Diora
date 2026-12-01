import { Plan } from '../domain/entities/plan.entity.js';

// DTO de salida: camelCase, sin user_id (el caller ya conoce su propio id).
export interface PlanDto {
  id: string;
  domainId: string;
  title: string;
  status: Plan['status'];
  content: string;
  createdAt: string;
  updatedAt: string;
}

export function toPlanDto(plan: Plan): PlanDto {
  return {
    id: plan.id,
    domainId: plan.domain_id,
    title: plan.title,
    status: plan.status,
    content: plan.content,
    createdAt: plan.created_at,
    updatedAt: plan.updated_at
  };
}
