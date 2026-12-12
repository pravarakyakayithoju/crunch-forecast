import { useState } from 'react';
import { BellRing, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CLASS_SIZE } from '../../data';
import { classAlerts, classPct3, suggestWeeks } from '../../logic';
import { useStore } from '../../store';
import { Card, Empty, PageHeader, Sample } from '../../components/ui';

export default function FacultyAlerts() {
  const s = useStore();
  const [moving, setMoving] = useState<string | null>(null);
  const alerts = classAlerts(s.classDeadlines).filter((a) => !s.dismissedAlerts.includes(a.deadline.id));
  return (
    <div>
      <PageHeader title="Class workload alerts" sub="Automatic and anonymous: counts of students, never names or stress" right={<Sample />} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {alerts.length === 0 && (
            <Card><Empty icon={CheckCircle2} title="No workload clashes" text={`Your deadlines don’t land in any week where most of the class is overloaded. Week 7 is now ${classPct3(s.classDeadlines, 7)}%.`} /></Card>
          )}
          {alerts.map(({ deadline: d, pct }) => {
            const best = suggestWeeks(s.classDeadlines, d.week, d.id);
            return (
              <Card key={d.id} className="border-l-4 border-l-crunch">
                <p className="label mb-1 flex items-center gap-1.5"><BellRing size={14} />Week {d.week} · workload alert</p>
                <p className="font-display text-2xl font-extrabold">Week {d.week}: {pct}% of your {CLASS_SIZE} students have 3+ deadlines.</p>
                <p className="mt-1 text-muted">Your {d.title} is due then.</p>
                {moving === d.id ? (
                  <div className="mt-4 rounded-2xl bg-pine-soft p-4">
                    <p className="mb-3 font-bold">Best weeks to move it to</p>
                    <div className="flex flex-wrap gap-2">
                      {best.map((b) => (
                        <button key={b.week} className="btn-primary" onClick={() => { s.moveClassDeadline(d.id, b.week); setMoving(null); }}>
                          Move to week {b.week} <span className="font-normal opacity-80">({b.pct}% at 3+)</span>
                        </button>
                      ))}
                      <button className="btn-ghost" onClick={() => setMoving(null)}>Cancel</button>
                    </div>
                    <p className="mt-2 text-sm text-muted">Moving updates every student’s forecast straight away.</p>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="btn-primary" onClick={() => setMoving(d.id)}>Move deadline</button>
                    <button className="btn-outline" onClick={() => s.moveClassDeadline(d.id, d.week + 1, 'extension')}>Offer 1-week extension to whole class</button>
                    <button className="btn-ghost" onClick={() => s.dismissAlert(d.id)}>Dismiss</button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
        <Card title="How this alert works" icon={ShieldCheck}>
          <ul className="list-disc space-y-2 pl-5 text-[15px]">
            <li>We count how many of your students have 3+ deadlines from all their modules in each week.</li>
            <li>An alert appears when 50% or more are overloaded in a week where you have a deadline.</li>
            <li>You only ever see totals. Personal stress never reaches you unless a student sends it.</li>
            <li>Groups smaller than 10 are hidden.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
