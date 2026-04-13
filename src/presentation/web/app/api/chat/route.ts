import { streamText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';

const providers = {
  anthropic: () => anthropic('claude-sonnet-4-20250514'),
  openai: () => openai('gpt-4o'),
} as const;

export async function POST(req: Request) {
  const { messages, systemPrompt } = await req.json();

  const providerName = (process.env.AI_PROVIDER ?? 'anthropic') as keyof typeof providers;
  const model = providers[providerName]();

  const result = streamText({
    model,
    system: systemPrompt ?? 'You are a helpful assistant.',
    messages,
  });

  return result.toDataStreamResponse();
}
