# AGENTS.md

## Agent-Agnostic Design

All AI agent interactions go through the `IAgentExecutorProvider` interface. No component may hardcode a specific AI provider (Claude, OpenAI, etc.).

### Architecture

```
Application Layer                     Infrastructure Layer
+---------------------+              +--------------------------+
| IAgentExecutorProvider| <--------- | VercelAIAgentExecutor    |
| (port interface)     |              | (or any implementation)  |
+---------------------+              +--------------------------+
```

### Adding a New Agent Provider

1. Create a class implementing `IAgentExecutorProvider` in `packages/core/src/infrastructure/services/agents/`
2. Register it in the DI container (`packages/core/src/infrastructure/di/container.ts`)
3. The provider selection is driven by environment config, not hardcoded

### Interface

```typescript
interface IAgentExecutorProvider {
  execute(options: AgentExecutionOptions): Promise<ReadableStream>;
}
```

### Chat Integration

The web layer uses Vercel AI SDK (`ai` package) for streaming chat. The API route at `src/presentation/web/app/api/chat/route.ts` handles provider selection via the `AI_PROVIDER` environment variable.

Supported values: `anthropic` | `openai`
