import type { Meta, StoryObj } from '@storybook/react';
import { ItemStatus } from '@/domain/generated/output';
import { ItemTable } from './item-table';

const meta: Meta<typeof ItemTable> = {
  title: 'Features/Items/ItemTable',
  component: ItemTable,
};
export default meta;

type Story = StoryObj<typeof ItemTable>;

const mockItems = [
  {
    id: '1',
    title: 'First Item',
    status: ItemStatus.active,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'Second Item',
    description: 'With description',
    status: ItemStatus.draft,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    title: 'Archived Item',
    status: ItemStatus.archived,
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
];

export const Default: Story = { args: { items: mockItems } };
export const Empty: Story = { args: { items: [] } };
export const WithCallbacks: Story = {
  args: {
    items: mockItems,
    onSelect: () => undefined,
    onDelete: () => undefined,
  },
};
