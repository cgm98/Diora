import { DomainEventRecord } from '../entities/event.entity.js';

export interface IEventRepository {
  findByEntity(entityType: string, entityId: string, kind?: string): DomainEventRecord[];
  log(kind: string, entityType: string, entityId: string, payload?: any): DomainEventRecord;
  deleteById(id: string): void;
}
