# Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` and add your API keys and database URL:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ANTHROPIC_API_KEY=your-anthropic-api-key-here
BRAVE_API_KEY=your-brave-search-api-key-here  # Optional
NODE_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/personal_assistant
```

**Note:** The project uses PostgreSQL (not SQLite). You can use:
- Local PostgreSQL installation
- Supabase (free tier with PostgreSQL)
- Any other PostgreSQL hosting service

### Getting API Keys

**Anthropic API Key (Required):**
1. Visit https://console.anthropic.com/
2. Sign up for an account
3. Go to API Keys section
4. Create a new API key
5. Copy and paste into `.env`

**Brave Search API Key (Optional - for Research Agent):**
1. Visit https://brave.com/search/api/
2. Sign up for free tier (2000 calls/month)
3. Get your API key
4. Copy and paste into `.env`

5. Start the backend server:
```bash
npm run dev
```

The backend will run on http://localhost:3000

## Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` if needed (default is fine for local development):
```env
VITE_API_URL=http://localhost:3000
```

5. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on http://localhost:5173

## Creating PWA Icons

You need to create two icon files in `frontend/public/icons/`:

- `icon-192.png` (192x192 pixels)
- `icon-512.png` (512x512 pixels)

You can use any image editor or online tools like:
- https://realfavicongenerator.net/
- https://www.favicon-generator.org/

Or create simple icons using this command (requires ImageMagick):
```bash
mkdir -p frontend/public/icons
# Create a simple gradient icon
convert -size 512x512 gradient:blue-purple -gravity center -pointsize 200 -fill white -annotate +0+0 "AI" frontend/public/icons/icon-512.png
convert frontend/public/icons/icon-512.png -resize 192x192 frontend/public/icons/icon-192.png
```

## Testing the Application

1. Make sure both backend and frontend are running
2. Open http://localhost:5173 in your browser
3. Register a new account
4. Start chatting with your AI assistant!

### Test Commands

Try these commands to test different features:

**Tasks:**
- "Add buy milk to my tasks"
- "Show my tasks"
- "Complete buy milk"
- "Remove buy milk"

**Expenses:**
- "I spent 500 rupees on food today"
- "Show my expenses this month"
- "What did I spend on food?"

**Notes:**
- "Save a note: meeting with team at 3pm"
- "Show all my notes"
- "Search notes for meeting"

**Documents (RAG):**
1. Upload a PDF using the upload button
2. Ask questions like "What does the document say about X?"

**Research:**
- "What is the latest news about AI?"
- "Tell me about quantum computing"

## Building for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## Deployment

### Backend (Render.com)
1. Push code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect your repository
5. Set environment variables
6. Deploy

### Frontend (Vercel)
1. Push code to GitHub
2. Go to https://vercel.com
3. Import your repository
4. Set `VITE_API_URL` to your backend URL
5. Deploy

## Troubleshooting

**Backend won't start:**
- Check if port 3000 is already in use
- Verify `.env` file exists and has valid values
- Check Node.js version (18+ required)

**Frontend won't start:**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check if port 5173 is available

**Can't connect to backend:**
- Verify backend is running on port 3000
- Check CORS settings if accessing from different domain
- Verify `VITE_API_URL` in frontend `.env`

**PWA not installing:**
- PWA requires HTTPS (works on localhost for development)
- Check browser console for service worker errors
- Verify manifest.json is accessible

**Embeddings taking too long:**
- First time loading the embedding model takes 1-2 minutes
- Model is cached after first load
- Consider using smaller PDFs for testing

## Features Checklist

- [x] User authentication (register/login)
- [x] Natural language chat interface
- [x] Task management with tool calling
- [x] Expense tracking with tool calling
- [x] Note taking with tool calling
- [x] PDF document Q&A (RAG)
- [x] Web research agent (3-agent chain)
- [x] PWA configuration
- [x] Offline support with IndexedDB
- [x] Responsive UI with Tailwind CSS

## Next Steps

1. Add more specialist agents (calendar, reminders, etc.)
2. Implement push notifications
3. Add data export functionality
4. Create dashboard with charts (Recharts)
5. Add voice input/output
6. Implement multi-user collaboration
