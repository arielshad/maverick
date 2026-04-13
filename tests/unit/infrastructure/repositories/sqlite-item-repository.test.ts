import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { SqliteItemRepository } from '@/infrastructure/repositories/sqlite-item.repository';
import { type Item, ItemStatus } from '@/domain/generated/output';

describe('SqliteItemRepository', () => {
  let db: Database.Database;
  let repo: SqliteItemRepository;

  beforeEach(() => {
    db = new Database(':memory:');
    db.exec(`
      CREATE TABLE items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    repo = new SqliteItemRepository(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should create and retrieve an item', async () => {
    const item: Item = {
      id: 'test-1',
      title: 'Test Item',
      description: 'A test item',
      status: ItemStatus.draft,
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    };

    await repo.create(item);
    const found = await repo.findById('test-1');

    expect(found).not.toBeNull();
    expect(found!.title).toBe('Test Item');
    expect(found!.status).toBe('draft');
  });

  it('should list all items', async () => {
    const item1: Item = {
      id: '1',
      title: 'A',
      status: ItemStatus.draft,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const item2: Item = {
      id: '2',
      title: 'B',
      status: ItemStatus.active,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await repo.create(item1);
    await repo.create(item2);

    const items = await repo.list();
    expect(items).toHaveLength(2);
  });

  it('should update an item', async () => {
    const item: Item = {
      id: '1',
      title: 'Old',
      status: ItemStatus.draft,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await repo.create(item);

    await repo.update({
      ...item,
      title: 'New',
      status: ItemStatus.active,
      updatedAt: new Date(),
    });

    const found = await repo.findById('1');
    expect(found!.title).toBe('New');
    expect(found!.status).toBe('active');
  });

  it('should delete an item', async () => {
    const item: Item = {
      id: '1',
      title: 'Delete me',
      status: ItemStatus.draft,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await repo.create(item);

    await repo.delete('1');

    const found = await repo.findById('1');
    expect(found).toBeNull();
  });

  it('should return null for non-existent item', async () => {
    const found = await repo.findById('nonexistent');
    expect(found).toBeNull();
  });
});
