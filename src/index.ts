/**
 * Clean Architecture TypeScript Boilerplate
 *
 * Main entry point - re-exports public API.
 */

export { ItemUseCases } from '@/application/use-cases/items/item.use-cases.js';
export type { Item, ItemStatus } from '@/domain/generated/output.js';
export { initializeContainer, resolve, container } from '@/infrastructure/index.js';
