import { useEffect, useRef, useState } from 'react';
import { Bell as BellIcon } from 'lucide-react';
import { useStore } from '../store';
import type { Role } from '../data';
import { fmtRel } from '../logic';
import { navigate, useNow } from '../hooks';

export default function Bell({ role }: { role: Role }) {
  const notifs = useStore((s) => s.notifs).filter((n) => n.role === role);
  const markRead = useStore((s) => s.markRead);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const now = useNow(30000);
  const unread = notifs.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const toggle = () => {
    if (open) markRead(role);
    setOpen(!open);
  };

  return (
    <div className="relative" ref={ref}>
      <button className="btn-ghost relative w-10 px-0" onClick={toggle} aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        <BellIcon size={20} />
        {unread > 0 && <span className="num absolute right-0.5 top-0.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-gradient-to-br from-crunch to-plum px-1 text-[11px] font-bold text-white ring-2 ring-surface">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[min(92vw,390px)] overflow-hidden rounded-[24px] border border-line bg-surface/95 p-2 shadow-pop backdrop-blur-xl">
          <div className="flex items-center justify-between px-3 py-2.5">
            <p className="font-display text-lg font-bold">Notifications {unread > 0 && <span className="num ml-1 rounded-full bg-pine-soft px-2 py-0.5 text-xs text-pine">{unread} new</span>}</p>
            <button className="text-sm text-pine underline" onClick={() => markRead(role)}>Mark all read</button>
          </div>
          {notifs.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No notifications</p>}
          <ul className="max-h-[60vh] overflow-y-auto">
            {notifs.map((n) => (
              <li key={n.id}>
                <button className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-pine-soft ${n.read ? '' : 'bg-pine-soft/40'}`}
                  onClick={() => { if (n.href) navigate(n.href); markRead(role); setOpen(false); }}>
                  <i className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-line' : n.text.startsWith('URGENT') ? 'bg-urgent shadow-[0_0_0_4px_rgb(var(--urgent)/.18)]' : 'bg-pine shadow-[0_0_0_4px_rgb(var(--pine)/.15)]'}`} />
                  <span className="flex-1">
                    <span className={`block text-[15px] ${n.read ? 'text-muted' : 'font-medium'}`}>{n.text}</span>
                    <span className="text-xs text-muted">{fmtRel(n.at, now)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
