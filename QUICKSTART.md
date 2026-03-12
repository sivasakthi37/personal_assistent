# Quick Start Guide

Get your Personal AI Assistant running in 5 minutes!

## Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

## Step 2: Configure Environment

### Backend Configuration
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and add your credentials:
```env
ANTHROPIC_API_KEY=your-key-here
DATABASE_URL=postgresql://user:password@host:5432/database
```

**Get your API key:** https://console.anthropic.com/

**Database Options:**
- Use Supabase (free): https://supabase.com/
- Install PostgreSQL locally
- Use any PostgreSQL hosting service

### Frontend Configuration
```bash
cd frontend
cp .env.example .env
```

(Default settings work for local development)

## Step 3: Create Icons

Choose one method:

**Option A - Simple placeholders (fastest):**
```bash
# From project root
chmod +x scripts/create-simple-icons.sh
./scripts/create-simple-icons.sh
```

**Option B - Use online tool:**
1. Visit https://realfavicongenerator.net/
2. Upload any image
3. Download icons
4. Save as `frontend/public/icons/icon-192.png` and `icon-512.png`

**Option C - Skip for now:**
The app will work without icons, but won't be installable as PWA.

## Step 4: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 5: Open and Test

1. Open http://localhost:5173
2. Register a new account
3. Start chatting!

### Try These Commands:

```
"Add buy milk to my tasks"
"I spent 500 on food today"
"Save a note: meeting at 3pm"
"Show my tasks"
```

## Install as PWA (Optional)

1. Open the app in Chrome
2. Click the install icon in the address bar
3. App will install on your device!

## Troubleshooting

**Backend won't start?**
- Check if you added the Anthropic API key to `.env`
- Make sure port 3000 is available

**Frontend won't start?**
- Delete `node_modules` and run `npm install` again
- Make sure port 5173 is available

**Can't connect?**
- Ensure backend is running on port 3000
- Check browser console for errors

## Next Steps

- Read `SETUP.md` for detailed configuration
- See `README.md` for full feature documentation
- Check `ICON_CREATION.md` for custom icon creation

## Features Available

✅ Natural language chat interface  
✅ Task management  
✅ Expense tracking  
✅ Note taking  
✅ PDF document Q&A (upload PDFs and ask questions)  
✅ Web research (requires Brave API key - optional)  
✅ PWA support (works offline, installable)  

Enjoy your Personal AI Assistant! 🚀
