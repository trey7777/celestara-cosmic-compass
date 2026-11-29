import { useSyncExternalStore } from 'react';
import type { Observer } from './intelligence';
// Ephemeral observer context: never stored, never put into URLs or sent to a service in reference mode.
type Session = { observer: Observer | null; focus: string };
const empty: Session = { observer: null, focus: '' };
let value = empty;
const listeners = new Set<() => void>();
export function setSkySession(observer: Observer, focus: string) {
  value = { observer, focus };
  listeners.forEach(f => f());
}
export function clearSkySession() { value = empty; listeners.forEach(f => f()); }
export function useSkySession() {
  return useSyncExternalStore(f => { listeners.add(f); return () => listeners.delete(f); }, () => value, () => empty);
}
