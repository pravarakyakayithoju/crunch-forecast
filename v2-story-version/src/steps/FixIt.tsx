import { useState } from 'react';
import { motion } from 'framer-motion';
import { LEVEL_HEX, LEVEL_NAME, LOADS, MOVABLE, levelOf } from '../data';
import { Bars, Legend, Phone } from '../ui';

export default function FixIt() {
  const [moved, setMoved] = useState<string[]>([]);
  const toggle = (id: string) => setMoved((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const loads = [...LOADS];
  MOVABLE.filter((it) => moved.includes(it.id)).forEach((it) => {
    loads[6] -= 2;
    loads[it.to - 1] += 2;
  });
  const w7 = loads[6];
  const lvl = levelOf(w7);

  return (
    <Phone>
      <div className="rounded-xl bg-teal-50 p-3 ring-1 ring-teal-200">
        <p className="text-xs font-semibold text-teal-700">Nudge · today, week 5</p>
        <p className="mt-1 font-semibold">Week 7 is coming. Start your Thermodynamics report now.</p>
      </div>

      <motion.div
        key={lvl}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1, backgroundColor: LEVEL_HEX[lvl] }}
        transition={{ duration: 0.5 }}
        className="mt-4 rounded-xl px-3 py-2 text-white"
        aria-live="polite"
      >
        <p className="text-sm">Week 7 right now</p>
        <p className="font-heading text-2xl font-bold">{w7} points · {LEVEL_NAME[lvl]}</p>
        {lvl < 2 && <p className="text-sm">Out of the red. Week 7 is now manageable.</p>}
      </motion.div>

      <div className="mt-3">
        <Bars values={loads} max={14} />
        <Legend />
      </div>

      <p className="label-sm mt-4">What if you finish these earlier? (your own target dates)</p>
      <ul className="mt-2 space-y-2">
        {MOVABLE.map((it) => {
          const done = moved.includes(it.id);
          return (
            <li key={it.id} className="flex items-center justify-between gap-2 rounded-xl bg-sand-50 px-3 py-2 text-sm ring-1 ring-sand-200">
              <span>{it.name}</span>
              <button className={`btn min-h-[36px] shrink-0 px-3 text-sm ${done ? 'btn-ghost' : 'btn-primary'}`} onClick={() => toggle(it.id)}>
                {done ? `Undo (W${it.to})` : `Move to week ${it.to}`}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-ink-soft">Each move takes 2 points off week 7. At 8 or fewer, it turns amber.</p>
    </Phone>
  );
}
