import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { CrisisBar } from '../../components/Crisis';
import { Icon, SampleBadge, type IconName } from '../../components/ui';
import { ANANYA_MOOD_HISTORY, KABIR_MOOD_HISTORY } from '../../data/sample';
import type { StudentScreen } from '../../data/types';
import { LOAD_NAMES, RISK_NAMES } from '../../lib/risk';
import { nowLabel, useStore } from '../../state/store';
import { Forecast } from './Forecast';
import { Help } from './Help';
import { Mood, Signs } from './MoodSigns';
import { CrisisScreen, Deleted, Me, Onboarding, Reflect, Settings } from './Other';
import { Plan } from './Plan';
import { Support } from './Support';

const TABS: { key: StudentScreen; label: string; icon: IconName; group: StudentScreen[] }[] = [
  { key: 'forecast', label: 'Forecast', icon: 'calendar', group: ['forecast'] },
  { key: 'plan', label: 'Plan', icon: 'plan', group: ['plan'] },
  { key: 'support', label: 'Support', icon: 'heart', group: ['support', 'help', 'crisis'] },
  { key: 'me', label: 'Me', icon: 'user', group: ['me', 'signs', 'mood', 'settings', 'reflect'] },
];

function Screen() {
  const { s } = useStore();
  switch (s.screen) {
    case 'onboarding': return <Onboarding />;
    case 'forecast': return <Forecast />;
    case 'plan': return <Plan />;
    case 'support': return <Support />;
    case 'signs': return <Signs />;
    case 'mood': return <Mood />;
    case 'help': return <Help />;
    case 'crisis': return <CrisisScreen />;
    case 'reflect': return <Reflect />;
    case 'settings': return <Settings />;
    case 'me': return <Me />;
    case 'deleted': return <Deleted />;
  }
}

