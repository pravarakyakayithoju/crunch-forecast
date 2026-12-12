import { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { ADMIN, DEPARTMENTS, type Priority, type Request } from '../../data';
import { suggestPriority } from '../../logic';
import { useStore } from '../../store';
import { Empty, PageHeader, Sample } from '../../components/ui';
import RequestCard from '../../components/RequestCard';

const RANK: Record<Priority, number> = { High: 0, Medium: 1, Standard: 2 };
export const isSupportRequest = (r: Request) => r.to !== 'Dr. S. Iyer' || r.status === 'referred';

export default function AdminRequests() {
  const all = useStore((s) => s.requests).filter(isSupportRequest);
  const [dept, setDept] = useState('All departments');
  const list = all
    .filter((r) => dept === 'All departments' || r.dept === dept || (dept === 'Wellbeing Hub' && r.status === 'referred'))
    .sort((a, b) => RANK[a.confirmedPriority ?? suggestPriority(a).priority] - RANK[b.confirmedPriority ?? suggestPriority(b).priority] || b.created - a.created);
  return (
    <div>
      <PageHeader title="Support requests" sub={`${ADMIN.name} · ${ADMIN.role} · one view across all 12 support departments`}
        right={<div className="flex items-center gap-3"><Sample />
          <select className="input w-auto" value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department">
            <option>All departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select></div>} />
      {list.length === 0 && <Empty icon={ClipboardList} title="No requests here" text="Try another department." />}
      <div className="grid gap-4 xl:grid-cols-2">
        {list.map((r) => <RequestCard key={r.id} r={r} showDept><AdminActions r={r} /></RequestCard>)}
      </div>
    </div>
  );
}

function AdminActions({ r }: { r: Request }) {
  const confirm = useStore((s) => s.confirmPriority);
  const update = useStore((s) => s.adminUpdate);
  const [p, setP] = useState<Priority>(r.confirmedPriority ?? suggestPriority(r).priority);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select className="input w-auto" value={p} onChange={(e) => setP(e.target.value as Priority)} aria-label="Priority">
        {(['High', 'Medium', 'Standard'] as Priority[]).map((x) => <option key={x}>{x}</option>)}
      </select>
      <button className="btn-primary btn-sm" onClick={() => confirm(r.id, p)}>{r.confirmedPriority ? 'Update priority' : 'Confirm priority'}</button>
      {(r.status === 'sent' || r.status === 'referred') && <button className="btn-outline btn-sm" onClick={() => update(r.id, 'seen', 'Seen by the Wellbeing Hub')}>Mark seen</button>}
      {r.status !== 'support' && <button className="btn-outline btn-sm" onClick={() => update(r.id, 'support', 'Appointment booked: Thu 11:00 with Fatima Sheikh')}>Book appointment</button>}
    </div>
  );
}
