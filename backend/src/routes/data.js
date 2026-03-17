import express from 'express';
import pool from '../db/database.js';

const router = express.Router();

// ============ TASKS ============
router.get('/tasks', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.json({ tasks: result.rows });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.post('/tasks', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { task_name } = req.body;
    
    const result = await pool.query(
      'INSERT INTO tasks (user_id, task_name) VALUES ($1, $2) RETURNING *',
      [userId, task_name]
    );
    res.json({ task: result.rows[0] });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

router.patch('/tasks/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { completed } = req.body;
    
    const result = await pool.query(
      'UPDATE tasks SET completed = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [completed, id, userId]
    );
    res.json({ task: result.rows[0] });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

router.delete('/tasks/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ============ EXPENSES ============
router.get('/expenses', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      'SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC, created_at DESC',
      [userId]
    );
    res.json({ expenses: result.rows });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

router.post('/expenses', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { amount, category, description, date } = req.body;
    
    const result = await pool.query(
      'INSERT INTO expenses (user_id, amount, category, description, date) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, amount, category, description, date || new Date().toISOString().split('T')[0]]
    );
    res.json({ expense: result.rows[0] });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

router.delete('/expenses/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    await pool.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

router.get('/expenses/summary', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      'SELECT category, SUM(amount) as total, COUNT(*) as count FROM expenses WHERE user_id = $1 GROUP BY category ORDER BY total DESC',
      [userId]
    );
    res.json({ summary: result.rows });
  } catch (error) {
    console.error('Get expense summary error:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// ============ NOTES ============
router.get('/notes', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      'SELECT * FROM notes WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.json({ notes: result.rows });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

router.post('/notes', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { content } = req.body;
    
    const result = await pool.query(
      'INSERT INTO notes (user_id, content) VALUES ($1, $2) RETURNING *',
      [userId, content]
    );
    res.json({ note: result.rows[0] });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

router.delete('/notes/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    
    await pool.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

// ============ DOCUMENTS ============
router.get('/documents', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      'SELECT DISTINCT filename, COUNT(*) as chunks, MIN(created_at) as uploaded_at FROM doc_chunks WHERE user_id = $1 GROUP BY filename ORDER BY uploaded_at DESC',
      [userId]
    );
    res.json({ documents: result.rows });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

router.delete('/documents/:filename', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { filename } = req.params;
    
    await pool.query(
      'DELETE FROM doc_chunks WHERE user_id = $1 AND filename = $2',
      [userId, decodeURIComponent(filename)]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// ============ RESEARCH HISTORY ============
router.get('/research', async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await pool.query(
      `SELECT DISTINCT ON (content) 
        id, content as query, created_at 
       FROM messages 
       WHERE user_id = $1 
         AND role = 'user' 
         AND (content ILIKE '%research%' OR content ILIKE '%what is%' OR content ILIKE '%latest%' OR content ILIKE '%news%')
       ORDER BY content, created_at DESC
       LIMIT 50`,
      [userId]
    );
    res.json({ research: result.rows });
  } catch (error) {
    console.error('Get research error:', error);
    res.status(500).json({ error: 'Failed to fetch research history' });
  }
});

export default router;
