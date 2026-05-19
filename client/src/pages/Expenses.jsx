import { useEffect, useMemo, useState } from 'react';
import {
  collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc,
  serverTimestamp, writeBatch, getDocs
} from 'firebase/firestore';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid
} from 'recharts';
import { FiChevronLeft, FiChevronRight, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext.jsx';

const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Rent', 'Shopping', 'Recharge', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Other'];

const CATEGORY_COLORS = {
  Food: '#f97316',
  Transport: '#38bdf8',
  Rent: '#f43f5e',
  Shopping: '#a78bfa',
  Recharge: '#fbbf24',
  Other: '#94a3b8',
  Salary: '#10b981',
  Freelance: '#fbbf24'
};

const monthKey = (d) => `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
const inMonth = (entry, d) =>
  entry.date && entry.date.startsWith(monthKey(d));
const monthLabel = (d) => d.toLocaleString('en-US', { month: 'long', year: 'numeric' });

function isoLocal(d) {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Expenses() {
  const { user } = useAuth();
  const [cursor, setCursor] = useState(() => new Date());
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    name: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: isoLocal(new Date())
  });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'expenses'), orderBy('date', 'desc'));
    return onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const monthEntries = useMemo(
    () => entries.filter((e) => inMonth(e, cursor)),
    [entries, cursor]
  );

  const totals = useMemo(() => {
    let income = 0, expense = 0;
    monthEntries.forEach((e) => {
      const amt = Number(e.amount) || 0;
      if (e.type === 'income') income += amt;
      else expense += amt;
    });
    return { income, expense, balance: income - expense };
  }, [monthEntries]);

  const chartData = useMemo(() => {
    const byCat = {};
    monthEntries.filter((e) => e.type === 'expense').forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0);
    });
    return EXPENSE_CATEGORIES
      .map((c) => ({ category: c, value: byCat[c] || 0 }))
      .filter((d) => d.value > 0);
  }, [monthEntries]);

  const last3 = useMemo(() => {
    const arr = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1);
      const spent = entries
        .filter((e) => e.type === 'expense' && inMonth(e, d))
        .reduce((s, e) => s + Number(e.amount || 0), 0);
      arr.push({ month: d.toLocaleString('en-US', { month: 'short' }), value: spent });
    }
    return arr;
  }, [entries, cursor]);

  function handleCategoryChange(category) {
    if (INCOME_CATEGORIES.includes(category) && (category === 'Salary' || category === 'Freelance')) {
      setForm((f) => ({ ...f, category, type: 'income' }));
    } else {
      setForm((f) => ({ ...f, category }));
    }
  }

  function handleTypeChange(type) {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((f) => ({ ...f, type, category: list[0] }));
  }

  async function addEntry(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.amount) return;
    await addDoc(collection(db, 'users', user.uid, 'expenses'), {
      name: form.name.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      date: form.date,
      createdAt: serverTimestamp()
    });
    setForm({ ...form, name: '', amount: '' });
    toast.success('Entry saved');
  }

  async function removeEntry(id) {
    await deleteDoc(doc(db, 'users', user.uid, 'expenses', id));
  }

  async function clearMonth() {
    if (!confirm(`Delete all entries for ${monthLabel(cursor)}? This cannot be undone.`)) return;
    if (monthEntries.length === 0) return;
    const batch = writeBatch(db);
    monthEntries.forEach((m) => batch.delete(doc(db, 'users', user.uid, 'expenses', m.id)));
    await batch.commit();
    toast.success('Month cleared');
  }

  const categoryOptions = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-5 pb-6">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="p-2 rounded-lg bg-card border border-border press"
        >
          <FiChevronLeft />
        </button>
        <div className="text-center">
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted">Tracking</div>
          <div className="text-lg font-semibold">{monthLabel(cursor)}</div>
        </div>
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="p-2 rounded-lg bg-card border border-border press"
        >
          <FiChevronRight />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <SummaryCard label="Income" value={totals.income} accent="text-emerald-300" />
        <SummaryCard label="Spent" value={totals.expense} accent="text-rose-300" />
        <SummaryCard label="Balance" value={totals.balance} accent="text-accent" />
      </div>

      {/* Add form */}
      <form onSubmit={addEntry} className="bg-card border border-border rounded-2xl p-4 space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium press ${
              form.type === 'expense' ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40' : 'bg-bg border border-border text-muted'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium press ${
              form.type === 'income' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40' : 'bg-bg border border-border text-muted'
            }`}
          >
            Income
          </button>
        </div>

        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Description"
          className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60"
          required
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="decimal"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="Amount"
            className="bg-bg border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 font-mono"
            required
            min="0"
            step="0.01"
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="bg-bg border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 font-mono"
          />
        </div>

        <select
          value={form.category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-sm outline-none"
        >
          {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <button type="submit" className="w-full py-2.5 rounded-lg bg-accent text-bg font-semibold press flex items-center justify-center gap-2">
          <FiPlus /> Add entry
        </button>
      </form>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Spending by category</div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="#22222e" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: '#8a8a9a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8a8a9a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#12121a', border: '1px solid #22222e', borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: 'rgba(249,115,22,0.08)' }}
                  formatter={(v) => `₹${v}`}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#f97316'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 3-month sparkline */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Last 3 months — spending</div>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last3}>
              <XAxis dataKey="month" tick={{ fill: '#8a8a9a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#12121a', border: '1px solid #22222e', borderRadius: 8, fontSize: 12 }}
                cursor={{ fill: 'rgba(249,115,22,0.08)' }}
                formatter={(v) => `₹${v}`}
              />
              <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">{monthEntries.length} transactions</h3>
          <button onClick={clearMonth} className="text-xs text-muted hover:text-rose-300 press">Clear month</button>
        </div>
        <ul className="space-y-2">
          {monthEntries.length === 0 && (
            <li className="text-center text-sm text-muted py-8 border border-dashed border-border rounded-xl">
              No entries this month yet
            </li>
          )}
          {monthEntries.map((entry) => (
            <li key={entry.id} className="group bg-card border border-border rounded-xl p-3 flex items-center gap-3 press">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-bold"
                style={{ background: `${CATEGORY_COLORS[entry.category] || '#f97316'}20`, color: CATEGORY_COLORS[entry.category] || '#f97316' }}
              >
                {entry.category.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{entry.name}</div>
                <div className="text-[11px] text-muted">{entry.category} · {entry.date}</div>
              </div>
              <div className={`font-mono text-sm font-semibold ${entry.type === 'income' ? 'text-emerald-300' : 'text-rose-300'}`}>
                {entry.type === 'income' ? '+' : '−'}₹{Number(entry.amount).toLocaleString()}
              </div>
              <button
                onClick={() => removeEntry(entry.id)}
                className="text-muted hover:text-rose-300 opacity-0 group-hover:opacity-100 transition"
              >
                <FiTrash2 />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, accent }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-3">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted">{label}</div>
      <div className={`font-mono text-lg md:text-xl font-bold mt-1 ${accent}`}>
        ₹{Number(value).toLocaleString()}
      </div>
    </div>
  );
}
