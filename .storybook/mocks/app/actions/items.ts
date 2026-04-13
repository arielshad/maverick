import { ItemStatus } from '../../../../packages/core/src/domain/generated/output';

export async function createItem() {
  return {
    id: '1',
    title: 'Mock',
    status: ItemStatus.draft,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
export async function listItems() {
  return [];
}
export async function getItem() {
  return null;
}
export async function updateItem() {
  return undefined;
}
export async function deleteItem() {
  return undefined;
}
