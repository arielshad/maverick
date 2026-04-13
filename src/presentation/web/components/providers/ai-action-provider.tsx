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

export interface AIAction {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

interface AIActionState {
  register: (action: AIAction) => void;
  unregister: (name: string) => void;
  getActions: () => AIAction[];
}

const AIActionContext = createContext<AIActionState | null>(null);

export function AIActionProvider({ children }: { children: ReactNode }) {
  const actionsRef = useRef<Map<string, AIAction>>(new Map());
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);

  const register = useCallback((action: AIAction) => {
    actionsRef.current.set(action.name, action);
    forceUpdate();
  }, []);

  const unregister = useCallback((name: string) => {
    actionsRef.current.delete(name);
    forceUpdate();
  }, []);

  const getActions = useCallback(() => Array.from(actionsRef.current.values()), []);

  return (
    <AIActionContext.Provider value={{ register, unregister, getActions }}>
      {children}
    </AIActionContext.Provider>
  );
}

export function useAIAction(action: AIAction): void {
  const ctx = useContext(AIActionContext);
  if (!ctx) throw new Error('useAIAction must be used within AIActionProvider');

  const actionRef = useRef(action);
  actionRef.current = action;

  useEffect(() => {
    ctx.register(actionRef.current);
    return () => ctx.unregister(action.name);
  }, [ctx, action.name]);
}

export function useAIActions(): AIAction[] {
  const ctx = useContext(AIActionContext);
  if (!ctx) throw new Error('useAIActions must be used within AIActionProvider');
  return ctx.getActions();
}
