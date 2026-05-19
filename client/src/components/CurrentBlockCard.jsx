import { Link } from 'react-router-dom';
import { FiPlay, FiArrowRight } from 'react-icons/fi';
import useNow from '../hooks/useNow';
import useRoutine from '../hooks/useRoutine.js';
import {
  dayIndexToKey,
  ROUTINE_LABELS,
  findCurrentBlock,
  findNextBlock,
  formatTime,
  categoryStyles,
  blockDurationLabel
} from '../data/schedule.js';
import { NAV_BY_KEY } from '../navigation.js';

export default function CurrentBlockCard() {
  const now = useNow(15000);
  const key = dayIndexToKey(now.getDay());
  const label = ROUTINE_LABELS[key];
  const { blocks } = useRoutine(key);
  const current = findCurrentBlock(blocks, now);
  const next = findNextBlock(blocks, now);
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="bg-card border border-border rounded-2xl p-5 md:p-6 relative overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-1 bg-accent" />
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted">Right now · {label}</div>
        </div>
        <Link to={NAV_BY_KEY.schedule.path} className="text-xs text-accent flex items-center gap-1 press">
          Full day <FiArrowRight />
        </Link>
      </div>

      {current ? (
        <CurrentBlock block={current} minutesNow={minutesNow} />
      ) : (
        <div className="text-textDim text-sm">
          Nothing scheduled. Free time — use it wisely.
        </div>
      )}

      {next && (
        <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${categoryStyles[next.cat].dot}`} />
            <div>
              <div className="text-xs text-muted">Up next</div>
              <div className="text-sm font-medium">{next.title}</div>
            </div>
          </div>
          <div className="text-xs font-mono text-textDim">{formatTime(next.start)}</div>
        </div>
      )}
    </div>
  );
}

function CurrentBlock({ block, minutesNow }) {
  const s = categoryStyles[block.cat];
  const elapsed = minutesNow - block.start;
  const total = block.end - block.start;
  const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-md ${s.bg} ${s.text}`}>
            {s.label}{block.priority ? ' · Priority' : ''}
          </div>
          <div className="text-xl md:text-2xl font-bold mt-2">{block.title}</div>
          <div className="text-sm text-muted">{block.sub}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-sm">{formatTime(block.start)}</div>
          <div className="font-mono text-[11px] text-muted">→ {formatTime(block.end)}</div>
          <div className="text-[10px] text-muted mt-1">{blockDurationLabel(block)}</div>
        </div>
      </div>

      <div className="h-1.5 bg-border rounded-full overflow-hidden">
        <div className={`h-full ${s.dot}`} style={{ width: `${pct}%`, transition: 'width 800ms ease' }} />
      </div>
      <div className="text-[11px] text-muted font-mono mt-1.5">
        {pct.toFixed(0)}% through · {Math.max(0, total - elapsed)} min left
      </div>

      {block.cat === 'learning' && (
        <Link
          to={`${NAV_BY_KEY.schedule.path}?focus=1`}
          className="mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-accent text-bg text-xs font-semibold press"
        >
          <FiPlay /> Start focus session
        </Link>
      )}
    </div>
  );
}
