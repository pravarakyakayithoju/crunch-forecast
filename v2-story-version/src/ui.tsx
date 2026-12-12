import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { LEVEL_HEX, levelOf } from './data';

export const Sample = ({ text = 'Sample data' }: { text?: string }) => (
  <span className="rounded-full bg-sand-200 px-2 py-0.5 text-xs font-medium text-sand-800">{text}</span>
);

/** Shown on every student screen. */
export function CrisisLink() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-sand-200 bg-sand-50 px-4 py-2 text-xs">
      <button className="font-semibold text-crunch-ink underline" onClick={() => setOpen(!open)} aria-expanded={open}>
        Need help right now?
      </button>
      {open && (
        <p className="mt-1 text-ink">
          Emergency: <a className="font-bold" href="tel:112">112</a> · Tele-MANAS (24/7, free):{' '}
          <a className="font-bold" href="tel:14416">14416</a>
        </p>
      )}
    </div>
  );
}

export function Phone({ children, title = 'Crunch Forecast' }: { children: ReactNode; title?: string }) {
  return (
    <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[2rem] border-[6px] border-ink bg-white shadow-phone">
      <div className="flex items-center justify-between bg-teal-700 px-4 py-2 text-white">
        <span className="font-heading text-sm font-semibold">{title}</span>
        <span className="text-xs opacity-80">Ananya’s phone</span>
      </div>
      <div className="min-h-[440px] p-4">{children}</div>
      <CrisisLink />
    </div>
  );
}

type BarsProps = { values: number[]; max: number; selected?: number; onSelect?: (week: number) => void; decimals?: number; raise?: number[] };

/** 12 weekly bars. Height = points, colour = Calm / Busy / Crunch. */
export function Bars({ values, max, selected, onSelect, decimals = 0, raise = [] }: BarsProps) {
  return (
    <div className="flex h-44 items-end gap-1" role="list" aria-label="Weekly load, weeks 1 to 12">
      {values.map((v, i) => {
        const week = i + 1;
        const lvl = Math.min(3, levelOf(v) + (raise.includes(week) ? 1 : 0));
        return (
          <button
            key={week}
            role="listitem"
            disabled={!onSelect}
            onClick={() => onSelect?.(week)}
            aria-label={`Week ${week}: ${v.toFixed(decimals)} points`}
            className={`flex h-full flex-1 flex-col items-center justify-end rounded-md pb-0.5 ${selected === week ? 'bg-teal-50 ring-2 ring-teal-600' : ''}`}
          >
            <span className="text-[10px] font-semibold text-ink-soft">{v.toFixed(decimals)}</span>
            <motion.div
              className="w-full rounded-t-md"
              initial={false}
              animate={{ height: `${Math.max(4, (Math.min(v, max) / max) * 75)}%`, backgroundColor: LEVEL_HEX[lvl] }}
              transition={{ duration: 0.6 }}
            />
            <span className="mt-1 text-[10px] text-ink-soft">{week}</span>
          </button>
        );
      })}
    </div>
  );
}

export const Legend = () => (
  <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink-soft">
    {[['Calm 0–4', 0], ['Busy 5–8', 1], ['Crunch 9+', 2]].map(([t, l]) => (
      <span key={t} className="flex items-center gap-1">
        <i className="h-2.5 w-2.5 rounded-sm" style={{ background: LEVEL_HEX[l as number] }} /> {t}
      </span>
    ))}
  </div>
);
