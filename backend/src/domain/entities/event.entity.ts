export interface DomainEventRecord {
  id: string;
  kind: string;
  entity_type: string;
  entity_id: string;
  payload: string | null;
  created_at: string;
}
