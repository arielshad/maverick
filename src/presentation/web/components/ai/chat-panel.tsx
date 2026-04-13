'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect } from 'react';
import { ChatMessage } from './chat-message';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ChatPanelProps {
  endpoint?: string;
  placeholder?: string;
  systemPrompt?: string;
}

export function ChatPanel({
  endpoint = '/api/chat',
  placeholder = 'Ask me anything...',
  systemPrompt,
}: ChatPanelProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: endpoint,
    body: { systemPrompt },
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 && (
          <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
            Start a conversation...
          </div>
        )}
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role as 'user' | 'assistant'}
            content={msg.content}
            isStreaming={
              isLoading && msg.role === 'assistant'
                ? msg === messages[messages.length - 1]
                : undefined
            }
          />
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t p-4">
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder={placeholder}
          rows={1}
          className="min-h-[40px] resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent);
            }
          }}
        />
        <Button type="submit" disabled={isLoading || !input.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
