import type { Meta, StoryObj } from '@storybook/react';
import { ChatMessage } from './chat-message';

const meta: Meta<typeof ChatMessage> = {
  title: 'AI/ChatMessage',
  component: ChatMessage,
};
export default meta;

type Story = StoryObj<typeof ChatMessage>;

export const UserMessage: Story = {
  args: { role: 'user', content: 'How do I create an item?' },
};
export const AssistantMessage: Story = {
  args: {
    role: 'assistant',
    content: 'You can create an item by clicking the "Create Item" button and filling in the form.',
  },
};
export const Streaming: Story = {
  args: { role: 'assistant', content: 'I am thinking about', isStreaming: true },
};
