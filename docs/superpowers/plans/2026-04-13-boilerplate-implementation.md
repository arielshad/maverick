# Boilerplate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strip the @shepai/cli repo into a reusable Clean Architecture TypeScript boilerplate with Next.js, TypeSpec, AI chat, Storybook, and full CI/CD.

**Architecture:** Fork-and-strip approach. Delete all Shep-specific business code, keep all infrastructure. Scaffold one example entity (`Item`) through every layer: TypeSpec → generated types → repository → use case → web page → AI chat. Custom chat layer built on Vercel AI SDK.

**Tech Stack:** TypeScript, Next.js 16, TypeSpec, tsyringe (DI), better-sqlite3, Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`), Vitest, Playwright, Storybook 8, Tailwind CSS 4, shadcn/ui, GitHub Actions

**Spec:** `docs/superpowers/specs/2026-04-13-boilerplate-design.md`

---

## Phase 1: Scorched Earth — Delete Business Code

### Task 1: Delete Shep-Specific Source Code

**Files:**
- Delete: All directories under `packages/core/src/domain/` except `generated/` (will be regenerated)
- Delete: All directories under `packages/core/src/application/use-cases/`
- Delete: All files under `packages/core/src/application/ports/output/` (will recreate)
- Delete: All files under `packages/core/src/infrastructure/repositories/`
- Delete: All files under `packages/core/src/infrastructure/persistence/sqlite/` except `connection.ts`
- Delete: All directories under `packages/core/src/infrastructure/services/`
- Delete: `src/presentation/cli/` (entire directory)
- Delete: `src/presentation/tui/` (entire directory)
- Delete: `packages/electron/` (entire directory)
- Delete: All files under `src/presentation/web/app/actions/`
- Delete: All route directories under `src/presentation/web/app/` (keep `layout.tsx`, `api/` shell)
- Delete: `src/presentation/web/components/features/` (entire directory)
- Delete: `src/presentation/web/components/assistant-ui/` (entire directory)
- Delete: All Shep-specific hooks from `src/presentation/web/hooks/` (keep `useTheme.ts`, `use-mobile.ts`, `use-deferred-mount.ts`, `use-animations-enabled.ts`)
- Delete: All Shep-specific providers from `src/presentation/web/components/providers/` (keep `query-provider.tsx`, `i18n-provider.tsx`)

- [ ] **Step 1: Delete core domain, application, and infrastructure business code**

```bash
cd /Users/arielshadkhan/.shep/repos/fbfd7efb528913ed/wt/worktree-main

# Domain — keep generated/ dir structure but content will be regenerated
rm -rf packages/core/src/domain/value-objects
rm -rf packages/core/src/domain/factories
rm -rf packages/core/src/domain/errors
rm -f packages/core/src/domain/lifecycle-gates.ts
rm -f packages/core/src/domain/index.ts

# Application
rm -rf packages/core/src/application/use-cases
rm -rf packages/core/src/application/ports
rm -rf packages/core/src/application/workflows
rm -rf packages/core/src/application/services
rm -f packages/core/src/application/index.ts

# Infrastructure — keep connection.ts, delete everything else
rm -rf packages/core/src/infrastructure/repositories
rm -rf packages/core/src/infrastructure/services
rm -rf packages/core/src/infrastructure/persistence/sqlite/migrations
rm -f packages/core/src/infrastructure/persistence/sqlite/migrations.ts
rm -f packages/core/src/infrastructure/persistence/sqlite/legacy-migrations.ts
rm -f packages/core/src/infrastructure/persistence/sqlite/sqlite-migration-storage.ts
rm -f packages/core/src/infrastructure/di/container.ts
rm -f packages/core/src/infrastructure/index.ts
rm -f packages/core/src/index.ts
```

- [ ] **Step 2: Delete CLI, TUI, and Electron presentation layers**

```bash
rm -rf src/presentation/cli
rm -rf src/presentation/tui
rm -rf packages/electron
```

- [ ] **Step 3: Delete Shep-specific web code**

```bash
# Server actions
rm -rf src/presentation/web/app/actions

