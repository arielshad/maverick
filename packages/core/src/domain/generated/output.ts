export type UUID = string;

/**
 * Base model providing identity and timestamp fields for all domain entities
 */
export type BaseEntity = {
  /**
   * Unique identifier for this entity (UUID v4 format)
   */
  id: UUID;
  /**
   * Timestamp when this entity was created (read-only, set by system)
   */
  createdAt: any;
  /**
   * Timestamp when this entity was last updated (read-only, set by system)
   */
  updatedAt: any;
};
export enum ItemStatus {
  draft = 'draft',
  active = 'active',
  archived = 'archived',
}

/**
 * Example domain entity demonstrating the full architecture stack
 */
export type Item = BaseEntity & {
  /**
   * Human-readable title
   */
  title: string;
  /**
   * Optional longer description
   */
  description?: string;
  /**
   * Current lifecycle status
   */
  status: ItemStatus;
};
