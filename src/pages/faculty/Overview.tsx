import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BellRing, ChartColumn, Inbox, PieChart as PieIcon, Users } from 'lucide-react';
import { CLASS_SIZE, CURRENT_WEEK, FACULTY, REQ_TYPES, type ReqType } from '../../data';
import { classAlerts, classAvg, classPct3, pctLevel, weekList } from '../../logic';
import { useStore } from '../../store';
import { navigate, usePalette } from '../../hooks';
import { Card, PageHeader, Sample, Stat } from '../../components/ui';

const BASE_TYPES: Record<ReqType, number> = { extension: 9, talk: 6, relaxation: 2, wellbeing: 1 };

export default function FacultyOverview() {
  const s = useStore();
  const pal = usePalette();
  const mine = s.requests.filter((r) => r.to === 'Dr. S. Iyer');
  const pending = mine.filter((r) => r.status === 'sent' || r.status === 'seen').length;
  const crunchWeeks = weekList.filter((w) => w >= CURRENT_WEEK && classPct3(s.classDeadlines, w) >= 50);
  const alerts = classAlerts(s.classDeadlines).filter((a) => !s.dismissedAlerts.includes(a.deadline.id));
  const chart = weekList.map((w) => ({ week: `W${w}`, pct: classPct3(s.classDeadlines, w), level: pctLevel(classPct3(s.classDeadlines, w)) }));
  const colours = [pal.calm, pal.busy, pal.crunch];
  const types = (Object.keys(BASE_TYPES) as ReqType[]).map((k) => ({ name: REQ_TYPES[k].label, value: BASE_TYPES[k] + mine.filter((r) => r.type === k && r.fromAnanya).length }));
  const donut = [pal.pine, pal.busy, pal.calm, pal.plum];

  return (
    <div>
      <PageHeader title="Good morning, Dr. Iyer" sub={`${FACULTY.role} · FLM205, ${CLASS_SIZE} students`} right={<Sample />} />
      <div className="grid gap-6 lg:grid-cols-4">
        {alerts[0] ? (
          <Card className="border-l-4 border-l-crunch lg:col-span-2" title="Class workload alert" icon={BellRing}>
            <p className="font-display text-2xl font-extrabold">Week {alerts[0].deadline.week}: {alerts[0].pct}% of your {CLASS_SIZE} students have 3+ deadlines.</p>
            <p className="mt-1 text-muted">Your {alerts[0].deadline.title} is due then. Anonymous totals only.</p>
            <button className="btn-primary mt-4" onClick={() => navigate('#/faculty/alerts')}>Review alert</button>
          </Card>
        ) : (
          <Card className="border-l-4 border-l-calm lg:col-span-2" title="Class workload" icon={BellRing}>
            <p className="font-display text-2xl font-extrabold">No clashes with your deadlines.</p>
            <p className="mt-1 text-muted">Week 7 is now {classPct3(s.classDeadlines, 7)}% (3+ deadlines). We’ll alert you if that changes.</p>
          </Card>
        )}
        <Stat icon={Inbox} label="Pending requests" value={pending} delta={`${mine.length} received this term`} />
        <Stat icon={Users} label="Class crunch weeks" value={crunchWeeks.length} tone={crunchWeeks.length ? 'text-crunch' : 'text-calm-ink'}
          delta={crunchWeeks.length ? `Week ${crunchWeeks.join(', ')} (50%+ have 3+ deadlines)` : 'None ahead'} />

        <Card className="lg:col-span-3" title="Class load by week" icon={ChartColumn} action={<span className="text-sm text-muted">% of students with 3+ deadlines</span>}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={pal.line} vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: pal.muted }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: pal.muted }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip cursor={{ fill: pal.line, opacity: 0.4 }} contentStyle={{ background: pal.surface, border: `1px solid ${pal.line}`, borderRadius: 12 }} formatter={(v) => [`${v}%`, '3+ deadlines']} />
                <ReferenceLine y={50} stroke={pal.crunch} strokeDasharray="4 4" label={{ value: 'Alert at 50%', position: 'insideTopRight', fill: pal.muted, fontSize: 12 }} />
                <Bar dataKey="pct" radius={[8, 8, 0, 0]} animationDuration={600}>
                  {chart.map((d) => <Cell key={d.week} fill={colours[d.level]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <div className="grid gap-6">
          <Stat label="Average class load, week 7" value={classAvg(s.classDeadlines, 7)} delta="points per student (deadline 2, exam 3)" />
          <Card title="Requests by type" icon={PieIcon}>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={types} dataKey="value" innerRadius={38} outerRadius={60} paddingAngle={2} stroke="none" isAnimationActive={false}>
                    {types.map((t, i) => <Cell key={t.name} fill={donut[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: pal.surface, border: `1px solid ${pal.line}`, borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-1 text-[13px]">
              {types.map((t, i) => <li key={t.name} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: donut[i] }} /><span className="flex-1">{t.name}</span><span className="num font-bold">{t.value}</span></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
