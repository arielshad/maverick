'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';

type AIContextMap = Record<string, unknown>;

interface AIContextState {
  register: (key: string, value: unknown) => void;
  unregister: (key: string) => void;
  getContext: () => AIContextMap;
}

const AIContext = createContext<AIContextState | null>(null);

export function AIContextProvider({ children }: { children: ReactNode }) {
  const contextRef = useRef<AIContextMap>({});
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);

  const register = useCallback((key: string, value: unknown) => {
    contextRef.current[key] = value;
    forceUpdate();
  }, []);

  const unregister = useCallback((key: string) => {
    delete contextRef.current[key];
    forceUpdate();
  }, []);

  const getContext = useCallback(() => ({ ...contextRef.current }), []);

  return (
    <AIContext.Provider value={{ register, unregister, getContext }}>{children}</AIContext.Provider>
  );
}

export function useAIContext(key: string, value: unknown): void {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContext must be used within AIContextProvider');

  useEffect(() => {
    ctx.register(key, value);
    return () => ctx.unregister(key);
  }, [ctx, key, value]);
}

export function useAIContextValue(): AIContextMap {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error('useAIContextValue must be used within AIContextProvider');
  return ctx.getContext();
}
