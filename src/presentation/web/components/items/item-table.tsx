'use client';

import type { Item } from '@/domain/generated/output';
import { Badge } from '@/components/ui/badge';

interface ItemTableProps {
  items: Item[];
  onSelect?: (item: Item) => void;
  onDelete?: (id: string) => void;
}

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  draft: 'outline',
  active: 'default',
  archived: 'secondary',
};

export function ItemTable({ items, onSelect, onDelete }: ItemTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center rounded-lg border border-dashed p-12">
        <p>No items yet. Create one to get started.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <table className="w-full">
        <thead>
          <tr className="bg-muted/50 border-b">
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
              className="hover:bg-muted/50 cursor-pointer border-b transition-colors"
              onClick={() => onSelect?.(item)}
            >
              <td className="px-4 py-3 text-sm">{item.title}</td>
              <td className="px-4 py-3">
                <Badge variant={statusVariant[item.status] ?? 'outline'}>{item.status}</Badge>
              </td>
              <td className="text-muted-foreground px-4 py-3 text-sm">
                {new Date(item.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(item.id);
                  }}
                  className="text-destructive text-sm hover:underline"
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
