import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

export async function createMessage(messages, options = {}) {
  const model = genAI.getGenerativeModel({ 
    model: options.model || 'gemini-2.0-flash',
    systemInstruction: options.system
  });

  let conversationHistory = [];
  for (const msg of messages) {
    if (msg.role === 'user') {
      conversationHistory.push({
        role: 'user',
        parts: [{ text: msg.content }]
      });
    } else if (msg.role === 'assistant') {
      conversationHistory.push({
        role: 'model',
        parts: [{ text: typeof msg.content === 'string' ? msg.content : msg.content[0]?.text || '' }]
      });
    }
  }

  const lastUserMessage = conversationHistory[conversationHistory.length - 1];
  const history = conversationHistory.slice(0, -1);

  const chat = model.startChat({
    history: history,
    generationConfig: {
      maxOutputTokens: options.max_tokens || 1000,
      temperature: 0.7,
    },
  });

  if (options.tools) {
    const geminiTools = convertToGeminiTools(options.tools);
    const result = await model.generateContent({
      contents: conversationHistory,
      tools: geminiTools,
      generationConfig: {
        maxOutputTokens: options.max_tokens || 1000,
      }
    });

    const response = result.response;
    const functionCalls = response.functionCalls();

    if (functionCalls && functionCalls.length > 0) {
      return {
        content: [{ 
          type: 'tool_use', 
          name: functionCalls[0].name,
          id: 'tool_' + Date.now(),
          input: functionCalls[0].args 
        }],
        stop_reason: 'tool_use'
      };
    }

    return {
      content: [{ type: 'text', text: response.text() }],
      stop_reason: 'end_turn'
    };
  }

  const result = await chat.sendMessage(lastUserMessage.parts[0].text);
  const response = result.response;
  
  return {
    content: [{ type: 'text', text: response.text() }],
    stop_reason: 'end_turn'
  };
}

function convertToGeminiTools(anthropicTools) {
  return [{
    functionDeclarations: anthropicTools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.input_schema
    }))
  }];
}

export default genAI;
