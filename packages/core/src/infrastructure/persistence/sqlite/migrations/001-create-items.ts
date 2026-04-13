import type Database from 'better-sqlite3';

export const name = '001-create-items';

export function up(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

export function down(db: Database.Database): void {
  db.exec('DROP TABLE IF EXISTS items');
}
