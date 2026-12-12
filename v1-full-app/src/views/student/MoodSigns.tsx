import { motion } from 'framer-motion';
import { useState } from 'react';
import { Icon, RiskChip, Why } from '../../components/ui';
import { forecastTerm, moodSignal } from '../../lib/risk';
import { useStore } from '../../state/store';
import { ScreenHeader } from './shared';

const MOODS = [
  { v: 1, label: 'Very low', face: 'M8 16s1.5-2 4-2 4 2 4 2', color: 'bg-crunch' },
  { v: 2, label: 'Low', face: 'M8.5 15.5s1.3-1 3.5-1 3.5 1 3.5 1', color: 'bg-[#e8875a]' },
  { v: 3, label: 'Okay', face: 'M8.5 15h7', color: 'bg-busy' },
  { v: 4, label: 'Good', face: 'M8.5 14.5s1.3 1 3.5 1 3.5-1 3.5-1', color: 'bg-[#7bb661]' },
  { v: 5, label: 'Great', face: 'M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5', color: 'bg-calm' },
];

function Face({ path, className }: { path: string; className: string }) {
  return (
    <span className={`flex h-12 w-12 items-center justify-center rounded-full ${className}`}>
      <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" aria-hidden>
        <circle cx="9" cy="10" r="1" fill="white" />
        <circle cx="15" cy="10" r="1" fill="white" />
        <path d={path} />
      </svg>
    </span>
  );
}

