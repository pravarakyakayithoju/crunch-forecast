import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, Sparkles, TrendingDown, TriangleAlert, X } from 'lucide-react';
import { CURRENT_WEEK, DEPARTMENTS, KIND_LABEL, MODULES, POINTS, RELAXATIONS, REQ_TYPES, type ReqType, type Share } from '../../data';
import { LEVELS, bestEarlierWeek, forecastText, weekList, weekRisk, weekTasks, whyLines } from '../../logic';
import { useLatestStress, useStore, type Draft } from '../../store';
import { LevelPill, Modal, Toggle, Why } from '../../components/ui';
import { navigate } from '../../hooks';

export function Banner() {
  const banner = useStore((s) => s.banner);
  const clear = useStore((s) => s.clearBanner);
  if (!banner) return null;
  const tone = banner.tone === 'crunch' ? 'from-crunch/15 border-crunch/30' : banner.tone === 'calm' ? 'from-calm/15 border-calm/30' : 'from-pine/15 border-pine/25';
  const chip = banner.tone === 'crunch' ? 'bg-crunch text-white' : banner.tone === 'calm' ? 'bg-calm text-white' : 'bg-gradient-to-br from-pine to-pine-2 text-on-pine';
  const Icon = banner.tone === 'crunch' ? TriangleAlert : banner.tone === 'calm' ? CheckCircle2 : Sparkles;
  return (
    <motion.div key={banner.text} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} role="status"
      className={`mb-6 flex flex-wrap items-center gap-3 rounded-[22px] border bg-gradient-to-r to-surface/80 px-4 py-3.5 shadow-card backdrop-blur ${tone}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-md ${chip}`}><Icon size={20} aria-hidden /></span>
      <p className="min-w-[180px] flex-1 text-[16px] font-bold">{banner.text}</p>
      <button className="btn-ghost btn-sm" onClick={() => navigate('#/student/forecast')}>View forecast</button>
      <button className="btn-ghost btn-sm" onClick={clear} aria-label="Dismiss"><X size={16} /></button>
    </motion.div>
  );
}

const DEFAULT_SHARE: Share = { note: true, forecast: true, stress: false };

