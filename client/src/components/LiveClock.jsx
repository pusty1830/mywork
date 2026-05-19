import useNow from '../hooks/useNow';

export default function LiveClock({ compact = false }) {
  const now = useNow(1000);
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const ss = now.getSeconds().toString().padStart(2, '0');
  const day = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });

  if (compact) {
    return (
      <div className="font-mono text-sm tracking-wider text-textDim">
        {hh}:{mm}
      </div>
    );
  }

  return (
    <div className="flex items-baseline gap-3">
      <div className="font-mono text-2xl md:text-3xl font-bold tracking-tight">
        <span>{hh}</span>
        <span className="text-accent animate-pulseDot">:</span>
        <span>{mm}</span>
        <span className="text-muted text-base ml-1">:{ss}</span>
      </div>
      <div className="text-xs text-muted hidden sm:block">{day}</div>
    </div>
  );
}
