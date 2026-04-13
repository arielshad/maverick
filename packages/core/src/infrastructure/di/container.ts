import 'reflect-metadata';
import { container } from 'tsyringe';
import Database from 'better-sqlite3';
import { join } from 'path';
import { homedir } from 'os';
import { mkdirSync } from 'fs';
import { runMigrations } from '../persistence/sqlite/migrations.js';
import { SqliteItemRepository } from '../repositories/sqlite-item.repository.js';
import { ItemUseCases } from '../../application/use-cases/items/item.use-cases.js';
import type { IItemRepository } from '../../application/ports/output/item-repository.port.js';

let initialized = false;

export function initializeContainer(dbPath?: string): typeof container {
  if (initialized) return container;

  // Database
  const dataDir = join(homedir(), '.myapp');
  mkdirSync(dataDir, { recursive: true });
  const db = new Database(dbPath ?? join(dataDir, 'data.db'));
  db.pragma('journal_mode = WAL');
  runMigrations(db);
  container.register<Database.Database>('Database', { useValue: db });

  // Repositories
  container.register<IItemRepository>('IItemRepository', {
    useFactory: () => new SqliteItemRepository(db),
  });

  // Use Cases
  container.register('ItemUseCases', {
    useFactory: (c) => {
      const repo = c.resolve<IItemRepository>('IItemRepository');
      return new ItemUseCases(repo);
    },
  });

  initialized = true;
  return container;
}

export function resolve<T>(token: string): T {
  return container.resolve<T>(token);
}

export { container };
