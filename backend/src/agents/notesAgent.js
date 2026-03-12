import { createMessage } from '../utils/groq.js';
import pool from '../db/database.js';

const TOOLS = [
  {
    name: 'save_note',
    description: 'Save a new note',
    input_schema: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'The note content to save' }
      },
      required: ['content']
    }
  },
  {
    name: 'list_notes',
    description: 'Get all notes for the user',
    input_schema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Maximum number of notes to return' }
      }
    }
  },
  {
    name: 'search_notes',
    description: 'Search notes by keyword',
    input_schema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Keyword to search for in notes' }
      },
      required: ['keyword']
    }
  }
];

export async function handle(message, userId) {
  const response = await createMessage(
    [{ role: 'user', content: message }],
    {
      tools: TOOLS,
      system: 'You are a note-taking assistant. Help users save and retrieve their notes.'
    }
  );

  if (response.stop_reason === 'tool_use') {
    const toolUse = response.content.find(block => block.type === 'tool_use');
    
    if (!toolUse) {
      return 'I couldn\'t process that note request.';
    }

    let result;
    switch (toolUse.name) {
      case 'save_note':
        result = await saveNote(userId, toolUse.input.content);
        break;
      case 'list_notes':
        result = await listNotes(userId, toolUse.input.limit || 10);
        break;
      case 'search_notes':
        result = await searchNotes(userId, toolUse.input.keyword);
        break;
      default:
        result = 'Unknown note operation.';
    }

    const finalResponse = await createMessage(
      [
        { role: 'user', content: message },
        { role: 'assistant', content: response.content },
        {
          role: 'user',
          content: [
            {
              type: 'tool_result',
              tool_use_id: toolUse.id,
              content: result
            }
          ]
        }
      ],
      { system: 'You are a note-taking assistant. Provide a friendly confirmation.' }
    );

    return finalResponse.content[0].text;
  }

  return response.content[0].text;
}

async function saveNote(userId, content) {
  try {
    await pool.query('INSERT INTO notes (user_id, content) VALUES ($1, $2)', [userId, content]);
    return `📝 Note saved successfully!`;
  } catch (error) {
    return `Error saving note: ${error.message}`;
  }
}

async function listNotes(userId, limit) {
  try {
    const result = await pool.query(
      'SELECT * FROM notes WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [userId, limit]
    );
    const notes = result.rows;
    
    if (notes.length === 0) {
      return 'No notes found.';
    }
    
    return JSON.stringify(notes.map(n => ({
      content: n.content,
      created: n.created_at
    })));
  } catch (error) {
    return `Error listing notes: ${error.message}`;
  }
}

async function searchNotes(userId, keyword) {
  try {
    const result = await pool.query(
      'SELECT * FROM notes WHERE user_id = $1 AND content ILIKE $2 ORDER BY created_at DESC',
      [userId, `%${keyword}%`]
    );
    const notes = result.rows;
    
    if (notes.length === 0) {
      return `No notes found matching "${keyword}".`;
    }
    
    return JSON.stringify(notes.map(n => ({
      content: n.content,
      created: n.created_at
    })));
  } catch (error) {
    return `Error searching notes: ${error.message}`;
  }
}
