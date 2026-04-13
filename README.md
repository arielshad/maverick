# MyApp Boilerplate

Clean Architecture TypeScript monorepo with Next.js, TypeSpec, and AI integration.

## Quick Start

```bash
# Clone and install
pnpm install

# Generate types from TypeSpec
pnpm generate

# Start dev server
pnpm dev:web

# Run tests
pnpm test

# Run Storybook
pnpm dev:storybook
```

## Architecture

Clean Architecture with four layers:

- **Domain** (`packages/core/src/domain/`) — TypeSpec-generated types, no external deps
- **Application** (`packages/core/src/application/`) — Use cases and port interfaces
- **Infrastructure** (`packages/core/src/infrastructure/`) — SQLite, DI container, agent implementations
- **Presentation** (`src/presentation/web/`) — Next.js web application

## Customizing

1. Rename `@myapp` to your package name across `package.json` files
2. Modify TypeSpec models in `tsp/` and run `pnpm generate`
3. Add use cases, repositories, and web pages following the `Item` example
4. Configure AI provider via `AI_PROVIDER` env var (`anthropic` or `openai`)

## Scripts

| Command              | Purpose                        |
| -------------------- | ------------------------------ |
| `pnpm dev:web`       | Start Next.js dev server       |
| `pnpm dev:storybook` | Start Storybook                |
| `pnpm build`         | Build for production           |
| `pnpm test`          | Run all tests                  |
| `pnpm generate`      | Generate types from TypeSpec   |
| `pnpm validate`      | Lint + format + typecheck      |