export function Mood() {
  const { s, set, go } = useStore();
  const w = s.currentWeek;
  const [pick, setPick] = useState<number | undefined>(s.moods[w]);
  const [saved, setSaved] = useState(false);

  if (!s.consent.mood) {
    return (
      <div>
        <ScreenHeader title="Weekly check-in" back={() => go('forecast')} />
        <div className="card p-4">
          <p className="font-semibold">Mood check is off</p>
          <p className="muted">Your forecast uses workload only. You can turn this on in Settings any time.</p>
        </div>
      </div>
    );
  }

  const before = forecastTerm(s.tasks, Object.fromEntries(Object.entries(s.moods).filter(([k]) => Number(k) !== w)), w, true);
  const afterMoods = pick ? { ...s.moods, [w]: pick } : s.moods;
  const after = forecastTerm(s.tasks, afterMoods, w, true);
  const sig = moodSignal(afterMoods, w);
  const changed = after.filter((f, i) => f.risk !== before[i].risk);
  const history = Array.from({ length: 8 }, (_, i) => i + 1).filter((x) => x <= w);

  return (
    <div className="space-y-4">
      <ScreenHeader title="How are you, really?" sub={`Week ${w} check-in · 10 seconds · optional`} back={() => go('forecast')} />

      <div className="card p-4">
        <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label="Mood this week">
          {MOODS.map((m) => (
            <button
              key={m.v}
              role="radio"
              aria-checked={pick === m.v}
              onClick={() => {
                setPick(m.v);
                setSaved(false);
              }}
              className={`flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-xl p-1 ${pick === m.v ? 'bg-teal-50 ring-2 ring-teal-600 dark:bg-teal-900/40 dark:ring-teal-300' : 'hover:bg-sand-100 dark:hover:bg-night-700'}`}
            >
              <Face path={m.face} className={m.color} />
              <span className="text-sm font-semibold">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <p className="mb-2 font-semibold">Your last weeks</p>
        <div className="flex items-end gap-2">
          {history.map((x) => {
            const v = x === w ? pick : s.moods[x];
            return (
              <div key={x} className="flex flex-1 flex-col items-center gap-1">
                <motion.div
                  animate={{ height: v ? v * 12 : 6 }}
                  className={`w-full rounded-md ${v ? MOODS[v - 1].color : 'bg-sand-200 dark:bg-night-600'} ${x === w ? 'ring-2 ring-teal-600 ring-offset-2 dark:ring-offset-night-800' : ''}`}
                />
                <span className="text-xs font-semibold muted">W{x}</span>
              </div>
            );
          })}
        </div>
      </div>

      {pick && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
          <p className="mb-1 font-semibold">How this changes your forecast</p>
          {changed.length === 0 ? (
            <p className="text-[15px] muted">No change. {sig.raised ? 'Your risk was already raised.' : 'Your forecast stays on workload.'}</p>
          ) : (
            <ul className="space-y-2">
              {changed.slice(0, 3).map((f) => (
                <li key={f.week} className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">Week {f.week}:</span>
                  <RiskChip risk={before[f.week - 1].risk} />
                  <Icon name="arrow" className="h-4 w-4" />
                  <RiskChip risk={f.risk} />
                </li>
              ))}
            </ul>
          )}
          {sig.raised && changed.length > 0 && (
            <div className="mt-2">
              <Why defaultOpen label="Why?" items={[...after[changed[0].week - 1].why]} />
            </div>
          )}
          <button
            className="btn-primary mt-3 w-full"
            disabled={saved}
            onClick={() => {
              set((p) => ({ moods: { ...p.moods, [w]: pick } }));
              setSaved(true);
            }}
          >
            {saved ? 'Saved' : 'Save check-in'}
          </button>
          {saved && sig.raised && (
            <button className="btn-soft mt-2 w-full" onClick={() => go('signs')}>
              <Icon name="sparkle" /> See my early signs
            </button>
          )}
          {saved && !sig.raised && (
            <button className="btn-soft mt-2 w-full" onClick={() => go('forecast')}>
              Back to my forecast
            </button>
          )}
        </motion.div>
      )}
      <p className="text-sm muted">Only you see your check-ins. They never go to staff unless you choose to share in Get help.</p>
    </div>
  );
}

export function Signs() {
  const { s, d, set, go } = useStore();
  const [edit, setEdit] = useState(false);
  const raised = d.nearRisk >= 2 && d.forecast.some((f) => f.moodRaised);

  return (
    <div className="space-y-4">
      <ScreenHeader title="My early signs" sub="In your own words. When your risk rises, we show them back to you." back={() => go('forecast')} />

      {raised && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card bg-teal-700 p-4 text-white dark:bg-teal-800">
          <p className="text-sm font-semibold uppercase tracking-wide opacity-90">Your risk went up this week</p>
          <p className="mt-1 text-lg font-semibold">You asked us to remind you of this:</p>
        </motion.div>
      )}

      <div className="card p-4">
        <label htmlFor="signs" className="font-semibold">When things are getting too much, I notice…</label>
        {edit ? (
          <textarea
            id="signs"
            className="mt-2 w-full rounded-xl border border-sand-300 bg-white p-3 text-base dark:border-night-600 dark:bg-night-700"
            rows={4}
            value={s.signs.signs}
            onChange={(e) => set({ signs: { ...s.signs, signs: e.target.value } })}
          />
        ) : (
          <p className="mt-2 font-heading text-lg leading-relaxed">"{s.signs.signs || 'Not written yet.'}"</p>
        )}
      </div>
      <div className="card p-4">
        <label htmlFor="helps" className="font-semibold">What helps me…</label>
        {edit ? (
          <textarea
            id="helps"
            className="mt-2 w-full rounded-xl border border-sand-300 bg-white p-3 text-base dark:border-night-600 dark:bg-night-700"
            rows={4}
            value={s.signs.helps}
            onChange={(e) => set({ signs: { ...s.signs, helps: e.target.value } })}
          />
        ) : (
          <p className="mt-2 font-heading text-lg leading-relaxed">"{s.signs.helps || 'Not written yet.'}"</p>
        )}
      </div>
      <button className="btn-soft w-full" onClick={() => setEdit(!edit)}>
        {edit ? 'Done editing' : 'Edit in my words'}
      </button>
      {raised && (
        <button className="btn-primary w-full" onClick={() => go('support')}>
          See support that fits right now <Icon name="arrow" className="h-4 w-4" />
        </button>
      )}
      <p className="text-sm muted">Private to you. Never shared with staff.</p>
    </div>
  );
}
