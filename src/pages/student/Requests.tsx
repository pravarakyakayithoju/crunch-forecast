import { Inbox, Send } from 'lucide-react';
import { REQ_TYPES, type Request } from '../../data';
import { useStore } from '../../store';
import { Card, Empty, PageHeader, Sample, StatusPill, Timeline, STATUS_LABEL } from '../../components/ui';
import { UrgentStatus } from '../../components/NeedHelp';
import { fmtRel } from '../../logic';
import { useNow } from '../../hooks';
import { RequestForm } from './shared';

export default function Requests() {
  const mine = useStore((s) => s.requests).filter((r) => r.fromAnanya);
  return (
    <div>
      <PageHeader title="Requests" sub="Ask for an extension, a talk, a relaxation or wellbeing support. You choose what each request shares." right={<Sample />} />
      <div className="grid gap-6 xl:grid-cols-[480px_1fr]">
        <Card title="New request" icon={Send}><RequestForm /></Card>
        <div className="space-y-6">
          <UrgentStatus />
          <Card title="Request tracker" icon={Inbox}>
            {mine.length === 0 ? <Empty icon={Inbox} title="No requests yet" text="When you send one, you can follow every step here." /> : (
              <ul className="space-y-4">{mine.map((r) => <Tracked key={r.id} r={r} />)}</ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Tracked({ r }: { r: Request }) {
  const now = useNow(30000);
  const outcome = r.status === 'sent' || r.status === 'seen' ? 'Decision' : STATUS_LABEL[r.status];
  const idx = r.status === 'sent' ? 0 : r.status === 'seen' ? 1 : 2;
  const shared = [r.share.note && 'note', r.share.forecast && 'forecast', r.share.stress && 'stress trend'].filter(Boolean).join(', ');
  return (
    <li className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{REQ_TYPES[r.type].label}{r.taskTitle ? `: ${r.taskTitle}` : r.relaxation ? `: ${r.relaxation}` : ''}</p>
        <StatusPill s={r.status} />
      </div>
      <p className="mb-3 text-sm text-muted">To {r.to} · {r.dept} · sent {fmtRel(r.created, now)} · shared: {shared || 'nothing extra'}{r.auto ? ' · sent automatically (your setting)' : ''}</p>
      <Timeline steps={['Sent', 'Seen', outcome]} current={idx} />
      {r.outcome && <p className="mt-3 rounded-xl bg-pine-soft p-3 text-sm">{r.outcome}</p>}
    </li>
  );
}
