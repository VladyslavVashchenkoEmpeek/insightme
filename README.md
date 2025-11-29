# 📊 InsightMe - Instagram Analytics POC

AI-powered Instagram analytics dashboard built with NestJS, Next.js, PostgreSQL, and Tailwind CSS.

## ✅ Project Status

**POC Code: COMPLETE!**

All code has been generated and is ready to test. Follow the steps below to get it running.

---

## 🏗️ Architecture

- **Backend**: NestJS + TypeORM + PostgreSQL
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + TypeScript
- **Database**: PostgreSQL 15 (Docker)
- **API**: Instagram Graph API

### Features Implemented

✅ Instagram API integration with OAuth token support
✅ Encrypted access token storage in database
✅ Fetch posts with metrics (likes, comments, views, shares, saves)
✅ Calculate engagement rates
✅ Store historical metric snapshots
✅ Beautiful dashboard UI with Tailwind
✅ Overall statistics display
✅ Individual post cards with metrics
✅ Sync button to fetch latest Instagram data

---

## 🚀 Setup Instructions

### 1. Start Docker PostgreSQL Database

**Make sure Docker Desktop is running first!**

```bash
cd backend
npm run docker:up
```

This will start PostgreSQL using docker-compose. Verify it's running:
```bash
npm run docker:logs
```

**Other useful commands:**
```bash
npm run docker:down      # Stop database
npm run docker:restart   # Restart database
npm run docker:clean     # Stop and remove all data
```

### 2. Configure Backend Environment

Edit `backend/.env` and add your Instagram access token:

```env
# Backend: backend/.env

# Database Configuration (already set)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=insightme
DATABASE_PASSWORD=insightme2024
DATABASE_NAME=insightme_db

# Encryption Configuration (you can change this to a more secure key)
ENCRYPTION_KEY=change-this-to-a-secure-32-char-key-for-production-use

# Instagram API Configuration
# ⚠️ IMPORTANT: Replace with YOUR actual Instagram access token
INSTAGRAM_ACCESS_TOKEN=your_instagram_access_token_here

# Application Configuration
PORT=3001
NODE_ENV=development
```

**Where to find your Instagram access token:**
- You generated this earlier from Meta Developer Portal: https://developers.facebook.com
- Go to Tools → Graph API Explorer
- Select your app
- Generate access token with permissions: `instagram_basic`, `instagram_manage_insights`

### 3. Start Backend

```bash
cd backend
npm run start:dev
```

You should see:
```
🚀 Application is running on: http://localhost:3001
📊 Instagram API endpoints:
   - POST http://localhost:3001/instagram/sync
   - GET  http://localhost:3001/instagram/user-info
   - GET  http://localhost:3001/posts
   - GET  http://localhost:3001/posts/stats
```

### 4. Start Frontend

Open a **NEW terminal** and run:

```bash
cd frontend
npm run dev
```

You should see:
```
  ▲ Next.js 16.0.5
  - Local:        http://localhost:3000
```

### 5. Open Dashboard

Open your browser and go to:

**http://localhost:3000**

---

## 🧪 Testing Your POC

### Test 1: Sync Instagram Data