# All route directories (keep layout.tsx and globals.css at app level, keep api/ shell)
find src/presentation/web/app -mindepth 1 -maxdepth 1 -type d -not -name api -exec rm -rf {} +
rm -rf src/presentation/web/app/api/*

# Business components
rm -rf src/presentation/web/components/features
rm -rf src/presentation/web/components/assistant-ui

# Shep-specific hooks (delete all, then recreate the ones we keep)
rm -rf src/presentation/web/hooks

# Shep-specific providers (delete all except query + i18n)
# Will recreate providers dir with only what we need
rm -rf src/presentation/web/components/providers

# Layout components referencing Shep entities
rm -rf src/presentation/web/components/layouts
```

- [ ] **Step 4: Delete project-specific files**

```bash
# Specs, docs, scripts, translations (non-English)
rm -rf specs
rm -rf docs/api docs/architecture docs/cli docs/competitors docs/concepts docs/debugging docs/development docs/evidence docs/guides docs/plans docs/poc docs/readme docs/screenshots docs/tui docs/ui
rm -rf scripts
rm -rf translations/ar translations/de translations/es translations/fr translations/he translations/pt translations/ru translations/uk
rm -f CHANGELOG.md LESSONS.md CONTRIBUTING.md CONTRIBUTING-AGENTS.md AGENTS.md README.md
rm -f example-spec.yaml skills-lock.json
rm -rf apis/json-schema apis/openapi

# Tests
rm -rf tests/unit tests/integration tests/e2e tests/manual tests/fixtures tests/dockers tests/helpers tests/scripts

# Storybook mocks (all server action mocks)
rm -rf .storybook/mocks
```

- [ ] **Step 5: Verify clean state — project should NOT build, just confirm deletions are complete**

```bash
ls packages/core/src/domain/
ls packages/core/src/application/
ls packages/core/src/infrastructure/
ls src/presentation/web/app/
ls src/presentation/web/components/
ls src/presentation/web/
```

Expected: Mostly empty directories with only `generated/`, `connection.ts`, `ui/`, `layout.tsx` remaining.

- [ ] **Step 6: Commit the scorched earth**

```bash
git add -A
git commit -m "chore(domain): strip all shep-specific business code for boilerplate"
```

---

## Phase 2: Dependency & Config Cleanup

### Task 2: Clean Up Dependencies

**Files:**
- Modify: `package.json` (root)
- Modify: `packages/core/package.json`
- Modify: `pnpm-workspace.yaml`

- [ ] **Step 1: Remove CLI/Electron/LangChain deps from root package.json**

Remove from `dependencies`:
- `commander`, `@inquirer/prompts`, `picocolors`, `cli-table3` (CLI framework)
- `node-pty`, `tree-kill`, `node-notifier`, `which` (terminal/process)
- `@langchain/core`, `@langchain/langgraph`, `@langchain/langgraph-checkpoint-sqlite` (LangGraph)
- `@anthropic-ai/claude-agent-sdk` (replaced by @ai-sdk/anthropic)
- `@cubone/react-file-manager`, `tabulator-tables`, `react-tabulator` (Shep UI)
- `@xyflow/react` (React Flow canvas — Shep-specific)
- `@assistant-ui/react`, `@assistant-ui/react-ai-sdk` (replaced by custom chat)
- `node-notifier` (desktop notifications — CLI-only)
- `open` (CLI browser opening)

Add to `dependencies`:
- `ai` (Vercel AI SDK)
- `@ai-sdk/anthropic`
- `@ai-sdk/openai`

Remove from `devDependencies`:
- `@playwright/test` electron-related deps if any
- Any `@types/` for removed packages

- [ ] **Step 2: Clean up root package.json scripts and metadata**

Remove/update:
- `bin` field — delete entirely (no CLI)
- `main` — update or remove
- Scripts: remove all `dev:cli`, `dev:tui`, `electron:*`, `test:e2e:cli`, `test:e2e:tui`, `test:e2e:scripts`, `spec:*`, `cli` entries
- `pnpm.onlyBuiltDependencies` — remove `electron`, `electron-winstaller`, `node-pty`; keep `better-sqlite3`, `esbuild`, `sharp`
- Update `name` from `@shepai/cli` to `@myapp/app`
- Reset `version` to `0.1.0`
- Update `description`

- [ ] **Step 3: Clean up packages/core/package.json**

Remove from `dependencies`:
- `tree-kill`, `which`, `ajv` (Shep-specific)

Update `name` from `@shepai/core` to `@myapp/core`

- [ ] **Step 4: Update pnpm-workspace.yaml**

Remove `packages/electron` from workspace packages. Keep:
```yaml
packages:
  - "."
  - "packages/core"
  - "src/presentation/web"
```

- [ ] **Step 5: Install and verify lockfile**

```bash
pnpm install 2>&1 | tee /tmp/pnpm-install.txt | tail -20
```

Expected: Clean install, no peer dep errors for removed packages.

- [ ] **Step 6: Commit dependency cleanup**

```bash
git add package.json packages/core/package.json pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "chore(deps): clean up dependencies for boilerplate"
```

---

### Task 3: Update TypeScript & Build Configs

**Files:**
- Modify: `tsconfig.json`
- Modify: `tsconfig.build.json`
- Modify: `vitest.config.ts`
- Modify: `eslint.config.mjs`

- [ ] **Step 1: Update tsconfig.json**

Remove from `paths`:
- `@cli/*` alias (no CLI)

Remove from `include`:
- `packages/electron/src/**/*`

Update `@shepai/core` → `@myapp/core` in paths.

- [ ] **Step 2: Update tsconfig.build.json**

Remove references to CLI entry point if present. Point to web build output.

- [ ] **Step 3: Update vitest.config.ts**

Remove `@cli` alias from `sharedResolve.alias`.
Update `@shepai/core` → `@myapp/core`.

- [ ] **Step 4: Update eslint.config.mjs**

Remove the CLI-specific override that allows `console.log` in `src/presentation/cli/`.
Remove any TUI/Electron ignores. Update package name references.

- [ ] **Step 5: Verify configs parse correctly**

```bash
pnpm typecheck 2>&1 | tee /tmp/typecheck.txt | tail -20
```

Expected: Errors about missing files (we haven't scaffolded yet), but no config parse errors.

- [ ] **Step 6: Commit config updates**

```bash
git add tsconfig.json tsconfig.build.json vitest.config.ts eslint.config.mjs
git commit -m "chore(config): update typescript and build configs for boilerplate"
```

---

## Phase 3: TypeSpec & Domain Scaffolding

### Task 4: Scaffold Item TypeSpec Model

**Files:**
- Create: `tsp/domain/entities/item.tsp`
- Modify: `tsp/main.tsp`
- Modify: `tsp/domain/index.tsp`
- Modify: `tsp/domain/entities/index.tsp`
- Delete: All other entity files in `tsp/domain/entities/`
- Delete: `tsp/agents/`, `tsp/deployment/`, `tsp/ui/` (Shep-specific)
- Modify: `tsp/common/base.tsp` (keep only BaseEntity)

- [ ] **Step 1: Strip TypeSpec to minimal structure**

Delete all Shep-specific TypeSpec files:
```bash
rm -rf tsp/agents tsp/deployment tsp/ui
rm -f tsp/domain/entities/feature.tsp tsp/domain/entities/application.tsp tsp/domain/entities/repository.tsp
# Delete ALL entity files except index.tsp
find tsp/domain/entities -name "*.tsp" ! -name "index.tsp" -delete
find tsp/domain -name "*.tsp" ! -name "index.tsp" ! -path "*/entities/*" -delete
rm -f tsp/common/ask.tsp
```

- [ ] **Step 2: Update tsp/main.tsp**

```typespec
/**
 * Domain Model Specification
 *
 * Model Hierarchy:
 * +-- common/          Base types, scalars, enums
 * +-- domain/          Business entities and value objects
 */
import "./common/index.tsp";
import "./domain/index.tsp";

@service({
  title: "MyApp Domain Models",
})
namespace MyApp.Domain;
```

- [ ] **Step 3: Update tsp/common/index.tsp**

Keep only base.tsp and scalars.tsp imports. Remove ask.tsp import.

- [ ] **Step 4: Simplify tsp/common/base.tsp**

Keep only `BaseEntity` template (id, createdAt, updatedAt). Remove `SoftDeletableEntity` and `AuditableEntity` if present — can be re-added per project.

- [ ] **Step 5: Create tsp/domain/entities/item.tsp**

```typespec
import "../../common/index.tsp";

