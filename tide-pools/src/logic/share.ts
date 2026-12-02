export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatShare(date: string, ticks: number, par: number, elapsedMs: number): string {
  const badge = ticks <= par ? ' 🌊' : '';
  return `🦀 Tide Pools ${date} | ${ticks} ticks (par ${par})${badge} | ${formatTime(elapsedMs)}`;
}