function Phone() {
  const { s, go } = useStore();
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [s.screen]);
  const showNav = s.onboarded && s.screen !== 'onboarding' && s.screen !== 'deleted';
  return (
    <div className="relative mx-auto w-full lg:w-[400px]">
      <div className="lg:rounded-[2.75rem] lg:bg-teal-950 lg:p-3 lg:shadow-phone">
        <div
          className={`relative flex flex-col overflow-hidden bg-sand-100 dark:bg-night-900 lg:h-[min(820px,calc(100vh-150px))] lg:min-h-[640px] lg:rounded-[2.1rem] lg:[transform:translateZ(0)] ${s.night ? 'lg:ring-1 lg:ring-teal-800' : ''}`}
        >
          {/* status bar */}
          <div className="flex h-9 shrink-0 items-center justify-between bg-white/80 px-6 text-sm font-semibold dark:bg-night-800">
            <span className="tabular-nums">{nowLabel(s.night)}</span>
            <span className="hidden h-5 w-24 rounded-full bg-teal-950 lg:block" aria-hidden />
            <span className="flex items-center gap-1 text-xs muted">
              {s.night && <Icon name="moon" className="h-3.5 w-3.5" />} Week {s.currentWeek}
            </span>
          </div>
          {s.screen !== 'deleted' && <CrisisBar />}
          <div ref={scroller} className="phone-scroll relative flex-1 overflow-y-auto px-4 pb-6 pt-4">
            <motion.div key={s.screen} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="min-h-full">
              <Screen />
            </motion.div>
          </div>
          {showNav && (
            <nav aria-label="Student app" className="sticky bottom-0 grid shrink-0 grid-cols-4 border-t border-sand-200 bg-white/95 px-2 pb-2 pt-1 backdrop-blur dark:border-night-600 dark:bg-night-800/95">
              {TABS.map((t) => {
                const active = t.group.includes(s.screen);
                return (
                  <button
                    key={t.key}
                    onClick={() => go(t.key)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${active ? 'text-teal-700 dark:text-teal-300' : 'text-ink-soft dark:text-sand-300'}`}
                  >
                    <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? 'bg-teal-50 dark:bg-teal-900/60' : ''}`}>
                      <Icon name={t.icon} className="h-5 w-5" />
                    </span>
                    {t.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

const EXPLAIN: Record<StudentScreen, [string, string]> = {
  onboarding: ['Ananya decides what to switch on.', 'Nothing starts without her yes. Tutor sharing is off by default. The app never tracks location, messages or browsing.'],
  forecast: ['Her term, week by week.', 'Each bar is one week. Green is calm, amber is busy, red is a crunch. Suggestions appear about 2 weeks before a red week.'],
  plan: ['Try moving work earlier.', 'Each "Move earlier" takes 2 points off week 7. At 8 points or fewer, week 7 turns from red to amber.'],
  support: ['Help that steps up as weeks get heavier.', 'Calm: self-help. Busy: peer chat. Crunch: drop-in. Crunch with low mood: counsellor. She picks.'],
  signs: ['Her own warning signs, in her words.', 'She wrote them earlier. When her risk goes up, the app shows them back to her.'],
  mood: ['A 10-second weekly check-in.', 'Optional. If mood is low or drops 2 weeks running, the coming weeks move one step up.'],
  help: ['Asking for help: 3 short questions.', 'The app suggests the right team out of 12 and says why. She chooses who sees her summary, so she only tells her story once.'],
  crisis: ['Urgent help, right now.', '112 and Tele-MANAS 14416, plus a duty counsellor call within the hour. Staff see an urgent red case.'],
  reflect: ['After the crunch: how did it feel?', 'Her answer tunes next term\u2019s forecast just for her.'],
  settings: ['Privacy controls.', 'She can switch off any signal or delete everything with one tap. The forecast still works on workload alone.'],
  me: ['Her personal space.', 'Early signs, weekly check-in and privacy settings.'],
  deleted: ['Everything is gone.', 'No check-ins, no plans, no help requests. Staff have nothing about her.'],
};

function SidePanel() {
  const { s, d, set, view } = useStore();
  const heaviest = d.forecast.filter((f) => f.week >= s.currentWeek).sort((a, b) => b.risk - a.risk || b.points - a.points || a.week - b.week)[0];
  const focus = d.forecast[(s.selectedWeek ?? d.crunch?.week ?? (s.screen === 'plan' && s.persona === 'ananya' ? 7 : heaviest?.week ?? s.currentWeek)) - 1];
  const myCases = s.cases.filter((c) => c.student === d.student.name);
  const acted = s.tasks.some((t) => t.movedBy === 'student' || t.movedBy === 'extension');
  const deleted = s.screen === 'deleted';

  const setWeek = (w: number) => {
    const hist = s.persona === 'kabir' ? KABIR_MOOD_HISTORY : ANANYA_MOOD_HISTORY;
    set((p) => {
      const moods = { ...p.moods };
      if (p.consent.mood && p.onboarded) {
        for (let x = 1; x < w; x++) {
          if (moods[x] === undefined && hist[x] !== undefined) moods[x] = acted && x >= 6 ? Math.max(hist[x], 4) : hist[x];
        }
      }
      for (const k of Object.keys(moods)) if (Number(k) > w) delete moods[Number(k)];
      return { currentWeek: w, moods, selectedWeek: undefined };
    });
  };

  return (
    <aside className="space-y-4" aria-label="Behind the screen">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold">Behind the screen</h2>
        <SampleBadge />
      </div>

      <div className="card border-l-8 border-teal-600 p-5">
        <p className="label-sm mb-1">What you're looking at</p>
        <p className="font-heading text-xl font-semibold leading-snug">{EXPLAIN[s.screen][0]}</p>
        <p className="mt-1 text-[17px] muted">{EXPLAIN[s.screen][1]}</p>
      </div>

      <div className="card space-y-3 p-5">
        <p className="label-sm">Demo controls</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">Term week</span>
          <div className="flex items-center rounded-xl bg-sand-100 dark:bg-night-700">
            <button className="btn-ghost px-3" aria-label="Previous week" disabled={s.currentWeek <= 1} onClick={() => setWeek(s.currentWeek - 1)}>
              <Icon name="chevron" className="h-5 w-5 rotate-180" />
            </button>
            <span className="w-10 text-center font-heading text-xl font-bold tabular-nums">{s.currentWeek}</span>
            <button className="btn-ghost px-3" aria-label="Next week" disabled={s.currentWeek >= 12} onClick={() => setWeek(s.currentWeek + 1)}>
              <Icon name="chevron" className="h-5 w-5" />
            </button>
          </div>
          {acted && s.currentWeek < 8 && s.persona === 'ananya' && (
            <button className="btn-soft" onClick={() => setWeek(8)}>
              Fast-forward past week 7 <Icon name="arrow" className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">Time of day</span>
          <div className="flex rounded-xl bg-sand-100 p-1 dark:bg-night-700" role="group" aria-label="Time of day">
            {[false, true].map((n) => (
              <button
                key={String(n)}
                aria-pressed={s.night === n}
                onClick={() => set({ night: n })}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[15px] font-semibold ${s.night === n ? 'bg-white shadow-sm dark:bg-night-600' : 'text-ink-soft dark:text-sand-300'}`}
              >
                <Icon name={n ? 'moon' : 'sun'} className="h-4 w-4" /> {n ? 'Night 23:32' : 'Day 13:52'}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm muted">Viewing as {d.student.name}, {d.student.programme}.</p>
      </div>

      {!deleted && s.consent.calendar && focus && (
        <div className="card p-5">
          <p className="label-sm mb-2">How week {focus.week} is scored</p>
          <div className="space-y-1.5 font-heading text-xl tabular-nums">
            {focus.deadlines > 0 && <p>{focus.deadlines} deadline{focus.deadlines > 1 ? 's' : ''} × 2 = <strong>{focus.deadlines * 2}</strong></p>}
            {focus.exams > 0 && <p>{focus.exams} exam{focus.exams > 1 ? 's' : ''} × 3 = <strong>{focus.exams * 3}</strong></p>}
            {focus.labs > 0 && <p>{focus.labs} lab{focus.labs > 1 ? 's' : ''} × 1 = <strong>{focus.labs}</strong></p>}
            <p className="border-t border-sand-200 pt-1.5 dark:border-night-600">
              Total <strong>{focus.points} points</strong> → {LOAD_NAMES[focus.load]}
            </p>
            {focus.moodRaised && <p className="text-crunch-ink dark:text-[#ffb7a6]">Mood is low → one step up → <strong>{RISK_NAMES[focus.risk]}</strong></p>}
          </div>
          <div className="mt-3 flex overflow-hidden rounded-lg text-center text-sm font-bold">
            <span className="flex-1 bg-calm py-1.5 text-white">Calm 0–4</span>
            <span className="flex-1 bg-busy py-1.5 text-ink">Busy 5–8</span>
            <span className="flex-1 bg-crunch-ink py-1.5 text-white">Crunch 9+</span>
          </div>
          <p className="mt-2 text-sm muted">It counts workload. It never diagnoses.</p>
        </div>
      )}

      <div className="card p-5">
        <p className="label-sm mb-2">Who can see {d.student.first} right now</p>
        <ul className="space-y-2 text-[15px]">
          <Vis on label={`${d.student.first}`} text={deleted ? 'Nothing stored any more' : 'Her full forecast, first'} />
          <Vis on={s.consent.shareTutor && d.nearRisk >= 2} label="Personal tutor" text={s.consent.shareTutor ? (d.nearRisk >= 2 ? '"High-risk week ahead" only' : 'Nothing yet (only if risk is high)') : 'Nothing (sharing is off)'} />
          <Vis on={myCases.length > 0} label="Support staff" text={myCases.length ? `${myCases.length} request${myCases.length > 1 ? 's' : ''} she sent via Get help` : 'Nothing. She hasn’t asked for help.'} />
          <Vis on={false} label="Lecturers & leaders" text="Anonymous totals only (groups of 10+)" />
        </ul>
        <button className="btn-soft mt-3" onClick={() => { view('leadership'); set({ focusInbox: true }); }}>
          <Icon name="eye" /> Open the staff help inbox
        </button>
      </div>
    </aside>
  );
}

function Vis({ on, label, text }: { on: boolean; label: string; text: string }) {
  return (
    <li className="flex items-start gap-2">
      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${on ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'bg-sand-200 text-ink-soft dark:bg-night-600 dark:text-sand-300'}`}>
        <Icon name={on ? 'eye' : 'eyeOff'} className="h-3.5 w-3.5" />
      </span>
      <span>
        <strong>{label}:</strong> {text}
      </span>
    </li>
  );
}

export function StudentApp() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-0 py-0 sm:px-4 sm:py-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
      <Phone />
      <div className="px-4 pb-8 sm:px-0 lg:sticky lg:top-24">
        <SidePanel />
      </div>
    </div>
  );
}