1. Click the **"🔄 Sync Instagram"** button in the top-right
2. Wait for sync to complete (you'll see a success alert)
3. Your posts should appear on the dashboard!

### Test 2: View Statistics

You should see:
- **Overall stats** at the top (Total Posts, Likes, Comments, Engagement Rate)
- **Individual post cards** below with:
  - Post image/video
  - Caption
  - Likes, Comments, Views, Saves
  - Engagement Rate (highlighted)
  - Link to view on Instagram

### Test 3: Verify Database

Check that data is being stored:

```bash
docker exec -it insightme-postgres psql -U insightme -d insightme_db

# Inside psql:
\dt                    # List tables
SELECT * FROM users;   # See your user
SELECT * FROM posts;   # See your posts
SELECT * FROM metric_snapshots;  # See metrics
\q                     # Quit
```

---

## 📁 Project Structure

```
insightme/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── encryption.service.ts    # Token encryption
│   │   ├── instagram/
│   │   │   ├── instagram.service.ts     # Instagram API calls
│   │   │   ├── instagram.controller.ts  # Sync endpoint
│   │   │   ├── instagram.types.ts       # TypeScript type definitions
│   │   │   └── instagram.module.ts
│   │   ├── posts/
│   │   │   ├── post.entity.ts           # Post model
│   │   │   ├── posts.service.ts         # Post business logic
│   │   │   ├── posts.controller.ts      # Posts API
│   │   │   └── posts.module.ts
│   │   ├── users/
│   │   │   └── user.entity.ts           # User model (encrypted token)
│   │   ├── metrics/
│   │   │   └── metric-snapshot.entity.ts  # Metrics snapshots
│   │   ├── app.module.ts                # App config + TypeORM
│   │   └── main.ts                      # Entry point
│   ├── docker-compose.yml               # PostgreSQL container config
│   └── .env                             # Environment variables
│
├── frontend/                   # Next.js Frontend
│   ├── app/
│   │   ├── page.tsx                     # Dashboard (main page)
│   │   ├── layout.tsx                   # Root layout
│   │   └── globals.css                  # Tailwind styles
│   ├── next.config.js
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── docs/
│   └── brainstorming-session-results.md  # Full brainstorming session
│
└── README.md                   # This file
```

---

## 🎯 API Endpoints

### Backend (http://localhost:3001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/instagram/sync` | Sync Instagram posts to database |
| GET | `/instagram/user-info` | Get Instagram user info |
| GET | `/posts` | Get all posts with metrics |
| GET | `/posts/stats` | Get overall stats + all posts |

---

## 🔐 Security Features

✅ **Encrypted Access Tokens**: Instagram tokens are encrypted in database using AES encryption
✅ **Environment Variables**: Sensitive data stored in `.env` (not committed to git)
✅ **CORS Enabled**: Backend only accepts requests from localhost:3000

---

## 🐛 Troubleshooting

### Backend won't start
- ✅ Make sure Docker PostgreSQL is running: `docker ps`
- ✅ Check `.env` file has correct database credentials
- ✅ Try: `cd backend && npm install` then `npm run start:dev`

### Sync fails
- ✅ Check your Instagram access token in `backend/.env`
- ✅ Make sure your Instagram account is a Business or Creator account
- ✅ Check token permissions include `instagram_basic` and `instagram_manage_insights`
- ✅ Check backend logs for detailed error messages

### Frontend doesn't load posts
- ✅ Make sure backend is running on port 3001
- ✅ Open browser console (F12) and check for errors
- ✅ Try clicking "Sync Instagram" button first

### Database connection error
- ✅ Make sure Docker is running
- ✅ Run: `cd backend && npm run docker:logs` to check database status
- ✅ If not running: `cd backend && npm run docker:up`
- ✅ To restart: `cd backend && npm run docker:restart`

---

## 📋 Next Steps (Future Features)

Based on your brainstorming session, here are features to implement next:

### Phase 2: Enhanced Analytics
- [ ] Time-range filtering (date picker)
- [ ] Content analysis (caption length, hashtags, emojis, video vs photo)
- [ ] Posting time/day pattern analysis
- [ ] Trigger word detection
- [ ] Historical trend graphs
- [ ] **"Insight Me" AI Button** - analyze top vs bottom posts
- [ ] Content scoring (Excellent/Good/Fair/Poor)

### Phase 3: Advanced Features
- [ ] DM tracking (webhooks)
- [ ] Story analytics
- [ ] Multi-user support (OAuth flow)
- [ ] Campaign tagging
- [ ] Daily cron job for automatic sync
- [ ] PDF report export
- [ ] Advanced AI recommendations

---

## 🎉 Congratulations!

You've built a functional Instagram analytics POC in one day!

**What you accomplished:**
✅ Full-stack application (Backend + Frontend + Database)
✅ Instagram API integration
✅ Secure token encryption
✅ Beautiful Tailwind UI
✅ Real-time data sync
✅ Engagement rate calculations

**Review your brainstorming document:**
- `docs/brainstorming-session-results.md` - Full session notes, roadmap, and next steps

---

## 📞 Need Help?

- Check backend logs in terminal
- Check browser console (F12) for frontend errors
- Review brainstorming document for architectural decisions
- Test API endpoints with curl or Postman

---

**Built with ❤️ using Claude Code**