export function RequestForm({ initial = {}, onDone }: { initial?: Partial<Draft>; onDone?: () => void }) {
  const tasks = useStore((s) => s.tasks);
  const send = useStore((s) => s.sendRequest);
  const stress = useLatestStress();
  const checkins = useStore((s) => s.checkins);
  const [type, setType] = useState<ReqType>(initial.type ?? 'extension');
  const deadlines = tasks.filter((t) => t.status !== 'done' && t.kind === 'deadline' && t.week >= CURRENT_WEEK);
  const [taskId, setTaskId] = useState(initial.taskId ?? 'flm-lab');
  const [relaxation, setRelaxation] = useState(RELAXATIONS[0]);
  const [note, setNote] = useState(initial.note ?? '');
  const [share, setShare] = useState<Share>(initial.share ?? DEFAULT_SHARE);
  const [affectsLife, setAffects] = useState(false);
  const task = tasks.find((t) => t.id === taskId) ?? deadlines[0];
  const module = type === 'extension' ? task?.module : undefined;
  const to = type === 'extension' ? MODULES[module ?? 'FLM205'].lecturer : type === 'talk' ? 'Dr. S. Iyer (personal tutor)' : type === 'relaxation' ? 'Academic Office' : 'Wellbeing Hub';
  const dept = type === 'relaxation' && relaxation === 'Exam arrangement' ? 'Disability & Inclusion' : type === 'relaxation' ? 'Academic Office' : type === 'wellbeing' ? 'Wellbeing Hub' : 'School of Mechanical Engineering';
  const week = type === 'extension' && task ? task.week : 7;

  const submit = () => {
    send({ type, taskId: type === 'extension' ? task?.id : undefined, module, relaxation: type === 'relaxation' ? relaxation : undefined, note: note.trim() || 'No note added.', share, affectsLife });
    onDone?.();
  };

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="label mb-2">What do you need?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(REQ_TYPES) as ReqType[]).map((k) => (
            <button key={k} type="button" onClick={() => setType(k)} aria-pressed={type === k}
              className={`rounded-2xl border p-3.5 text-left transition-all ${type === k ? 'border-pine/60 bg-pine-soft shadow-[0_0_0_3px_rgb(var(--pine)/.12)]' : 'border-line hover:border-pine/30 hover:bg-pine-soft/50'}`}>
              <span className="block font-bold">{REQ_TYPES[k].label}</span>
              <span className="text-sm text-muted">{REQ_TYPES[k].hint}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {type === 'extension' && (
        <label className="block"><span className="label">Which deadline?</span>
          <select className="input mt-1" value={task?.id} onChange={(e) => setTaskId(e.target.value)}>
            {deadlines.map((t) => <option key={t.id} value={t.id}>{t.title} (week {t.week})</option>)}
          </select>
        </label>
      )}
      {type === 'relaxation' && (
        <label className="block"><span className="label">Type of relaxation</span>
          <select className="input mt-1" value={relaxation} onChange={(e) => setRelaxation(e.target.value)}>
            {RELAXATIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
      )}
      <div className="rounded-2xl border border-pine/15 bg-gradient-to-br from-pine-soft to-transparent p-3.5 text-sm">
        <span className="font-bold">Goes to: {to}</span>
        <span className="block text-muted">{dept} · department {DEPARTMENTS.indexOf(dept) + 1} of 12</span>
      </div>
      <label className="block"><span className="label">Your note</span>
        <textarea className="input mt-1 min-h-[90px] py-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A sentence is enough." />
      </label>
      <label className="flex items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--pine))]" checked={affectsLife} onChange={(e) => setAffects(e.target.checked)} />It’s affecting my sleep or studies</label>
      <div>
        <p className="label">You choose what to share</p>
        <Toggle label="My note" checked={share.note} onChange={(v) => setShare({ ...share, note: v })} />
        <Toggle label="My forecast" desc={forecastText(tasks, week, stress)} checked={share.forecast} onChange={(v) => setShare({ ...share, forecast: v })} />
        <Toggle label="My stress trend" desc={checkins.length ? `Last 4 check-ins: ${checkins.slice(-4).map((c) => c.value).join(', ')}` : 'No check-ins yet'} checked={share.stress} onChange={(v) => setShare({ ...share, stress: v })} />
      </div>
      <button className="btn-primary w-full" onClick={submit}>Send request</button>
    </div>
  );
}

export function RequestModal({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: Partial<Draft> }) {
  return (
    <Modal open={open} onClose={onClose} title="New request">
      {open && <RequestForm initial={initial} onDone={onClose} />}
    </Modal>
  );
}

/** Context-aware prompts (6.5). */
export function SmartPrompts() {
  const s = useStore();
  const stress = s.checkins.at(-1)?.value;
  const prev = s.checkins.at(-2)?.value;
  const [modal, setModal] = useState<Partial<Draft> | null>(null);
  if (!s.settings.prompts) return <p className="text-muted">Smart prompts are off. Turn them on in Settings.</p>;

  const soon = weekList.filter((w) => w >= CURRENT_WEEK && w <= CURRENT_WEEK + 2);
  const crunchLoad = soon.find((w) => weekRisk(s.tasks, w).load === 2);
  const crunchOverall = soon.find((w) => weekRisk(s.tasks, w, stress).overall === 2);
  const toIyer = s.requests.find((r) => r.fromAnanya && r.to === 'Dr. S. Iyer');
  const flm = s.tasks.find((t) => t.id === 'flm-lab');
  const items: JSX.Element[] = [];

  if (stress !== undefined && stress >= 7 && crunchOverall && !toIyer) {
    const oneTap: Draft = flm && !flm.extended && flm.week === crunchOverall
      ? { type: 'extension', taskId: 'flm-lab', module: 'FLM205', note: `Week ${crunchOverall} has 4 deadlines and 2 exams and I’m struggling. Could I have more time on the lab report?`, share: { note: true, forecast: true, stress: true }, affectsLife: false }
      : { type: 'talk', note: 'I’m finding this term hard. Could we talk?', share: { note: true, forecast: true, stress: true }, affectsLife: false };
    items.push(
      <Prompt key="stress" tone="crunch" title={`Week ${crunchOverall} is a crunch and your stress is high. Ask Dr. Iyer for an extension or a talk?`}
        body="One tap sends a pre-filled request. It shares your note, your week forecast and your last 4 stress check-ins. Nothing is sent without this tap.">
        <button className="btn-primary" onClick={() => s.sendRequest(oneTap)}>Send request</button>
        <button className="btn-outline" onClick={() => setModal(oneTap)}>Edit first</button>
      </Prompt>,
    );
  } else if (crunchLoad && (stress === undefined || stress < 7)) {
    items.push(
      <Prompt key="crunch" tone="busy" title={`Week ${crunchLoad} is a crunch. ${s.planAccepted ? 'Your study plan is in place.' : 'Accept the study plan?'}`}
        body={s.planAccepted ? 'Small steps are now in weeks 5 and 6. Tick them off as you go.' : 'We split each week-7 task into 2–3 small steps in your lighter weeks.'}>
        {!s.planAccepted && <button className="btn-primary" onClick={s.acceptPlan}>Accept study plan</button>}
        <button className="btn-outline" onClick={() => setModal({ type: 'extension' })}>Request extension</button>
      </Prompt>,
    );
  }
  if (toIyer && toIyer.status === 'approved' && !crunchLoad) {
    const falling = stress !== undefined && prev !== undefined && stress < prev;
    items.push(
      <Prompt key="good" tone="calm" icon={TrendingDown} title={falling ? 'Week 7 is clear of the crunch and your stress is coming down. Well done.' : `Week 7 eased to ${LEVELS[weekRisk(s.tasks, 7).load]}. How are you feeling now?`}
        body={falling ? 'Keep ticking off your plan. We’ll tell you if anything changes.' : `Your last check-in was ${stress}/10. A new check-in updates your forecast.`} />,
    );
  } else if (toIyer && toIyer.status !== 'approved') {
    items.push(<Prompt key="wait" tone="info" icon={CalendarClock} title={`Your request is with Dr. Iyer (${toIyer.status === 'sent' ? 'sent' : toIyer.status === 'seen' ? 'seen' : 'answered'}).`} body="You’ll get a notification when there’s a decision." />);
  }
  if (!items.length) items.push(<Prompt key="none" tone="calm" icon={CheckCircle2} title="Nothing needs your attention right now." body="We’ll nudge you if a crunch week appears." />);

  return (
    <div className="space-y-3">
      {items}
      <RequestModal open={!!modal} onClose={() => setModal(null)} initial={modal ?? undefined} />
    </div>
  );
}

function Prompt({ tone, title, body, children, icon: Icon = Sparkles }: { tone: 'crunch' | 'busy' | 'calm' | 'info'; title: string; body: string; children?: ReactNode; icon?: typeof Sparkles }) {
  const look = {
    crunch: ['from-crunch/12 border-crunch/25', 'bg-crunch/15 text-crunch-ink'],
    busy: ['from-busy/12 border-busy/30', 'bg-busy/20 text-busy-ink'],
    calm: ['from-calm/12 border-calm/25', 'bg-calm/15 text-calm-ink'],
    info: ['from-pine/10 border-pine/20', 'bg-pine-soft text-pine'],
  }[tone];
  return (
    <div className={`rounded-2xl border bg-gradient-to-br to-transparent p-4 sm:p-5 ${look[0]}`}>
      <p className="flex items-start gap-3 font-bold leading-snug"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${look[1]}`}><Icon size={17} aria-hidden /></span><span className="pt-1">{title}</span></p>
      <p className="mt-1.5 pl-11 text-sm text-muted">{body}</p>
      {children && <div className="mt-3 flex flex-wrap gap-2 pl-11">{children}</div>}
    </div>
  );
}

/** Selected-week details with per-task actions. */
export function WeekPanel({ week }: { week: number }) {
  const s = useStore();
  const stress = s.checkins.at(-1)?.value;
  const [modal, setModal] = useState<Partial<Draft> | null>(null);
  const y = whyLines(s.tasks, week, stress);
  const list = weekTasks(s.tasks, week);
  const pending = (id: string) => s.requests.find((r) => r.fromAnanya && r.taskId === id && r.status !== 'approved');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-2xl font-extrabold">Week {week}</h3>
        <LevelPill level={y.load} label={`${LEVELS[y.load]} · ${y.total} pts`} />
        {y.raised && <LevelPill level={y.overall} label={`Overall ${LEVELS[y.overall]} (stress)`} />}
      </div>
      {list.length === 0 && <p className="text-muted">Nothing due this week.</p>}
      <ul className="divide-y divide-line">
        {list.map((t) => {
          const earlier = t.kind !== 'exam' ? bestEarlierWeek(s.tasks, t) : undefined;
          const done = t.status === 'done';
          const req = pending(t.id);
          return (
            <li key={t.id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className={`font-medium ${done ? 'text-muted line-through' : ''}`}>{t.title}</p>
                <span className="num text-sm text-muted">{KIND_LABEL[t.kind]} · {done ? 0 : POINTS[t.kind]} pts</span>
              </div>
              <p className="text-sm text-muted">
                {MODULES[t.module].name}{t.extended ? ` · Extension approved (was week ${t.movedFrom})` : t.movedFrom ? ` · Moved from week ${t.movedFrom}` : ''}
                {req ? ` · Extension requested (${req.status})` : ''}
              </p>
              {!done && week >= CURRENT_WEEK && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn-outline btn-sm" onClick={() => s.setTaskStatus(t.id, 'done')}>Mark done</button>
                  {earlier && <button className="btn-outline btn-sm" onClick={() => s.startEarlier(t.id, earlier)}>Start earlier (week {earlier})</button>}
                  {t.kind === 'deadline' && !t.extended && !req && <button className="btn-ghost btn-sm" onClick={() => setModal({ type: 'extension', taskId: t.id })}>Request extension</button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Why lines={y.lines} total={y.total} notes={y.notes} resultLabel={y.raised ? `${LEVELS[y.overall]} overall` : LEVELS[y.load]} />
      <RequestModal open={!!modal} onClose={() => setModal(null)} initial={modal ?? undefined} />
    </div>
  );
}
