'use client';

import { cn } from '@/lib/utils';

export interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function ChatMessage({ role, content, isStreaming }: ChatMessageProps) {
  return (
    <div className={cn('flex gap-3 px-4 py-3', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-2 text-sm',
          role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
      >
        <div className="whitespace-pre-wrap">{content}</div>
        {isStreaming ? (
          <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-current" />
        ) : null}
      </div>
    </div>
  );
}
