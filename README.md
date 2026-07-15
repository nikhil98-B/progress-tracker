# PulseTrack — Progress Tracker

A full-stack habit/progress tracker with a GitHub-style contribution heatmap,
streaks, weekly/monthly analytics, badges, Google sign-in, and PDF export.

**Stack:** React (Vite) + FastAPI + MongoDB

```
progress-tracker/
├── backend/            FastAPI + MongoDB (Motor async driver)
│   ├── server.py        entrypoint
│   ├── app/
│   │   ├── config.py     env settings
│   │   ├── database.py   Mongo connection + collections
│   │   ├── schemas/      Pydantic request/response models
│   │   ├── routes/       auth / tasks / progress / analytics
│   │   └── utils/        JWT, bcrypt, Google verify, streak math
│   └── requirements.txt
└── frontend/           React + Vite
    └── src/
        ├── api/          axios services (auth, tasks, progress)
        ├── context/       AuthContext (JWT session)
        ├── components/    Heatmap, TaskList, Analytics, Badges, Layout
        ├── pages/         Login, Signup, Dashboard
        └── utils/         date + color helpers
```

---

## 1. MongoDB Atlas setup

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Database Access → add a user with a password
3. Network Access → allow your IP (or `0.0.0.0/0` for local dev)
4. Get your connection string — looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net`

## 2. Google OAuth Client ID (for one-click login)

1. https://console.cloud.google.com/apis/credentials
2. Create OAuth Client ID → Application type: **Web application**
3. Authorized JavaScript origins: `http://localhost:5173`
4. Copy the generated Client ID — you'll need it in **both** the backend
   and frontend `.env` files.

## 3. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and fill in:
#   MONGO_URI, JWT_SECRET (any long random string), GOOGLE_CLIENT_ID

uvicorn server:app --reload --port 8000
```

API will be live at `http://localhost:8000` — interactive docs at
`http://localhost:8000/docs`.

## 4. Frontend setup

```bash
cd frontend
npm install

cp .env.example .env
# then edit .env:
#   VITE_API_URL=http://localhost:8000
#   VITE_GOOGLE_CLIENT_ID=<same client id as backend>

npm run dev
```

App will be live at `http://localhost:5173`.

## 5. Using the app

1. Sign up with email/password, or use "Sign in with Google"
2. Add daily habits (e.g. Gym, Read, Code) with a weekly goal
3. Tap the checkmark each day you complete a habit — this updates the
   heatmap, streaks, and charts instantly
4. Use **Export PDF** in the top bar to save a snapshot of your dashboard

---

## Deployment

| Layer     | Suggested host          | Notes |
|-----------|--------------------------|-------|
| Frontend  | Vercel / Netlify         | Set `VITE_API_URL` to your deployed backend URL, and `VITE_GOOGLE_CLIENT_ID`. Add the deployed domain to Google's "Authorized JavaScript origins". |
| Backend   | Render / Railway         | Set all vars from `.env.example`. Set `FRONTEND_URL` to your deployed frontend URL (for CORS). Start command: `uvicorn server:app --host 0.0.0.0 --port $PORT` |
| Database  | MongoDB Atlas            | Already cloud-hosted from step 1 — just whitelist your backend host's IP (or `0.0.0.0/0`). |

## Notes on the analytics logic

- **Streak**: counts consecutive days (including today, or yesterday if
  today isn't done yet) with at least one completed task.
- **Heatmap level (0–4)**: based on `tasksCompleted / totalActiveTasks`
  for that day — mirrors GitHub's intensity scale.
- **Weekly %**: completions this week ÷ (active tasks × 7).
- **Monthly consistency**: % of the last 30 days with any activity.
- Deleting a task **soft-deletes** it (`isActive: false`) so past
  DailyProgress history and the heatmap stay accurate.
