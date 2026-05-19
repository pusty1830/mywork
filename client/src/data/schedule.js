// Color tokens map to tailwind classes used below
// Categories: learning | office | reset | freelance | free | routine

export const categoryStyles = {
  learning:  { dot: 'bg-orange-500',  ring: 'border-orange-500/40',  text: 'text-orange-300',  bg: 'bg-orange-500/10', label: 'Learning' },
  office:    { dot: 'bg-sky-500',     ring: 'border-sky-500/40',     text: 'text-sky-300',     bg: 'bg-sky-500/10',    label: 'Office' },
  reset:     { dot: 'bg-emerald-500', ring: 'border-emerald-500/40', text: 'text-emerald-300', bg: 'bg-emerald-500/10',label: 'Reset / Exercise' },
  freelance: { dot: 'bg-yellow-400',  ring: 'border-yellow-400/40',  text: 'text-yellow-200',  bg: 'bg-yellow-400/10', label: 'Freelance' },
  free:      { dot: 'bg-purple-500',  ring: 'border-purple-500/40',  text: 'text-purple-300',  bg: 'bg-purple-500/10', label: 'Free time' },
  routine:   { dot: 'bg-zinc-500',    ring: 'border-zinc-500/40',    text: 'text-zinc-300',    bg: 'bg-zinc-500/10',   label: 'Routine' }
};

// Helpers: time stored as minutes from 00:00 for easy comparison
const t = (h, m = 0) => h * 60 + m;

export const weekdaySchedule = [
  { start: t(6, 30),  end: t(7, 15),  title: 'Wake up + Morning routine', sub: 'No phone',                     cat: 'routine' },
  { start: t(7, 15),  end: t(8, 15),  title: 'DS/AI/ML Learning block',   sub: '1 hour deep focus',            cat: 'learning', priority: true },
  { start: t(8, 15),  end: t(9, 0),   title: 'Get ready for office',      sub: 'Shower, breakfast, pack',      cat: 'routine' },
  { start: t(9, 0),   end: t(9, 30),  title: 'Walk to office',            sub: 'Podcast time',                 cat: 'routine' },
  { start: t(9, 30),  end: t(19, 0),  title: 'Office work',               sub: 'Day job',                      cat: 'office' },
  { start: t(19, 0),  end: t(19, 30), title: 'Walk home',                 sub: 'Decompress',                   cat: 'routine' },
  { start: t(19, 30), end: t(20, 0),  title: 'Reset ritual',              sub: 'Change, wash face, stretch',   cat: 'reset' },
  { start: t(20, 0),  end: t(20, 30), title: 'Dinner',                    sub: 'Eat slowly, no screens',       cat: 'routine' },
  { start: t(20, 30), end: t(21, 30), title: 'Flex block',                sub: 'Freelance or extra learning',  cat: 'freelance' },
  { start: t(21, 30), end: t(22, 30), title: 'Free time',                 sub: 'Recharge',                     cat: 'free' },
  { start: t(22, 30), end: t(23, 0),  title: 'Wind down',                 sub: 'Sleep by 11',                  cat: 'routine' }
];

export const saturdaySchedule = [
  { start: t(7, 0),   end: t(7, 30),  title: 'Wake up',                   sub: 'Slow start',                   cat: 'routine' },
  { start: t(7, 30),  end: t(10, 30), title: 'Deep learning session',     sub: '3 hours',                      cat: 'learning', priority: true },
  { start: t(10, 30), end: t(11, 0),  title: 'Exercise',                  sub: 'Get the body moving',          cat: 'reset' },
  { start: t(11, 0),  end: t(14, 0),  title: 'Freelance work block',      sub: '3 hours',                      cat: 'freelance' },
  { start: t(14, 0),  end: t(15, 0),  title: 'Lunch + rest',              sub: 'Slow lunch',                   cat: 'routine' },
  { start: t(15, 0),  end: t(23, 59), title: 'Free time',                 sub: 'Whatever you want',            cat: 'free' }
];

export const sundaySchedule = [
  { start: t(7, 30),  end: t(8, 30),  title: 'Wake up',                   sub: 'Easy morning',                 cat: 'routine' },
  { start: t(8, 30),  end: t(10, 30), title: 'Learning + weekly review',  sub: '2 hours',                      cat: 'learning', priority: true },
  { start: t(10, 30), end: t(12, 0),  title: 'Freelance overflow',        sub: 'Only if needed',               cat: 'freelance' },
  { start: t(12, 0),  end: t(23, 59), title: 'Full rest day',             sub: 'Recharge for the week',        cat: 'free' }
];

export const ROUTINE_KEYS = ['weekday', 'saturday', 'sunday'];

export const ROUTINE_LABELS = {
  weekday: 'Weekday',
  saturday: 'Saturday',
  sunday: 'Sunday'
};

export function dayIndexToKey(dayIndex) {
  if (dayIndex === 0) return 'sunday';
  if (dayIndex === 6) return 'saturday';
  return 'weekday';
}

export function defaultsFor(key) {
  if (key === 'saturday') return saturdaySchedule;
  if (key === 'sunday') return sundaySchedule;
  return weekdaySchedule;
}

export function scheduleForDay(dayIndex) {
  const key = dayIndexToKey(dayIndex);
  return { key, blocks: defaultsFor(key), label: ROUTINE_LABELS[key] };
}

export function findCurrentBlock(blocks, now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return blocks.find((b) => minutes >= b.start && minutes < b.end) || null;
}

export function findNextBlock(blocks, now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return blocks.find((b) => b.start > minutes) || null;
}

export function formatTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function blockDurationLabel(b) {
  const mins = b.end - b.start;
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }
  return `${mins}m`;
}
