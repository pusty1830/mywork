import { useEffect, useRef, useState } from 'react';
import { FiX, FiPlay, FiPause, FiRotateCcw } from 'react-icons/fi';
import toast from 'react-hot-toast';

const POMODORO = 25 * 60;

export default function FocusMode({ open, onClose }) {
  const [secondsLeft, setSecondsLeft] = useState(POMODORO);
  const [running, setRunning] = useState(false);
  const tickRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(POMODORO);
    setRunning(true);
  }, [open]);

  useEffect(() => {
    if (!running) {
      clearInterval(tickRef.current);
      return;
    }
    tickRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(tickRef.current);
          setRunning(false);
          toast.success('Focus session complete! Take a 5 min break.');
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Focus session complete', { body: 'Take a 5 minute break.' });
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [running]);

  if (!open) return null;

  const mm = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const ss = (secondsLeft % 60).toString().padStart(2, '0');
  const pct = ((POMODORO - secondsLeft) / POMODORO) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-bg/95 backdrop-blur flex flex-col items-center justify-center px-6 modal-enter">
      <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full bg-card border border-border press">
        <FiX className="text-xl" />
      </button>

      <div className="text-[11px] uppercase tracking-[0.25em] text-accent mb-6">Focus Session</div>

      <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" stroke="#22222e" strokeWidth="3" fill="none" />
          <circle
            cx="50" cy="50" r="46"
            stroke="#f97316" strokeWidth="3" fill="none"
            strokeDasharray={`${2 * Math.PI * 46}`}
            strokeDashoffset={`${2 * Math.PI * 46 * (1 - pct / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s linear' }}
          />
        </svg>
        <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight">
          {mm}:{ss}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={() => setRunning((r) => !r)}
          className="px-6 py-3 rounded-xl bg-accent text-bg font-semibold flex items-center gap-2 press"
        >
          {running ? <><FiPause /> Pause</> : <><FiPlay /> Resume</>}
        </button>
        <button
          onClick={() => { setSecondsLeft(POMODORO); setRunning(false); }}
          className="px-4 py-3 rounded-xl bg-card border border-border press"
        >
          <FiRotateCcw />
        </button>
      </div>

      <div className="text-xs text-muted mt-6 text-center max-w-xs">
        Phone out of reach. No tabs. Just one block of deep work.
      </div>
    </div>
  );
}
