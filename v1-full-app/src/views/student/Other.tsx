import { motion } from 'framer-motion';
import { useState } from 'react';
import { CrisisLines } from '../../components/Crisis';
import { Chip, Icon, Modal, Toggle, fillFor, type IconName } from '../../components/ui';
import { COUNSELLORS, NEXT_TERM_LOADS } from '../../data/sample';
import { DEFAULT_THRESHOLDS, LOAD_NAMES, loadLevel, type Thresholds } from '../../lib/risk';
import { nowLabel, useStore } from '../../state/store';
import { ScreenHeader } from './shared';

export function NoTracking() {
  return (
    <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-300 dark:bg-night-700 dark:ring-night-600">
      <p className="mb-2 flex items-center gap-2 font-semibold">
        <Icon name="shield" className="h-5 w-5 text-teal-700 dark:text-teal-300" /> What we use, and what we never touch
      </p>
      <p className="text-[15px]">
        <strong>Only</strong> your course calendar (deadlines, exams, timetable) and what you choose to share.
      </p>
      <p className="mt-1 text-[15px]">
        <strong>Never</strong> your location, messages, browsing, attendance or phone data.
      </p>
    </div>
  );
}

export function Onboarding() {
  const { s, d, set } = useStore();
  const [step, setStep] = useState(0);
  const c = s.consent;
  const setC = (k: keyof typeof c) => (v: boolean) => set({ consent: { ...c, [k]: v } });

  if (step === 0) {
    return (
      <div className="flex min-h-full flex-col justify-between gap-6 py-2">
        <div>
          <div className="mb-6 mt-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950">
            <Icon name="calendar" className="h-8 w-8" />
          </div>
          <h2 className="font-heading text-3xl font-semibold leading-tight">See your crunch weeks coming.</h2>
          <p className="mt-3 text-lg muted">
            Hi {d.student.first}. Crunch Forecast reads your term and tells you, early, which weeks will be heavy. You decide what to do, and when to ask for help.
          </p>
          <ul className="mt-5 space-y-3">
            {[
              ['eye', 'You see your forecast first. Staff see nothing.'],
              ['heart', 'Help is one tap away, when you want it.'],
              ['shield', 'Not a diagnosis. Switch anything off, any time.'],
            ].map(([i, t]) => (
              <li key={t} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
                  <Icon name={i as IconName} />
                </span>
                <span className="pt-1.5">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <button className="btn-primary w-full text-lg" onClick={() => setStep(1)}>
          Continue
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ScreenHeader title="Your choices" sub="Opt in to what you're comfortable with." back={() => setStep(0)} />
      <div className="card divide-y divide-sand-200 px-4 dark:divide-night-600">
        <Toggle
          icon="calendar"
          checked={c.calendar}
          onChange={setC('calendar')}
          label="Timetable & deadlines"
          description="We read your course calendar to forecast busy weeks. This is what makes the forecast work."
        />
        <Toggle
          icon="heart"
          checked={c.mood}
          onChange={setC('mood')}
          label="Weekly mood check"
          description="One 10-second question a week. If your mood drops, your forecast takes it into account. Only you see it."
        />
        <Toggle
          icon="user"
          checked={c.shareTutor}
          onChange={setC('shareTutor')}
          label="Share forecast with my personal tutor if risk is high"
          description={`Off by default. If on, ${d.student.tutor} sees only "high-risk week ahead", never your mood or notes.`}
        />
      </div>
      <NoTracking />
      <p className="text-center font-semibold text-teal-800 dark:text-teal-200">You can change this any time.</p>
      <button
        className="btn-primary w-full text-lg"
        onClick={() => set({ onboarded: true, screen: 'forecast' })}
      >
        Start my forecast
      </button>
    </div>
  );
}

export function CrisisScreen() {
  const { s, d, go, addCase, view, set } = useStore();
  const existing = s.cases.find((c) => c.kind === 'crisis' && c.student === d.student.name);
  const counsellor = existing?.assignedTo ?? COUNSELLORS[s.night ? 2 : 0].name;
  return (
    <div className="space-y-4">
      <ScreenHeader title="You're not alone." sub="Help is here, right now." back={() => go('forecast')} />
      <div className="card p-4">
        <p className="mb-3 font-semibold">{s.night ? 'Open now, 24/7:' : 'Call now:'}</p>
        <div className="space-y-2">
          <CrisisLines />
        </div>
      </div>
      <motion.div layout className="card bg-teal-700 p-5 text-white dark:bg-teal-800">
        {existing ? (
          <>
            <p className="text-sm font-semibold uppercase tracking-wide opacity-90">On its way</p>
            <p className="mt-1 font-heading text-xl font-semibold">{counsellor} will call you by {existing.sla.match(/\d\d:\d\d/)?.[0] ?? nowLabel(s.night, 60)}.</p>
            <p className="mt-1 opacity-90">{s.night ? 'Our out-of-hours' : 'Today\u2019s'} duty counsellor has your request. Keep your phone close. If things get worse before then, call 112.</p>
            <button className="btn mt-3 w-full bg-white/15 text-white hover:bg-white/25" onClick={() => { view('leadership'); set({ focusInbox: true }); }}>
              <Icon name="eye" /> Presenter: see the urgent case staff receive
            </button>
          </>
        ) : (
          <>
            <p className="font-heading text-xl font-semibold">A duty counsellor will call you within the hour.</p>
            <p className="mt-1 opacity-90">One tap. They'll get your name and number, nothing else unless you tell them.</p>
            <button
              className="btn mt-3 w-full bg-white text-teal-800 hover:bg-teal-50"
              onClick={() =>
                addCase({
                  kind: 'crisis',
                  routedTo: ['counselling'],
                  reasons: ['She tapped "Need help right now?" → duty counsellor'],
                  priority: 'Urgent',
                  priorityWhy: ['Asked for urgent help from the crisis screen → Urgent', 'Duty counsellor calls within the hour'],
                  sla: `Duty counsellor calls within the hour, by ${nowLabel(s.night, 60)}`,
                  assignedTo: COUNSELLORS[s.night ? 2 : 0].name,
                })
              }
            >
              <Icon name="phone" /> Yes, please call me
            </button>
          </>
        )}
      </motion.div>
      <div className="card p-4 text-[15px]">
        <p className="font-semibold">While you wait</p>
        <ul className="mt-1 space-y-1 muted">
          <li>Sit somewhere you feel comfortable. Breathe out slowly, longer than you breathe in.</li>
          <li>If you can, message someone you trust: "{s.signs.helps ? s.signs.helps.split('.')[0] : 'Can you stay with me for a bit?'}".</li>
        </ul>
      </div>
    </div>
  );
}

function MiniTerm({ loads, t }: { loads: number[]; t: Thresholds }) {
  return (
    <div className="grid grid-cols-12 gap-[3px]">
      {loads.map((p, i) => (
        <div key={i} className="flex flex-col items-center gap-0.5">
          <motion.div layout className={`h-7 w-full rounded ${fillFor(loadLevel(p, t))}`} />
          <span className="text-[10px] font-semibold muted">{i + 1}</span>
        </div>
      ))}
    </div>
  );
}

export function Reflect() {
  const { s, set, go } = useStore();
  const acted = s.tasks.some((t) => t.movedBy === 'student' || t.movedBy === 'extension');
  const pick = s.reflection;
  const adapted: Thresholds =
    pick === 'harder' ? { busy: 4, crunch: 8 } : pick === 'easier' ? { busy: 6, crunch: 10 } : DEFAULT_THRESHOLDS;
  const flipped = NEXT_TERM_LOADS.map((p, i) => ({ w: i + 1, a: loadLevel(p), b: loadLevel(p, adapted) })).filter((x) => x.a !== x.b);

  return (
    <div className="space-y-4">
      <ScreenHeader title="How was week 7 really?" sub="Two taps. Your answer tunes next term for you." back={() => go('forecast')} />
      <div className="grid gap-2">
        {([
          ['easier', 'Easier than forecast'],
          ['right', 'About right'],
          ['harder', 'Harder than forecast'],
        ] as const).map(([v, l]) => (
          <button
            key={v}
            aria-pressed={pick === v}
            onClick={() => set({ reflection: v })}
            className={`flex min-h-[52px] items-center justify-between rounded-xl px-4 text-left text-[17px] font-medium ring-1 ${pick === v ? 'bg-teal-700 text-white ring-teal-700 dark:bg-teal-300 dark:text-teal-950' : 'bg-white ring-sand-300 dark:bg-night-700 dark:ring-night-600'}`}
          >
            {l} {pick === v && <Icon name="check" />}
          </button>
        ))}
      </div>

      {pick && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card space-y-3 p-4">
          <p className="font-semibold">Next term's forecast, adapted</p>
          <div>
            <p className="mb-1 text-sm muted">Standard</p>
            <MiniTerm loads={NEXT_TERM_LOADS} t={DEFAULT_THRESHOLDS} />
          </div>
          <div>
            <p className="mb-1 text-sm muted">Tuned for you</p>
            <MiniTerm loads={NEXT_TERM_LOADS} t={adapted} />
          </div>
          <p className="text-[15px]">
            {pick === 'harder'
              ? `Weeks like this felt heavier for you, so we'll flag them one step earlier. ${flipped.length} week${flipped.length === 1 ? '' : 's'} change${flipped.length === 1 ? 's' : ''}, e.g. week ${flipped[0]?.w}: ${LOAD_NAMES[flipped[0]?.a ?? 0].toLowerCase()} → ${LOAD_NAMES[flipped[0]?.b ?? 0].toLowerCase()}.`
              : pick === 'easier'
                ? 'You coped better than forecast, so we\u2019ll nudge you a little less. Fewer, quieter alerts.'
                : 'The forecast matched how it felt. We\u2019ll keep it as it is.'}
          </p>
        </motion.div>
      )}

      {acted && (
        <div className="card overflow-hidden">
          <div className="grid grid-cols-2">
            <div className="bg-crunch-soft p-4 dark:bg-crunch/20">
              <p className="text-sm font-semibold uppercase tracking-wide text-crunch-ink dark:text-[#ffb7a6]">Without</p>
              <p className="mt-1 font-semibold">Breaks in week 7.</p>
              <p className="text-[15px]">Waits 3 weeks for a first appointment.</p>
            </div>
            <div className="bg-calm-soft p-4 dark:bg-calm/20">
              <p className="text-sm font-semibold uppercase tracking-wide text-calm-ink dark:text-[#9be0b8]">With Crunch Forecast</p>
              <p className="mt-1 font-semibold">Warned in week 5.</p>
              <p className="text-[15px]">Planned early. Crisis avoided.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Me() {
  const { s, go } = useStore();
  const items: { k: Parameters<typeof go>[0]; icon: IconName; title: string; sub: string; show?: boolean }[] = [
    { k: 'signs', icon: 'sparkle', title: 'My early signs', sub: 'Your warning signs and what helps, in your words' },
    { k: 'mood', icon: 'heart', title: 'Weekly check-in', sub: s.consent.mood ? (s.moods[s.currentWeek] ? 'Done this week' : 'Not done this week') : 'Off' },
    { k: 'reflect', icon: 'flag', title: 'After the crunch', sub: 'How was week 7 really?', show: s.currentWeek >= 8 && s.persona === 'ananya' },
    { k: 'settings', icon: 'lock', title: 'Privacy & settings', sub: 'Switch signals off, delete my data' },
  ];
  return (
    <div className="space-y-3">
      <ScreenHeader title="Me" />
      {items.filter((i) => i.show !== false).map((i) => (
        <button key={i.k} onClick={() => go(i.k)} className="card flex w-full items-center gap-3 p-4 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
            <Icon name={i.icon} />
          </span>
          <span className="flex-1">
            <span className="block font-semibold">{i.title}</span>
            <span className="block text-[15px] muted">{i.sub}</span>
          </span>
          <Icon name="chevron" className="h-5 w-5 text-ink-soft" />
        </button>
      ))}
    </div>
  );
}

export function Settings() {
  const { s, d, set, deleteData, go } = useStore();
  const [confirm, setConfirm] = useState(false);
  const c = s.consent;
  const setC = (k: keyof typeof c) => (v: boolean) => set({ consent: { ...c, [k]: v } });
  const myCases = s.cases.filter((x) => x.student === d.student.name).length;
  return (
    <div className="space-y-4">
      <ScreenHeader title="Privacy & settings" sub="Every signal can be switched off." back={() => go('me')} />
      <div className="card divide-y divide-sand-200 px-4 dark:divide-night-600">
        <Toggle icon="calendar" checked={c.calendar} onChange={setC('calendar')} label="Timetable & deadlines" description="Powers the forecast." />
        <Toggle icon="heart" checked={c.mood} onChange={setC('mood')} label="Weekly mood check" description={c.mood ? 'Your forecast includes mood.' : 'Off: forecast uses workload only.'} />
        <Toggle icon="user" checked={c.shareTutor} onChange={setC('shareTutor')} label="Share with my personal tutor if risk is high" description={c.shareTutor ? `${d.student.tutor} sees "high-risk week ahead" only.` : 'Off: your tutor sees nothing.'} />
      </div>

      <div className="card p-4">
        <p className="mb-2 font-semibold">Who can see what, right now</p>
        <ul className="space-y-2 text-[15px]">
          <li className="flex items-start gap-2"><Icon name="eye" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" /> <span><strong>You:</strong> everything.</span></li>
          <li className="flex items-start gap-2"><Icon name={c.shareTutor ? 'eye' : 'eyeOff'} className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" /> <span><strong>Your tutor:</strong> {c.shareTutor ? '"High-risk week ahead" when it happens.' : 'Nothing.'}</span></li>
          <li className="flex items-start gap-2"><Icon name={myCases ? 'eye' : 'eyeOff'} className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" /> <span><strong>Support staff:</strong> {myCases ? 'Only what you sent through Get help.' : 'Nothing. You have not asked for help.'}</span></li>
          <li className="flex items-start gap-2"><Icon name="users" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" /> <span><strong>Lecturers & leaders:</strong> anonymous totals only, groups of 10+.</span></li>
        </ul>
      </div>

      <div className="card p-4">
        <p className="font-semibold">Delete my data</p>
        <p className="mb-3 text-[15px] muted">Removes your forecast settings, check-ins, early signs, bookings and help requests from this app. One tap.</p>
        <button className="btn-coral w-full" onClick={() => setConfirm(true)}>
          <Icon name="trash" /> Delete my data
        </button>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Delete everything?">
        <p className="mb-2">This deletes:</p>
        <ul className="mb-4 list-disc space-y-1 pl-5 text-[15px]">
          <li>{Object.keys(s.moods).length} mood check-ins</li>
          <li>Your early signs and plans</li>
          <li>{s.bookings.length} bookings, {myCases} help request{myCases === 1 ? '' : 's'}</li>
          <li>All your consent choices</li>
        </ul>
        <p className="mb-4 text-[15px] muted">Nothing is kept. You can start again any time.</p>
        <div className="flex gap-2">
          <button className="btn-soft flex-1" onClick={() => setConfirm(false)}>Keep my data</button>
          <button
            className="btn-coral flex-1"
            onClick={() => {
              setConfirm(false);
              deleteData();
            }}
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

export function Deleted() {
  const { set, d } = useStore();
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 py-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-calm-soft text-calm-ink">
        <Icon name="check" className="h-8 w-8" />
      </span>
      <h2 className="font-heading text-2xl font-semibold">Your data has been deleted.</h2>
      <p className="muted">Check-ins, early signs, plans, bookings and help requests: gone. Staff have nothing about you.</p>
      <Chip tone="calm">0 items stored</Chip>
      <button
        className="btn-primary mt-4"
        onClick={() => set({ screen: 'onboarding', consent: { calendar: true, mood: true, shareTutor: false }, signs: { signs: '', helps: '' } })}
      >
        Start again, {d.student.first}
      </button>
    </div>
  );
}