using MyApp.Domain;

/** Status of an Item in its lifecycle */
enum ItemStatus {
  draft: "draft",
  active: "active",
  archived: "archived",
}

/** Example domain entity demonstrating the full architecture stack */
model Item extends BaseEntity {
  /** Human-readable title */
  title: string;

  /** Optional longer description */
  description?: string;

  /** Current lifecycle status */
  status: ItemStatus;
}
```

- [ ] **Step 6: Update tsp/domain/entities/index.tsp**

```typespec
import "./item.tsp";
```

- [ ] **Step 7: Update tsp/domain/index.tsp**

```typespec
import "./entities/index.tsp";
```

- [ ] **Step 8: Generate TypeScript from TypeSpec**

```bash
pnpm generate 2>&1 | tee /tmp/tsp-gen.txt | tail -20
```

Expected: Generates `packages/core/src/domain/generated/output.ts` with `Item` and `ItemStatus` types.

- [ ] **Step 9: Verify generated output contains Item type**

```bash
grep -n "Item" packages/core/src/domain/generated/output.ts | head -20
```

- [ ] **Step 10: Commit TypeSpec scaffolding**

```bash
git add tsp/ packages/core/src/domain/generated/ apis/
git commit -m "feat(tsp): scaffold item entity typespec model"
```

---

### Task 5: Scaffold Domain & Application Layers

**Files:**
- Create: `packages/core/src/domain/index.ts`
- Create: `packages/core/src/application/ports/output/item-repository.port.ts`
- Create: `packages/core/src/application/ports/output/agent-executor.port.ts`
- Create: `packages/core/src/application/ports/output/index.ts`
- Create: `packages/core/src/application/use-cases/items/item.use-cases.ts`
- Create: `packages/core/src/application/use-cases/index.ts`
- Create: `packages/core/src/application/index.ts`
- Create: `packages/core/src/index.ts`

- [ ] **Step 1: Write the failing test for ItemUseCases.create**

Create: `tests/unit/use-cases/items/item-use-cases.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ItemUseCases } from '@/application/use-cases/items/item.use-cases';
import type { IItemRepository } from '@/application/ports/output/item-repository.port';
import type { Item } from '@/domain/generated/output';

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
        status: 'draft',
      });
      expect(result.id).toBeDefined();
      expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Test Item',
        status: 'draft',
      }));
    });
  });

  describe('list', () => {
    it('should return all items from repository', async () => {
      const items: Item[] = [
        { id: '1', title: 'Item 1', status: 'active', createdAt: new Date(), updatedAt: new Date() },
      ];
      (mockRepo.list as ReturnType<typeof vi.fn>).mockResolvedValue(items);

      const result = await useCase.list();
      expect(result).toEqual(items);
    });
  });

  describe('getById', () => {
    it('should return item when found', async () => {
      const item: Item = { id: '1', title: 'Item 1', status: 'draft', createdAt: new Date(), updatedAt: new Date() };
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
      const existing: Item = { id: '1', title: 'Old', status: 'draft', createdAt: new Date(), updatedAt: new Date() };
      (mockRepo.findById as ReturnType<typeof vi.fn>).mockResolvedValue(existing);

      await useCase.update('1', { title: 'New', status: 'active' });

      expect(mockRepo.update).toHaveBeenCalledWith(expect.objectContaining({
        id: '1',
        title: 'New',
        status: 'active',
      }));
    });
  });

  describe('delete', () => {
    it('should delete item by id', async () => {
      await useCase.delete('1');
      expect(mockRepo.delete).toHaveBeenCalledWith('1');
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm vitest run tests/unit/use-cases/items/item-use-cases.test.ts 2>&1 | tee /tmp/test-fail.txt | tail -20
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Create domain index**

Create `packages/core/src/domain/index.ts`:

```typescript
export * from './generated/output.js';
```

- [ ] **Step 4: Create port interfaces**

Create `packages/core/src/application/ports/output/item-repository.port.ts`:

```typescript
import type { Item } from '../../../domain/generated/output.js';

export interface IItemRepository {
  create(item: Item): Promise<void>;
  findById(id: string): Promise<Item | null>;
  list(): Promise<Item[]>;
  update(item: Item): Promise<void>;
  delete(id: string): Promise<void>;
}
```

Create `packages/core/src/application/ports/output/agent-executor.port.ts`:

```typescript
export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

export interface AgentExecutionOptions {
  model?: string;
  systemPrompt?: string;
  tools?: AgentTool[];
  context?: Record<string, unknown>;
}

export interface IAgentExecutorProvider {
  execute(options: AgentExecutionOptions): Promise<ReadableStream>;
}
```

Create `packages/core/src/application/ports/output/index.ts`:

```typescript
export type { IItemRepository } from './item-repository.port.js';
export type { IAgentExecutorProvider, AgentExecutionOptions, AgentTool } from './agent-executor.port.js';
```

- [ ] **Step 5: Create ItemUseCases**

Create `packages/core/src/application/use-cases/items/item.use-cases.ts`:

```typescript
import { injectable, inject } from 'tsyringe';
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

@injectable()
export class ItemUseCases {
  constructor(
    @inject('IItemRepository') private readonly itemRepository: IItemRepository
  ) {}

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
```

- [ ] **Step 6: Create barrel exports**

Create `packages/core/src/application/use-cases/index.ts`:

```typescript
export { ItemUseCases } from './items/item.use-cases.js';
```

Create `packages/core/src/application/index.ts`:

```typescript
export * from './use-cases/index.js';
export * from './ports/output/index.js';
```

Create `packages/core/src/index.ts`:

```typescript
export * from './domain/index.js';
export * from './application/index.js';
```

- [ ] **Step 7: Run tests to verify they pass**

```bash
pnpm vitest run tests/unit/use-cases/items/item-use-cases.test.ts 2>&1 | tee /tmp/test-pass.txt | tail -20
```

Expected: All 5 tests PASS.

- [ ] **Step 8: Commit domain and application layers**

```bash
git add packages/core/src/ tests/unit/use-cases/
git commit -m "feat(domain): scaffold item entity with use cases and port interfaces"
```

---

### Task 6: Scaffold Infrastructure Layer

**Files:**
- Create: `packages/core/src/infrastructure/persistence/sqlite/migrations/001-create-items.ts`
- Create: `packages/core/src/infrastructure/persistence/sqlite/migrations.ts`
- Create: `packages/core/src/infrastructure/repositories/sqlite-item.repository.ts`
- Create: `packages/core/src/infrastructure/di/container.ts`
- Create: `packages/core/src/infrastructure/index.ts`

- [ ] **Step 1: Write failing test for SqliteItemRepository**

Create: `tests/unit/infrastructure/repositories/sqlite-item-repository.test.ts`

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { SqliteItemRepository } from '@/infrastructure/repositories/sqlite-item.repository';
import type { Item } from '@/domain/generated/output';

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
      status: 'draft',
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
    const item1: Item = { id: '1', title: 'A', status: 'draft', createdAt: new Date(), updatedAt: new Date() };
    const item2: Item = { id: '2', title: 'B', status: 'active', createdAt: new Date(), updatedAt: new Date() };

    await repo.create(item1);
    await repo.create(item2);

    const items = await repo.list();
    expect(items).toHaveLength(2);
  });

  it('should update an item', async () => {
    const item: Item = { id: '1', title: 'Old', status: 'draft', createdAt: new Date(), updatedAt: new Date() };
    await repo.create(item);

    await repo.update({ ...item, title: 'New', status: 'active', updatedAt: new Date() });

    const found = await repo.findById('1');
    expect(found!.title).toBe('New');
    expect(found!.status).toBe('active');
  });

  it('should delete an item', async () => {
    const item: Item = { id: '1', title: 'Delete me', status: 'draft', createdAt: new Date(), updatedAt: new Date() };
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm vitest run tests/unit/infrastructure/repositories/sqlite-item-repository.test.ts 2>&1 | tee /tmp/repo-test-fail.txt | tail -20
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create SqliteItemRepository**

Create `packages/core/src/infrastructure/repositories/sqlite-item.repository.ts`:

```typescript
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
    created_at: item.createdAt.toISOString(),
    updated_at: item.updatedAt.toISOString(),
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm vitest run tests/unit/infrastructure/repositories/sqlite-item-repository.test.ts 2>&1 | tee /tmp/repo-test-pass.txt | tail -20
```

Expected: All 5 tests PASS.

- [ ] **Step 5: Create migration file**

Create `packages/core/src/infrastructure/persistence/sqlite/migrations/001-create-items.ts`:

```typescript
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
```

- [ ] **Step 6: Create minimal migration runner**

Create `packages/core/src/infrastructure/persistence/sqlite/migrations.ts`:

```typescript
import type Database from 'better-sqlite3';
import * as migration001 from './migrations/001-create-items.js';

const migrations = [migration001];

export function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  const applied = new Set(
    (db.prepare('SELECT name FROM _migrations').all() as { name: string }[]).map((r) => r.name)
  );

  for (const migration of migrations) {
    if (!applied.has(migration.name)) {
      migration.up(db);
      db.prepare('INSERT INTO _migrations (name, applied_at) VALUES (?, ?)').run(
        migration.name,
        new Date().toISOString()
      );
    }
  }
}
```

- [ ] **Step 7: Create DI container**

Create `packages/core/src/infrastructure/di/container.ts`:

```typescript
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
```

- [ ] **Step 8: Create infrastructure barrel export**

Create `packages/core/src/infrastructure/index.ts`:

```typescript
export { initializeContainer, resolve, container } from './di/container.js';
```

- [ ] **Step 9: Commit infrastructure layer**

```bash
git add packages/core/src/infrastructure/ tests/unit/infrastructure/
git commit -m "feat(domain): scaffold sqlite repository, migrations, and di container"
```

---

## Phase 4: Web Presentation Layer

### Task 7: Scaffold Web App Shell

**Files:**
- Modify: `src/presentation/web/app/layout.tsx`
- Create: `src/presentation/web/app/page.tsx`
- Create: `src/presentation/web/app/items/page.tsx`
- Create: `src/presentation/web/app/items/layout.tsx`
- Create: `src/presentation/web/app/settings/page.tsx`
- Create: `src/presentation/web/app/actions/items.ts`
- Recreate: `src/presentation/web/components/providers/query-provider.tsx`
- Recreate: `src/presentation/web/components/providers/i18n-provider.tsx`
- Recreate: `src/presentation/web/components/layouts/app-shell.tsx`
- Recreate: `src/presentation/web/components/layouts/app-sidebar.tsx`
- Recreate: `src/presentation/web/hooks/useTheme.ts`
- Recreate: `src/presentation/web/hooks/use-mobile.ts`

- [ ] **Step 1: Recreate minimal providers**

Create `src/presentation/web/components/providers/query-provider.tsx`:

```tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 1000, refetchOnWindowFocus: false },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

Create `src/presentation/web/components/providers/index.ts`:

```typescript
export { QueryProvider } from './query-provider.js';
```

- [ ] **Step 2: Recreate useTheme hook**

Create `src/presentation/web/hooks/useTheme.ts`:

```typescript
'use client';

import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('system');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored) setThemeState(stored);
  }, []);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    const resolved = newTheme === 'system' ? getSystemTheme() : newTheme;
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, []);

  const resolvedTheme = theme === 'system' ? getSystemTheme() : theme;

  return { theme, resolvedTheme, setTheme };
}
```

Create `src/presentation/web/hooks/use-mobile.ts`:

```typescript
'use client';

import { useEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => setIsMobile(mql.matches);
    mql.addEventListener('change', onChange);
    setIsMobile(mql.matches);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}
```

Create `src/presentation/web/hooks/index.ts`:

```typescript
export { useTheme } from './useTheme.js';
export { useIsMobile } from './use-mobile.js';
```

- [ ] **Step 3: Create minimal app shell layout**

Create `src/presentation/web/components/layouts/app-shell.tsx`:

```tsx
'use client';

import type { ReactNode } from 'react';
import { AppSidebar } from './app-sidebar';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen">
      <AppSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
```

Create `src/presentation/web/components/layouts/app-sidebar.tsx`:

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/hooks/useTheme';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/items', label: 'Items' },
  { href: '/settings', label: 'Settings' },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <aside className="flex w-60 flex-col border-r bg-muted/40 p-4">
      <div className="mb-8 text-lg font-semibold">MyApp</div>
      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent ${
              pathname === item.href ? 'bg-accent font-medium' : ''
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="mt-auto rounded-md px-3 py-2 text-sm hover:bg-accent"
      >
        Toggle Theme
      </button>
    </aside>
  );
}
```

Create `src/presentation/web/components/layouts/index.ts`:

```typescript
export { AppShell } from './app-shell.js';
export { AppSidebar } from './app-sidebar.js';
```

