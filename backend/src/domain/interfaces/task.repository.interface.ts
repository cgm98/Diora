import { Task } from '../entities/task.entity.js';

export interface ITaskRepository {
  getAll(userId: string): Task[];
  findById(id: string, userId: string): Task | undefined;
  create(task: Task): void;
  update(task: Task): void;
  delete(id: string, userId: string): void;
}
