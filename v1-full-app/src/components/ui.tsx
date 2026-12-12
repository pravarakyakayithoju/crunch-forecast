import { motion } from 'framer-motion';
import { useId, useState, type ReactNode } from 'react';
import { LOAD_NAMES, RISK_NAMES } from '../lib/risk';

export type IconName =
  | 'phone' | 'shield' | 'sun' | 'moon' | 'chevron' | 'check' | 'x' | 'arrow' | 'calendar' | 'heart' | 'users'
  | 'sparkle' | 'info' | 'lock' | 'trash' | 'clock' | 'chat' | 'book' | 'flag' | 'present' | 'eye' | 'eyeOff'
  | 'leaf' | 'bell' | 'move' | 'mail' | 'globe' | 'alert' | 'home' | 'user' | 'plan';

const PATHS: Record<IconName, string> = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
  chevron: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5L20 7',
  x: 'M6 6l12 12M18 6L6 18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  calendar: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M16 3.5a4 4 0 010 7M22 21v-1a6 6 0 00-4-5.6',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-5M12 8h.01',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  chat: 'M21 12a8 8 0 01-11.8 7L4 20l1.1-4.4A8 8 0 1121 12z',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  present: 'M3 4h18v12H3zM8 20h8M12 16v4',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.6 9.6 0 004.4-1',
  leaf: 'M5 21c0-9 5-15 15-16-1 10-7 15-15 16zM5 21l7-7',
  bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4l2-2zM10 20a2 2 0 004 0',
  move: 'M12 3v18M12 3l-4 4M12 3l4 4M12 21l-4-4M12 21l4-4',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  globe: 'M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20',
  alert: 'M12 3l10 18H2L12 3zM12 10v4M12 17h.01',
  home: 'M3 11l9-8 9 8M5 9v12h14V9',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  plan: 'M4 6h10M4 12h16M4 18h7M17 4l3 2-3 2M14 16l3 2-3 2',
};

export function Icon({ name, className = 'h-5 w-5', title }: { name: IconName; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}

export function SampleBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-sand-200 px-2 py-0.5 text-xs font-semibold text-sand-900 dark:bg-night-600 dark:text-sand-200 ${className}`}
    >
      <Icon name="info" className="h-3.5 w-3.5" /> Sample data
    </span>
  );
}

const toneCls = {
  calm: 'bg-calm-soft text-calm-ink ring-calm/30 dark:bg-calm/20 dark:text-[#9be0b8]',
  busy: 'bg-busy-soft text-busy-ink ring-busy/40 dark:bg-busy/20 dark:text-[#f6d38a]',
  crunch: 'bg-crunch-soft text-crunch-ink ring-crunch/40 dark:bg-crunch/25 dark:text-[#ffb7a6]',
  teal: 'bg-teal-50 text-teal-800 ring-teal-600/20 dark:bg-teal-900/50 dark:text-teal-100',
  neutral: 'bg-sand-200 text-sand-900 ring-sand-400/30 dark:bg-night-600 dark:text-sand-100',
};
export type Tone = keyof typeof toneCls;

export function Chip({ tone = 'teal', children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold ring-1 ${toneCls[tone]} ${className}`}>
      {children}
    </span>
  );
}

export const toneFor = (level: number): Tone => (level <= 0 ? 'calm' : level === 1 ? 'busy' : 'crunch');
export const fillFor = (level: number) => (level <= 0 ? 'bg-calm' : level === 1 ? 'bg-busy' : 'bg-crunch');
export const hexFor = (level: number) => (level <= 0 ? '#2f8f5b' : level === 1 ? '#d99a1e' : '#e0614a');

export function RiskChip({ risk }: { risk: number }) {
  return (
    <Chip tone={toneFor(risk)}>
      <span className={`h-2 w-2 rounded-full ${fillFor(risk)}`} />
      {RISK_NAMES[risk]}
    </Chip>
  );
}

export function LoadChip({ level }: { level: number }) {
  return (
    <Chip tone={toneFor(level)}>
      <span className={`h-2 w-2 rounded-full ${fillFor(level)}`} />
      {LOAD_NAMES[level]}
    </Chip>
  );
}

export function Toggle({
  checked, onChange, label, description, icon,
}: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: ReactNode; icon?: IconName }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3 py-3">
      {icon && (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
          <Icon name={icon} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block cursor-pointer font-semibold">
          {label}
        </label>
        {description && <p className="mt-0.5 text-[15px] muted">{description}</p>}
      </div>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex min-h-[44px] shrink-0 items-center"
      >
        <span className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${checked ? 'bg-teal-600 dark:bg-teal-400' : 'bg-sand-300 dark:bg-night-600'}`}>
          <motion.span
            layout
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            className={`inline-block h-5 w-5 rounded-full bg-white shadow ${checked ? 'ml-6' : 'ml-1'}`}
          />
        </span>
        <span className="sr-only">{checked ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}

export function Why({ items, total, label = 'Why?', defaultOpen = false }: { items: string[]; total?: string; label?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
      >
        <Icon name="info" className="h-4 w-4" /> {label}
        <Icon name="chevron" className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-1 space-y-1 rounded-xl bg-sand-50 p-3 text-[15px] dark:bg-night-700">
          {items.map((w) => (
            <li key={w} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
              <span>{w}</span>
            </li>
          ))}
          {total && <li className="border-t border-sand-200 pt-1 font-semibold dark:border-night-600">{total}</li>}
        </motion.ul>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-teal-950/40 p-4 sm:items-center" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost -mr-2 -mt-2 px-2" aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function SectionTitle({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="label-sm mb-1">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      {sub && <p className="mt-2 max-w-3xl text-lg muted">{sub}</p>}
    </div>
  );
}
