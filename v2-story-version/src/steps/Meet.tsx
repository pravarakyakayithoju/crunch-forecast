import { WEEK7_ITEMS } from '../data';
import { Sample } from '../ui';

const STATS = [
  ['40%', 'rise in mental-health referrals'],
  ['12', 'separate departments offering support'],
  ['3 weeks', 'typical wait for a first appointment'],
];

export default function Meet() {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {STATS.map(([n, label]) => (
          <div key={n} className="card p-4">
            <p className="font-heading text-3xl font-bold text-crunch-ink">{n}</p>
            <p className="text-sm text-ink-soft">{label}</p>
          </div>
        ))}
      </div>
      <p className="-mt-2 text-xs text-ink-soft">Figures from the challenge brief, shown for illustration.</p>

      <div className="card p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-teal-100 font-heading text-xl font-bold text-teal-800">A</div>
          <div>
            <p className="font-semibold">Ananya, 19</p>
            <p className="text-sm text-ink-soft">2nd-year Mechanical Engineering · it’s week 5</p>
          </div>
          <span className="ml-auto"><Sample /></span>
        </div>
        <p className="mt-4 font-heading text-xl font-semibold">
          Week 7: 4 deadlines + 2 exams. Nobody knows she’s about to break, including her.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {WEEK7_ITEMS.map((it) => (
            <li key={it.name} className="flex items-center gap-2 rounded-xl bg-crunch-soft px-3 py-2 text-sm">
              <span className="rounded bg-white px-1.5 text-xs font-bold text-crunch-ink">{it.kind}</span>
              {it.name}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-soft">Six different lecturers set these dates. None of them can see the others.</p>
      </div>
    </div>
  );
}
