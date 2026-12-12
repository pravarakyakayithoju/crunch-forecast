import { CalendarCheck, Check, Lightbulb, Mail } from 'lucide-react';
import { useStore } from '../../store';
import { Card, Empty, LevelPill, PageHeader, Sample } from '../../components/ui';
import { pctLevel } from '../../logic';
import { recommendations, schoolOf } from './heat';

export default function AdminPlanning() {
  const s = useStore();
  const recs = recommendations(s.classDeadlines);
  return (
    <div>
      <PageHeader title="Planning" sub="Forward-looking recommendations from anonymous workload data" right={<Sample />} />
      {recs.length === 0 && <Empty icon={Lightbulb} title="No pressure spikes ahead" text="We’ll suggest actions when a programme’s workload peaks." />}
      <div className="grid gap-6 lg:grid-cols-2">
        {recs.map((r, i) => {
          const drop = s.recsDone.includes(`${r.key}:dropins`);
          const sent = s.recsDone.includes(`${r.key}:note`);
          const ctx = { programme: r.programme, week: r.week, school: schoolOf(r.programme) };
          const eased = r.programme === 'Mech Eng Y2' && r.week === 7 && r.pct < 73;
          return (
            <Card key={r.key} className={i === 0 ? 'lg:col-span-2' : ''}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="label">Week {r.week} · {r.programme} ({r.size} students)</p>
                <LevelPill level={pctLevel(r.pct)} label={`${r.pct}% at 3+ deadlines`} />
              </div>
              <p className={`mt-2 font-display font-extrabold ${i === 0 ? 'text-3xl' : 'text-2xl'}`}>Week {r.week}: {r.programme} pressure spike.</p>
              <p className="mt-1 text-muted">
                Add 2 extra drop-in sessions and ask {schoolOf(r.programme)} to spread deadlines.
                {eased ? ' It has already eased from 73% after Dr. Iyer moved a deadline.' : ''}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-primary" disabled={drop} onClick={() => s.recAction(r.key, 'dropins', ctx)}>{drop ? <><Check size={16} />Drop-ins scheduled</> : <><CalendarCheck size={16} />Schedule drop-ins</>}</button>
                <button className="btn-outline" disabled={sent} onClick={() => s.recAction(r.key, 'note', ctx)}>{sent ? <><Check size={16} />Note sent</> : <><Mail size={16} />Send note to department</>}</button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
