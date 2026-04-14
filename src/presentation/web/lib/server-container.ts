/**
 * Server Container Accessor
 *
 * Provides a `resolve()` helper for server components and API routes to
 * obtain DI-managed instances. The tsyringe container is placed on globalThis
 * by the dev-server (`pnpm dev:web`) before Next.js starts.
 */

import type { DependencyContainer, InjectionToken } from 'tsyringe';

const CONTAINER_KEY = '__diContainer';

/**
 * Resolve a dependency from the DI container.
 *
 * Usage in server components / API routes:
 * ```ts
 * import { resolve } from '@/lib/server-container';
 * import { ItemUseCases } from '@myapp/core/application/use-cases/items/item.use-cases';
 *
 * const items = await resolve(ItemUseCases).listItems();
 * ```
 */
export function resolve<T>(token: InjectionToken<T>): T {
  const container = (globalThis as Record<string, unknown>)[CONTAINER_KEY] as
    | DependencyContainer
    | undefined;

  if (!container) {
    throw new Error('DI container not available. Ensure the dev-server has initialized it.');
  }

  return container.resolve(token);
}
