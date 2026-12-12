import { useEffect, useRef, type ReactNode } from 'react';
import { Check, X, type LucideIcon } from 'lucide-react';
import type { Level } from '../logic';
import { LEVELS } from '../logic';
import type { Priority, ReqStatus } from '../data';

export function Card({ children, className = '', title, icon: Icon, action }: { children: ReactNode; className?: string; title?: string; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      {title && (
        <header className="mb-5 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-3 text-[18px] font-bold">{Icon && <span className="chip h-9 w-9"><Icon size={18} aria-hidden /></span>}{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="relative mb-7 overflow-hidden rounded-[28px] bg-night text-white shadow-pop">
      <div aria-hidden className="absolute inset-0 bg-cover bg-[center_38%] opacity-60 mix-blend-luminosity" style={{ backgroundImage: "url('/campus.jpg')" }} />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(115deg,rgba(14,16,36,.96)_0%,rgba(67,56,202,.82)_55%,rgba(162,28,175,.62)_100%)]" />
      <div aria-hidden className="dot-grid absolute inset-y-0 right-0 w-1/2 [mask-image:linear-gradient(to_left,black,transparent)]" />
      <div aria-hidden className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#E879F9] opacity-30 blur-3xl" />
      <div className="relative flex flex-wrap items-end justify-between gap-5 px-6 py-7 sm:px-9 sm:py-9">
        <div className="max-w-2xl">
          <h1 className="text-[32px] font-extrabold leading-[1.08] sm:text-[42px]">{title}</h1>
          {sub && <p className="mt-2 text-[15.5px] text-white/75">{sub}</p>}
        </div>
        {right}
      </div>
    </div>
  );
}

export const Sample = () => <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur"><i className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />Sample data</span>;

const LEVEL_PILL = ['bg-calm/15 text-calm-ink ring-calm/30', 'bg-busy/15 text-busy-ink ring-busy/35', 'bg-crunch/15 text-crunch-ink ring-crunch/30'];
export const LevelPill = ({ level, label }: { level: Level; label?: string }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-bold ring-1 ring-inset ${LEVEL_PILL[level]}`}>
    <i className={`h-2 w-2 rounded-full ${['bg-calm', 'bg-busy', 'bg-crunch'][level]}`} />{label ?? LEVELS[level]}
  </span>
);

const PR: Record<Priority, string> = { High: 'bg-crunch/15 text-crunch-ink ring-crunch/30', Medium: 'bg-busy/15 text-busy-ink ring-busy/35', Standard: 'bg-pine-soft text-pine ring-pine/20' };
export const PriorityPill = ({ p }: { p: Priority }) => <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ring-1 ring-inset ${PR[p]}`}>{p}</span>;

export const STATUS_LABEL: Record<ReqStatus, string> = {
  sent: 'Sent', seen: 'Seen', approved: 'Approved', alternative: 'Alternative proposed', talk: 'Talk scheduled',
  relaxed: 'Relaxation granted', referred: 'Referred to Wellbeing Hub', support: 'Support booked',
};
export const StatusPill = ({ s }: { s: ReqStatus }) => {
  const tone = s === 'sent' ? 'bg-line/60 text-ink ring-line' : s === 'seen' ? 'bg-busy/15 text-busy-ink ring-busy/35' : 'bg-calm/15 text-calm-ink ring-calm/30';
  return <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ring-1 ring-inset ${tone}`}>{STATUS_LABEL[s]}</span>;
};

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" className="h-8 w-24" aria-hidden preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Stat({ label, value, delta, spark, color, tone = 'text-ink', icon: Icon }: { label: string; value: ReactNode; delta?: string; spark?: number[]; color?: string; tone?: string; icon?: LucideIcon }) {
  return (
    <div className="card group relative flex flex-col justify-between gap-3 overflow-hidden p-5">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-pine/20 to-pine-2/10 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <p className="label relative flex items-center gap-2">{Icon && <span className="chip h-7 w-7 rounded-lg"><Icon size={14} aria-hidden /></span>}{label}</p>
      <div className="relative flex items-end justify-between gap-2">
        <p className={`num font-display text-[44px] font-extrabold leading-none tracking-tight ${tone}`}>{value}</p>
        {spark && color && <Sparkline data={spark} color={color} />}
      </div>
      {delta && <p className="relative text-[13px] text-muted">{delta}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-start justify-between gap-4 py-2">
      <span><span className="font-medium">{label}</span>{desc && <span className="block text-sm text-muted">{desc}</span>}</span>
      <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-all ${checked ? 'bg-gradient-to-r from-pine to-pine-2 shadow-glow' : 'bg-line'}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLElement>('button, input, textarea, select')?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A0C16]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-line bg-surface p-6 shadow-pop sm:rounded-[28px] sm:p-7">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pine via-pine-2 to-plum" />
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          <button className="btn-ghost btn-sm" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Why({ lines, total, notes, resultLabel }: { lines: { text: string; value: number }[]; total: number; notes: string[]; resultLabel: string }) {
  return (
    <div className="rounded-2xl border border-pine/15 bg-gradient-to-br from-pine-soft/70 to-transparent p-4 text-[15px]">
      <p className="label mb-2">Why?</p>
      <ul className="num space-y-1">
        {lines.map((l) => <li key={l.text} className="flex justify-between"><span>{l.text}</span><span>{l.value}</span></li>)}
        <li className="flex justify-between border-t border-line pt-1 font-bold"><span>Total</span><span>{total} points</span></li>
      </ul>
      {notes.map((n) => <p key={n} className="mt-1 text-sm text-muted">{n}</p>)}
      <p className="mt-2 text-sm font-bold">= {resultLabel}</p>
      <p className="mt-2 text-xs text-muted">Deadline 2 · exam 3 · lab or presentation 1. Calm 0–4, Busy 5–11, Crunch 12+.</p>
    </div>
  );
}

export const Empty = ({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) => (
  <div className="flex flex-col items-center gap-2 py-10 text-center">
    <span className="chip mb-1 h-14 w-14 rounded-2xl"><Icon size={26} aria-hidden /></span>
    <p className="font-bold">{title}</p>
    <p className="max-w-xs text-sm text-muted">{text}</p>
  </div>
);

export function Timeline({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 ${i <= current ? 'font-bold text-ink' : 'text-muted'}`}>
            {i < current
              ? <i className="grid h-[18px] w-[18px] place-items-center rounded-full bg-gradient-to-br from-pine to-pine-2 text-on-pine"><Check size={11} strokeWidth={3} /></i>
              : <i className={`h-[18px] w-[18px] rounded-full ${i === current ? 'border-[5px] border-busy bg-surface shadow-[0_0_0_4px_rgb(var(--busy)/.2)]' : 'border-2 border-line bg-surface'}`} />}
            {s}
          </span>
          {i < steps.length - 1 && <span className={`h-0.5 w-6 rounded-full ${i < current ? 'bg-gradient-to-r from-pine to-pine-2' : 'bg-line'}`} />}
        </li>
      ))}
    </ol>
  );
}
