/**
 * Base Entity Template
 *
 * Provides the foundational model that all domain entities should extend.
 * Establishes consistent patterns for identity management and timestamps.
 *
 * @module common/base
 */
import "./scalars.tsp";

@doc("Base model providing identity and timestamp fields for all domain entities")
model BaseEntity {
  @doc("Unique identifier for this entity (UUID v4 format)")
  id: UUID;

  @doc("Timestamp when this entity was created (read-only, set by system)")
  @visibility("read")
  createdAt: utcDateTime;

  @doc("Timestamp when this entity was last updated (read-only, set by system)")
  @visibility("read")
  updatedAt: utcDateTime;
}
