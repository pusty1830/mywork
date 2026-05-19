import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlay, FiPlus, FiEdit2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import useNow from '../hooks/useNow';
import useRoutine from '../hooks/useRoutine.js';
import {
  categoryStyles,
  findCurrentBlock,
  formatTime,
  blockDurationLabel,
  dayIndexToKey,
  ROUTINE_KEYS,
  ROUTINE_LABELS
} from '../data/schedule.js';
import FocusMode from '../components/FocusMode.jsx';
import BlockEditor from '../components/BlockEditor.jsx';

export default function Schedule() {
  const now = useNow(30_000);
  const todayKey = dayIndexToKey(now.getDay());
  const [tab, setTab] = useState(todayKey);
  const [focusOpen, setFocusOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [params, setParams] = useSearchParams();
  const currentRef = useRef(null);

  const { blocks, loading, addBlock, updateBlock, deleteBlock } = useRoutine(tab);

  useEffect(() => {
    if (params.get('focus') === '1') {
      setFocusOpen(true);
      params.delete('focus');
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const showingToday = tab === todayKey;
  const current = useMemo(
    () => (showingToday ? findCurrentBlock(blocks, now) : null),
    [blocks, now, showingToday]
  );

  useEffect(() => {
    if (currentRef.current) {
      currentRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [tab, blocks.length]);

  function openAdd() {
    setEditingBlock(null);
    setEditorOpen(true);
  }

  function openEdit(block) {
    setEditingBlock(block);
    setEditorOpen(true);
  }

  async function handleSave(data) {
    try {
      if (editingBlock) {
        await updateBlock(editingBlock.id, data);
        toast.success('Block updated');
      } else {
        await addBlock(data);
        toast.success('Block added');
      }
    } catch (e) {
      toast.error(e.message || 'Save failed');
    }
  }

  async function handleDelete() {
    if (!editingBlock) return;
    try {
      await deleteBlock(editingBlock.id);
      toast.success('Block deleted');
    } catch (e) {
      toast.error(e.message || 'Delete failed');
    }
  }

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="bg-card border border-border rounded-2xl p-1 inline-flex flex-1 sm:flex-none">
          {ROUTINE_KEYS.map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 sm:flex-none px-4 py-2 text-sm rounded-xl press transition ${
                tab === key ? 'bg-accent text-bg font-semibold' : 'text-textDim hover:text-white'
              }`}
            >
              {ROUTINE_LABELS[key]}
              {key === todayKey && tab !== key && (
                <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-accent align-middle" />
              )}
            </button>
          ))}
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-accent text-bg text-sm font-semibold press"
        >
          <FiPlus /> Add block
        </button>
      </div>

      <Legend />

      {loading ? (
        <div className="text-sm text-muted">Loading routine…</div>
      ) : blocks.length === 0 ? (
        <div className="text-sm text-muted bg-card border border-border rounded-2xl p-6 text-center">
          No blocks yet. Tap <span className="text-accent">Add block</span> to start your {ROUTINE_LABELS[tab].toLowerCase()} routine.
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-[18px] top-3 bottom-3 w-px bg-border" />
          <div className="space-y-2">
            {blocks.map((b) => {
              const isCurrent = current && b.id === current.id;
              return (
                <BlockRow
                  key={b.id}
                  block={b}
                  isCurrent={isCurrent}
                  refEl={isCurrent ? currentRef : null}
                  onFocus={() => setFocusOpen(true)}
                  onEdit={() => openEdit(b)}
                />
              );
            })}
          </div>
        </div>
      )}

      <FocusMode open={focusOpen} onClose={() => setFocusOpen(false)} />
      <BlockEditor
        open={editorOpen}
        block={editingBlock}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(categoryStyles).map(([key, s]) => (
        <div key={key} className={`flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md ${s.bg} ${s.text}`}>
          <span className={`w-2 h-2 rounded-full ${s.dot}`} />
          {s.label}
        </div>
      ))}
    </div>
  );
}

function BlockRow({ block, isCurrent, refEl, onFocus, onEdit }) {
  const s = categoryStyles[block.cat] || categoryStyles.routine;
  return (
    <div
      ref={refEl}
      className={`relative pl-10 pr-3 py-3 rounded-xl border ${
        isCurrent ? `${s.bg} ${s.ring} glow-ring` : 'border-transparent hover:bg-cardHover'
      } transition group`}
    >
      <div className={`absolute left-2 top-4 w-4 h-4 rounded-full border-4 border-bg ${s.dot}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${s.bg} ${s.text}`}>{s.label}</span>
            {block.priority && (
              <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/15 text-accent">★ Priority</span>
            )}
            {isCurrent && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white animate-pulseDot">Now</span>}
          </div>
          <div className="text-sm md:text-base font-semibold mt-1">{block.title}</div>
          {block.sub && <div className="text-xs text-muted">{block.sub}</div>}
          <div className="flex items-center gap-2 mt-2">
            {isCurrent && block.cat === 'learning' && (
              <button
                onClick={onFocus}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-accent text-bg font-semibold press"
              >
                <FiPlay className="text-[11px]" /> Focus mode
              </button>
            )}
            <button
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg text-muted hover:text-accent hover:bg-cardHover press opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              <FiEdit2 className="text-[11px]" /> Edit
            </button>
          </div>
        </div>
        <div className="text-right shrink-0 font-mono">
          <div className="text-sm">{formatTime(block.start)}</div>
          <div className="text-[11px] text-muted">→ {formatTime(block.end)}</div>
          <div className="text-[10px] text-muted mt-1">{blockDurationLabel(block)}</div>
        </div>
      </div>
    </div>
  );
}
