import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Timeline } from '../../components/Timeline';
import { Icon } from '../../components/ui';
import { buildNudges, type Nudge, type NudgeAction } from '../../lib/nudges';
import { RISK_NAMES } from '../../lib/risk';
import { useStore } from '../../state/store';
import { WeekDetail, useExtension } from './shared';

export function Forecast() {
  const { s, d, set, go, toast, addCase } = useStore();
  const ext = useExtension();
  const [showAll, setShowAll] = useState(false);
  const nudges = buildNudges(s, d.forecast, d.crunch);
  const selected = s.selectedWeek ?? d.crunch?.week ?? s.currentWeek;
  const sel = d.forecast[selected - 1];
  const calm = !d.crunch;

  const act = (key: NudgeAction) => {
    switch (key) {
      case 'plan': return go('plan');
      case 'mood': return go('mood');
      case 'signs': return go('signs');
      case 'support': return go('support');
      case 'reflect': return go('reflect');
      case 'extension': return ext.open();
      case 'skills':
        set((p) => ({ bookings: [...p.bookings, { kind: 'skills', label: 'Study-skills session · Thu 11:30, Library room 2' }] }));
        return toast('Booked: study-skills session, Thu 11:30');
      case 'group':
        set((p) => ({ bookings: [...p.bookings, { kind: 'studygroup', label: 'Week 7 study group · Tue 17:00' }] }));
        return toast("You've joined the week 7 study group (Tue 17:00)");
      case 'callback': {
        const c = d.crunch;
        addCase({
          kind: 'callback',
          routedTo: ['counselling'],
          reasons: ['She tapped "Yes, call me" on a nudge'],
          summary: c ? `Forecast she agreed to share: ${c.headline}.` : undefined,
          priority: 'High',
          priorityWhy: [
            c ? `Predicted crunch in week ${c.week} (+2)` : 'High workload ahead (+2)',
            d.mood.raised ? 'Mood falling or low (+1)' : 'Mood steady (+0)',
            'She asked for a call (+1)',
            'Total 4 → High, seen sooner',
          ],
          sla: 'Call today, before 17:00',
        });
        return toast('Done. A counsellor will call you today. You can cancel any time.');
      }
    }
  };

  const dismiss = (n: Nudge) => set((p) => ({ dismissed: [...p.dismissed, n.id], ignoredNudges: p.ignoredNudges + 1 }));

  return (
    <div className="space-y-4">
      <div>
        <p className="muted">Week {s.currentWeek} of 12</p>
        <h2 className="text-2xl font-semibold">Hi {d.student.first}</h2>
      </div>

      {!s.consent.calendar ? (
        <div className="card p-4">
          <p className="font-semibold">Your forecast is off</p>
          <p className="muted">Turn on "Timetable & deadlines" in Settings to see your term.</p>
          <button className="btn-soft mt-3" onClick={() => go('settings')}>Open settings</button>
        </div>
      ) : (
        <>
          {calm ? (
            <div className="flex items-start gap-3 rounded-2xl bg-calm-soft p-5 text-calm-ink dark:bg-calm/20 dark:text-[#9be0b8]">
              <Icon name="leaf" className="mt-1 h-7 w-7 shrink-0" />
              <div>
                <p className="font-heading text-2xl font-bold">All calm ahead</p>
                <p className="text-[15px]">No crunch weeks coming. We'll stay quiet unless that changes.</p>
              </div>
            </div>
          ) : (
            <motion.div layout className={`rounded-2xl p-5 ${d.crunch!.risk >= 2 ? 'bg-crunch-soft text-crunch-ink dark:bg-crunch/20 dark:text-[#ffc4b6]' : 'bg-busy-soft text-busy-ink'}`}>
              <p className="text-sm font-bold uppercase tracking-wider">
                {d.crunch!.week > s.currentWeek ? `Heads up: in ${d.crunch!.week - s.currentWeek} week${d.crunch!.week - s.currentWeek > 1 ? 's' : ''}` : 'This week'}
              </p>
              <p className="font-heading text-[28px] font-bold leading-tight">Week {d.crunch!.week} is a crunch</p>
              <p className="mt-1 text-[17px] font-medium">
                {[d.crunch!.deadlines && `${d.crunch!.deadlines} deadlines`, d.crunch!.exams && `${d.crunch!.exams} exams`, d.crunch!.labs && `${d.crunch!.labs} labs`].filter(Boolean).join(' + ')} = {d.crunch!.points} points
                {d.crunch!.moodRaised ? ', and your mood is low' : ''}
              </p>
              <button className="mt-1 min-h-[44px] font-semibold underline underline-offset-4" onClick={() => { set({ selectedWeek: d.crunch!.week }); document.getElementById('week-detail')?.scrollIntoView({ behavior: 'smooth' }); }}>
                See why ↓
              </button>
            </motion.div>
          )}

          {!s.consent.mood && (
            <p className="flex items-center gap-2 rounded-xl bg-sand-200/70 px-3 py-2 text-sm font-medium dark:bg-night-700">
              <Icon name="eyeOff" className="h-4 w-4" /> Mood check is off: forecast uses workload only.
            </p>
          )}

        </>
      )}

      {nudges.length > 0 && (
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Icon name="bell" className="h-5 w-5 text-teal-700 dark:text-teal-300" /> {calm ? 'For you' : 'What you can do now'}
          </h3>
          <AnimatePresence initial={false}>
            {(showAll ? nudges : nudges.slice(0, 3)).map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className={`card overflow-hidden p-4 ${n.tier === 'care' ? 'ring-2 ring-teal-600/50 dark:ring-teal-300/50' : ''}`}
              >
                <p className="font-semibold">{n.title}</p>
                <p className="text-[15px] muted">{n.body}</p>
                {n.id === 'n-call' && <p className="mt-1 text-sm font-medium text-teal-800 dark:text-teal-200">Still your choice. Nothing is shared unless you tap.</p>}
                {(n.action || n.dismissable) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {n.action && (
                      <button className={n.tier === 'care' || n.id === 'n-mood' ? 'btn-primary' : 'btn-soft'} onClick={() => act(n.action!.key)}>
                        {n.action.label}
                      </button>
                    )}
                    {n.dismissable && (
                      <button className="btn-ghost" onClick={() => dismiss(n)}>
                        {n.id === 'n-call' ? 'No thanks' : 'Not now'}
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {nudges.length > 3 && (
            <button className="btn-ghost w-full" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show fewer' : `Show ${nudges.length - 3} more suggestion${nudges.length - 3 > 1 ? 's' : ''}`}
            </button>
          )}
        </div>
      )}

      {s.consent.calendar && (
        <>
          <div className="card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Your 12-week term</h3>
              
            </div>
            <p className="mb-2 text-[15px] muted">Taller, redder bar = heavier week. Tap a bar to see what\u2019s due.</p>
            <Timeline forecast={d.forecast} currentWeek={s.currentWeek} selected={selected} onSelect={(w) => set({ selectedWeek: w })} />
          </div>

          {sel && <div id="week-detail" className="scroll-mt-4"><WeekDetail f={sel} /></div>}
        </>
      )}

      {s.bookings.length > 0 && (
        <div className="card p-4">
          <h3 className="mb-2 font-semibold">Booked by you</h3>
          <ul className="space-y-1 text-[15px]">
            {s.bookings.map((b) => (
              <li key={b.label} className="flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-calm" /> {b.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!calm && (
        <button onClick={() => go('help')} className="btn-primary w-full text-lg">
          <Icon name="heart" /> Get help
        </button>
      )}
      {d.crunch && d.crunch.risk >= 2 && (
        <p className="text-center text-sm muted">The Support tab has help matched to a {RISK_NAMES[d.nearRisk].toLowerCase()} week.</p>
      )}
      {ext.modal}
    </div>
  );
}
