# PostgreSQL Setup Guide

This project uses **PostgreSQL** instead of SQLite for better scalability and production readiness.

## Quick Setup with Supabase (Recommended - Free)

Your `.env` file is already configured with a Supabase PostgreSQL connection:

```env
DATABASE_URL=postgresql://postgres:6Z*%3uwq+X9uNiq@db.wdkzjxborlxpxlvtgkqd.supabase.co:5432/postgres
```

✅ **You're ready to go!** Just install dependencies and start the server.

## Alternative: Local PostgreSQL

If you prefer to run PostgreSQL locally:

### macOS (using Homebrew)
```bash
brew install postgresql@15
brew services start postgresql@15
createdb personal_assistant
```

Update your `.env`:
```env
DATABASE_URL=postgresql://localhost:5432/personal_assistant
```

### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb personal_assistant
```

### Windows
1. Download from https://www.postgresql.org/download/windows/
2. Install and start PostgreSQL service
3. Create database using pgAdmin or command line

## Database Schema

The migrations will automatically create these tables:

- **users** - User accounts with authentication
- **tasks** - Task management
- **expenses** - Expense tracking
- **notes** - Note storage
- **doc_chunks** - PDF document chunks with embeddings (JSONB)
- **messages** - Chat history

## Verifying Connection

After starting the backend, you should see:
```
✅ Database migrations completed
🐘 Database: PostgreSQL ✅ Connected
```

## Troubleshooting

**Connection refused:**
- Check if PostgreSQL is running
- Verify the DATABASE_URL is correct
- Check firewall settings

**Authentication failed:**
- Verify username and password in DATABASE_URL
- For Supabase, check your project settings

**SSL errors:**
- The app automatically handles SSL for production
- For local development, SSL is disabled

## Database Management

### View tables (psql):
```bash
psql $DATABASE_URL
\dt  # List tables
\d users  # Describe users table
```

### Reset database:
```sql
DROP TABLE IF EXISTS messages, doc_chunks, notes, expenses, tasks, users CASCADE;
```

Then restart the backend to re-run migrations.

## Production Deployment

For production, consider:
- **Supabase** - Free tier, managed PostgreSQL
- **Railway** - Easy deployment with PostgreSQL
- **Render** - Free PostgreSQL database
- **AWS RDS** - Production-grade PostgreSQL
- **DigitalOcean** - Managed databases

All support PostgreSQL connection strings that work with this app.
