import { motion } from 'framer-motion';
import { useState } from 'react';
import { CrisisLines } from '../../components/Crisis';
import { Icon, Toggle } from '../../components/ui';
import { COUNSELLORS, LANGUAGE_SAMPLES, deptName } from '../../data/sample';
import { routeHelp, suggestPriority, type Duration, type Effect, type Safe, type TriageAnswers } from '../../lib/triage';
import { nowLabel, useStore } from '../../state/store';
import { ScreenHeader } from './shared';

const DUR: { v: Duration; label: string }[] = [
  { v: 'days', label: 'Less than a week' },
  { v: 'weeks', label: '1 to 4 weeks' },
  { v: 'months', label: 'More than a month' },
];
const EFF: { v: Effect; label: string }[] = [
  { v: 'sleep', label: 'Sleep' },
  { v: 'eating', label: 'Eating' },
  { v: 'study', label: 'Study' },
];
const SAFE: { v: Safe; label: string }[] = [
  { v: 'yes', label: 'Yes, I feel safe' },
  { v: 'unsure', label: "I'm not sure" },
  { v: 'no', label: 'No' },
];

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={`flex min-h-[52px] w-full items-center justify-between rounded-xl px-4 text-left text-[17px] font-medium ring-1 transition-colors ${selected ? 'bg-teal-700 text-white ring-teal-700 dark:bg-teal-300 dark:text-teal-950' : 'bg-white ring-sand-300 hover:bg-sand-50 dark:bg-night-700 dark:ring-night-600'}`}
    >
      {children}
      {selected && <Icon name="check" className="h-5 w-5" />}
    </button>
  );
}

