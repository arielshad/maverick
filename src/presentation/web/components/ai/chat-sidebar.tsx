'use client';

import { useState } from 'react';
import { ChatPanel } from './chat-panel';
import { cn } from '@/lib/utils';

interface ChatSidebarProps {
  defaultOpen?: boolean;
  endpoint?: string;
  systemPrompt?: string;
}

export function ChatSidebar({ defaultOpen = false, endpoint, systemPrompt }: ChatSidebarProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="bg-primary text-primary-foreground hover:bg-primary/90 fixed right-4 bottom-4 z-50 rounded-full p-3 shadow-lg"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? '\u2715' : '\u{1F4AC}'}
      </button>
      <div
        className={cn(
          'bg-background fixed right-4 bottom-20 z-40 flex h-[500px] w-[380px] flex-col rounded-lg border shadow-xl transition-all',
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-medium">AI Assistant</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <ChatPanel endpoint={endpoint} systemPrompt={systemPrompt} />
        </div>
      </div>
    </>
  );
}
