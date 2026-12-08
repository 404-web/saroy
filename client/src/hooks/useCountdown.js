import { useNow } from './useNow';

// Elapsed time since `start` vs a target in minutes → { elapsed, ratio, state: 'ok'|'warn'|'late' }
export function useCountdown(start, targetMinutes, warnAt = 0.8) {
  const now = useNow(1000);
  const elapsed = start ? now - new Date(start).getTime() : 0;
  const ratio = targetMinutes ? elapsed / (targetMinutes * 60000) : 0;
  const state = ratio >= 1 ? 'late' : ratio >= warnAt ? 'warn' : 'ok';
  return { elapsed, ratio, state, remaining: targetMinutes * 60000 - elapsed };
}
