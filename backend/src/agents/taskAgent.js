import { createMessage } from '../utils/groq.js';
import pool from '../db/database.js';

const TOOLS = [
  {
    name: 'add_task',
    description: 'Add a new task to the user\'s task list',
    input_schema: {
      type: 'object',
      properties: {
        task_name: { type: 'string', description: 'The task to add' },
        priority: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Task priority' }
      },
      required: ['task_name']
    }
  },
  {
    name: 'remove_task',
    description: 'Remove a task from the user\'s list',
    input_schema: {
      type: 'object',
      properties: {
        task_name: { type: 'string', description: 'The task to remove' }
      },
      required: ['task_name']
    }
  },
  {
    name: 'complete_task',
    description: 'Mark a task as completed',
    input_schema: {
      type: 'object',
      properties: {
        task_name: { type: 'string', description: 'The task to mark as complete' }
      },
      required: ['task_name']
    }
  },
  {
    name: 'list_tasks',
    description: 'Get all tasks for the user',
    input_schema: {
      type: 'object',
      properties: {
        filter: { type: 'string', enum: ['all', 'pending', 'completed'], description: 'Filter tasks by status' }
      }
    }
  }
];

export async function handle(message, userId) {
  const response = await createMessage(
    [{ role: 'user', content: message }],
    {
      tools: TOOLS,
      system: 'You are a task management assistant. Help users manage their tasks efficiently.'
    }
  );

  if (response.stop_reason === 'tool_use') {
    const toolUse = response.content.find(block => block.type === 'tool_use');
    
    if (!toolUse) {
      return 'I couldn\'t process that task request.';
    }

    let result;
    switch (toolUse.name) {
      case 'add_task':
        result = await addTask(userId, toolUse.input.task_name, toolUse.input.priority || 'medium');
        break;
      case 'remove_task':
        result = await removeTask(userId, toolUse.input.task_name);
        break;
      case 'complete_task':
        result = await completeTask(userId, toolUse.input.task_name);
        break;
      case 'list_tasks':
        result = await listTasks(userId, toolUse.input.filter || 'all');
        break;
      default:
        result = 'Unknown task operation.';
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
      { system: 'You are a task management assistant. Provide a friendly confirmation message.' }
    );

    return finalResponse.content[0].text;
  }

  return response.content[0].text;
}

async function addTask(userId, title, priority) {
  try {
    await pool.query('INSERT INTO tasks (user_id, title, priority) VALUES ($1, $2, $3)', [userId, title, priority]);
    return `✅ Added "${title}" to your tasks with ${priority} priority!`;
  } catch (error) {
    return `Error adding task: ${error.message}`;
  }
}

async function removeTask(userId, title) {
  try {
    const result = await pool.query('DELETE FROM tasks WHERE user_id = $1 AND title ILIKE $2 AND completed = false', [userId, `%${title}%`]);
    if (result.rowCount > 0) {
      return `🗑️ Removed "${title}" from your tasks`;
    }
    return `Task "${title}" not found`;
  } catch (error) {
    return `Error removing task: ${error.message}`;
  }
}

async function completeTask(userId, title) {
  try {
    const result = await pool.query('UPDATE tasks SET completed = true WHERE user_id = $1 AND title ILIKE $2 AND completed = false', [userId, `%${title}%`]);
    if (result.rowCount > 0) {
      return `✅ Marked "${title}" as completed!`;
    }
    return `Task "${title}" not found`;
  } catch (error) {
    return `Error completing task: ${error.message}`;
  }
}

async function listTasks(userId, filter) {
  try {
    let query = 'SELECT * FROM tasks WHERE user_id = $1';
    const params = [userId];
    
    if (filter === 'pending') {
      query += ' AND completed = false';
    } else if (filter === 'completed') {
      query += ' AND completed = true';
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    const tasks = result.rows;
    
    if (tasks.length === 0) {
      return 'No tasks found.';
    }
    
    return JSON.stringify(tasks.map(t => ({
      title: t.title,
      priority: t.priority,
      completed: t.completed,
      created: t.created_at
    })));
  } catch (error) {
    return `Error listing tasks: ${error.message}`;
  }
}
