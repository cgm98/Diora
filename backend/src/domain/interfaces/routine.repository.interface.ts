import { Routine } from '../entities/routine.entity.js';

export interface IRoutineRepository {
  getAll(userId: string): Routine[];
  findById(id: string, userId: string): Routine | undefined;
  create(routine: Routine): void;
  update(routine: Routine): void;
  delete(id: string, userId: string): void;
}
