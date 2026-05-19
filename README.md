# Amit · Personal Dashboard

A full-stack personal productivity dashboard built for **amitavpusty.site**.
Daily schedule, tasks, habits, expense tracking, focus pomodoro, and email
reminders that go out automatically.

- **Frontend:** React 18 + Vite + Tailwind + React Router + React Query
- **Backend:** Node.js + Express + node-cron + Nodemailer
- **Data + Auth:** Firebase Firestore + Firebase Auth (Google + email/password)

---

## Project layout

```
amit-dashboard/
├── client/        React frontend (deploy to Vercel)
├── server/        Node backend with cron + mailer (deploy to Railway/Render)
└── README.md
```

---

## 1. Prerequisites

- Node.js 20+
- A Firebase project (free)
- A Gmail account with an App Password (for SMTP)

---

## 2. Firebase setup

1. Go to <https://console.firebase.google.com> and click **Add project**.
2. Inside the project, open **Build → Authentication → Get started**, then enable:
   - **Email/Password**
   - **Google** (set support email)
3. Open **Build → Firestore Database → Create database**. Start in **production mode**.
4. **Project Settings (gear icon) → General → Your apps → `</>` Web app.**
   Register the app and copy the config object. You'll use these values in
   `client/.env`.
5. **Project Settings → Service accounts → Generate new private key.**
   Save the downloaded JSON as `server/serviceAccountKey.json`
   (or paste its contents into the `FIREBASE_SERVICE_ACCOUNT_JSON` env var).

### Firestore security rules

In **Firestore → Rules**, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

This locks each user's data to their own UID.

---

## 3. Gmail App Password (for email reminders)

1. Turn on **2-Step Verification** for your Google account.
2. Visit <https://myaccount.google.com/apppasswords>.
3. Generate an app password for "Mail" — copy the 16-character code.
4. Use your Gmail address as `SMTP_USER` and the app password as `SMTP_PASS`.

---

## 4. Local setup

### Frontend

```bash
cd client
cp .env.example .env
# fill in VITE_FIREBASE_* values from the Firebase web app config
npm install
npm run dev      # http://localhost:5173
```

### Backend

```bash
cd server
cp .env.example .env
# fill in SMTP_* and either keep FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
# or paste the full JSON into FIREBASE_SERVICE_ACCOUNT_JSON
npm install
npm run dev      # http://localhost:5000
```

Open <http://localhost:5173>, sign in, and you're in.

---

## 5. Features

- **Auth** — Google sign-in + email/password, protected routes, profile + logout in sidebar.
- **Daily Schedule** — Weekday / Saturday / Sunday sub-tabs, color-coded blocks, **current block highlight** that updates live, progress bar, and a focus-mode button on learning blocks.
- **Tasks** — Firestore CRUD, categories (learning / freelance / office / personal), filter All/Active/Done, progress bar, clear completed.
- **Daily Habits** — Six pre-loaded habits that reset every day; 7-day streak counter for each.
- **Monthly Kharcha** — Income & expense entries, month navigator, summary cards (income / spent / balance), category bar chart, 3-month spending sparkline, delete + clear month.
- **Email Reminders** — node-cron jobs fan out emails at 6:30 AM, 7:15 AM, 8:30 PM, 10:30 PM (IST by default) to every user with reminders active.
- **Browser Notifications** — Backup push via the Notification API on the same schedule.
- **Focus Mode** — Fullscreen 25-min pomodoro timer with circular progress.
- **Dashboard** — Daily motivational quote, current-block card, weekly learning counter, task completion percent.

---

## 6. Environment variables

### `client/.env`
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_API_URL=http://localhost:5000
```

### `server/.env`
```
PORT=5000
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
# OR (recommended on Railway/Render — no file needed):
# FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
CLIENT_URL=https://amitavpusty.site
TZ=Asia/Kolkata
```

---

## 7. Backend API

All endpoints under `/api/reminders` require an `Authorization: Bearer <Firebase ID token>` header.

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `POST` | `/api/reminders/setup`  | Save reminder email + active flag |
| `GET`  | `/api/reminders/status` | Current reminder config |
| `PUT`  | `/api/reminders/toggle` | Body: `{ key, enabled }`. Keys: `morning`, `learning`, `evening`, `night` |
| `POST` | `/api/reminders/test`   | Send a test email to yourself right now |
| `GET`  | `/api/health`           | Heartbeat |

---

## 8. Deployment

### Frontend → Vercel

1. Push the repo to GitHub.
2. Import in Vercel, set **Root Directory** to `client`.
3. Add the `VITE_*` env vars from `client/.env`.
4. Set `VITE_API_URL` to your backend URL.
5. In your Vercel project domains, point `amitavpusty.site` → this project.

### Backend → Railway (or Render)

1. New project → "Deploy from GitHub repo", set root to `server`.
2. Add env vars from `server/.env`. Use `FIREBASE_SERVICE_ACCOUNT_JSON` (paste the full JSON) instead of the file path.
3. Set `CLIENT_URL=https://amitavpusty.site`.
4. Railway auto-runs `npm install` and `npm start`.
5. Take the deployed URL (e.g. `https://amit-server.up.railway.app`) and put it back in Vercel as `VITE_API_URL`.

A `server/Dockerfile` is provided if you'd rather deploy a container.

### Custom domain

1. In Vercel, add `amitavpusty.site` and `www.amitavpusty.site` as domains.
2. At your DNS provider, set the records Vercel shows (A → 76.76.21.21 or CNAME → cname.vercel-dns.com).
3. Issue automatically; you're live.

---

## 9. Daily checklist after deploy

- [ ] Sign in with Google
- [ ] Hit `POST /api/reminders/test` to confirm Gmail SMTP works
- [ ] Grant browser notification permission
- [ ] Add a test task / expense
- [ ] Open on phone, add to home screen

Ship it. The phone reminders, the streaks, the focus timer — all the friction
that usually kills routines is removed. Just show up at 7:15 every morning.
