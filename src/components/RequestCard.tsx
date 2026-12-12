import { useState, type ReactNode } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import { REQ_TYPES, type Request } from '../data';
import { fmtRel, suggestPriority } from '../logic';
import { useNow, usePalette } from '../hooks';
import { PriorityPill, Sparkline, StatusPill } from './ui';

/** What staff see: only what the student chose to share. */
export default function RequestCard({ r, children, showDept }: { r: Request; children?: ReactNode; showDept?: boolean }) {
  const [why, setWhy] = useState(false);
  const pal = usePalette();
  const now = useNow(30000);
  const sp = suggestPriority(r);
  const priority = r.confirmedPriority ?? sp.priority;
  return (
    <article className={`card relative overflow-hidden p-5 sm:p-6 ${r.fromAnanya ? 'ring-2 ring-pine/40' : ''}`}>
      {r.fromAnanya && <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pine via-pine-2 to-plum" />}
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-pine/20 to-pine-2/20 font-display text-sm font-extrabold text-pine" aria-hidden>
          {r.student.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
        </span>
        <span className="min-w-0"><span className="block text-lg font-bold leading-tight">{r.student}</span><span className="block text-sm text-muted">{r.programme}</span></span>
        <span className="ml-auto flex items-center gap-2"><PriorityPill p={priority} /><StatusPill s={r.status} /></span>
      </div>
      <p className="mt-3 text-sm text-muted">
        <span className="font-bold text-ink">{REQ_TYPES[r.type].label}</span>{r.taskTitle ? ` · ${r.taskTitle}` : ''}{r.relaxation ? ` · ${r.relaxation}` : ''}{r.module && !r.taskTitle ? ` · ${r.module}` : ''}
        {showDept ? ` · ${r.dept}` : ''} · {fmtRel(r.created, now)}{r.auto ? ' · auto-notify (student’s own setting)' : ''}
      </p>
      <div className="mt-3 space-y-2 text-[15px]">
        {r.share.note ? <p className="rounded-2xl border-l-[3px] border-pine/50 bg-pine-soft/50 px-4 py-3 italic">“{r.note}”</p> : <Hidden what="Note" />}
        {r.share.forecast && r.forecastText ? <p><span className="font-bold">Forecast: </span>{r.forecastText}</p> : <Hidden what="Forecast" />}
        {r.share.stress && r.stressTrend ? (
          <p className="flex items-center gap-3"><span><span className="font-bold">Stress trend: </span><span className="num">{r.stressTrend.join(' → ')}</span> /10</span><Sparkline data={r.stressTrend} color={pal.plum} /></p>
        ) : <Hidden what="Stress trend" />}
      </div>
      <button className="mt-3 flex items-center gap-1 text-sm font-bold text-pine hover:underline" onClick={() => setWhy(!why)} aria-expanded={why}>
        {r.confirmedPriority ? `Priority confirmed: ${r.confirmedPriority}` : `Suggested priority: ${sp.priority}`} · Why this priority?<ChevronDown size={14} className={why ? 'rotate-180' : ''} />
      </button>
      {why && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-muted">
          {sp.why.map((w) => <li key={w}>{w}</li>)}
          <li>The system suggests; staff decide.</li>
        </ul>
      )}
      {r.outcome && <p className="mt-3 rounded-2xl bg-calm/15 p-3 text-sm font-bold text-calm-ink ring-1 ring-inset ring-calm/30">{r.outcome}</p>}
      {children && <div className="mt-4 border-t border-line pt-4">{children}</div>}
    </article>
  );
}

const Hidden = ({ what }: { what: string }) => (
  <p className="flex items-center gap-1.5 text-sm text-muted"><Lock size={13} aria-hidden />{what} not shared by the student</p>
);
