import { createMessage } from '../utils/groq.js';
import pool from '../db/database.js';

const TOOLS = [
  {
    name: 'add_expense',
    description: 'Add a new expense record',
    input_schema: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Amount spent' },
        category: { type: 'string', description: 'Expense category (e.g., food, transport, entertainment)' },
        description: { type: 'string', description: 'Optional description of the expense' },
        date: { type: 'string', description: 'Date of expense (YYYY-MM-DD format), defaults to today' }
      },
      required: ['amount', 'category']
    }
  },
  {
    name: 'list_expenses',
    description: 'Get expenses for a time period',
    input_schema: {
      type: 'object',
      properties: {
        period: { type: 'string', enum: ['today', 'week', 'month', 'all'], description: 'Time period to filter' },
        category: { type: 'string', description: 'Optional category filter' }
      }
    }
  },
  {
    name: 'get_expense_summary',
    description: 'Get summary statistics of expenses',
    input_schema: {
      type: 'object',
      properties: {
        period: { type: 'string', enum: ['week', 'month', 'year'], description: 'Time period for summary' }
      }
    }
  }
];

export async function handle(message, userId) {
  const response = await createMessage(
    [{ role: 'user', content: message }],
    {
      tools: TOOLS,
      system: 'You are an expense tracking assistant. Help users track and analyze their spending.'
    }
  );

  if (response.stop_reason === 'tool_use') {
    const toolUse = response.content.find(block => block.type === 'tool_use');
    
    if (!toolUse) {
      return 'I couldn\'t process that expense request.';
    }

    let result;
    switch (toolUse.name) {
      case 'add_expense':
        result = await addExpense(userId, toolUse.input);
        break;
      case 'list_expenses':
        result = await listExpenses(userId, toolUse.input.period || 'all', toolUse.input.category);
        break;
      case 'get_expense_summary':
        result = await getExpenseSummary(userId, toolUse.input.period || 'month');
        break;
      default:
        result = 'Unknown expense operation.';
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
      { system: 'You are an expense tracking assistant. Provide a friendly confirmation with insights.' }
    );

    return finalResponse.content[0].text;
  }

  return response.content[0].text;
}

async function addExpense(userId, { amount, category, description, date }) {
  try {
    const expenseDate = date || new Date().toISOString().split('T')[0];
    await pool.query(
      'INSERT INTO expenses (user_id, amount, category, description, date) VALUES ($1, $2, $3, $4, $5)',
      [userId, amount, category, description || null, expenseDate]
    );
    
    return `💸 Added expense: ₹${amount} for ${category}${description ? ` (${description})` : ''}`;
  } catch (error) {
    return `Error adding expense: ${error.message}`;
  }
}

async function listExpenses(userId, period, category) {
  try {
    let query = 'SELECT * FROM expenses WHERE user_id = $1';
    const params = [userId];
    let paramCount = 1;
    
    const now = new Date();
    if (period === 'today') {
      paramCount++;
      query += ` AND date = $${paramCount}`;
      params.push(now.toISOString().split('T')[0]);
    } else if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      paramCount++;
      query += ` AND date >= $${paramCount}`;
      params.push(weekAgo.toISOString().split('T')[0]);
    } else if (period === 'month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
      paramCount++;
      query += ` AND date >= $${paramCount}`;
      params.push(monthAgo.toISOString().split('T')[0]);
    }
    
    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }
    
    query += ' ORDER BY date DESC';
    
    const result = await pool.query(query, params);
    const expenses = result.rows;
    
    if (expenses.length === 0) {
      return 'No expenses found for this period.';
    }
    
    return JSON.stringify(expenses);
  } catch (error) {
    return `Error listing expenses: ${error.message}`;
  }
}

async function getExpenseSummary(userId, period) {
  try {
    const now = new Date();
    let startDate;
    
    if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'year') {
      startDate = new Date(now.getFullYear(), 0, 1);
    }
    
    const totalResult = await pool.query(
      'SELECT SUM(amount) as total FROM expenses WHERE user_id = $1 AND date >= $2',
      [userId, startDate.toISOString().split('T')[0]]
    );
    
    const byCategoryResult = await pool.query(
      'SELECT category, SUM(amount) as total, COUNT(*) as count FROM expenses WHERE user_id = $1 AND date >= $2 GROUP BY category ORDER BY total DESC',
      [userId, startDate.toISOString().split('T')[0]]
    );
    
    return JSON.stringify({
      period,
      total: totalResult.rows[0].total || 0,
      categories: byCategoryResult.rows
    });
  } catch (error) {
    return `Error getting summary: ${error.message}`;
  }
}
