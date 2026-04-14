# Domain Models (TypeSpec)

This boilerplate uses [TypeSpec](https://typespec.io/) to define its domain
models as the single source of truth. TypeSpec compiles to TypeScript types
(consumed by the `core` package), JSON Schema, and OpenAPI.

## Quick Start

```bash
# From project root
pnpm install
pnpm tsp:compile    # Compile TypeSpec (emits to apis/ and generated types)
pnpm tsp:format     # Format .tsp files
pnpm tsp:watch      # Watch mode
pnpm generate       # Regenerate TypeScript output under packages/core
```

## Directory Structure

```
tsp/
├── main.tsp                  # Entry point (imports all models)
├── README.md                 # This file
├── common/
│   ├── scalars.tsp           # Shared scalar types (UUID, etc.)
│   └── base.tsp              # BaseEntity, SoftDeletableEntity, AuditableEntity
└── domain/
    └── entities/
        └── item.tsp          # Example entity — replace with your own models
```

## Base Entity Templates

All entities should extend one of these base templates:

```typespec
model BaseEntity {
  id: UUID;
  createdAt: utcDateTime;
  updatedAt: utcDateTime;
}

model SoftDeletableEntity extends BaseEntity {
  deletedAt?: utcDateTime;
}

model AuditableEntity extends BaseEntity {
  createdBy?: UUID;
  updatedBy?: UUID;
}
```

## Generated Output

Compiled artifacts land in:

- `packages/core/src/domain/generated/output.ts` — TypeScript types consumed by
  the core package. **Never edit this file by hand.**
- `apis/openapi/` — OpenAPI 3.x specs
- `apis/json-schema/` — JSON Schema definitions

Configuration is in `tspconfig.yaml` at the project root.

## Adding a New Model

1. Create a new `.tsp` file under the appropriate directory (e.g.
   `tsp/domain/entities/my-entity.tsp`).
2. Extend the appropriate base template (`BaseEntity`, etc.).
3. Add `@doc` decorators to the model and every property.
4. Import it from `main.tsp` (directly or via an `index.tsp`).
5. Run `pnpm tsp:compile` to regenerate output.
6. Consume the generated type from `@myapp/core/domain/generated`.
