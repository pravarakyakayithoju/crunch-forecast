import { useState } from 'react';
import { CalendarPlus, TriangleAlert, CheckCircle2 } from 'lucide-react';
import { CLASS_SIZE, CURRENT_WEEK, WEEKS } from '../../data';
import { classPct3, suggestWeeks } from '../../logic';
import { useStore } from '../../store';
import { Card, PageHeader, Sample } from '../../components/ui';

export default function FacultyPlanner() {
  const s = useStore();
  const [title, setTitle] = useState('Fluid Mechanics problem sheet');
  const [week, setWeek] = useState(7);
  const pct = classPct3(s.classDeadlines, week, undefined, 1);
  const clash = pct >= 50;
  const best = suggestWeeks(s.classDeadlines, week);
  const weeks = Array.from({ length: WEEKS - CURRENT_WEEK }, (_, i) => CURRENT_WEEK + 1 + i);

  return (
    <div>
      <PageHeader title="Deadline planner" sub="Check a week before you set a deadline" right={<Sample />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card title="Create a deadline" icon={CalendarPlus}>
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <label><span className="label">Title</span><input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label><span className="label">Week</span>
              <select className="input mt-1" value={week} onChange={(e) => setWeek(+e.target.value)}>{weeks.map((w) => <option key={w} value={w}>Week {w}</option>)}</select>
            </label>
          </div>
          {clash ? (
            <div className="mt-4 rounded-2xl border-l-4 border-l-crunch bg-crunch/10 p-4" role="alert">
              <p className="flex items-center gap-2 font-bold"><TriangleAlert size={18} className="text-crunch" />Clash: {pct}% of your {CLASS_SIZE} students would have 3+ deadlines in week {week}.</p>
              <p className="mt-1 text-sm text-muted">Better weeks:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {best.map((b) => <button key={b.week} className="btn-outline btn-sm" onClick={() => setWeek(b.week)}>Week {b.week} ({b.pct}%)</button>)}
              </div>
            </div>
          ) : (
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-calm/20 p-4 font-medium text-calm-ink"><CheckCircle2 size={18} />Week {week} works: {pct}% would have 3+ deadlines.</p>
          )}
          <button className="btn-primary mt-4" disabled={!title.trim()} onClick={() => s.addClassDeadline(title.trim(), week)}>Add deadline for all {CLASS_SIZE} students</button>
        </Card>
        <Card title="Your FLM205 deadlines">
          <ul className="divide-y divide-line">
            {[...s.classDeadlines].sort((a, b) => a.week - b.week).map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <span>{d.title}</span>
                <span className="num text-sm text-muted">W{d.week} · {classPct3(s.classDeadlines, d.week)}% at 3+</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
