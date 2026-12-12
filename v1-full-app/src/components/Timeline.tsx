import { motion } from 'framer-motion';
import type { WeekForecast } from '../lib/risk';
import { RISK_NAMES } from '../lib/risk';
import { fillFor } from './ui';

export function Timeline({
  forecast, currentWeek, selected, onSelect, maxPoints = 16,
}: { forecast: WeekForecast[]; currentWeek: number; selected?: number; onSelect?: (w: number) => void; maxPoints?: number }) {
  return (
    <div>
      <div className="grid grid-cols-12 items-end gap-[3px]" role="list" aria-label="12-week term forecast">
        {forecast.map((f) => {
          const h = 18 + Math.min(1, f.points / maxPoints) * 62;
          const isSel = selected === f.week;
          const past = f.week < currentWeek;
          return (
            <button
              key={f.week}
              role="listitem"
              onClick={() => onSelect?.(f.week)}
              aria-label={`Week ${f.week}: ${f.points} points, ${RISK_NAMES[f.risk]}${f.moodRaised ? ', raised by mood' : ''}`}
              aria-pressed={isSel}
              className={`group relative flex min-h-[96px] flex-col items-center justify-end rounded-lg pb-1 pt-4 ${isSel ? 'bg-teal-50 ring-2 ring-teal-600 dark:bg-teal-900/40 dark:ring-teal-300' : 'hover:bg-sand-100 dark:hover:bg-night-700'}`}
            >
              <span className="absolute top-0.5 text-[11px] font-semibold tabular-nums text-ink-soft dark:text-sand-300">{f.points}</span>
              <motion.span
                layout
                initial={false}
                animate={{ height: h }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                className={`relative w-full rounded-md ${fillFor(f.risk)} ${past ? 'opacity-45' : ''}`}
              >
                {f.risk === 3 && <span className="absolute inset-x-0 top-1 text-center text-[11px] font-bold text-white">!</span>}
              </motion.span>
            </button>
          );
        })}
      </div>
      <div className="mt-1 grid grid-cols-12 gap-[3px] text-center text-[11px] font-semibold tabular-nums">
        {forecast.map((f) => (
          <span key={f.week} className={f.week === currentWeek ? 'rounded bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'text-ink-soft dark:text-sand-300'}>
            {f.week === currentWeek ? 'Now' : f.week}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm muted">
        <Legend cls="bg-calm" label="Calm 0–4" />
        <Legend cls="bg-busy" label="Busy 5–8" />
        <Legend cls="bg-crunch" label="Crunch 9+" />
      </div>
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded ${cls}`} /> {label}
    </span>
  );
}
