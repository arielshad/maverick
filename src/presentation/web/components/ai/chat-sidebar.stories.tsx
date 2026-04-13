import type { Meta, StoryObj } from '@storybook/react';
import { ChatSidebar } from './chat-sidebar';

const meta: Meta<typeof ChatSidebar> = {
  title: 'AI/ChatSidebar',
  component: ChatSidebar,
};
export default meta;

type Story = StoryObj<typeof ChatSidebar>;

export const Closed: Story = { args: { defaultOpen: false } };
export const Open: Story = { args: { defaultOpen: true } };
