import express from 'express';
import { routeMessage } from '../agents/orchestrator.js';
import pool from '../db/database.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.userId;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    await pool.query(
      'INSERT INTO messages (user_id, role, content) VALUES ($1, $2, $3)',
      [userId, 'user', message]
    );

    const historyResult = await pool.query(
      'SELECT role, content FROM messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId]
    );
    const history = historyResult.rows.reverse();

    const response = await routeMessage(message, userId, history);

    await pool.query(
      'INSERT INTO messages (user_id, role, content) VALUES ($1, $2, $3)',
      [userId, 'assistant', response]
    );

    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = parseInt(req.query.limit) || 50;

    const result = await pool.query(
      'SELECT role, content, created_at FROM messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [userId, limit]
    );
    const messages = result.rows.reverse();

    res.json({ messages });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
