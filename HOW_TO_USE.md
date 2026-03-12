# How to Use Your Personal AI Assistant

## Getting Started

### 1. Start the Application

**Backend:**
```bash
cd backend
npm run dev
```
Server runs on: http://localhost:3000

**Frontend:**
```bash
cd frontend
npm run dev
```
App runs on: http://localhost:5173

### 2. Create an Account

1. Open http://localhost:5173 in your browser
2. Click **"Sign Up"**
3. Enter your name, email, and password
4. Click **"Create Account"**

### 3. Login

1. Enter your email and password
2. Click **"Sign In"**
3. You'll be taken to the chat interface

---

## Using the Chat Interface

Your AI assistant can help you with **5 main tasks**:

### 📋 **1. Task Management**

**Add tasks:**
- "Add a task to buy groceries"
- "Remind me to call mom tomorrow"
- "Create a task: finish project report"

**View tasks:**
- "Show my tasks"
- "What's on my todo list?"
- "List all my tasks"

**Complete tasks:**
- "Mark 'buy groceries' as done"
- "Complete the first task"
- "I finished calling mom"

**Remove tasks:**
- "Delete the groceries task"
- "Remove task number 2"

---

### 💰 **2. Expense Tracking**

**Add expenses:**
- "I spent ₹500 on food"
- "Add expense: ₹200 for transport"
- "Record ₹1500 for entertainment at the movies"

**View expenses:**
- "Show my expenses this month"
- "List all food expenses"
- "What did I spend this week?"

**Get summaries:**
- "Show expense summary for this month"
- "How much did I spend this year?"
- "Give me a breakdown by category"

---

### 📝 **3. Notes**

**Save notes:**
- "Save a note: Meeting with team at 3pm"
- "Remember that the password is 12345"
- "Note: Buy milk on the way home"

**View notes:**
- "Show my recent notes"
- "List all my notes"

**Search notes:**
- "Find notes about meetings"
- "Search for password"

---

### 📄 **4. Document Q&A (RAG)**

**Upload a PDF:**
1. Click the **📎 paperclip icon** at the bottom
2. Select a PDF file
3. Wait for "Document processed successfully"

**Ask questions about your documents:**
- "What does the document say about revenue?"
- "Summarize the main points"
- "Find information about project deadlines"

The AI will search through your uploaded PDFs and answer based on the content.

---

### 🔍 **5. Web Research**

**Ask research questions:**
- "What's the latest AI news?"
- "Research the best laptops under ₹50000"
- "What are the top programming languages in 2026?"

The assistant will:
1. Search the web using Brave Search API
2. Summarize findings
3. Fact-check the information
4. Present verified results

**Note:** Requires `BRAVE_API_KEY` in your `.env` file (optional)

---

## Chat Tips

### Natural Language
Just type naturally! The AI understands context:
- "Add milk to my shopping list" ✅
- "I need to buy milk" ✅
- "Remind me: milk" ✅

### Multiple Requests
You can ask multiple things:
- "Add a task to call John and show me my expenses this week"

### Follow-up Questions
The AI remembers context:
- You: "Show my tasks"
- AI: *shows tasks*
- You: "Mark the first one as done" ✅

---

## Example Conversations

### Task Management
```
You: Add a task to finish the report by Friday
AI: ✅ Task added: finish the report by Friday

You: What are my tasks?
AI: Here are your tasks:
    1. ⬜ finish the report by Friday

You: Mark it as done
AI: ✅ Task completed: finish the report by Friday
```

### Expense Tracking
```
You: I spent ₹350 on lunch
AI: 💸 Added expense: ₹350 for food

You: Show my food expenses this month
AI: Food expenses this month:
    - ₹350 on [date]
    Total: ₹350
```

### Notes
```
You: Save a note about the team meeting at 3pm tomorrow
AI: 📝 Note saved successfully!

You: Show my notes
AI: Your recent notes:
    - team meeting at 3pm tomorrow
```

### Document Q&A
```
You: *uploads project_plan.pdf*
AI: ✅ Document processed successfully! You can now ask questions.

You: What are the project milestones?
AI: Based on your document, the project milestones are:
    1. Phase 1: Research (Week 1-2)
    2. Phase 2: Development (Week 3-6)
    3. Phase 3: Testing (Week 7-8)
```

---

## Features

### 🎨 **Modern UI**
- Clean, responsive design
- Works on desktop and mobile
- PWA support (install as app)

### 🔒 **Secure**
- JWT authentication
- Password hashing with bcrypt
- Secure API endpoints

### 🤖 **AI-Powered**
- Uses Groq with Llama 3.3 70B
- Fast responses
- Context-aware conversations

### 💾 **Data Storage**
- PostgreSQL database (Supabase)
- All your data is saved
- Access from anywhere

---

## Keyboard Shortcuts

- **Enter** - Send message
- **Shift + Enter** - New line in message
- **Ctrl/Cmd + K** - Focus on input

---

## Troubleshooting

### "Authentication error"
- Make sure `GROQ_API_KEY` is set in `backend/.env`
- Get your key from https://console.groq.com/

### "Database error"
- Check `DATABASE_URL` in `backend/.env`
- Verify PostgreSQL/Supabase is running

### "Upload failed"
- Only PDF files are supported
- Check file size (max 10MB recommended)

### Messages not sending
- Check backend is running on port 3000
- Check browser console for errors
- Verify you're logged in

---

## Advanced Usage

### Custom Models
Edit `backend/src/utils/groq.js` to change the model:
```javascript
model: options.model || 'llama-3.3-70b-versatile'
```

Available Groq models:
- `llama-3.3-70b-versatile` (default, balanced)
- `llama-3.1-8b-instant` (faster, lighter)
- `mixtral-8x7b-32768` (long context)

### API Endpoints

You can also use the REST API directly:

**Register:**
```bash
POST http://localhost:3000/auth/register
{
  "name": "John",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login:**
```bash
POST http://localhost:3000/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Send Message:**
```bash
POST http://localhost:3000/chat
Headers: { "Authorization": "Bearer YOUR_JWT_TOKEN" }
{
  "message": "Add a task to buy milk"
}
```

---

## Need Help?

- Check the console logs in your browser (F12)
- Check backend terminal for errors
- Review the `.env` file configuration
- Ensure all API keys are valid

Enjoy your Personal AI Assistant! 🚀
