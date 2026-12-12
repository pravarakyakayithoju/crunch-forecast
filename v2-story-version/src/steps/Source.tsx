import { useState } from 'react';
import { CLASS_AVG, CLASS_PCT3, SUGGESTED_WEEK } from '../data';
import { Bars, Legend, Sample } from '../ui';

export default function Source() {
  const [week, setWeek] = useState(7);
  const values = CLASS_AVG.map((v, i) => (i + 1 === week ? v + 2 : v));
  const clash = CLASS_PCT3[week - 1] >= 50;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between bg-violet-700 px-4 py-2 text-sm text-white">
        <span className="font-semibold">Lecturer · Dr. Kavya Nair · Materials Science (180 students)</span>
        <Sample />
      </div>
      <div className="grid gap-6 p-5 md:grid-cols-2">
        <div className="space-y-3">
          <p className="label-sm !text-violet-700">New deadline: Coursework 3</p>
          <label className="flex items-center gap-2">
            <span>Set new deadline:</span>
            <select className="rounded-lg border border-sand-300 px-2 py-1" value={week} onChange={(e) => setWeek(Number(e.target.value))}>
              {CLASS_AVG.map((_, i) => <option key={i} value={i + 1}>week {i + 1}</option>)}
            </select>
          </label>
          {clash ? (
            <div className="rounded-xl bg-crunch-soft p-3 text-sm" role="alert">
              <p className="font-semibold text-crunch-ink">⚠ {CLASS_PCT3[week - 1]}% of this class already has 3+ deadlines in week {week}.</p>
              <p className="mt-1">Suggested: week {SUGGESTED_WEEK} (only {CLASS_PCT3[SUGGESTED_WEEK - 1]}% are that busy).</p>
              <button className="btn mt-2 bg-violet-700 text-white hover:bg-violet-800" onClick={() => setWeek(SUGGESTED_WEEK)}>Move to week {SUGGESTED_WEEK}</button>
            </div>
          ) : (
            <div className="rounded-xl bg-calm-soft p-3 text-sm" role="status">
              <p className="font-semibold text-calm-ink">✓ Week {week} works. {CLASS_PCT3[week - 1]}% of the class has 3+ deadlines then.</p>
              {week === SUGGESTED_WEEK && <p className="mt-1">Week 7 for the whole class: {(CLASS_AVG[6] + 2).toFixed(1)} → {CLASS_AVG[6].toFixed(1)} average points, out of the red.</p>}
            </div>
          )}
          <p className="text-xs text-ink-soft">Totals only: no names, no moods. Groups smaller than 10 are hidden.</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Average load per student, with your new deadline</p>
          <div className="mt-2"><Bars values={values} max={11} decimals={1} /></div>
          <Legend />
        </div>
      </div>
    </div>
  );
}
