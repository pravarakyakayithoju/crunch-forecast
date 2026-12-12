import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, CalendarRange, CheckSquare, Gauge, HeartPulse, ListTodo, Sparkles } from 'lucide-react';
import { CURRENT_WEEK, KIND_LABEL, MODULES, POINTS, STUDENT } from '../../data';
import { nextCrunch, weekLoad } from '../../logic';
import { useStore } from '../../store';
import { navigate, usePalette } from '../../hooks';
import { Card, PageHeader, Sample, Stat } from '../../components/ui';
import TermBars, { BarLegend } from '../../components/TermBars';
import { HelplineList, UrgentStatus, useHelpDialog } from '../../components/NeedHelp';
import { Banner, SmartPrompts } from './shared';

export default function Home() {
  const s = useStore();
  const pal = usePalette();
  const stress = s.checkins.at(-1)?.value;
  const crunch = nextCrunch(s.tasks);
  const left = s.tasks.filter((t) => t.status !== 'done').length;
  const thisWeek = [...s.tasks.filter((t) => t.week === CURRENT_WEEK), ...s.plan.filter((p) => p.week === CURRENT_WEEK)];
  const doneThisWeek = thisWeek.filter((x) => ('status' in x ? x.status === 'done' : x.done)).length;
  const progress = thisWeek.length ? Math.round((doneThisWeek / thisWeek.length) * 100) : 0;
  const trend = s.checkins.map((c) => c.value);
  const delta = trend.length > 1 ? trend[trend.length - 1] - trend[trend.length - 2] : 0;

  return (
    <div>
      <PageHeader title={`Good morning, ${STUDENT.name.split(' ')[0]}`} sub={`${STUDENT.programme} · Week ${CURRENT_WEEK} of 12`} right={<Sample />} />
      <Banner />
      {stress !== undefined && stress >= 9 && <CrisisAlert />}
      <UrgentStrip />

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-3" title="Term forecast" icon={CalendarRange}
          action={<button className="btn-ghost btn-sm" onClick={() => navigate('#/student/forecast')}>Open forecast</button>}>
          <p className="-mt-2 mb-4 text-sm text-muted">Like a weather forecast for your term. Tap a week to see why it scores what it does.</p>
          <TermBars tasks={s.tasks} stress={stress} selected={s.selectedWeek} onSelect={(w) => { s.selectWeek(w); navigate('#/student/forecast'); }} />
          <div className="mt-4"><BarLegend /></div>
        </Card>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
          <Stat icon={Gauge} label="Next crunch week" value={crunch ? `W${crunch}` : 'None'} tone={crunch ? 'text-crunch' : 'text-calm-ink'}
            delta={crunch ? `${crunch - CURRENT_WEEK} weeks away · ${weekLoad(s.tasks, crunch)} points` : 'No crunch weeks left this term'} />
          <Stat icon={ListTodo} label="Tasks left this term" value={left} delta={`${s.tasks.length - left} done so far`} />
        </div>

        <Card className="lg:col-span-2" title="Smart prompts" icon={Sparkles}><SmartPrompts /></Card>
        <StressCard />
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1 lg:self-start">
        <Stat icon={CheckSquare} label="This week’s progress" value={`${progress}%`} delta={`${doneThisWeek} of ${thisWeek.length} items done in week ${CURRENT_WEEK}`} />
        <Stat icon={Activity} label="Stress trend" value={stress !== undefined ? `${stress}/10` : '–'} spark={trend.length > 1 ? trend : undefined} color={pal.plum}
          delta={trend.length > 1 ? `${delta > 0 ? '+' : ''}${delta} since last check-in` : 'Check in to see your trend'} />
        </div>
        <DueSoon />
      </div>
    </div>
  );
}

function CrisisAlert() {
  const call = useStore((s) => s.requestCallback);
  const open = useHelpDialog((h) => h.set);
  return (
    <div className="card mb-6 border-l-4 border-l-urgent p-6" role="alert">
      <p className="font-display text-2xl font-extrabold">This sounds really hard. Talk to someone now?</p>
      <p className="mt-1 text-muted">You scored 9 or more, so the Wellbeing Hub has been told and will call you. You can also call a helpline right now.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-urgent" onClick={() => call('Stress check-in 9+/10')}>Request urgent call-back</button>
        <button className="btn-outline" onClick={() => open(true)}>See helplines</button>
      </div>
      <div className="mt-4 max-w-md sm:hidden"><HelplineList /></div>
    </div>
  );
}

