import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export async function createMessage(messages, options = {}) {
  const formattedMessages = messages.map(msg => {
    if (msg.role === 'user') {
      if (typeof msg.content === 'string') {
        return {
          role: 'user',
          content: msg.content
        };
      } else if (Array.isArray(msg.content)) {
        const toolResult = msg.content.find(item => item.type === 'tool_result');
        if (toolResult) {
          return {
            role: 'user',
            content: toolResult.content
          };
        }
        return {
          role: 'user',
          content: msg.content[0]?.text || JSON.stringify(msg.content)
        };
      }
      return {
        role: 'user',
        content: msg.content
      };
    } else if (msg.role === 'assistant') {
      if (typeof msg.content === 'string') {
        return {
          role: 'assistant',
          content: msg.content
        };
      } else if (Array.isArray(msg.content)) {
        const textContent = msg.content.find(item => item.type === 'text');
        if (textContent) {
          return {
            role: 'assistant',
            content: textContent.text
          };
        }
        return {
          role: 'assistant',
          content: 'Processing...'
        };
      }
      return {
        role: 'assistant',
        content: msg.content[0]?.text || ''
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
      temperature: 0.5
    });

    const message = response.choices[0].message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      let parsedArgs;
      
      try {
        parsedArgs = JSON.parse(toolCall.function.arguments);
      } catch (error) {
        console.error('Failed to parse tool arguments:', toolCall.function.arguments);
        return {
          content: [{ type: 'text', text: 'I encountered an error processing your request. Please try rephrasing.' }],
          stop_reason: 'end_turn'
        };
      }
      
      return {
        content: [{
          type: 'tool_use',
          name: toolCall.function.name,
          id: toolCall.id,
          input: parsedArgs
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
