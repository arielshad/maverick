/**
 * SQLite Connection Module
 *
 * Provides singleton database connection.
 * Configures pragmas for optimal performance and reliability.
 */

import Database from 'better-sqlite3';
import { join } from 'path';
import { homedir } from 'os';
import { mkdirSync } from 'fs';

/**
 * Singleton database instance.
 * Initialized on first call to getSQLiteConnection().
 */
let dbInstance: Database.Database | null = null;

/**
 * Gets or creates the SQLite database connection.
 * Singleton pattern ensures only one connection exists.
 *
 * @returns Database connection instance
 */
export async function getSQLiteConnection(): Promise<Database.Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const dataDir = join(homedir(), '.myapp');
  mkdirSync(dataDir, { recursive: true });
  const dbPath = join(dataDir, 'data.db');

  dbInstance = new Database(dbPath, {
    // eslint-disable-next-line no-console
    verbose: process.env.DEBUG_SQL ? console.log : undefined,
  });

  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('synchronous = NORMAL');
  dbInstance.pragma('foreign_keys = ON');
  dbInstance.pragma('defensive = ON');
  dbInstance.pragma('cache_size = -2000');

  return dbInstance;
}

/**
 * Closes the database connection.
 * Should be called when application exits.
 * Safe to call multiple times.
 */
export function closeSQLiteConnection(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

/**
 * Gets the current database instance without creating one.
 * Returns null if connection hasn't been established yet.
 */
export function getExistingConnection(): Database.Database | null {
  return dbInstance;
}
