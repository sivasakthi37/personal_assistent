import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { runMigrations } from './db/migrations.js';
import { alterTables } from './db/alterTables.js';
import { authenticateToken } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import uploadRoutes from './routes/upload.js';
import dataRoutes from './routes/data.js';

dotenv.config();

await runMigrations();
await alterTables();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: '🧠 Personal AI Assistant API',
    version: '1.0.0',
    endpoints: {
      auth: '/auth/register, /auth/login',
      chat: '/chat (protected)',
      upload: '/upload (protected)'
    }
  });
});

app.use('/auth', authRoutes);
app.use('/chat', authenticateToken, chatRoutes);
app.use('/upload', authenticateToken, uploadRoutes);
app.use('/data', authenticateToken, dataRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`🐘 Database: ${process.env.DATABASE_URL ? 'PostgreSQL ✅ Connected' : '❌ Missing DATABASE_URL'}`);
  console.log(`🔑 JWT Secret: ${process.env.JWT_SECRET ? '✅ Set' : '❌ Missing'}`);
  console.log(`🤖 Groq API: ${process.env.GROQ_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`🔍 Brave API: ${process.env.BRAVE_API_KEY ? '✅ Set' : '⚠️  Optional'}\n`);
});