- [ ] **Step 4: Simplify root layout.tsx**

Replace `src/presentation/web/app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import { QueryProvider } from '@/components/providers';
import { AppShell } from '@/components/layouts';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'MyApp',
  description: 'Clean Architecture TypeScript Boilerplate',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.theme==='dark'||(localStorage.theme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <QueryProvider>
          <AppShell>{children}</AppShell>
        </QueryProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Create home page**

Create `src/presentation/web/app/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold">Welcome to MyApp</h1>
      <p className="text-muted-foreground">
        Clean Architecture TypeScript boilerplate with Next.js, TypeSpec, and AI integration.
      </p>
      <div className="mt-4 flex gap-4">
        <a href="/items" className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90">
          View Items
        </a>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create server actions for items**

Create `src/presentation/web/app/actions/items.ts`:

```typescript
'use server';

import { resolve } from '@/infrastructure';
import type { ItemUseCases } from '@/application/use-cases/items/item.use-cases';

export async function createItem(input: { title: string; description?: string }) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.create(input);
}

export async function listItems() {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.list();
}

export async function getItem(id: string) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.getById(id);
}

export async function updateItem(id: string, input: { title?: string; description?: string; status?: string }) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.update(id, input);
}

export async function deleteItem(id: string) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.delete(id);
}
```

- [ ] **Step 7: Create items page with table and form**

Create `src/presentation/web/components/items/item-table.tsx`:

```tsx
'use client';

import type { Item } from '@/domain/generated/output';
import { Badge } from '@/components/ui/badge';

interface ItemTableProps {
  items: Item[];
  onSelect?: (item: Item) => void;
  onDelete?: (id: string) => void;
}

const statusVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  draft: 'outline',
  active: 'default',
  archived: 'secondary',
};

export function ItemTable({ items, onSelect, onDelete }: ItemTableProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-muted-foreground">
        <p>No items yet. Create one to get started.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left text-sm font-medium">Title</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Created</th>
            <th className="px-4 py-3 text-right text-sm font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="cursor-pointer border-b transition-colors hover:bg-muted/50"
              onClick={() => onSelect?.(item)}
            >
              <td className="px-4 py-3 text-sm">{item.title}</td>
              <td className="px-4 py-3">
                <Badge variant={statusVariant[item.status] ?? 'outline'}>{item.status}</Badge>
              </td>
              <td className="px-4 py-3 text-sm text-muted-foreground">
                {new Date(item.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete?.(item.id); }}
                  className="text-sm text-destructive hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

Create `src/presentation/web/components/items/item-form.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ItemFormProps {
  onSubmit: (data: { title: string; description?: string }) => Promise<void>;
}

export function ItemForm({ onSubmit }: ItemFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await onSubmit({ title: title.trim(), description: description.trim() || undefined });
      setTitle('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg border p-4">
      <Input
        placeholder="Item title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <Textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />
      <Button type="submit" disabled={loading || !title.trim()}>
        {loading ? 'Creating...' : 'Create Item'}
      </Button>
    </form>
  );
}
```

Create `src/presentation/web/components/items/index.ts`:

```typescript
export { ItemTable } from './item-table.js';
export { ItemForm } from './item-form.js';
```

- [ ] **Step 8: Create items page**

Create `src/presentation/web/app/items/page.tsx`:

```tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import type { Item } from '@/domain/generated/output';
import { ItemTable } from '@/components/items/item-table';
import { ItemForm } from '@/components/items/item-form';
import { createItem, listItems, deleteItem } from '@/app/actions/items';

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);

  const refresh = useCallback(async () => {
    const data = await listItems();
    setItems(data);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleCreate = async (input: { title: string; description?: string }) => {
    await createItem(input);
    await refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteItem(id);
    await refresh();
  };

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Items</h1>
      </div>
      <ItemForm onSubmit={handleCreate} />
      <ItemTable items={items} onDelete={handleDelete} />
    </div>
  );
}
```

- [ ] **Step 9: Create settings page shell**

Create `src/presentation/web/app/settings/page.tsx`:

```tsx
export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-muted-foreground">Configure your application settings here.</p>
    </div>
  );
}
```

- [ ] **Step 10: Verify dev server starts**

```bash
pnpm dev:web 2>&1 | tee /tmp/dev-web.txt &
sleep 5
curl -s http://localhost:3000 | head -20
kill %1
```

Expected: Next.js dev server starts, homepage returns HTML.

- [ ] **Step 11: Commit web presentation layer**

```bash
git add src/presentation/web/
git commit -m "feat(web): scaffold app shell, items page, and server actions"
```

---

## Phase 5: AI/Chat Component Layer

### Task 8: Build AI Hooks

**Files:**
- Create: `src/presentation/web/hooks/ai/use-ai-context.ts`
- Create: `src/presentation/web/hooks/ai/use-ai-action.ts`
- Create: `src/presentation/web/hooks/ai/index.ts`
- Create: `src/presentation/web/components/providers/ai-context-provider.tsx`

- [ ] **Step 1: Write failing test for useAIContext**

Create `tests/unit/presentation/web/hooks/use-ai-context.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AIContextProvider, useAIContext, useAIContextValue } from '@/components/providers/ai-context-provider';
import type { ReactNode } from 'react';

const wrapper = ({ children }: { children: ReactNode }) => (
  <AIContextProvider>{children}</AIContextProvider>
);

