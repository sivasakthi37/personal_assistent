import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export async function createMessage(messages, options = {}) {
  const formattedMessages = messages.map(msg => {
    if (msg.role === 'user') {
      return {
        role: 'user',
        content: msg.content
      };
    } else if (msg.role === 'assistant') {
      return {
        role: 'assistant',
        content: typeof msg.content === 'string' ? msg.content : msg.content[0]?.text || ''
      };
    }
    return msg;
  });

  if (options.system) {
    formattedMessages.unshift({
      role: 'system',
      content: options.system
    });
  }

  if (options.tools) {
    const groqTools = options.tools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.input_schema
      }
    }));

    const response = await groq.chat.completions.create({
      model: options.model || 'llama-3.3-70b-versatile',
      messages: formattedMessages,
      tools: groqTools,
      tool_choice: 'auto',
      max_tokens: options.max_tokens || 1000,
      temperature: 0.7
    });

    const message = response.choices[0].message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      return {
        content: [{
          type: 'tool_use',
          name: toolCall.function.name,
          id: toolCall.id,
          input: JSON.parse(toolCall.function.arguments)
        }],
        stop_reason: 'tool_use'
      };
    }

    return {
      content: [{ type: 'text', text: message.content || '' }],
      stop_reason: 'end_turn'
    };
  }

  const response = await groq.chat.completions.create({
    model: options.model || 'llama-3.3-70b-versatile',
    messages: formattedMessages,
    max_tokens: options.max_tokens || 1000,
    temperature: 0.7
  });

  return {
    content: [{ type: 'text', text: response.choices[0].message.content || '' }],
    stop_reason: 'stop'
  };
}

export default groq;
