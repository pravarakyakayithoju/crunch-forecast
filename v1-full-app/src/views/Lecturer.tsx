import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Icon, SampleBadge } from '../components/ui';
import { COHORT_SIZE } from '../data/cohort';
import { WEEKS } from '../data/sample';
import { cohortCounts, suggestWeeks, weekStats } from '../lib/cohort';
import { useStore } from '../state/store';

const avgLevel = (v: number) => (v >= 6 ? 2 : v >= 3.5 ? 1 : 0);
const COLORS = ['#2f8f5b', '#d99a1e', '#e0614a'];

export function Lecturer() {
  const { s, set, toast, view } = useStore();
  const [which, setWhich] = useState<'cw2' | 'new'>('cw2');
  const [title, setTitle] = useState('Mini-quiz 3');
  const [week, setWeek] = useState<number | undefined>();
  const [result, setResult] = useState<null | { before: { pct: number; avg: number }; after: { pct: number; avg: number }; week: number; from: number }>(null);

  const input = { ananyaTasks: s.tasks, cw2Week: s.cw2Week, added: s.lecturerAdded };
  const base = useMemo(() => cohortCounts(input), [s.tasks, s.cw2Week, s.lecturerAdded]);
  const excluded = useMemo(
    () => (which === 'cw2' ? cohortCounts(input, { week: s.cw2Week }) : base),
    [which, base, s.cw2Week],
  );
  const baseStats = useMemo(() => weekStats(base), [base]);
  const cand = useMemo(() => WEEKS.map((w) => weekStats(excluded, w)[w - 1]), [excluded]);
  const preview = useMemo(() => (week ? weekStats(excluded, week) : which === 'cw2' ? baseStats : baseStats), [excluded, week, baseStats, which]);
  const already = week ? (which === 'cw2' ? cand[week - 1].pct3plus : baseStats[week - 1].pct3plus) : 0;
  const clash = week !== undefined && already >= 40;
  const suggestions = week ? suggestWeeks(cand, week) : [];

  const data = preview.map((st) => ({ name: `W${st.week}`, week: st.week, avg: st.avgLoad, pct: st.pct3plus }));

  const publish = () => {
    if (!week) return;
    const before = baseStats[6];
    if (which === 'cw2') {
      const from = s.cw2Week;
      set((p) => ({
        cw2Week: week,
        tasks: p.tasks.map((t) => (t.id === 'msc-cw2' ? { ...t, week, movedBy: week === t.originalWeek ? undefined : 'lecturer' } : t)),
      }));
      const after = weekStats(cohortCounts({ ...input, cw2Week: week, ananyaTasks: s.tasks.map((t) => (t.id === 'msc-cw2' ? { ...t, week } : t)) }))[6];
      setResult({ before: { pct: before.pct3plus, avg: before.avgLoad }, after: { pct: after.pct3plus, avg: after.avgLoad }, week, from });
      toast(`Coursework 2 set for week ${week}. Students' forecasts updated.`);
    } else {
      const d = { id: `lec-${Date.now()}`, module: 'MSC207', title, week };
      set((p) => ({
        lecturerAdded: [...p.lecturerAdded, d],
        tasks: [...p.tasks, { id: d.id, module: 'MSC207', title, type: 'deadline', week, originalWeek: week }],
      }));
      const after = weekStats(cohortCounts({ ...input, added: [...s.lecturerAdded, d] }))[6];
      setResult({ before: { pct: before.pct3plus, avg: before.avgLoad }, after: { pct: after.pct3plus, avg: after.avgLoad }, week, from: 0 });
      toast(`${title} set for week ${week}.`);
    }
    setWeek(undefined);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Set a deadline, without the pile-up</h1>
          <p className="mt-1 text-lg muted">Dr. Kavya Nair · Materials Science (MSC207) · 2nd-year Engineering, {COHORT_SIZE} students</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800 dark:bg-teal-900/50 dark:text-teal-100">
            <Icon name="lock" className="h-4 w-4" /> Anonymous class totals. No student names.
          </span>
          <SampleBadge />
        </div>
      </div>

      <ol className="mb-6 grid gap-3 sm:grid-cols-3">
        {['Pick a week for the deadline', 'Read the alert: is the class already overloaded?', 'Choose a suggested week and save'].map((t, i) => (
          <li key={t} className="flex items-center gap-3 rounded-2xl bg-white p-4 text-[17px] font-medium shadow-soft dark:bg-night-800">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-700 font-heading font-bold text-white">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="card space-y-5 p-6">
          <div>
            <p className="mb-2 font-semibold">Deadline</p>
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {(['cw2', 'new'] as const).map((k) => (
                <button
                  key={k}
                  role="radio"
                  aria-checked={which === k}
                  onClick={() => {
                    setWhich(k);
                    setWeek(undefined);
                    setResult(null);
                  }}
                  className={`min-h-[56px] rounded-xl px-3 py-2 text-left text-[15px] font-semibold ring-1 ${which === k ? 'bg-teal-700 text-white ring-teal-700 dark:bg-teal-300 dark:text-teal-950' : 'ring-sand-300 dark:ring-night-600'}`}
                >
                  {k === 'cw2' ? 'Coursework 2: alloy selection' : 'New deadline'}
                  <span className="block text-sm font-normal opacity-80">{k === 'cw2' ? `Provisional: week ${s.cw2Week}` : 'Add to the calendar'}</span>
                </button>
              ))}
            </div>
            {which === 'new' && (
              <div className="mt-3">
                <label htmlFor="dl-title" className="mb-1 block text-sm font-semibold">Title</label>
                <input
                  id="dl-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-white px-3 dark:border-night-600 dark:bg-night-700"
                />
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 font-semibold">Choose a week</p>
            <div className="grid grid-cols-6 gap-2">
              {WEEKS.map((w) => {
                const p = cand[w - 1].pct3plus;
                const lvl = p >= 40 ? 2 : p >= 20 ? 1 : 0;
                return (
                  <button
                    key={w}
                    onClick={() => {
                      setWeek(w);
                      setResult(null);
                    }}
                    aria-pressed={week === w}
                    aria-label={`Week ${w}: ${p}% of class would have 3 or more deadlines`}
                    className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl text-[15px] font-bold ring-1 ${week === w ? 'bg-teal-700 text-white ring-teal-700 dark:bg-teal-300 dark:text-teal-950' : 'bg-white ring-sand-300 hover:bg-sand-50 dark:bg-night-700 dark:ring-night-600'}`}
                  >
                    W{w}
                    <span className="mt-0.5 h-1.5 w-6 rounded-full" style={{ background: COLORS[lvl] }} />
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-sm muted">Colour = share of the class with 3+ deadlines that week if you choose it.</p>
          </div>

          {week && (
              <motion.div
                key={`${week}-${clash}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                role={clash ? 'alert' : 'status'}
                className={`rounded-2xl p-4 ${clash ? 'bg-crunch-soft text-crunch-ink ring-2 ring-crunch/50 dark:bg-crunch/20 dark:text-[#ffc4b6]' : 'bg-calm-soft text-calm-ink dark:bg-calm/20 dark:text-[#9be0b8]'}`}
              >
                {clash ? (
                  <>
                    <p className="flex items-center gap-2 text-lg font-bold">
                      <Icon name="alert" /> Deadline clash in week {week}
                    </p>
                    <p className="mt-1 text-[17px] font-medium">
                      {already}% of this class already has 3+ deadlines in week {week}. Suggested: week {suggestions.join(' or week ')}.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {suggestions.map((w) => (
                        <button key={w} className="btn bg-white text-teal-800 ring-1 ring-teal-700/30 hover:bg-teal-50 dark:bg-night-800 dark:text-teal-100" onClick={() => setWeek(w)}>
                          Use week {w} ({cand[w - 1].pct3plus}%)
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="flex items-center gap-2 text-lg font-bold">
                      <Icon name="check" /> Week {week} looks clear
                    </p>
                    <p className="mt-1 text-[17px] font-medium">{cand[week - 1].pct3plus}% of the class would have 3+ deadlines that week.</p>
                  </>
                )}
              </motion.div>
            )}

          <button className="btn-primary w-full text-lg" disabled={!week} onClick={publish}>
            {week ? `Set deadline for week ${week}` : 'Pick a week'}
          </button>

          {result && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-teal-50 p-4 dark:bg-teal-900/40">
              <p className="font-semibold">Saved. Week 7 for this class:</p>
              <div className="mt-2 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-white p-3 dark:bg-night-800">
                  <p className="text-sm muted">3+ deadlines</p>
                  <p className="font-heading text-2xl font-bold tabular-nums">
                    {result.before.pct}% → {result.after.pct}%
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 dark:bg-night-800">
                  <p className="text-sm muted">Average load</p>
                  <p className="font-heading text-2xl font-bold tabular-nums">
                    {result.before.avg} → {result.after.avg}
                  </p>
                </div>
              </div>
              <button className="btn-ghost mt-2 w-full" onClick={() => { view('student'); set({ screen: s.onboarded ? 'forecast' : 'onboarding', selectedWeek: 7 }); }}>
                Presenter: see one student's forecast change <Icon name="arrow" className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-semibold">Class load, 12 weeks</h2>
            <span className="text-sm font-semibold muted">{week ? `Preview with your deadline in week ${week}` : 'Current calendar'}</span>
          </div>
          <p className="mb-4 muted">Each bar = how busy the average student is that week. Taller and redder = more pressure. Bars above the dashed line are crunch-level.</p>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 30, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.1} />
                <XAxis dataKey="name" tick={{ fontSize: 15, fill: 'currentColor' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 14, fill: 'currentColor' }} tickLine={false} axisLine={false} domain={[0, 10]} />
                <ReferenceLine y={6} stroke="#e0614a" strokeDasharray="4 4" label={{ value: 'crunch-level (6)', position: 'insideTopLeft', fill: '#a23a26', fontSize: 13 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(43,145,132,.08)' }}
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 6px 24px rgba(0,0,0,.12)', color: '#1f2a2a' }}
                  formatter={(v: number, _n, p) => [`${v} avg points · ${(p.payload as { pct: number }).pct}% with 3+ deadlines`, `Week ${(p.payload as { week: number }).week}`]}
                  labelFormatter={() => ''}
                />
                <Bar dataKey="avg" radius={[8, 8, 0, 0]} isAnimationActive label={{ position: 'top', offset: 10, fontSize: 14, fill: 'currentColor', fontWeight: 600 }}>
                  {data.map((d) => (
                    <Cell key={d.week} fill={COLORS[avgLevel(d.avg)]} stroke={week === d.week ? '#18403c' : undefined} strokeWidth={week === d.week ? 3 : 0} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Week 7, 3+ deadlines', `${preview[6].pct3plus}%`],
              ['Week 7 in crunch (9+)', `${preview[6].crunchCount} students`],
              ['Smallest group shown', '10 students'],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-sand-50 p-3 dark:bg-night-700">
                <p className="text-sm muted">{l}</p>
                <p className="font-heading text-2xl font-bold tabular-nums">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
