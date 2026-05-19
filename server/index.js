import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { startReminders } from './cron/emailReminder.js';
import remindersRouter from './routes/reminders.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.use('/api/reminders', remindersRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal error' });
});

app.listen(PORT, () => {
  console.log(`[server] listening on :${PORT}`);
  try {
    startReminders();
  } catch (e) {
    console.error('[server] failed to start cron jobs:', e.message);
  }
});
