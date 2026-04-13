'use server';

import { resolve } from '@/lib/server-container';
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

export async function updateItem(
  id: string,
  input: { title?: string; description?: string; status?: string }
) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.update(id, input);
}

export async function deleteItem(id: string) {
  const useCase = resolve<ItemUseCases>('ItemUseCases');
  return useCase.delete(id);
}
