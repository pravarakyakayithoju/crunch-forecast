import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Clock, Flame, Grid3x3, ListOrdered, Siren, Users } from 'lucide-react';
import { CURRENT_WEEK, MIN_GROUP, REQ_TYPES, REQUEST_TREND, TYPE_HISTORY, type ReqType } from '../../data';
import { pctLevel, weekList } from '../../logic';
import { useStore } from '../../store';
import { usePalette } from '../../hooks';
import { Card, PageHeader, Sample, Stat } from '../../components/ui';
import { heatRows } from './heat';
import { isSupportRequest } from './Requests';

export default function AdminAnalytics() {
  const s = useStore();
  const pal = usePalette();
  const open = s.requests.filter((r) => isSupportRequest(r) && ['sent', 'seen', 'referred'].includes(r.status)).length + s.urgent.filter((u) => u.status !== 'resolved').length;
  const urgentToday = s.urgent.length;
  const trend = REQUEST_TREND.map((v, i) => ({ week: `W${i + 1}`, requests: v }));
  const types = (Object.keys(TYPE_HISTORY) as ReqType[])
    .map((k) => ({ name: REQ_TYPES[k].label, value: TYPE_HISTORY[k] + s.requests.filter((r) => r.type === k && r.fromAnanya).length }))
    .sort((a, b) => b.value - a.value);
  const tip = { background: pal.surface, border: `1px solid ${pal.line}`, borderRadius: 12 };

  return (
    <div>
      <PageHeader title="Analytics" sub="Anonymous, aggregated. Groups smaller than 10 students are hidden." right={<Sample />} />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Activity} label="Open requests" value={open} delta="+2 since last week" spark={[9, 10, 8, 11, 12, open]} color={pal.pine} />
        <Stat icon={Siren} label="Urgent today" value={urgentToday} tone={urgentToday ? 'text-urgent' : 'text-ink'} delta={urgentToday ? 'All within the 60-min target' : 'None so far'} spark={[1, 0, 2, 1, 0, urgentToday]} color={pal.urgent} />
        <Stat icon={Clock} label="Avg response time" value="3.4h" delta="−1.1 h since last week" spark={[6.2, 5.8, 5.1, 4.9, 4.5, 3.4]} color={pal.calm} />
        <Stat icon={Users} label="Students using forecast" value="1,284" delta="+96 since last week" spark={[820, 910, 1010, 1100, 1188, 1284]} color={pal.busy} />
      </div>

      <Card className="mt-6" title="Pressure heatmap" icon={Grid3x3} action={<span className="text-sm text-muted">% of students with 3+ deadlines</span>}>
        <Heatmap />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Requests over 12 weeks" icon={Flame}>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={pal.line} vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: pal.muted }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: pal.muted }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tip} />
                <Line type="monotone" dataKey="requests" stroke={pal.plum} strokeWidth={2.5} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-muted">Requests per week across all 12 departments (last 12 weeks).</p>
        </Card>
        <Card title="Top request types" icon={ListOrdered}>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={types} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid stroke={pal.line} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: pal.muted }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 13, fill: pal.ink }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tip} cursor={{ fill: pal.line, opacity: 0.4 }} />
                <Bar dataKey="value" name="Requests this term" fill={pal.pine} radius={[0, 8, 8, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Heatmap() {
  const dl = useStore((s) => s.classDeadlines);
  const rows = heatRows(dl);
  const cls = ['bg-calm/50', 'bg-busy/70', 'bg-crunch/85'];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-separate border-spacing-1 text-[13px]">
        <thead>
          <tr>
            <th className="text-left font-medium text-muted">Programme</th>
            {weekList.map((w) => <th key={w} className={`num font-medium ${w === CURRENT_WEEK ? 'text-ink' : 'text-muted'}`}>W{w}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row" className="whitespace-nowrap pr-2 text-left font-medium">{r.name} <span className="font-normal text-muted">({r.size})</span></th>
              {r.hidden ? (
                <td colSpan={12} className="rounded-lg bg-line/50 py-2 text-center text-muted">Hidden: fewer than {MIN_GROUP} students</td>
              ) : r.pct.map((v, i) => (
                <td key={i} title={`${r.name}, week ${i + 1}: ${v}%`} className={`num h-9 rounded-lg text-center font-bold transition-colors duration-500 ${cls[pctLevel(v)]} ${pctLevel(v) === 2 ? 'text-white' : 'text-ink'}`}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted">Green under 25% · amber 25–49% · coral 50%+. Mech Eng Y2 updates live when lecturers move deadlines.</p>
    </div>
  );
}