describe('useAIContext', () => {
  it('should register and retrieve context', () => {
    const { result } = renderHook(
      () => {
        useAIContext('items', [{ id: '1', title: 'Test' }]);
        return useAIContextValue();
      },
      { wrapper }
    );

    expect(result.current.items).toEqual([{ id: '1', title: 'Test' }]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm vitest run tests/unit/presentation/web/hooks/use-ai-context.test.tsx 2>&1 | tee /tmp/ai-ctx-fail.txt | tail -20
```

- [ ] **Step 3: Create AIContextProvider and useAIContext**

Create `src/presentation/web/components/providers/ai-context-provider.tsx`:

```tsx
'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type AIContextMap = Record<string, unknown>;

interface AIContextState {
  register: (key: string, value: unknown) => void;
  unregister: (key: string) => void;
  getContext: () => AIContextMap;
}

const AIContext = createContext<AIContextState | null>(null);

export function AIContextProvider({ children }: { children: ReactNode }) {
  const contextRef = useRef<AIContextMap>({});
  const [, setVersion] = useState(0);

  const register = useCallback((key: string, value: unknown) => {
    contextRef.current[key] = value;
    setVersion((v) => v + 1);
  }, []);

  const unregister = useCallback((key: string) => {
    delete contextRef.current[key];
    setVersion((v) => v + 1);
  }, []);

  const getContext = useCallback(() => ({ ...contextRef.current }), []);

  return (
    <AIContext.Provider value={{ register, unregister, getContext }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAIContext(key: string, value: unknown): void {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContext must be used within AIContextProvider');

  useEffect(() => {
    ctx.register(key, value);
    return () => ctx.unregister(key);
  }, [ctx, key, value]);
}

export function useAIContextValue(): AIContextMap {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContextValue must be used within AIContextProvider');
  return ctx.getContext();
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm vitest run tests/unit/presentation/web/hooks/use-ai-context.test.tsx 2>&1 | tee /tmp/ai-ctx-pass.txt | tail -20
```

- [ ] **Step 5: Create useAIAction hook**

Create `src/presentation/web/components/providers/ai-action-provider.tsx`:

```tsx
'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export interface AIAction {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

interface AIActionState {
  register: (action: AIAction) => void;
  unregister: (name: string) => void;
  getActions: () => AIAction[];
}

const AIActionContext = createContext<AIActionState | null>(null);

export function AIActionProvider({ children }: { children: ReactNode }) {
  const actionsRef = useRef<Map<string, AIAction>>(new Map());
  const [, setVersion] = useState(0);

  const register = useCallback((action: AIAction) => {
    actionsRef.current.set(action.name, action);
    setVersion((v) => v + 1);
  }, []);

  const unregister = useCallback((name: string) => {
    actionsRef.current.delete(name);
    setVersion((v) => v + 1);
  }, []);

  const getActions = useCallback(() => Array.from(actionsRef.current.values()), []);

  return (
    <AIActionContext.Provider value={{ register, unregister, getActions }}>
      {children}
    </AIActionContext.Provider>
  );
}

export function useAIAction(action: AIAction): void {
  const ctx = useContext(AIActionContext);
  if (!ctx) throw new Error('useAIAction must be used within AIActionProvider');

  const actionRef = useRef(action);
  actionRef.current = action;

  useEffect(() => {
    ctx.register(actionRef.current);
    return () => ctx.unregister(action.name);
  }, [ctx, action.name]);
}

export function useAIActions(): AIAction[] {
  const ctx = useContext(AIActionContext);
  if (!ctx) throw new Error('useAIActions must be used within AIActionProvider');
  return ctx.getActions();
}
```

Create `src/presentation/web/hooks/ai/index.ts`:

```typescript
export { useAIAction, useAIActions, AIActionProvider, type AIAction } from '@/components/providers/ai-action-provider';
```

- [ ] **Step 6: Commit AI hooks**

```bash
git add src/presentation/web/hooks/ai/ src/presentation/web/components/providers/ai-context-provider.tsx tests/unit/presentation/web/hooks/
git commit -m "feat(web): add ai context and action hooks"
```

---

### Task 9: Build Chat UI Components

**Files:**
- Create: `src/presentation/web/components/ai/chat-message.tsx`
- Create: `src/presentation/web/components/ai/streaming-text.tsx`
- Create: `src/presentation/web/components/ai/chat-panel.tsx`
- Create: `src/presentation/web/components/ai/chat-sidebar.tsx`
- Create: `src/presentation/web/components/ai/index.ts`

- [ ] **Step 1: Create ChatMessage component**

Create `src/presentation/web/components/ai/chat-message.tsx`:

```tsx
'use client';

import { cn } from '@/lib/utils';

export interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function ChatMessage({ role, content, isStreaming }: ChatMessageProps) {
  return (
    <div className={cn('flex gap-3 px-4 py-3', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-2 text-sm',
          role === 'user'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        )}
      >
        <div className="whitespace-pre-wrap">{content}</div>
        {isStreaming && (
          <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-current" />
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create ChatPanel component**

Create `src/presentation/web/components/ai/chat-panel.tsx`:

```tsx
'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect } from 'react';
import { ChatMessage } from './chat-message';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ChatPanelProps {
  endpoint?: string;
  placeholder?: string;
  systemPrompt?: string;
}

export function ChatPanel({
  endpoint = '/api/chat',
  placeholder = 'Ask me anything...',
  systemPrompt,
}: ChatPanelProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: endpoint,
    body: { systemPrompt },
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Start a conversation...
          </div>
        )}
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role as 'user' | 'assistant'}
            content={msg.content}
            isStreaming={isLoading && msg.role === 'assistant' && msg === messages[messages.length - 1]}
          />
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t p-4">
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder={placeholder}
          rows={1}
          className="min-h-[40px] resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent);
            }
          }}
        />
        <Button type="submit" disabled={isLoading || !input.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Create ChatSidebar component**

Create `src/presentation/web/components/ai/chat-sidebar.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { ChatPanel } from './chat-panel';
import { cn } from '@/lib/utils';

interface ChatSidebarProps {
  defaultOpen?: boolean;
  endpoint?: string;
  systemPrompt?: string;
}

export function ChatSidebar({ defaultOpen = false, endpoint, systemPrompt }: ChatSidebarProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-primary p-3 text-primary-foreground shadow-lg hover:bg-primary/90"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? '\u2715' : '\u{1F4AC}'}
      </button>
      <div
        className={cn(
          'fixed bottom-20 right-4 z-40 flex h-[500px] w-[380px] flex-col rounded-lg border bg-background shadow-xl transition-all',
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-medium">AI Assistant</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <ChatPanel endpoint={endpoint} systemPrompt={systemPrompt} />
        </div>
      </div>
    </>
  );
}
```

Create `src/presentation/web/components/ai/index.ts`:

```typescript
export { ChatMessage, type ChatMessageProps } from './chat-message.js';
export { ChatPanel } from './chat-panel.js';
export { ChatSidebar } from './chat-sidebar.js';
```

- [ ] **Step 4: Create chat API route handler**

Create `src/presentation/web/app/api/chat/route.ts`:

```typescript
import { streamText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';

const providers = {
  anthropic: () => anthropic('claude-sonnet-4-20250514'),
  openai: () => openai('gpt-4o'),
} as const;

export async function POST(req: Request) {
  const { messages, systemPrompt } = await req.json();

  const providerName = (process.env.AI_PROVIDER ?? 'anthropic') as keyof typeof providers;
  const model = providers[providerName]();

  const result = streamText({
    model,
    system: systemPrompt ?? 'You are a helpful assistant.',
    messages,
  });

  return result.toDataStreamResponse();
}
```

- [ ] **Step 5: Add ChatSidebar to items page**

Update `src/presentation/web/app/items/page.tsx` — add import and render `<ChatSidebar>` at the bottom of the page with a system prompt that includes items context.

- [ ] **Step 6: Commit AI chat components**

```bash
git add src/presentation/web/components/ai/ src/presentation/web/app/api/chat/ src/presentation/web/app/items/
git commit -m "feat(web): add ai chat panel, sidebar, and api route"
```

---

## Phase 6: Storybook & Testing

### Task 10: Write Storybook Stories

**Files:**
- Create: Stories for all new components (items, ai, layouts)
- Modify: `.storybook/mocks/` — minimal example mocks

- [ ] **Step 1: Create ItemTable stories**

Create `src/presentation/web/components/items/item-table.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ItemTable } from './item-table';

const meta: Meta<typeof ItemTable> = {
  title: 'Features/Items/ItemTable',
  component: ItemTable,
};
export default meta;

type Story = StoryObj<typeof ItemTable>;

const mockItems = [
  { id: '1', title: 'First Item', status: 'active' as const, createdAt: new Date(), updatedAt: new Date() },
  { id: '2', title: 'Second Item', description: 'With description', status: 'draft' as const, createdAt: new Date(), updatedAt: new Date() },
  { id: '3', title: 'Archived Item', status: 'archived' as const, createdAt: new Date(), updatedAt: new Date() },
];

export const Default: Story = { args: { items: mockItems } };
export const Empty: Story = { args: { items: [] } };
```

- [ ] **Step 2: Create ItemForm stories**

Create `src/presentation/web/components/items/item-form.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ItemForm } from './item-form';

const meta: Meta<typeof ItemForm> = {
  title: 'Features/Items/ItemForm',
  component: ItemForm,
};
export default meta;

type Story = StoryObj<typeof ItemForm>;

export const Default: Story = {
  args: { onSubmit: async () => undefined },
};
```

- [ ] **Step 3: Create ChatMessage stories**

Create `src/presentation/web/components/ai/chat-message.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ChatMessage } from './chat-message';

const meta: Meta<typeof ChatMessage> = {
  title: 'AI/ChatMessage',
  component: ChatMessage,
};
export default meta;

type Story = StoryObj<typeof ChatMessage>;

export const UserMessage: Story = { args: { role: 'user', content: 'How do I create an item?' } };
export const AssistantMessage: Story = { args: { role: 'assistant', content: 'You can create an item by clicking the "Create Item" button and filling in the form.' } };
export const Streaming: Story = { args: { role: 'assistant', content: 'I am thinking about', isStreaming: true } };
```

- [ ] **Step 4: Create ChatPanel stories (mocked)**

Create `src/presentation/web/components/ai/chat-panel.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ChatPanel } from './chat-panel';

const meta: Meta<typeof ChatPanel> = {
  title: 'AI/ChatPanel',
  component: ChatPanel,
  decorators: [(Story) => <div style={{ height: '500px' }}><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof ChatPanel>;

export const Default: Story = { args: { placeholder: 'Ask me anything...' } };
```

- [ ] **Step 5: Create layout stories**

Create `src/presentation/web/components/layouts/app-sidebar.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { AppSidebar } from './app-sidebar';

const meta: Meta<typeof AppSidebar> = {
  title: 'Layout/AppSidebar',
  component: AppSidebar,
  decorators: [(Story) => <div style={{ height: '600px' }}><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof AppSidebar>;
export const Default: Story = {};
```

- [ ] **Step 6: Create minimal Storybook mock for server actions**

Create `.storybook/mocks/app/actions/items.ts`:

```typescript
export async function createItem() { return { id: '1', title: 'Mock', status: 'draft', createdAt: new Date(), updatedAt: new Date() }; }
export async function listItems() { return []; }
export async function getItem() { return null; }
export async function updateItem() { return undefined; }
export async function deleteItem() { return undefined; }
```

- [ ] **Step 7: Verify Storybook builds**

```bash
pnpm build:storybook 2>&1 | tee /tmp/storybook-build.txt | tail -20
```

Expected: Build succeeds.

- [ ] **Step 8: Commit stories**

```bash
git add src/presentation/web/components/**/*.stories.tsx .storybook/mocks/
git commit -m "feat(web): add storybook stories for items and ai components"
```

---

### Task 11: Write E2E Tests

**Files:**
- Create: `tests/e2e/web/home.spec.ts`
- Create: `tests/e2e/web/items.spec.ts`

- [ ] **Step 1: Create home page E2E test**

Create `tests/e2e/web/home.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should display welcome message', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Welcome to MyApp')).toBeVisible();
  });

  test('should navigate to items page', async ({ page }) => {
    await page.goto('/');
    await page.click('text=View Items');
    await expect(page).toHaveURL('/items');
  });
});
```

- [ ] **Step 2: Create items page E2E test**

Create `tests/e2e/web/items.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Items Page', () => {
  test('should display items heading', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByRole('heading', { name: 'Items' })).toBeVisible();
  });

  test('should show empty state initially', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByText('No items yet')).toBeVisible();
  });

  test('should create an item', async ({ page }) => {
    await page.goto('/items');
    await page.fill('input[placeholder="Item title"]', 'Test Item');
    await page.click('button:has-text("Create Item")');
    await expect(page.getByText('Test Item')).toBeVisible();
  });
});
```

- [ ] **Step 3: Verify E2E tests pass (requires dev server)**

```bash
pnpm test:e2e:web 2>&1 | tee /tmp/e2e.txt | tail -30
```

- [ ] **Step 4: Commit E2E tests**

```bash
git add tests/e2e/web/
git commit -m "test(web): add e2e tests for home and items pages"
```

---

### Task 12: Write Unit Test Setup Files

**Files:**
- Create: `tests/unit/setup.ts`
- Create: `tests/unit/presentation/web/setup.ts`

- [ ] **Step 1: Create test setup files**

Create `tests/unit/setup.ts`:

```typescript
// Node environment test setup
// Add global test utilities here
```

Create `tests/unit/presentation/web/setup.ts`:

```typescript
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 2: Run all unit tests**

```bash
pnpm test:unit 2>&1 | tee /tmp/unit-tests.txt | tail -20
```

Expected: All tests pass.

- [ ] **Step 3: Commit test setup**

```bash
git add tests/unit/
git commit -m "test(web): add test setup files"
```

---

## Phase 7: CI/CD & Config Finalization

### Task 13: Update CI/CD Pipeline

**Files:**
- Modify: `.github/workflows/ci.yml`
- Modify: `release.config.mjs`

- [ ] **Step 1: Update ci.yml — remove CLI, TUI, Electron jobs**

Remove these jobs:
- `test-e2e-cli` (entire job)
- `test-e2e-tui` (entire job)
- `build-electron` (entire job)

Remove these from the `release` job's `needs` array:
- `test-e2e-cli`
- `test-e2e-tui`
- `build-electron`

Remove the Electron artifact download/upload steps from the `release` job.

Similarly update `dev-release` job's `needs` array.

- [ ] **Step 2: Update release.config.mjs — remove Electron assets**

Remove the `assets` array from `@semantic-release/github` plugin config (no more DMG/EXE/AppImage uploads).

- [ ] **Step 3: Update build scripts in ci.yml**

Change `pnpm build:release` → `pnpm build` where applicable (no CLI build needed).
Verify test commands reference the correct scripts.

- [ ] **Step 4: Commit CI updates**

```bash
git add .github/workflows/ci.yml release.config.mjs
git commit -m "ci(ci): remove cli, tui, and electron jobs from pipeline"
```

---

### Task 14: Update Docker & Remaining Configs

**Files:**
- Modify: `Dockerfile`
- Modify: `commitlint.config.mjs` (update scopes)
- Modify: `.claude/rules/commit-conventions.md` (update scopes)

- [ ] **Step 1: Rewrite Dockerfile for Next.js standalone**

```dockerfile
FROM node:22-alpine AS deps
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/core/package.json packages/core/
COPY src/presentation/web/package.json src/presentation/web/
RUN corepack enable && pnpm install --frozen-lockfile

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/core/node_modules ./packages/core/node_modules
COPY . .
RUN corepack enable && pnpm generate && pnpm build:release
# Next.js standalone output
RUN cp -r src/presentation/web/.next/standalone ./standalone && \
    cp -r src/presentation/web/.next/static ./standalone/src/presentation/web/.next/static && \
    cp -r src/presentation/web/public ./standalone/src/presentation/web/public

FROM node:22-alpine AS runtime
RUN apk upgrade --no-cache
RUN addgroup -g 1001 -S app && adduser -S app -u 1001 -G app
WORKDIR /app
COPY --from=builder --chown=app:app /app/standalone ./
USER app
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node", "src/presentation/web/server.js"]
```

- [ ] **Step 2: Update commit scopes**

In `commitlint.config.mjs`, update `scopeEnum` to remove `cli`, `tui`, `specs`, `deployment`.

In `.claude/rules/commit-conventions.md`, update the scopes list to: `web, api, domain, agents, tsp, deps, config, dx, release, ci`.

- [ ] **Step 3: Commit config finalization**

```bash
git add Dockerfile commitlint.config.mjs .claude/rules/commit-conventions.md
git commit -m "chore(config): update dockerfile, commit scopes, and claude rules"
```

---

### Task 15: Update CLAUDE.md & Project Docs

**Files:**
- Modify: `CLAUDE.md`
- Create: `AGENTS.md`
- Create: `README.md`
- Create: `LESSONS.md`

- [ ] **Step 1: Rewrite CLAUDE.md for boilerplate**

Update:
- Project description → "Clean Architecture TypeScript monorepo with Next.js, TypeSpec, and AI integration"
- Commands table → remove CLI/TUI/Electron commands
- Architecture → note Web-only presentation
- Mandatory rules → remove spec-driven (or make generic), keep other 6
- Commit scopes → trimmed list
- Key docs → only docs that exist

- [ ] **Step 2: Create minimal AGENTS.md**

Document the `IAgentExecutorProvider` pattern, how to add new providers, and the agent-agnostic design principle.

- [ ] **Step 3: Create README.md**

Boilerplate usage guide: clone, rename `@myapp`, start building. Include quick start commands.

- [ ] **Step 4: Create empty LESSONS.md**

```markdown
# Lessons Learned

Record hard-won lessons here. Review at session start.

---
```

- [ ] **Step 5: Commit documentation**

```bash
git add CLAUDE.md AGENTS.md README.md LESSONS.md
git commit -m "docs(config): update project documentation for boilerplate"
```

---

## Phase 8: Validation

### Task 16: Full Validation Pass

- [ ] **Step 1: Run lint and format**

```bash
pnpm lint:fix 2>&1 | tee /tmp/lint.txt | tail -20
pnpm format 2>&1 | tee /tmp/format.txt | tail -20
```

- [ ] **Step 2: Run typecheck**

```bash
pnpm typecheck 2>&1 | tee /tmp/typecheck.txt | tail -20
```

- [ ] **Step 3: Run unit tests**

```bash
pnpm test:unit 2>&1 | tee /tmp/unit.txt | tail -20
```

- [ ] **Step 4: Run Storybook build**

```bash
pnpm build:storybook 2>&1 | tee /tmp/storybook.txt | tail -20
```

- [ ] **Step 5: Run full build**

```bash
pnpm build 2>&1 | tee /tmp/build.txt | tail -20
```

- [ ] **Step 6: Fix any failures, re-run until all green**

- [ ] **Step 7: Final commit if any fixes were needed**

```bash
git add -A
git commit -m "fix(config): resolve validation issues in boilerplate"
```
