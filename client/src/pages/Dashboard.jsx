import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { FiArrowRight, FiTrendingUp, FiBookOpen } from 'react-icons/fi';
import CurrentBlockCard from '../components/CurrentBlockCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { db } from '../firebase';
import { quoteForToday } from '../data/quotes.js';
import { NAV_BY_KEY } from '../navigation.js';

function lastNDates(n) {
  const out = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ learningHours: 0, doneTasks: 0, totalTasks: 0 });
  const quote = useMemo(() => quoteForToday(), []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        // Weekly learning hours: count "Morning learning block" check-ins in last 7 days
        const dates = lastNDates(7);
        let learningChecks = 0;
        for (const d of dates) {
          const snap = await getDocs(collection(db, 'users', user.uid, 'habits', d, 'items'));
          snap.forEach((doc) => {
            const data = doc.data();
            if (data.done && /learning/i.test(data.text)) learningChecks++;
          });
        }
        const todosSnap = await getDocs(collection(db, 'users', user.uid, 'todos'));
        let done = 0, total = 0;
        todosSnap.forEach((d) => {
          total++;
          if (d.data().done) done++;
        });
        if (!cancelled) {
          setStats({ learningHours: learningChecks, doneTasks: done, totalTasks: total });
        }
      } catch (e) {
        // Firestore may be uninitialized — fail silently in dashboard widgets
        console.warn(e);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const completion = stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0;

  return (
    <div className="space-y-6 pb-6">
      <div className="bg-card border border-border rounded-2xl px-5 py-4">
        <div className="text-[11px] uppercase tracking-[0.18em] text-muted mb-1">Today's quote</div>
        <div className="text-base md:text-lg leading-snug">"{quote.q}"</div>
        <div className="text-xs text-muted mt-1">— {quote.a}</div>
      </div>

      <CurrentBlockCard />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={<FiBookOpen />}
          label="Learning days this week"
          value={`${stats.learningHours}/7`}
          accent
        />
        <StatCard
          icon={<FiTrendingUp />}
          label="Task completion"
          value={`${completion}%`}
          sub={`${stats.doneTasks} of ${stats.totalTasks} done`}
        />
        <Link to={NAV_BY_KEY.expenses.path} className="bg-card border border-border rounded-2xl p-4 press hover:border-accent/40">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted mb-1">Monthly {NAV_BY_KEY.expenses.label}</div>
          <div className="text-lg font-semibold">Open tracker</div>
          <div className="text-xs text-muted mt-1 flex items-center gap-1">View this month <FiArrowRight /></div>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className={`bg-card border ${accent ? 'border-accent/30' : 'border-border'} rounded-2xl p-4`}>
      <div className="flex items-center justify-between text-muted">
        <span className="text-[11px] uppercase tracking-[0.18em]">{label}</span>
        <span className={accent ? 'text-accent' : ''}>{icon}</span>
      </div>
      <div className="font-mono text-2xl font-bold mt-2">{value}</div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  );
}
