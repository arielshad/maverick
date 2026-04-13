import type { Meta, StoryObj } from '@storybook/react';
import { ItemForm } from './item-form';

const meta: Meta<typeof ItemForm> = {
  title: 'Features/Items/ItemForm',
  component: ItemForm,
};
export default meta;

type Story = StoryObj<typeof ItemForm>;

export const Default: Story = {
  args: { onSubmit: async () => undefined },
};
