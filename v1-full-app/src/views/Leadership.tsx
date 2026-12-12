import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Chip, Icon, Modal, SampleBadge, Why, type Tone } from '../components/ui';
import { COHORT_SIZE, MIN_GROUP, OTHER_PROGRAMMES } from '../data/cohort';
import { ANANYA, COUNSELLORS, HELP_TREND_LAST_TERM, HELP_TREND_THIS_TERM, LANGUAGE_SAMPLES, WEEKS, deptName } from '../data/sample';
import type { HelpCase, Priority } from '../data/types';
import { cohortCounts, weekStats } from '../lib/cohort';
import { useStore } from '../state/store';

const heat = (v: number) => {
  // calm sand → amber → coral
  if (v >= 6) return { bg: '#e0614a', fg: '#ffffff' };
  if (v >= 5) return { bg: '#ec9a6f', fg: '#3b1a10' };
  if (v >= 4) return { bg: '#f2c05c', fg: '#3d2a00' };
  if (v >= 3) return { bg: '#f7dfa6', fg: '#3d2a00' };
  if (v >= 2) return { bg: '#e6f0e4', fg: '#1d3b2a' };
  return { bg: '#f4f1ea', fg: '#3c4545' };
};

const PRIORITY_TONE: Record<Priority, Tone> = { Routine: 'neutral', Medium: 'busy', High: 'crunch', Urgent: 'crunch' };

