import { createMessage } from '../utils/groq.js';
import * as taskAgent from './taskAgent.js';
import * as expenseAgent from './expenseAgent.js';
import * as notesAgent from './notesAgent.js';
import * as ragAgent from './ragAgent.js';
import * as researchAgent from './researchAgent.js';

export async function routeMessage(message, userId, history = []) {
  try {
    const classifyResponse = await createMessage(
      [{ role: 'user', content: message }],
      {
        max_tokens: 50,
        system: `Classify the user message into ONE of these categories:
TASK - managing tasks (add, remove, complete, list tasks)
EXPENSE - tracking expenses (spent money, show expenses, budget)
NOTE - saving or retrieving notes
DOCUMENT - asking questions about uploaded documents/PDFs
RESEARCH - web search queries, asking about current events, general knowledge
GENERAL - casual conversation, greetings, other

Examples:
"add buy milk" → TASK
"I spent 500 on food" → EXPENSE
"save a note about meeting" → NOTE
"what does the contract say?" → DOCUMENT
"what is the latest AI news?" → RESEARCH
"hello" → GENERAL

Reply ONLY with the category name.`
      }
    );

    const intent = classifyResponse.content[0].text.trim().toUpperCase();
    console.log(`Intent classified as: ${intent}`);

    switch (intent) {
      case 'TASK':
        return await taskAgent.handle(message, userId);
      
      case 'EXPENSE':
        return await expenseAgent.handle(message, userId);
      
      case 'NOTE':
        return await notesAgent.handle(message, userId);
      
      case 'DOCUMENT':
        return await ragAgent.handle(message, userId);
      
      case 'RESEARCH':
        return await researchAgent.handle(message);
      
      case 'GENERAL':
      default:
        return await generalChat(message, history);
    }
  } catch (error) {
    console.error('Orchestrator error:', error);
    return `I encountered an error: ${error.message}`;
  }
}

async function generalChat(message, history) {
  const messages = [
    ...history.slice(-6),
    { role: 'user', content: message }
  ];

  const response = await createMessage(messages, {
    system: `You are a helpful personal assistant. You can help with:
- Task management (add, remove, complete tasks)
- Expense tracking (record and view expenses)
- Note taking (save and search notes)
- Document Q&A (answer questions about uploaded PDFs)
- Research (search the web for information)

Be friendly, concise, and helpful.`,
    max_tokens: 500
  });

  return response.content[0].text;
}