export function Help() {
  const { s, d, go, set, addCase } = useStore();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<TriageAnswers>({ effects: [], text: '' });
  const [noneEffect, setNoneEffect] = useState(false);
  const [teams, setTeams] = useState<string[] | null>(null);
  const [shareSummary, setShareSummary] = useState(true);
  const [shareForecast, setShareForecast] = useState(true);
  const [sentId, setSentId] = useState<string | null>(null);

  const crunch = d.crunch && d.crunch.week <= s.currentWeek + 2 ? d.crunch : undefined;
  const routes = routeHelp(a, shareForecast ? crunch : undefined);
  const chosen = teams ?? routes.map((r) => r.dept);
  const sample = LANGUAGE_SAMPLES.find((x) => x.text === a.text);
  const englishText = sample ? sample.english : a.text.trim();

  const buildSummary = () => {
    const parts = [
      `${DUR.find((x) => x.v === a.duration)?.label ?? 'Unknown duration'}.`,
      a.effects.length ? `Affecting: ${a.effects.join(', ')}.` : 'Sleep, eating and study OK.',
      a.safe === 'yes' ? 'Feels safe.' : a.safe === 'no' ? 'Does NOT feel safe right now.' : 'Not sure she feels safe.',
    ];
    if (shareForecast && crunch) parts.push(`Forecast: ${crunch.headline}.`);
    if (englishText) parts.push(`In her words: "${englishText}"`);
    return parts.join(' ');
  };

  const answerSafe = (v: Safe) => {
    const next = { ...a, safe: v };
    setA(next);
    if (v !== 'yes') {
      const p = suggestPriority(next, crunch, s.currentWeek, d.mood, s.consent.mood);
      addCase({
        kind: 'crisis',
        routedTo: ['counselling'],
        reasons: [v === 'no' ? 'Answered "No" to "Do you feel safe right now?" → duty counsellor' : 'Answered "Not sure" to "Do you feel safe?" → duty counsellor'],
        summary: `${DUR.find((x) => x.v === next.duration)?.label ?? ''}. ${next.effects.length ? `Affecting: ${next.effects.join(', ')}.` : ''} ${v === 'no' ? 'Does NOT feel safe right now.' : 'Not sure she is safe.'}${crunch ? ` In predicted crunch (week ${crunch.week}).` : ''}`,
        priority: 'Urgent',
        priorityWhy: p.why,
        sla: `Duty counsellor calls within the hour, by ${nowLabel(s.night, 60)}`,
        assignedTo: COUNSELLORS[s.night ? 2 : 0].name,
      });
      set({ screen: 'crisis' });
      return;
    }
    setStep(4);
  };

  const send = () => {
    const p = suggestPriority(a, shareForecast ? crunch : undefined, s.currentWeek, d.mood, s.consent.mood && shareForecast);
    const c = addCase({
      kind: 'help',
      routedTo: chosen,
      reasons: routes.filter((r) => chosen.includes(r.dept)).map((r) => r.reason),
      summary: shareSummary ? buildSummary() : undefined,
      original: shareSummary && sample ? { lang: sample.lang, text: sample.text } : undefined,
      priority: p.priority,
      priorityWhy: p.why,
      sla: s.night ? 'Seen from 08:00 tomorrow' : p.priority === 'High' ? 'First contact within 24 hours' : 'First contact within 3 days',
    });
    setSentId(c.id);
    setStep(6);
  };

  const back = step > 0 && step < 6 ? () => setStep(step - 1) : () => go('forecast');

  return (
    <div className="space-y-4">
      <ScreenHeader title="Get help" sub={step > 0 && step < 5 ? `Question ${Math.min(step, 3)}${step === 4 ? ' · optional' : ' of 3'}` : undefined} back={step < 6 ? back : undefined} />

      {s.night && step < 6 && (
        <div className="rounded-xl bg-teal-50 p-3 text-[15px] dark:bg-teal-950">
          <p className="font-semibold">It's {nowLabel(true)}. A counsellor will see your message in the morning.</p>
          <p className="muted">If you need someone now, these lines are open 24/7:</p>
          <div className="mt-2">
            <CrisisLines compact />
          </div>
        </div>
      )}

      <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-3">
          {step === 0 && (
            <>
              <div className="card p-4">
                <p className="font-heading text-xl font-semibold">You'll only tell your story once.</p>
                <p className="mt-1 muted">Three gentle questions. We'll suggest the right team out of the university's 12 and explain why. You choose who sees your summary.</p>
              </div>
              <ul className="space-y-2 text-[15px]">
                {['Nothing is sent until you press Send.', 'This is not a diagnosis. People decide, not the app.', 'You can stop at any point.'].map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-calm" /> {x}
                  </li>
                ))}
              </ul>
              <button className="btn-primary w-full text-lg" onClick={() => setStep(1)}>Start</button>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-xl font-semibold">How long has this been going on?</p>
              {DUR.map((o) => (
                <Choice key={o.v} selected={a.duration === o.v} onClick={() => { setA({ ...a, duration: o.v }); setStep(2); }}>
                  {o.label}
                </Choice>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-xl font-semibold">Is it affecting your sleep, eating or study?</p>
              <p className="muted">Choose any that fit.</p>
              {EFF.map((o) => (
                <Choice
                  key={o.v}
                  selected={a.effects.includes(o.v)}
                  onClick={() => {
                    setNoneEffect(false);
                    setA({ ...a, effects: a.effects.includes(o.v) ? a.effects.filter((x) => x !== o.v) : [...a.effects, o.v] });
                  }}
                >
                  {o.label}
                </Choice>
              ))}
              <Choice selected={noneEffect} onClick={() => { setNoneEffect(true); setA({ ...a, effects: [] }); }}>
                None of these
              </Choice>
              <button className="btn-primary w-full" disabled={!a.effects.length && !noneEffect} onClick={() => setStep(3)}>Next</button>
            </>
          )}

          {step === 3 && (
            <>
              <p className="text-xl font-semibold">Do you feel safe right now?</p>
              {SAFE.map((o) => (
                <Choice key={o.v} selected={a.safe === o.v} onClick={() => answerSafe(o.v)}>
                  {o.label}
                </Choice>
              ))}
              <p className="text-sm muted">If you answer "Not sure" or "No", we'll show you help that's available right now.</p>
            </>
          )}

          {step === 4 && (
            <>
              <label htmlFor="own-words" className="block text-xl font-semibold">Anything you'd like to add, in your own words?</label>
              <p className="muted">Write in any language. Staff receive an English summary.</p>
              <textarea
                id="own-words"
                rows={4}
                value={a.text}
                onChange={(e) => setA({ ...a, text: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-sand-300 bg-white p-3 text-[17px] dark:border-night-600 dark:bg-night-700"
              />
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_SAMPLES.map((x) => (
                  <button key={x.lang} className="btn-soft text-[15px]" onClick={() => setA({ ...a, text: x.text })}>
                    <Icon name="globe" className="h-4 w-4" /> Try {x.lang} sample
                  </button>
                ))}
              </div>
              {sample && (
                <div className="rounded-xl bg-sand-50 p-3 text-[15px] dark:bg-night-700">
                  <p className="text-sm font-semibold muted">English summary staff will see (auto-translated, mock):</p>
                  <p>"{sample.english}"</p>
                </div>
              )}
              <button className="btn-primary w-full" onClick={() => setStep(5)}>{a.text ? 'Next' : 'Skip'}</button>
            </>
          )}

          {step === 5 && (
            <>
              <p className="text-xl font-semibold">Here's where we'd send you</p>
              <div className="space-y-2">
                {routes.map((r) => {
                  const on = chosen.includes(r.dept);
                  return (
                    <button
                      key={r.dept}
                      onClick={() => setTeams(on ? chosen.filter((x) => x !== r.dept) : [...chosen, r.dept])}
                      aria-pressed={on}
                      className={`card flex w-full items-start gap-3 p-3 text-left ${on ? 'ring-2 ring-teal-600 dark:ring-teal-300' : 'opacity-70'}`}
                    >
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-300 dark:bg-teal-300 dark:text-teal-950' : 'border-sand-400'}`}>
                        {on && <Icon name="check" className="h-4 w-4" />}
                      </span>
                      <span>
                        <span className="block font-semibold">{deptName(r.dept)}</span>
                        <span className="block text-[15px] muted">{r.reason}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="card px-4 py-1">
                <Toggle checked={shareSummary} onChange={setShareSummary} label="Share my summary with these teams" description="So you don't have to repeat yourself. Off: they only get your name and contact." />
                {crunch && (
                  <Toggle
                    checked={shareForecast}
                    onChange={setShareForecast}
                    label={`Include my forecast (week ${crunch.week})`}
                    description="Helps them see you sooner. Nothing else from the app is shared."
                  />
                )}
              </div>
              <button className="btn-primary w-full text-lg" disabled={!chosen.length} onClick={send}>
                Send to {chosen.length} team{chosen.length === 1 ? '' : 's'}
              </button>
            </>
          )}

          {step === 6 && (
            <>
              <div className="card p-5 text-center">
                <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-calm-soft text-calm-ink">
                  <Icon name="check" className="h-7 w-7" />
                </span>
                <p className="font-heading text-2xl font-semibold">Sent. You've done the hard part.</p>
                <p className="mt-1 muted">You'll only tell your story once: {chosen.map(deptName).join(' and ')} {chosen.length > 1 ? 'share' : 'has'} your summary.</p>
              </div>
              <div className="card p-4">
                <p className="mb-2 font-semibold">What happens next</p>
                <ul className="space-y-2 text-[15px]">
                  {chosen.map((dep) => (
                    <li key={dep} className="flex items-start gap-2">
                      <Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" />
                      <span>
                        <strong>{deptName(dep)}</strong>: {s.night ? 'will see this from 08:00 tomorrow' : dep === 'counselling' ? 'first slot Mon 10:00 (not 3 weeks)' : 'will message you within a day'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <button className="btn-soft w-full" onClick={() => go('forecast')}>Back to my forecast</button>
              <button className="btn-ghost w-full" onClick={() => set({ view: 'leadership', focusInbox: true })}>
                <Icon name="eye" /> Presenter: see what staff receive ({sentId})
              </button>
            </>
          )}
      </motion.div>
    </div>
  );
}
