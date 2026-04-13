'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from 'react';

type AIContextMap = Record<string, unknown>;

interface AIContextState {
  map: AIContextMap;
  register: (key: string, value: unknown) => void;
  unregister: (key: string) => void;
}

const AIContext = createContext<AIContextState | null>(null);

export function AIContextProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<AIContextMap>({});

  const register = useCallback((key: string, value: unknown) => {
    setMap((prev) => ({ ...prev, [key]: value }));
  }, []);

  const unregister = useCallback((key: string) => {
    setMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  return <AIContext.Provider value={{ map, register, unregister }}>{children}</AIContext.Provider>;
}

export function useAIContext(key: string, value: unknown): void {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContext must be used within AIContextProvider');

  // Keep value in a ref so the effect doesn't re-run when callers pass
  // inline arrays/objects (which would be a new reference every render).
  const valueRef = useRef(value);
  valueRef.current = value;

  const { register, unregister } = ctx;

  useEffect(() => {
    register(key, valueRef.current);
    return () => unregister(key);
  }, [register, unregister, key]);
}

export function useAIContextValue(): AIContextMap {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContextValue must be used within AIContextProvider');
  return ctx.map;
}
