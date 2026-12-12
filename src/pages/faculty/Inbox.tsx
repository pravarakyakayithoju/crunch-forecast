import { useEffect, useState, type ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { RELAXATIONS, TALK_SLOTS, WEEKS, type Request } from '../../data';
import { suggestPriority } from '../../logic';
import { useStore } from '../../store';
import { Empty, PageHeader, Sample } from '../../components/ui';
import RequestCard from '../../components/RequestCard';

const RANK = { High: 0, Medium: 1, Standard: 2 };
const ALTERNATIVES = ['Submit the first half on time, the rest a week later', 'Swap for the week 11 lab instead', 'Join Thursday’s catch-up session first'];

export default function FacultyInbox() {
  const requests = useStore((s) => s.requests).filter((r) => r.to === 'Dr. S. Iyer');
  const seeAll = useStore((s) => s.facultySeeAll);
  useEffect(() => { const id = setTimeout(seeAll, 1200); return () => clearTimeout(id); }, [seeAll, requests.length]);
  const open = requests.filter((r) => r.status === 'sent' || r.status === 'seen')
    .sort((a, b) => RANK[suggestPriority(a).priority] - RANK[suggestPriority(b).priority] || b.created - a.created);
  const closed = requests.filter((r) => !open.includes(r));
  return (
    <div>
      <PageHeader title="Student requests" sub="Only requests students chose to send you. You see only what each student ticked to share." right={<Sample />} />
      {requests.length === 0 && <Empty icon={Inbox} title="No requests" text="Students’ requests appear here when they send them." />}
      <div className="grid gap-4 xl:grid-cols-2">
        {open.map((r) => <RequestCard key={r.id} r={r}><Actions r={r} /></RequestCard>)}
      </div>
      {closed.length > 0 && <>
        <h2 className="mb-3 mt-8 text-lg font-bold">Decided</h2>
        <div className="grid gap-4 xl:grid-cols-2">{closed.map((r) => <RequestCard key={r.id} r={r} />)}</div>
      </>}
    </div>
  );
}

function Actions({ r }: { r: Request }) {
  const decide = useStore((s) => s.decide);
  const task = useStore((s) => s.tasks.find((t) => t.id === r.taskId));
  const [mode, setMode] = useState<'approve' | 'alt' | 'talk' | 'relax' | null>(null);
  const from = task?.week ?? 7;
  const weeks = Array.from({ length: WEEKS - from }, (_, i) => from + 1 + i);
  const [week, setWeek] = useState(Math.min(from + 2, WEEKS));
  const [alt, setAlt] = useState(ALTERNATIVES[0]);
  const [slot, setSlot] = useState(TALK_SLOTS[0]);
  const [relax, setRelax] = useState(RELAXATIONS[0]);
  const title = r.taskTitle ?? 'the deadline';

  if (mode === 'approve') return (
    <Row>
      <label className="flex items-center gap-2">New week <select className="input w-auto" value={week} onChange={(e) => setWeek(+e.target.value)}>{weeks.map((w) => <option key={w} value={w}>Week {w}</option>)}</select></label>
      <button className="btn-primary" onClick={() => decide(r.id, 'approved', `Extension approved: ${title} moved to week ${week}`, week)}>Approve extension</button>
      <Cancel onClick={() => setMode(null)} />
    </Row>
  );
  if (mode === 'alt') return (
    <Row>
      <select className="input sm:w-auto" value={alt} onChange={(e) => setAlt(e.target.value)}>{ALTERNATIVES.map((a) => <option key={a}>{a}</option>)}</select>
      <button className="btn-primary" onClick={() => decide(r.id, 'alternative', `Alternative proposed: ${alt}`)}>Send</button>
      <Cancel onClick={() => setMode(null)} />
    </Row>
  );
  if (mode === 'talk') return (
    <Row>
      <select className="input w-auto" value={slot} onChange={(e) => setSlot(e.target.value)}>{TALK_SLOTS.map((a) => <option key={a}>{a}</option>)}</select>
      <button className="btn-primary" onClick={() => decide(r.id, 'talk', `Talk scheduled with Dr. Iyer: ${slot}, Room M2.14`)}>Schedule</button>
      <Cancel onClick={() => setMode(null)} />
    </Row>
  );
  if (mode === 'relax') return (
    <Row>
      <select className="input w-auto" value={relax} onChange={(e) => setRelax(e.target.value)}>{RELAXATIONS.map((a) => <option key={a}>{a}</option>)}</select>
      <button className="btn-primary" onClick={() => decide(r.id, 'relaxed', `Relaxation granted: ${relax}`)}>Grant</button>
      <Cancel onClick={() => setMode(null)} />
    </Row>
  );
  return (
    <Row>
      {r.type === 'extension' && <button className="btn-primary btn-sm" onClick={() => setMode('approve')}>Approve extension</button>}
      <button className="btn-outline btn-sm" onClick={() => setMode('alt')}>Propose alternative</button>
      <button className={`${r.type === 'talk' ? 'btn-primary' : 'btn-outline'} btn-sm`} onClick={() => setMode('talk')}>Schedule a talk</button>
      <button className="btn-outline btn-sm" onClick={() => setMode('relax')}>Grant relaxation</button>
      <button className="btn-ghost btn-sm" onClick={() => decide(r.id, 'referred', 'Referred to the Wellbeing Hub, with what you shared')}>Refer to Wellbeing Hub</button>
    </Row>
  );
}

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;
const Cancel = ({ onClick }: { onClick: () => void }) => <button className="btn-ghost btn-sm" onClick={onClick}>Cancel</button>;
