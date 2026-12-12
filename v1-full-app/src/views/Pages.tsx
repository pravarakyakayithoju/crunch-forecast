import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { CrisisLines } from '../components/Crisis';
import { Icon, SampleBadge, SectionTitle, type IconName } from '../components/ui';
import { useStore } from '../state/store';

const TRUST_LINE = 'Students only use a system they trust, so we built one that never watches them.';

const GUARDRAILS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'check', title: 'Opt-in only', body: 'Nothing starts until the student says yes. Every signal can be switched off. One tap deletes her data.' },
  { icon: 'eye', title: 'Student sees it first', body: 'Her forecast is hers. Staff see nothing about an individual until she taps "Get help".' },
  { icon: 'info', title: 'Never diagnoses', body: 'It flags workload pressure and offers support. Humans decide: staff confirm every priority.' },
  { icon: 'users', title: 'Anonymous for leaders', body: 'Lecturers and leaders see totals only. Any group under 10 students is hidden.' },
  { icon: 'heart', title: 'Crisis help everywhere', body: '112 and Tele-MANAS 14416 on every student screen, plus a duty counsellor call within the hour.' },
  { icon: 'globe', title: 'Any language', body: 'Students write in Hindi, Telugu or English. Staff receive an English summary.' },
];

function NoTrackingPanel() {
  const uses = ['Course calendar: deadlines, exams, timetable', 'Optional weekly mood check-in (1–5)', 'What she chooses to write or share in Get help'];
  const never = ['Location', 'Messages', 'Browsing', 'Attendance', 'Phone data'];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card p-6">
        <p className="label-sm mb-2">Uses only</p>
        <ul className="space-y-3 text-lg">
          {uses.map((u) => (
            <li key={u} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-calm-soft text-calm-ink"><Icon name="check" className="h-4 w-4" /></span>
              {u}
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-crunch-ink dark:text-[#ffb7a6]">Never tracks</p>
        <ul className="grid grid-cols-2 gap-3 text-lg">
          {never.map((u) => (
            <li key={u} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crunch-soft text-crunch-ink"><Icon name="x" className="h-4 w-4" /></span>
              {u}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Quote({ children }: { children: ReactNode }) {
  return (
    <blockquote className="rounded-3xl bg-teal-800 px-6 py-8 text-center font-heading text-2xl font-semibold leading-snug text-white sm:px-12 sm:text-3xl dark:bg-teal-900">
      "{children}"
    </blockquote>
  );
}

export function Trust() {
  const rows = [
    ['The student', 'Her full forecast, mood, early signs, plans', 'Always: it is hers'],
    ['Personal tutor', '"High-risk week ahead" only', 'Only if she turns sharing on (off by default)'],
    ['Support teams', 'Her summary, routed service, suggested priority', 'Only after she taps "Get help", and only teams she picks'],
    ['Lecturers', 'Anonymous class load per week', 'Groups of 10+ only, no names'],
    ['Leaders', 'Anonymous pressure map and trends', 'Groups of 10+ only, no names'],
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
      <div>
        <p className="label-sm">Trust & privacy</p>
        <h1 className="text-4xl font-semibold sm:text-5xl">Built so students can trust it.</h1>
      </div>
      <Quote>{TRUST_LINE}</Quote>

      <section>
        <SectionTitle eyebrow="No tracking" title="Only the course calendar, and what she chooses to share" />
        <NoTrackingPanel />
      </section>

      <section>
        <SectionTitle eyebrow="Guardrails" title="Six promises, visible in the product" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUARDRAILS.map((g) => (
            <div key={g.title} className="card p-6">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
                <Icon name={g.icon} />
              </span>
              <h3 className="text-xl font-semibold">{g.title}</h3>
              <p className="mt-1 text-[17px] muted">{g.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Who sees what" title="Visibility, role by role" />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[17px]">
            <thead className="bg-sand-50 dark:bg-night-700">
              <tr>
                <th className="p-4 font-semibold">Who</th>
                <th className="p-4 font-semibold">Sees</th>
                <th className="p-4 font-semibold">When</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([a, b, c]) => (
                <tr key={a} className="border-t border-sand-200 dark:border-night-600">
                  <td className="p-4 font-semibold">{a}</td>
                  <td className="p-4">{b}</td>
                  <td className="p-4 muted">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-xl font-semibold">The model is simple on purpose</h3>
          <p className="mt-2 text-[17px]">weekly load = deadlines × 2 + exams × 3 + labs/presentations × 1</p>
          <p className="mt-1 text-[17px]">Calm 0–4 · Busy 5–8 · Crunch 9+</p>
          <p className="mt-1 text-[17px]">Raised one level if mood ≤ 2, or mood fell 2 weeks in a row.</p>
          <p className="mt-3 muted">Every warning shows a "Why?" breakdown. No black box, no diagnosis.</p>
        </div>
        <div className="card p-6">
          <h3 className="text-xl font-semibold">Crisis help, on every student screen</h3>
          <div className="mt-3"><CrisisLines /></div>
          <p className="mt-3 text-[17px]">A duty counsellor will call within the hour.</p>
        </div>
      </section>
    </div>
  );
}

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'calendar', title: 'Forecast', body: 'Her term, week by week, from the course calendar. Optional mood check-ins.' },
  { icon: 'bell', title: 'Nudge', body: 'About 2 weeks before a crunch: small, specific steps she can take now.' },
  { icon: 'plan', title: 'Act', body: 'Plan work earlier, request an extension early, join classmates, book support.' },
  { icon: 'heart', title: 'Help', body: 'When she chooses: 3 questions, the right team of 12, told once.' },
];

export function HowItWorks() {
  return (
    <ol className="grid gap-4 md:grid-cols-4">
      {STEPS.map((st, i) => (
        <motion.li
          key={st.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.12 }}
          className="card relative p-6"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950">
            <Icon name={st.icon} className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold muted">Step {i + 1}</p>
          <h3 className="text-2xl font-semibold">{st.title}</h3>
          <p className="mt-1 text-[17px] muted">{st.body}</p>
          {i < 3 && (
            <span className="absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-sand-100 text-teal-700 md:flex dark:bg-night-900 dark:text-teal-300" aria-hidden>
              <Icon name="arrow" className="h-5 w-5" />
            </span>
          )}
        </motion.li>
      ))}
    </ol>
  );
}

function ProblemStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        ['40%', 'rise in mental-health referrals'],
        ['12', 'departments: support is fragmented'],
        ['3 weeks', 'typical wait for a first appointment'],
      ].map(([n, l]) => (
        <div key={l} className="card p-6">
          <p className="font-heading text-5xl font-bold text-teal-700 dark:text-teal-300">{n}</p>
          <p className="mt-1 text-lg">{l}</p>
        </div>
      ))}
    </div>
  );
}

export function BeforeAfter() {
  return (
    <div className="grid overflow-hidden rounded-3xl md:grid-cols-2">
      <div className="bg-crunch-soft p-8 dark:bg-crunch/20">
        <p className="text-sm font-semibold uppercase tracking-wide text-crunch-ink dark:text-[#ffb7a6]">Without Crunch Forecast</p>
        <ul className="mt-3 space-y-2 text-lg">
          <li>Week 5: no idea what's coming.</li>
          <li>Week 7: 4 deadlines and 2 exams land at once. She breaks.</li>
          <li>Week 8: asks for help, waits 3 weeks.</li>
        </ul>
      </div>
      <div className="bg-calm-soft p-8 dark:bg-calm/20">
        <p className="text-sm font-semibold uppercase tracking-wide text-calm-ink dark:text-[#9be0b8]">With Crunch Forecast</p>
        <ul className="mt-3 space-y-2 text-lg">
          <li>Week 5: warned, two weeks early.</li>
          <li>Plans 2 tasks earlier, gets an early extension: week 7 goes from crunch to busy.</li>
          <li>Week 7: hard, but manageable. Crisis avoided.</li>
        </ul>
      </div>
    </div>
  );
}

export function Story() {
  const { loadCase } = useStore();
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10">
      <section className="pt-6 text-center">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl font-heading text-3xl font-semibold leading-tight sm:text-5xl">
          In week 7, Ananya will have 4 deadlines and 2 exams.
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mx-auto mt-4 max-w-3xl font-heading text-2xl text-crunch-ink sm:text-3xl dark:text-[#ffb7a6]">
          Nobody knows she's about to break, including her.
        </motion.p>
      </section>

      <section>
        <SectionTitle eyebrow="The problem" title="A crisis the university cannot fully see" />
        <ProblemStats />
      </section>

      <section>
        <SectionTitle eyebrow="Ananya's story" title="Same term. Two endings." sub="Ananya R., 2nd-year Engineering, 6 modules. Week 7: 4 deadlines + 2 exams = 14 load points." />
        <BeforeAfter />
        <button className="btn-primary mt-4" onClick={() => loadCase('A')}>
          Watch it on her phone <Icon name="arrow" className="h-4 w-4" />
        </button>
      </section>

      <section>
        <SectionTitle eyebrow="How it works" title="Forecast → Nudge → Act → Help" />
        <HowItWorks />
      </section>

      <section>
        <SectionTitle eyebrow="Impact" title="What changes" sub={<span className="inline-flex flex-wrap items-center gap-2">All numbers illustrative, from sample data <SampleBadge /></span>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['2 weeks', 'earlier warning before a crunch week'],
            ['3 days', 'to a first appointment, down from 3 weeks'],
            ['73% → 23%', 'of a class with 3+ deadlines in week 7, after one lecturer moves one deadline'],
            ['1 story', 'told once, routed to the right team of 12'],
          ].map(([n, l]) => (
            <div key={l} className="card p-6">
              <p className="font-heading text-4xl font-bold text-teal-700 dark:text-teal-300">{n}</p>
              <p className="mt-1 text-[17px]">{l}</p>
              <p className="mt-2 text-sm muted">Illustrative, from sample data</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Trust & privacy" title="Principles" />
        <Quote>{TRUST_LINE}</Quote>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUARDRAILS.slice(0, 6).map((g) => (
            <div key={g.title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
                <Icon name={g.icon} />
              </span>
              <div>
                <p className="font-semibold">{g.title}</p>
                <p className="muted">{g.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-10 text-center">
        <p className="mx-auto max-w-4xl font-heading text-3xl font-semibold leading-tight sm:text-5xl">
          We don't wait for students to break.
          <span className="block text-teal-700 dark:text-teal-300">We help them see it coming.</span>
        </p>
      </section>
    </div>
  );
}

export function Home() {
  const { view, loadCase, setPresenter } = useStore();
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10">
      <section className="grid items-center gap-10 pt-4 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="label-sm">ServiceNow student-wellbeing challenge · Track 02: Early Warning System</p>
          <h1 className="mt-2 text-5xl font-bold leading-[1.05] sm:text-6xl">Crunch Forecast</h1>
          <p className="mt-4 text-xl muted">
            A student-owned early-warning system. Each student sees her own term forecast, gets nudges about two weeks before her crunch weeks, and decides herself when to ask for help.
          </p>
          <p className="mt-4 rounded-2xl bg-white/70 p-4 text-lg font-semibold ring-1 ring-teal-900/10 dark:bg-night-800 dark:ring-white/10">
            Mission: help the university see the crisis and act earlier.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="btn-primary text-lg" onClick={() => loadCase('A')}>
              <Icon name="phone" /> Start with Ananya
            </button>
            <button className="btn-soft text-lg" onClick={() => setPresenter(true)}>
              <Icon name="present" /> Presenter mode
            </button>
            <button className="btn-ghost text-lg" onClick={() => view('story')}>
              Read the story <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="card p-6">
          <p className="label-sm mb-3">Ananya's term, at a glance</p>
          <div className="grid grid-cols-12 items-end gap-1" aria-hidden>
            {[1, 3, 3, 5, 3, 3, 14, 3, 3, 5, 3, 8].map((p, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className={`w-full rounded-md ${p >= 9 ? 'bg-crunch' : p >= 5 ? 'bg-busy' : 'bg-calm'}`} style={{ height: 16 + p * 9 }} />
                <span className="text-xs font-semibold muted">{i + 1}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-lg">
            <strong>Week 7:</strong> 4 deadlines (+8), 2 exams (+6) = 14 points. <span className="font-semibold text-crunch-ink dark:text-[#ffb7a6]">Crunch.</span>
          </p>
          <p className="mt-1 muted">Ananya R., 2nd-year Engineering, 6 modules. Fictional, sample data.</p>
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="The problem" title="A wellbeing crisis the university cannot fully see" />
        <ProblemStats />
      </section>

      <section>
        <SectionTitle eyebrow="How it works" title="Forecast → Nudge → Act → Help" sub="Staff see nothing about an individual until she taps Get help. Leaders see only anonymous patterns." />
        <HowItWorks />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ['student', 'phone', 'Student app', "Ananya's forecast, nudges, planner and help, inside a phone."],
          ['lecturer', 'calendar', 'Lecturer', 'Set a deadline and get a clash alert from anonymous class data.'],
          ['leadership', 'users', 'Leadership', 'Pressure map, trends, and the help-request inbox.'],
        ].map(([v, i, t, b]) => (
          <button key={v} onClick={() => view(v as 'student')} className="card p-6 text-left transition-transform hover:-translate-y-0.5">
            <Icon name={i as IconName} className="h-7 w-7 text-teal-700 dark:text-teal-300" />
            <p className="mt-2 text-xl font-semibold">{t}</p>
            <p className="muted">{b}</p>
          </button>
        ))}
      </section>
    </div>
  );
}
