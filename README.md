# 🧠 Personal AI Assistant — Node.js + PWA

> A Progressive Web App (PWA) personal assistant you control through natural language chat.
> Works offline, installable on phone/desktop, tracks expenses, tasks, notes, documents — all from one chat interface.

---

## 🎯 What You're Building

| Feature | What it does |
|---|---|
| 💬 Natural Language Chat | Control everything by typing naturally |
| ✅ Task Manager | "Add buy milk", "Remove buy milk", "Show my tasks" |
| 💸 Expense Tracker | "I spent ₹500 on food today", "Show this month's expenses" |
| 📝 Notes | "Save a note: meeting at 3pm", "Show all notes" |
| 📄 Document Q&A (RAG) | Upload a PDF → ask questions about it |
| 🔍 Research Agent | Ask anything → searches web, summarizes, fact-checks |
| 🔐 Auth | Login/Signup so your data is private |
| 📲 PWA | Install on phone/desktop, works offline |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│               PWA FRONTEND (React + Vite)                │
│                                                          │
│  manifest.json + service-worker.js = PWA Magic ✨        │
│  Chat UI | Auth | Dashboard | File Upload                │
│  IndexedDB (offline cache) | Push Notifications          │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP / REST API
┌──────────────────────▼──────────────────────────────────┐
│              BACKEND (Node.js + Express)                  │
│                                                          │
│  ┌──────────────┐   ┌────────────────────────────────┐  │
│  │ Auth Service │   │      Agent Orchestrator         │  │
│  │  (JWT)       │   │                                │  │
│  └──────────────┘   │  ┌──────────────────────────┐  │  │
│                      │  │      Router Agent         │  │  │
│  ┌──────────────┐   │  │  (classifies intent)      │  │  │
│  │  Database    │   │  └────────────┬──────────────┘  │  │
│  │ (PostgreSQL  │   │               │                  │  │
│  │  via pg)     │   │  ┌────────────▼──────────────┐  │  │
│  │              │   │  │    Specialist Agents       │  │  │
│  └──────────────┘   │  │                           │  │  │
│                      │  │  • Task Agent             │  │  │
│  ┌──────────────┐   │  │  • Expense Agent          │  │  │
│  │  Vector DB   │   │  │  • Notes Agent            │  │  │
│  │  (local      │   │  │  • RAG Agent              │  │  │
│  │  embeddings) │   │  │  • Research Agent         │  │  │
│  └──────────────┘   │  └───────────────────────────┘  │  │
│                      └────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│              EXTERNAL SERVICES (Free Tier)                │
│   Claude API (Anthropic) | Brave Search API              │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Commands

```bash
# Clone / create project
cd personal-assistant

# ── Backend ──────────────────────────────
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys
npm run dev

# ── Frontend ─────────────────────────────
cd frontend
npm install
npm run dev
```

---

## 🗂️ Folder Structure

```
personal-assistant/
│
├── frontend/                              # React PWA
│   ├── public/
│   │   ├── manifest.json                  # PWA manifest (name, icons, theme)
│   │   └── icons/                         # App icons (192x192, 512x512)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat/
│   │   │   │   ├── ChatWindow.jsx          # Main chat interface
│   │   │   │   ├── MessageBubble.jsx       # Individual messages
│   │   │   │   ├── TypingIndicator.jsx     # "AI is thinking..."
│   │   │   │   └── FileUpload.jsx          # PDF upload button
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   └── Dashboard/
│   │   │       ├── ExpenseChart.jsx        # Recharts pie/bar chart
│   │   │       └── TaskList.jsx
│   │   ├── hooks/
│   │   │   ├── useChat.js                  # Chat state management
│   │   │   ├── useOffline.js               # Detect offline status
│   │   │   └── useAuth.js                  # Auth state
│   │   ├── api/
│   │   │   └── client.js                   # Axios instance
│   │   ├── utils/
│   │   │   └── indexedDB.js               # Offline message caching
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js                      # Vite PWA plugin config
│   └── package.json
│
├── backend/                               # Node.js + Express
│   ├── src/
│   │   ├── index.js                        # Entry point
│   │   ├── routes/
│   │   │   ├── auth.js                     # POST /auth/register, /auth/login
│   │   │   ├── chat.js                     # POST /chat
│   │   │   └── upload.js                   # POST /upload (PDF)
│   │   ├── agents/
│   │   │   ├── orchestrator.js             # Routes to correct agent
│   │   │   ├── taskAgent.js                # Tool calling for tasks
│   │   │   ├── expenseAgent.js             # Tool calling for expenses
│   │   │   ├── notesAgent.js               # Tool calling for notes
│   │   │   ├── ragAgent.js                 # PDF Q&A with embeddings
│   │   │   └── researchAgent.js            # Web search + summarize + fact-check
│   │   ├── db/
│   │   │   ├── database.js                 # SQLite setup
│   │   │   ├── migrations.js               # Create tables
│   │   │   └── vectorStore.js              # Embeddings storage
│   │   ├── middleware/
│   │   │   ├── auth.js                     # JWT verify middleware
│   │   │   └── errorHandler.js
│   │   └── utils/
│   │       ├── claude.js                   # Anthropic API wrapper
│   │       └── embeddings.js               # Local embeddings helper
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## 🆓 Free Services

| Service | Use | Free Tier |
|---|---|---|
| Vercel | React PWA | Unlimited |
| Render.com | Node.js backend | 750 hrs/month |
| Brave Search API | Research agent | 2,000 calls/month |
| Anthropic Claude | AI brain | Free credits on signup |
| @xenova/transformers | RAG embeddings | 100% free, local |

---

## 📅 4-Week Build Plan

### Week 1 — Foundation
- [x] React + Vite + PWA config (manifest + vite-plugin-pwa)
- [x] Express backend + SQLite setup
- [x] JWT auth (register/login)
- [x] Basic chat UI ↔ backend ↔ Claude API

### Week 2 — Core Agents
- [x] Agent Orchestrator (intent router)
- [x] Task Agent with tool calling
- [x] Expense Agent with tool calling
- [x] Notes Agent

### Week 3 — Advanced Features
- [x] PDF upload with multer
- [x] RAG with @xenova/transformers
- [x] Research Agent (3-agent chain)
- [x] Expense dashboard with Recharts

### Week 4 — PWA + Deploy
- [ ] Test PWA install on Android/iOS
- [ ] Offline queue with IndexedDB
- [ ] Deploy backend → Render.com
- [ ] Deploy frontend → Vercel
- [ ] Test HTTPS + install from production

---

## 🎓 Free Learning Resources

| Topic | Link |
|---|---|
| Claude Tool Calling | https://docs.anthropic.com/en/docs/tool-use |
| vite-plugin-pwa | https://vite-plugin-pwa.netlify.app |
| @xenova/transformers | https://huggingface.co/docs/transformers.js |
| PWA Guide | https://web.dev/progressive-web-apps |
| better-sqlite3 | https://github.com/WiseLibs/better-sqlite3 |

---

*Stack: Node.js + Express + React + Vite PWA + SQLite + Claude API*
