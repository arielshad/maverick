'use client';

import { useEffect, useState, useCallback } from 'react';
import type { Item } from '@/domain/generated/output';
import { ItemTable } from '@/components/items/item-table';
import { ItemForm } from '@/components/items/item-form';
import { createItem, listItems, deleteItem } from '@/app/actions/items';
import { ChatSidebar } from '@/components/ai';

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);

  const refresh = useCallback(async () => {
    const data = await listItems();
    setItems(data);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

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
      <ChatSidebar systemPrompt="You are a helpful assistant that can answer questions about items." />
    </div>
  );
}
