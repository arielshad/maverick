import type { Item } from '../../../domain/generated/output.js';

export interface IItemRepository {
  create(item: Item): Promise<void>;
  findById(id: string): Promise<Item | null>;
  list(): Promise<Item[]>;
  update(item: Item): Promise<void>;
  delete(id: string): Promise<void>;
}
