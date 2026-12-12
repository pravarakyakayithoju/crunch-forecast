import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { CURRENT_WEEK, type Task } from '../data';
import { LEVELS, weekList, weekRisk, weekTotal } from '../logic';
import { usePalette } from '../hooks';

/** The signature visual: 12 tall weekly bars, score above, week below. */
export default function TermBars({ tasks, stress, selected, onSelect, tall = false }: {
  tasks: Task[]; stress?: number; selected?: number; onSelect?: (w: number) => void; tall?: boolean;
}) {
  const pal = usePalette();
  const colours = [pal.calm, pal.busy, pal.crunch];
  const max = 15;
  return (
    <div className={`relative flex items-end gap-1.5 sm:gap-2.5 ${tall ? 'h-72' : 'h-56'}`} role="group" aria-label="Term forecast, weeks 1 to 12">
      {weekList.map((w) => {
        const past = w < CURRENT_WEEK;
        const r = weekRisk(tasks, w, stress);
        const value = past ? weekTotal(tasks, w) : r.points;
        const h = Math.max(4, (Math.min(value, max) / max) * 78);
        const isSel = selected === w;
        return (
          <button
            key={w}
            onClick={() => onSelect?.(w)}
            disabled={!onSelect}
            aria-pressed={isSel}
            aria-label={past ? `Week ${w}: completed` : `Week ${w}: ${r.points} points, ${LEVELS[r.load]}${r.raised ? ', raised by stress' : ''}`}
            className={`group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end rounded-2xl pb-1.5 pt-6 transition-all ${onSelect ? 'hover:bg-pine-soft/60' : ''} ${isSel ? 'bg-pine-soft ring-1 ring-inset ring-pine/25' : ''}`}
          >
            {w === CURRENT_WEEK && (
              <span className="absolute top-0 rounded-full bg-gradient-to-r from-pine to-pine-2 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-on-pine shadow-glow">Now</span>
            )}
            {r.raised && !past && (
              <span className="mb-0.5 flex items-center text-[11px] font-bold text-plum" title="Raised by stress"><ArrowUp size={12} /><span className="hidden sm:inline">stress</span></span>
            )}
            <span className={`num mb-1 text-[13px] font-extrabold ${past ? 'text-muted' : 'text-ink'}`}>{past ? '✓' : value}</span>
            <motion.div
              className="relative w-full max-w-[40px] overflow-hidden rounded-[12px] rounded-b-[6px]"
              initial={false}
              animate={{ height: `${h}%`, backgroundColor: past ? pal.done : colours[r.load], boxShadow: past ? '0 0 0 0 rgba(0,0,0,0)' : `0 10px 22px -10px ${colours[r.load]}` }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              style={{ outline: r.raised && !past ? `2px dashed ${pal.plum}` : undefined, outlineOffset: 3 }}
            >
              <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/10 to-transparent" />
            </motion.div>
            <span className={`num mt-2 text-[12px] ${isSel ? 'font-bold text-pine' : 'text-muted'}`}>W{w}</span>
          </button>
        );
      })}
    </div>
  );
}

export function BarLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted [&>span]:rounded-full [&>span]:border [&>span]:border-line [&>span]:bg-surface/70 [&>span]:px-2.5 [&>span]:py-1">
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-calm" />Calm 0–4</span>
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-busy" />Busy 5–11</span>
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-crunch" />Crunch 12+</span>
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm border-2 border-dashed border-plum" />Raised by stress 7+</span>
    </div>
  );
}
