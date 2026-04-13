'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRef, type ReactNode } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const queryClientRef = useRef<QueryClient | null>(null);
  queryClientRef.current ??= new QueryClient({
    defaultOptions: {
      queries: { staleTime: 1000, refetchOnWindowFocus: false },
    },
  });

  return <QueryClientProvider client={queryClientRef.current}>{children}</QueryClientProvider>;
}
