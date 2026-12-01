import { PlanVersion, PlanVersionSummary } from '../domain/entities/plan-version.entity.js';

export interface PlanVersionDto {
  id: string;
  planId: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface PlanVersionSummaryDto {
  id: string;
  planId: string;
  title: string;
  createdAt: string;
}

export function toPlanVersionDto(version: PlanVersion): PlanVersionDto {
  return {
    id: version.id,
    planId: version.plan_id,
    title: version.title,
    content: version.content,
    createdAt: version.created_at
  };
}

export function toPlanVersionSummaryDto(summary: PlanVersionSummary): PlanVersionSummaryDto {
  return {
    id: summary.id,
    planId: summary.plan_id,
    title: summary.title,
    createdAt: summary.created_at
  };
}
