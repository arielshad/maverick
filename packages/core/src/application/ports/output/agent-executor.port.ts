export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

export interface AgentExecutionOptions {
  model?: string;
  systemPrompt?: string;
  tools?: AgentTool[];
  context?: Record<string, unknown>;
}

export interface IAgentExecutorProvider {
  execute(options: AgentExecutionOptions): Promise<ReadableStream>;
}