function UrgentStrip() {
  const has = useStore((s) => s.urgent.some((u) => u.fromAnanya));
  return has ? <div className="mb-6"><UrgentStatus /></div> : null;
}

function StressCard() {
  const checkins = useStore((s) => s.checkins);
  const checkIn = useStore((s) => s.checkIn);
  const enabled = useStore((s) => s.settings.checkins);
  const pal = usePalette();
  const [value, setValue] = useState(checkins.at(-1)?.value ?? 5);
  const data = checkins.slice(-6);
  return (
    <Card className="lg:col-span-2" title="Stress check-in" icon={HeartPulse}>
      {!enabled ? <p className="text-muted">Check-ins are off in Settings.</p> : (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="stress" className="text-sm text-muted">How stressed do you feel today?</label>
            <p className="num font-display text-5xl font-extrabold text-plum">{value}<span className="text-xl text-muted">/10</span></p>
            <input id="stress" type="range" min={0} max={10} value={value} onChange={(e) => setValue(+e.target.value)} className="mt-2 w-full accent-[rgb(var(--plum))]" />
            <div className="flex justify-between text-xs text-muted"><span>0 relaxed</span><span>10 extremely stressed</span></div>
            <button className="btn-primary mt-3 w-full" onClick={() => checkIn(value)}>Save check-in</button>
            <p className="mt-2 text-xs text-muted">Only you see this. A score of 9 or more alerts the Wellbeing Hub straight away.</p>
          </div>
          <div className="h-44 sm:h-auto">
            {data.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid stroke={pal.line} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: pal.muted }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fontSize: 11, fill: pal.muted }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: pal.surface, border: `1px solid ${pal.line}`, borderRadius: 12 }} />
                  <Line type="monotone" dataKey="value" name="Stress" stroke={pal.plum} strokeWidth={2.5} dot={{ r: 3, fill: pal.plum }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted">Your last 6 check-ins will appear here.</p>}
          </div>
        </div>
      )}
    </Card>
  );
}

function DueSoon() {
  const s = useStore();
  const [all, setAll] = useState(false);
  const weeks = [CURRENT_WEEK, CURRENT_WEEK + 1, CURRENT_WEEK + 2];
  const tasks = s.tasks.filter((t) => weeks.includes(t.week)).sort((a, b) => a.week - b.week);
  const steps = s.plan.filter((p) => weeks.includes(p.week));
  return (
    <Card className="lg:col-span-3" title="Due in the next 2 weeks" icon={ListTodo}
      action={steps.length > 2 ? <button className="btn-ghost btn-sm" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${steps.length} plan steps`}</button> : null}>
      <ul className="grid gap-x-8 md:grid-cols-2">
        {tasks.map((t) => (
          <li key={t.id} className="flex min-h-[48px] items-center gap-3 border-b border-line py-1">
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--pine))]" checked={t.status === 'done'} aria-label={t.title}
              onChange={() => s.setTaskStatus(t.id, t.status === 'done' ? 'todo' : 'done')} />
            <span className={`flex-1 ${t.status === 'done' ? 'text-muted line-through' : ''}`}>{t.title}<span className="block text-xs text-muted">{MODULES[t.module].name} · {KIND_LABEL[t.kind]} · {POINTS[t.kind]} pts</span></span>
            <span className="num text-sm text-muted">W{t.week}</span>
          </li>
        ))}
        {(all ? steps : steps.slice(0, 2)).map((p) => (
          <li key={p.id} className="flex min-h-[48px] items-center gap-3 border-b border-line py-1">
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--pine))]" checked={p.done} onChange={() => s.togglePlanStep(p.id)} aria-label={p.title} />
            <span className={`flex-1 ${p.done ? 'text-muted line-through' : ''}`}>{p.title}</span>
            <span className="rounded-full bg-pine-soft px-2 text-xs font-bold text-pine">Plan · W{p.week}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
