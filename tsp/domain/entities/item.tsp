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
