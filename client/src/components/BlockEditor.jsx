import { useEffect, useState } from 'react';
import { FiX, FiTrash2 } from 'react-icons/fi';
import { categoryStyles } from '../data/schedule.js';

const minutesToTime = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const timeToMinutes = (str) => {
  if (!str) return 0;
  const [h, m] = str.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const emptyForm = {
  title: '',
  sub: '',
  startStr: '08:00',
  endStr: '09:00',
  cat: 'routine',
  priority: false
};

export default function BlockEditor({ open, block, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const isEdit = !!block;

  useEffect(() => {
    if (!open) return;
    if (block) {
      setForm({
        title: block.title || '',
        sub: block.sub || '',
        startStr: minutesToTime(block.start),
        endStr: minutesToTime(block.end),
        cat: block.cat || 'routine',
        priority: !!block.priority
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, block]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const start = timeToMinutes(form.startStr);
    const end = timeToMinutes(form.endStr);
    if (!form.title.trim()) return;
    if (end <= start) return;
    try {
      setSaving(true);
      await onSave({
        title: form.title.trim(),
        sub: form.sub.trim(),
        start,
        end,
        cat: form.cat,
        priority: form.priority
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!isEdit) return;
    setSaving(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-3 py-4">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-5 animate-slideUp">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{isEdit ? 'Edit block' : 'Add block'}</h2>
          <button onClick={onClose} className="text-muted hover:text-white press p-1">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              placeholder="e.g. Morning learning"
              className="w-full px-3 py-2.5 rounded-xl bg-bg border border-border focus:outline-none focus:border-accent/60 text-sm placeholder:text-muted"
            />
          </Field>

          <Field label="Note">
            <input
              value={form.sub}
              onChange={(e) => setForm({ ...form, sub: e.target.value })}
              placeholder="Optional detail"
              className="w-full px-3 py-2.5 rounded-xl bg-bg border border-border focus:outline-none focus:border-accent/60 text-sm placeholder:text-muted"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start">
              <input
                type="time"
                value={form.startStr}
                onChange={(e) => setForm({ ...form, startStr: e.target.value })}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-bg border border-border focus:outline-none focus:border-accent/60 text-sm"
              />
            </Field>
            <Field label="End">
              <input
                type="time"
                value={form.endStr}
                onChange={(e) => setForm({ ...form, endStr: e.target.value })}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-bg border border-border focus:outline-none focus:border-accent/60 text-sm"
              />
            </Field>
          </div>

          <Field label="Category">
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(categoryStyles).map(([key, s]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setForm({ ...form, cat: key })}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs press ${
                    form.cat === key
                      ? `${s.bg} ${s.ring} ${s.text}`
                      : 'border-border text-textDim hover:bg-cardHover'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                  <span className="truncate">{s.label}</span>
                </button>
              ))}
            </div>
          </Field>

          <label className="flex items-center gap-2 text-sm text-textDim">
            <input
              type="checkbox"
              checked={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.checked })}
              className="accent-orange-500"
            />
            Mark as priority
          </label>

          <div className="flex items-center gap-2 pt-2">
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm text-red-300 hover:bg-red-500/10 border border-red-500/20 press disabled:opacity-50"
              >
                <FiTrash2 /> Delete
              </button>
            )}
            <div className="flex-1" />
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl text-sm text-muted hover:text-white press"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-accent text-bg text-sm font-semibold press disabled:opacity-50"
            >
              {saving ? '...' : isEdit ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wider text-muted block mb-1">{label}</span>
      {children}
    </label>
  );
}
