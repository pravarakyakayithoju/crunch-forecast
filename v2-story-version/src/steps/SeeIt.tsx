import { useState } from 'react';
import { LEVEL_HEX, LEVEL_NAME, LOADS, WEEKS, levelOf, type Level } from '../data';
import { Bars, Legend, Phone } from '../ui';

export default function SeeIt() {
  const [week, setWeek] = useState(7);
  const [moodFalling, setMoodFalling] = useState(false);
  const [d, e, l] = WEEKS[week - 1];
  const points = LOADS[week - 1];
  const base = levelOf(points);
  const level = Math.min(3, base + (moodFalling ? 1 : 0)) as Level;
  const rows: [string, number, number][] = [['deadline', d, 2], ['exam', e, 3], ['lab', l, 1]];

  return (
    <Phone>
      <p className="label-sm">Your 12-week term</p>
      <div className="mt-2 rounded-xl px-3 py-2 text-sm font-semibold text-white" style={{ background: LEVEL_HEX[2] }}>
        Heads up: week 7 is a crunch, 2 weeks from now
      </div>
      <div className="mt-4">
        <Bars values={LOADS} max={14} selected={week} onSelect={setWeek} raise={moodFalling ? [week] : []} />
        <Legend />
        <p className="mt-1 text-xs text-ink-soft">Tap a week to see why.</p>
      </div>

      <div className="mt-4 rounded-xl bg-sand-50 p-3 ring-1 ring-sand-200" aria-live="polite">
        <p className="font-semibold">Why is week {week} {LEVEL_NAME[level]}?</p>
        <ul className="mt-2 space-y-1 text-sm">
          {rows.filter(([, n]) => n > 0).map(([name, n, w]) => (
            <li key={name} className="flex justify-between">
              <span>{n} {name}{n > 1 ? 's' : ''} × {w}</span><span>{n * w}</span>
            </li>
          ))}
          <li className="flex justify-between border-t border-sand-200 pt-1 font-semibold">
            <span>Total → {LEVEL_NAME[base]}</span><span>{points}</span>
          </li>
        </ul>
        <label className="mt-3 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={moodFalling} onChange={(ev) => setMoodFalling(ev.target.checked)} />
          <span>Her mood check-ins fell 2 weeks in a row <span className="text-ink-soft">(raises one level)</span></span>
        </label>
        {moodFalling && <p className="mt-1 text-sm font-semibold text-crunch-ink">{LEVEL_NAME[base]} → {LEVEL_NAME[level]}</p>}
      </div>
    </Phone>
  );
}