export function Leadership() {
  const { s, set, toast, view } = useStore();
  const inboxRef = useRef<HTMLDivElement>(null);
  const [noteOpen, setNoteOpen] = useState(false);

  useEffect(() => {
    if (s.focusInbox) setTimeout(() => inboxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  }, [s.focusInbox]);

  const eng = useMemo(() => weekStats(cohortCounts({ ananyaTasks: s.tasks, cw2Week: s.cw2Week, added: s.lecturerAdded })), [s.tasks, s.cw2Week, s.lecturerAdded]);
  const rows = [{ name: '2nd-year Engineering', size: COHORT_SIZE, loads: eng.map((e) => e.avgLoad) }, ...OTHER_PROGRAMMES];
  const spike = eng[6].avgLoad >= 6;
  const noteSent = s.notesSent.includes('eng-w7');

  const liveRequests = s.cases.filter((c) => !c.sample).length;
  const trend = WEEKS.map((w, i) => ({
    name: `W${w}`,
    'Last term': HELP_TREND_LAST_TERM[i],
    'This term': w <= s.currentWeek ? HELP_TREND_THIS_TERM[i] + (w === s.currentWeek ? liveRequests : 0) : null,
  }));

  const ananyaCases = s.cases.filter((c) => c.student === ANANYA.name);
  const sorted = [...s.cases].sort((a, b) => rank(b) - rank(a));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">See the pattern. Act on the cause.</h1>
          <p className="mt-1 text-lg muted">Anonymous cohort totals across programmes. No individual is visible here, except in the help inbox, and only after they ask.</p>
        </div>
        <SampleBadge />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Students opted in', '68%', 'of 2nd-year Engineering'],
          ['Asked for help before their crunch', '+31%', 'vs last term'],
          ['Wait for first appointment', '3 days', 'down from 3 weeks'],
          ['Week 7 help requests', '−31%', 'vs last term peak'],
        ].map(([l, v, sub]) => (
          <div key={l} className="card p-5">
            <p className="text-[15px] muted">{l}</p>
            <p className="font-heading text-4xl font-bold">{v}</p>
            <p className="text-sm muted">{sub} · illustrative</p>
          </div>
        ))}
      </div>

      <section className="card p-6" aria-labelledby="heat-title">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h2 id="heat-title" className="text-2xl font-semibold">Pressure map</h2>
            <span className="text-sm muted">Groups under {MIN_GROUP} students hidden</span>
          </div>
          <p className="mt-1 text-[17px] muted">Each square = how busy one programme is in one week (average points per student). Pale = light, red = heavy. Look for the red square.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-1 text-center">
              <thead>
                <tr>
                  <th className="w-56 text-left text-sm font-semibold muted">Programme</th>
                  {WEEKS.map((w) => (
                    <th key={w} className="text-sm font-semibold muted">W{w}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const hidden = r.size < MIN_GROUP;
                  return (
                    <tr key={r.name}>
                      <th scope="row" className="pr-2 text-left text-[15px] font-semibold">
                        {r.name}
                        <span className="block text-xs font-normal muted">{hidden ? `fewer than ${MIN_GROUP} students` : `${r.size} students`}</span>
                      </th>
                      {hidden ? (
                        <td colSpan={12} className="rounded-lg bg-sand-100 text-[15px] font-medium muted dark:bg-night-700">
                          <span className="inline-flex items-center gap-1.5"><Icon name="lock" className="h-4 w-4" /> Hidden for privacy</span>
                        </td>
                      ) : (
                        r.loads.map((v, i) => {
                          const c = heat(v);
                          const isSpike = r.name === '2nd-year Engineering' && i === 6 && spike;
                          return (
                            <td key={i} className="p-0">
                              <motion.div
                                initial={false}
                                animate={{ backgroundColor: c.bg, color: c.fg }}
                                className={`flex h-12 items-center justify-center rounded-lg text-[15px] font-bold tabular-nums ${isSpike ? 'ring-4 ring-crunch-ink/60' : ''}`}
                                title={`${r.name}, week ${i + 1}: ${v}`}
                              >
                                {v.toFixed(1)}
                              </motion.div>
                            </td>
                          );
                        })
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm muted">
            <span>Low</span>
            {[1, 2.5, 3.5, 4.5, 5.5, 6.5].map((v) => (
              <span key={v} className="h-4 w-8 rounded" style={{ background: heat(v).bg }} />
            ))}
            <span>High</span>
          </div>
        </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <section className="card flex flex-col p-6" aria-labelledby="insight-title">
          <p className="label-sm mb-1">Insight</p>
          <h2 id="insight-title" className="text-2xl font-semibold">
            {spike ? 'Week 7 is a spike for 2nd-year Engineering' : 'Week 7 is back within normal range'}
          </h2>
          <p className="mt-2 text-lg">
            {spike
              ? `${eng[6].pct3plus}% of the cohort have 3+ deadlines in week 7 (average ${eng[6].avgLoad} points, vs ${avg(eng.filter((e) => e.week !== 7).map((e) => e.avgLoad))} in other weeks). Last term, help requests peaked in the same week.`
              : `After deadlines were spread, ${eng[6].pct3plus}% of the cohort have 3+ deadlines in week 7 (average ${eng[6].avgLoad}).`}
          </p>
          <div className="mt-auto pt-4">
            {noteSent ? (
              <p className="flex items-center gap-2 rounded-xl bg-calm-soft p-3 font-semibold text-calm-ink dark:bg-calm/20 dark:text-[#9be0b8]">
                <Icon name="check" /> Note sent to Head of Engineering and module leads.
              </p>
            ) : (
              <button className="btn-primary w-full text-lg" onClick={() => setNoteOpen(true)}>
                <Icon name="mail" /> Recommend spreading deadlines
              </button>
            )}
          </div>
        </section>

      <section className="card p-6" aria-labelledby="trend-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="trend-title" className="text-2xl font-semibold">Help requests per week, whole university</h2>
          <span className="text-sm muted">Illustrative, from sample data</span>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.1} />
              <XAxis dataKey="name" tick={{ fontSize: 15, fill: 'currentColor' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 14, fill: 'currentColor' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 6px 24px rgba(0,0,0,.12)', color: '#1f2a2a' }} />
              <Legend wrapperStyle={{ fontSize: 15 }} />
              <Line type="monotone" dataKey="Last term" stroke="#c49f6c" strokeWidth={3} strokeDasharray="6 4" dot={false} />
              <Line type="monotone" dataKey="This term" stroke="#1f756b" strokeWidth={4} dot={{ r: 4 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 muted">More students ask earlier, before their crunch week, so the week 7 peak is lower.</p>
      </section>
      </div>

      <section ref={inboxRef} className="mt-6 scroll-mt-24" aria-labelledby="inbox-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="inbox-title" className="text-2xl font-semibold">Help-request inbox</h2>
            <p className="muted">Only students who tapped "Get help" or asked for a call. The system suggests a priority; staff decide.</p>
          </div>
          <Chip tone="teal">{s.cases.length} open</Chip>
        </div>

        <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${ananyaCases.length ? 'bg-teal-50 dark:bg-teal-900/40' : 'bg-sand-200/70 dark:bg-night-700'}`}>
          <p className="flex items-center gap-2 text-[17px] font-semibold">
            <Icon name={ananyaCases.length ? 'eye' : 'eyeOff'} />
            {ananyaCases.length
              ? `Ananya R. asked for help: ${ananyaCases.length} request${ananyaCases.length > 1 ? 's' : ''}, shown below with only what she chose to share.`
              : 'Nothing about Ananya R. here. She hasn’t asked for help, so staff see nothing about her.'}
          </p>
          {!ananyaCases.length && (
            <button className="btn-soft" onClick={() => { view('student'); set({ screen: s.onboarded ? 'help' : 'onboarding' }); }}>
              Presenter: go to her phone <Icon name="arrow" className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {sorted.map((c) => (
              <CaseCard key={c.id} c={c} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Recommend spreading deadlines">
        <p className="mb-1 text-sm font-semibold muted">To: Head of Engineering; 2nd-year module leads</p>
        <div className="mb-4 rounded-xl bg-sand-50 p-3 text-[15px] dark:bg-night-700">
          <p>
            Anonymous Crunch Forecast data shows week 7 is a pressure spike for 2nd-year Engineering: {eng[6].pct3plus}% of students have 3+ deadlines (average {eng[6].avgLoad} load points). Last term, help requests peaked the same week.
          </p>
          <p className="mt-2">Recommendation: move one coursework deadline per module out of week 7, to week 5 or week 9, before the calendar is published.</p>
          <p className="mt-2 muted">No individual data is included.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-soft flex-1" onClick={() => setNoteOpen(false)}>Cancel</button>
          <button
            className="btn-primary flex-1"
            onClick={() => {
              set((p) => ({ notesSent: [...p.notesSent, 'eng-w7'] }));
              setNoteOpen(false);
              toast('Note sent to Head of Engineering and 6 module leads');
            }}
          >
            Send note
          </button>
        </div>
      </Modal>
    </div>
  );
}

const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10;
const rank = (c: HelpCase) => ({ Urgent: 4, High: 3, Medium: 2, Routine: 1 })[c.priority] * 10 + (c.sample ? 0 : 1);

function CaseCard({ c }: { c: HelpCase }) {
  const { set } = useStore();
  const urgent = c.priority === 'Urgent';
  const [override, setOverride] = useState<Priority>(c.priority);
  const english = c.original ? LANGUAGE_SAMPLES.find((x) => x.text === c.original!.text)?.english : undefined;
  const update = (patch: Partial<HelpCase>) => set((p) => ({ cases: p.cases.map((x) => (x.id === c.id ? { ...x, ...patch } : x)) }));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 ${urgent ? 'bg-crunch-soft ring-4 ring-crunch/70 dark:bg-[#3a1d17]' : ''}`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Chip tone={PRIORITY_TONE[c.priority]} className={urgent ? '!bg-crunch-ink !text-white !ring-crunch-ink' : ''}>
          {urgent && <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" /></span>}
          {c.priority}{c.priority === 'High' ? ': seen sooner' : ''}
        </Chip>
        <Chip tone="neutral">{c.kind === 'crisis' ? 'Crisis' : c.kind === 'callback' ? 'Call requested' : 'Get help'}</Chip>
        {c.sample && <SampleBadge />}
        <span className="ml-auto text-sm muted">{c.id} · {c.createdAt}</span>
      </div>
      <h3 className="text-xl font-semibold">
        {c.student} <span className="text-base font-normal muted">· {c.programme}</span>
      </h3>
      {urgent && (
        <p className="mt-1 flex items-center gap-2 text-[17px] font-bold text-crunch-ink dark:text-[#ffb7a6]">
          <Icon name="clock" /> {c.sla}
        </p>
      )}
      <dl className="mt-3 space-y-2 text-[15px]">
        <div>
          <dt className="font-semibold">Routed to</dt>
          <dd>{c.routedTo.map(deptName).join(', ')}{c.assignedTo ? ` · assigned: ${c.assignedTo}` : ''}</dd>
        </div>
        <div>
          <dt className="font-semibold">Why this service</dt>
          <dd>{c.reasons.join('; ')}</dd>
        </div>
        <div>
          <dt className="font-semibold">Her summary</dt>
          <dd>{c.summary ?? <span className="muted">She chose not to share a summary. Name and contact only.</span>}</dd>
        </div>
        {c.original && (
          <div className="rounded-xl bg-sand-50 p-3 dark:bg-night-700">
            <dt className="text-sm font-semibold muted">Written in {c.original.lang} · English summary (auto, mock)</dt>
            <dd lang={c.original.lang === 'Hindi' ? 'hi' : 'te'} className="mt-1">{c.original.text}</dd>
            {english && <dd className="mt-1 font-medium">"{english}"</dd>}
          </div>
        )}
        {!urgent && (
          <div>
            <dt className="font-semibold">Response</dt>
            <dd>{c.sla}</dd>
          </div>
        )}
      </dl>
      <div className="mt-2">
        <Why label="Why this priority?" items={c.priorityWhy} defaultOpen={!c.sample} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sand-200 pt-3 dark:border-night-600">
        {c.confirmed ? (
          <p className="flex items-center gap-2 font-semibold text-calm-ink dark:text-[#9be0b8]">
            <Icon name="check" /> Priority confirmed by staff: {c.priority}
          </p>
        ) : (
          <>
            <label className="sr-only" htmlFor={`p-${c.id}`}>Priority</label>
            <select
              id={`p-${c.id}`}
              value={override}
              onChange={(e) => setOverride(e.target.value as Priority)}
              className="min-h-[44px] rounded-xl border border-sand-300 bg-white px-3 font-semibold dark:border-night-600 dark:bg-night-700"
            >
              {(['Routine', 'Medium', 'High', 'Urgent'] as Priority[]).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <button className={urgent ? 'btn-coral' : 'btn-primary'} onClick={() => update({ priority: override, confirmed: true, assignedTo: c.assignedTo ?? (override === 'Urgent' ? COUNSELLORS[0].name : c.routedTo.includes('counselling') ? COUNSELLORS[1].name : deptName(c.routedTo[0])) })}>
              Confirm{override !== c.priority ? ` as ${override}` : ''}
            </button>
            <span className="text-sm muted">System suggests, people decide.</span>
          </>
        )}
      </div>
    </motion.article>
  );
}
