import Anthropic from '@anthropic-ai/sdk';


console.log('ANTHROPIC_API_KEY:', process.env.ANTHROPIC_API_KEY);
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function createMessage(messages, options = {}) {
  const response = await client.messages.create({
    model: options.model || 'claude-haiku-4-5-20251001',
    max_tokens: options.max_tokens || 1000,
    system: options.system,
    tools: options.tools,
    messages: messages,
  });

  return response;
}

export default client;

