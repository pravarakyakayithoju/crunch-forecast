import { useEffect, useState } from 'react';
import { useStore } from './store';
import type { Role } from './data';

export function useHashRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || 'student').split('/');
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const on = () => setParts(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const role = (['student', 'faculty', 'admin'].includes(parts[0]) ? parts[0] : 'student') as Role;
  return { role, page: parts[1] ?? '' };
}

export const navigate = (href: string) => { window.location.hash = href.replace(/^#/, ''); };

/** Re-renders every `ms` so timers stay live. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Chart colours that follow light/dark mode. */
export function usePalette() {
  const dark = useStore((s) => s.dark);
  return dark
    ? { calm: '#4AD091', busy: '#FBBF4D', crunch: '#FF7A69', urgent: '#EF4444', plum: '#E879F9', pine: '#8B8CFF', line: '#272B40', muted: '#969CB8', ink: '#ECEEFA', surface: '#131626', done: '#2A2E45' }
    : { calm: '#34B27B', busy: '#F5A623', crunch: '#EF5A4C', urgent: '#DC2626', plum: '#C026D3', pine: '#4F46E5', line: '#E4E6F0', muted: '#646A82', ink: '#111327', surface: '#FFFFFF', done: '#DADDEB' };
}
