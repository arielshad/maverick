import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ChatPanel } from './chat-panel';

const meta: Meta<typeof ChatPanel> = {
  title: 'AI/ChatPanel',
  component: ChatPanel,
  decorators: [
    (Story) => (
      <div style={{ height: '500px', width: '400px' }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ChatPanel>;

export const Default: Story = { args: { placeholder: 'Ask me anything...' } };
export const CustomPlaceholder: Story = { args: { placeholder: 'Search or ask a question...' } };
