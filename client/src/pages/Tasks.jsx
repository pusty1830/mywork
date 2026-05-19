import { useEffect, useMemo, useState } from 'react';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, deleteDoc, doc, updateDoc, serverTimestamp,
  getDoc, setDoc, writeBatch, getDocs
} from 'firebase/firestore';
import { FiPlus, FiX, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORIES = [
  { key: 'learning',  label: 'Learning',  color: 'bg-orange-500/15 text-orange-300' },
  { key: 'freelance', label: 'Freelance', color: 'bg-yellow-500/15 text-yellow-200' },
  { key: 'office',    label: 'Office',    color: 'bg-sky-500/15 text-sky-300' },
  { key: 'personal',  label: 'Personal',  color: 'bg-purple-500/15 text-purple-300' }
];

const DEFAULT_HABITS = [
  { id: 'morning-learning', text: 'Morning learning block (1 hr)' },
  { id: 'no-shorts',        text: 'No YouTube Shorts today' },
  { id: 'phone-outside',    text: 'Phone outside room at night' },
  { id: 'reset-ritual',     text: 'Reset ritual after work' },
  { id: 'water',            text: 'Drank enough water' },
  { id: 'sleep-by-11',      text: 'Slept before 11 PM' }
];

const todayKey = () => new Date().toISOString().slice(0, 10);
const dateKey = (d) => d.toISOString().slice(0, 10);

export default function Tasks() {
  return (
    <div className="space-y-8 pb-6">
      <TodoSection />
      <HabitsSection />
    </div>
  );
}

/* ---------------- Todos ---------------- */

function TodoSection() {
  const { user } = useAuth();
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [cat, setCat] = useState('personal');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'todos'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      setTodos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  async function addTask(e) {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    await addDoc(collection(db, 'users', user.uid, 'todos'), {
      text: t, category: cat, done: false, createdAt: serverTimestamp()
    });
    setText('');
    toast.success('Task added');
  }

  async function toggle(t) {
    await updateDoc(doc(db, 'users', user.uid, 'todos', t.id), { done: !t.done });
  }

  async function remove(t) {
    await deleteDoc(doc(db, 'users', user.uid, 'todos', t.id));
  }

  async function clearCompleted() {
    const done = todos.filter((t) => t.done);
    if (done.length === 0) return toast('Nothing to clear');
    const batch = writeBatch(db);
    done.forEach((t) => batch.delete(doc(db, 'users', user.uid, 'todos', t.id)));
    await batch.commit();
    toast.success(`Cleared ${done.length}`);
  }

  const filtered = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.done);
    if (filter === 'done') return todos.filter((t) => t.done);
    return todos;
  }, [todos, filter]);

  const doneCount = todos.filter((t) => t.done).length;
  const pct = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;

  return (
    <section>
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold">Tasks</h2>
          <div className="text-xs text-muted">{doneCount} of {todos.length} complete</div>
        </div>
        <button onClick={clearCompleted} className="text-xs text-muted hover:text-accent press">
          Clear completed
        </button>
      </div>

      <div className="h-1.5 bg-border rounded-full overflow-hidden mb-4">
        <div className="h-full bg-accent" style={{ width: `${pct}%`, transition: 'width 400ms' }} />
      </div>

      <form onSubmit={addTask} className="bg-card border border-border rounded-2xl p-3 flex items-center gap-2 mb-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task..."
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="bg-bg border border-border rounded-lg text-xs px-2 py-1.5 outline-none"
        >
          {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
        <button type="submit" className="p-2 rounded-lg bg-accent text-bg press">
          <FiPlus />
        </button>
      </form>

      <div className="flex gap-2 mb-3">
        {['all', 'active', 'done'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-full border press ${
              filter === f ? 'bg-accent text-bg border-accent' : 'border-border text-muted hover:text-white'
            }`}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {filtered.length === 0 && (
          <li className="text-center text-sm text-muted py-8 border border-dashed border-border rounded-xl">
            No tasks here yet
          </li>
        )}
        {filtered.map((t) => {
          const cat = CATEGORIES.find((c) => c.key === t.category) || CATEGORIES[3];
          return (
            <li
              key={t.id}
              className={`group bg-card border border-border rounded-xl p-3 flex items-center gap-3 press ${
                t.done ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => toggle(t)}
                className={`shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition ${
                  t.done ? 'bg-accent border-accent' : 'border-border hover:border-accent'
                }`}
              >
                {t.done && (
                  <svg viewBox="0 0 20 20" className="w-3 h-3 text-bg" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 10l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span className={`flex-1 text-sm ${t.done ? 'line-through text-muted' : ''}`}>{t.text}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-md ${cat.color}`}>{cat.label}</span>
              <button onClick={() => remove(t)} className="text-muted hover:text-accent opacity-0 group-hover:opacity-100 transition">
                <FiX />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- Habits ---------------- */

function HabitsSection() {
  const { user } = useAuth();
  const [today, setToday] = useState([]);
  const [streaks, setStreaks] = useState({});

  // Load today's habits, seed defaults if missing
  useEffect(() => {
    if (!user) return;
    const dk = todayKey();
    const colRef = collection(db, 'users', user.uid, 'habits', dk, 'items');
    return onSnapshot(colRef, async (snap) => {
      if (snap.empty) {
        const batch = writeBatch(db);
        DEFAULT_HABITS.forEach((h) => {
          batch.set(doc(db, 'users', user.uid, 'habits', dk, 'items', h.id), {
            text: h.text, done: false
          });
        });
        try { await batch.commit(); } catch {}
      } else {
        setToday(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    });
  }, [user]);

  // Compute 7-day streaks for each default habit
  useEffect(() => {
    if (!user) return;
    (async () => {
      const result = {};
      for (const h of DEFAULT_HABITS) {
        let count = 0;
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const ref = doc(db, 'users', user.uid, 'habits', dateKey(d), 'items', h.id);
          try {
            const snap = await getDoc(ref);
            if (snap.exists() && snap.data().done) count++;
          } catch {}
        }
        result[h.id] = count;
      }
      setStreaks(result);
    })();
  }, [user, today]);

  async function toggle(h) {
    await updateDoc(
      doc(db, 'users', user.uid, 'habits', todayKey(), 'items', h.id),
      { done: !h.done }
    );
  }

  const doneToday = today.filter((h) => h.done).length;

  return (
    <section>
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold">Daily habits</h2>
          <div className="text-xs text-muted">{doneToday}/{today.length || DEFAULT_HABITS.length} today · resets at midnight</div>
        </div>
      </div>

      <ul className="space-y-2">
        {(today.length ? today : DEFAULT_HABITS.map((h) => ({ ...h, done: false }))).map((h) => {
          const streak = streaks[h.id] || 0;
          return (
            <li key={h.id} className="bg-card border border-border rounded-xl p-3 flex items-center gap-3 press">
              <button
                onClick={() => toggle(h)}
                className={`shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition ${
                  h.done ? 'bg-accent border-accent' : 'border-border hover:border-accent'
                }`}
              >
                {h.done && (
                  <svg viewBox="0 0 20 20" className="w-3 h-3 text-bg" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 10l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span className={`flex-1 text-sm ${h.done ? 'text-textDim' : ''}`}>{h.text}</span>
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className="text-accent">🔥</span>
                <span className={streak > 0 ? 'text-accent' : 'text-muted'}>{streak}/7</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
