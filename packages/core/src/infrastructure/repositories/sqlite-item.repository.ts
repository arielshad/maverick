import type Database from 'better-sqlite3';
import type { Item } from '../../domain/generated/output.js';
import type { IItemRepository } from '../../application/ports/output/item-repository.port.js';

interface ItemRow {
  id: string;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

function toDatabase(item: Item): ItemRow {
  return {
    id: item.id,
    title: item.title,
    description: item.description ?? null,
    status: item.status,
    created_at:
      item.createdAt instanceof Date ? item.createdAt.toISOString() : String(item.createdAt),
    updated_at:
      item.updatedAt instanceof Date ? item.updatedAt.toISOString() : String(item.updatedAt),
  };
}

function fromDatabase(row: ItemRow): Item {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    status: row.status as Item['status'],
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export class SqliteItemRepository implements IItemRepository {
  constructor(private readonly db: Database.Database) {}

  async create(item: Item): Promise<void> {
    const row = toDatabase(item);
    const stmt = this.db.prepare(
      'INSERT INTO items (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(row.id, row.title, row.description, row.status, row.created_at, row.updated_at);
  }

  async findById(id: string): Promise<Item | null> {
    const stmt = this.db.prepare('SELECT * FROM items WHERE id = ?');
    const row = stmt.get(id) as ItemRow | undefined;
    return row ? fromDatabase(row) : null;
  }

  async list(): Promise<Item[]> {
    const stmt = this.db.prepare('SELECT * FROM items ORDER BY created_at ASC');
    const rows = stmt.all() as ItemRow[];
    return rows.map(fromDatabase);
  }

  async update(item: Item): Promise<void> {
    const row = toDatabase(item);
    const stmt = this.db.prepare(
      'UPDATE items SET title = ?, description = ?, status = ?, updated_at = ? WHERE id = ?'
    );
    stmt.run(row.title, row.description, row.status, row.updated_at, row.id);
  }

  async delete(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM items WHERE id = ?');
    stmt.run(id);
  }
}
