import { useState } from 'react';
import { Siren } from 'lucide-react';
import { COUNSELLORS, type Urgent } from '../../data';
import { fmtAgo } from '../../logic';
import { useStore } from '../../store';
import { useNow } from '../../hooks';
import { Timeline } from '../../components/ui';

const STEPS = ['Received', 'Acknowledged', 'Counsellor assigned', 'Calling now', 'Resolved'];
const IDX = { received: 0, acknowledged: 1, assigned: 2, calling: 3, resolved: 4 } as const;

/** Pinned on every admin page while a case is open. */
export function UrgentQueue() {
  const open = useStore((s) => s.urgent).filter((u) => u.status !== 'resolved');
  if (!open.length) return null;
  return (
    <section aria-label="Urgent queue" className="mb-8 space-y-3">
      <p className="label flex items-center gap-1.5 !text-urgent"><Siren size={14} />Urgent queue · {open.length} open</p>
      {open.map((u) => <UrgentCard key={u.id} u={u} />)}
    </section>
  );
}

function UrgentCard({ u }: { u: Urgent }) {
  const act = useStore((s) => s.urgentAction);
  const now = useNow();
  const [counsellor, setCounsellor] = useState(COUNSELLORS[0]);
  const [note, setNote] = useState('Spoke with student; follow-up booked for Thursday.');
  const elapsed = now - u.created;
  const pct = Math.min(100, (elapsed / 3_600_000) * 100);
  return (
    <article className="card border-l-[6px] border-l-urgent p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="relative inline-flex items-center rounded-full bg-urgent px-2.5 py-0.5 text-xs font-bold tracking-wide text-white">
          <span className="absolute inset-0 animate-ping rounded-full bg-urgent opacity-40 motion-reduce:hidden" aria-hidden />URGENT
        </span>
        <p className="text-lg font-bold">{u.student} · call-back requested</p>
        <p className="num ml-auto font-bold text-urgent" aria-live="off">Received {fmtAgo(elapsed)} ago</p>
      </div>
      <p className="mt-1 text-sm text-muted">Source: {u.source} · student-initiated, so it comes straight here · target: call within 60 min{u.counsellor && u.status !== 'acknowledged' ? ` · ${u.counsellor}` : ''}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full bg-urgent transition-all" style={{ width: `${pct}%` }} /></div>
      <div className="mt-4"><Timeline steps={STEPS} current={IDX[u.status]} /></div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {u.status === 'received' && <button className="btn-urgent" onClick={() => act(u.id, 'acknowledged')}>Acknowledge</button>}
        {u.status === 'acknowledged' && <>
          <select className="input w-auto" value={counsellor} onChange={(e) => setCounsellor(e.target.value)} aria-label="Counsellor">{COUNSELLORS.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="btn-urgent" onClick={() => act(u.id, 'assigned', { counsellor })}>Assign counsellor</button>
        </>}
        {u.status === 'assigned' && <button className="btn-urgent" onClick={() => act(u.id, 'calling')}>Mark “Calling now”</button>}
        {u.status === 'calling' && <>
          <input className="input min-w-[260px] flex-1" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Resolution note" />
          <button className="btn-primary" onClick={() => act(u.id, 'resolved', { note })}>Resolve with note</button>
        </>}
      </div>
    </article>
  );
}
