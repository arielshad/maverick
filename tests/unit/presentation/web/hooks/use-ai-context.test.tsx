// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import {
  AIContextProvider,
  useAIContext,
  useAIContextValue,
} from '@/components/providers/ai-context-provider';
import type { ReactNode } from 'react';

const wrapper = ({ children }: { children: ReactNode }) => (
  <AIContextProvider>{children}</AIContextProvider>
);

describe('useAIContext', () => {
  it('should register and retrieve context', () => {
    const { result } = renderHook(
      () => {
        useAIContext('items', [{ id: '1', title: 'Test' }]);
        return useAIContextValue();
      },
      { wrapper }
    );

    expect(result.current.items).toEqual([{ id: '1', title: 'Test' }]);
  });
});
