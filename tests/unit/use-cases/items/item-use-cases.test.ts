import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ItemUseCases } from '@/application/use-cases/items/item.use-cases';
import type { IItemRepository } from '@/application/ports/output/item-repository.port';
import { type Item, ItemStatus } from '@/domain/generated/output';

describe('ItemUseCases', () => {
  let useCase: ItemUseCases;
  let mockRepo: IItemRepository;

  beforeEach(() => {
    mockRepo = {
      create: vi.fn(),
      findById: vi.fn(),
      list: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    useCase = new ItemUseCases(mockRepo);
  });

  describe('create', () => {
    it('should create an item with draft status', async () => {
      const input = { title: 'Test Item', description: 'A test' };
      const result = await useCase.create(input);

      expect(result).toMatchObject({
        title: 'Test Item',
        description: 'A test',
        status: ItemStatus.draft,
      });
      expect(result.id).toBeDefined();
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test Item',
          status: ItemStatus.draft,
        })
      );
    });
  });

  describe('list', () => {
    it('should return all items from repository', async () => {
      const items: Item[] = [
        {
          id: '1',
          title: 'Item 1',
          status: ItemStatus.active,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      (mockRepo.list as ReturnType<typeof vi.fn>).mockResolvedValue(items);

      const result = await useCase.list();
      expect(result).toEqual(items);
    });
  });

  describe('getById', () => {
    it('should return item when found', async () => {
      const item: Item = {
        id: '1',
        title: 'Item 1',
        status: ItemStatus.draft,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(item);

      const result = await useCase.getById('1');
      expect(result).toEqual(item);
    });

    it('should return null when not found', async () => {
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await useCase.getById('nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update item fields', async () => {
      const existing: Item = {
        id: '1',
        title: 'Old',
        status: ItemStatus.draft,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(existing);

      await useCase.update('1', { title: 'New', status: ItemStatus.active });

      expect(mockRepo.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '1',
          title: 'New',
          status: ItemStatus.active,
        })
      );
    });
  });

  describe('delete', () => {
    it('should delete item by id', async () => {
      await useCase.delete('1');
      expect(mockRepo.delete).toHaveBeenCalledWith('1');
    });
  });
});
