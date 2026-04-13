import type { Item } from '../../../domain/generated/output.js';
import type { IItemRepository } from '../../ports/output/item-repository.port.js';

interface CreateItemInput {
  title: string;
  description?: string;
}

interface UpdateItemInput {
  title?: string;
  description?: string;
  status?: Item['status'];
}

export class ItemUseCases {
  constructor(private readonly itemRepository: IItemRepository) {}

  async create(input: CreateItemInput): Promise<Item> {
    const now = new Date();
    const item: Item = {
      id: crypto.randomUUID(),
      title: input.title,
      description: input.description,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    await this.itemRepository.create(item);
    return item;
  }

  async list(): Promise<Item[]> {
    return this.itemRepository.list();
  }

  async getById(id: string): Promise<Item | null> {
    return this.itemRepository.findById(id);
  }

  async update(id: string, input: UpdateItemInput): Promise<void> {
    const existing = await this.itemRepository.findById(id);
    if (!existing) {
      throw new Error(`Item not found: ${id}`);
    }
    const updated: Item = {
      ...existing,
      ...input,
      updatedAt: new Date(),
    };
    await this.itemRepository.update(updated);
  }

  async delete(id: string): Promise<void> {
    await this.itemRepository.delete(id);
  }
}
