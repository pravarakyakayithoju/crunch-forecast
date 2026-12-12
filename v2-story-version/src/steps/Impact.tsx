const RULES = [
  ['Opt-in', 'Nothing starts until the student switches it on.'],
  ['Student sees first', 'Every forecast and warning goes to her, not to staff.'],
  ['Staff see nothing until she asks', 'And then only what she chose to share.'],
  ['Never diagnoses', 'It counts deadlines and exams. It does not label people.'],
  ['No tracking', 'No location, no messages, no browsing. Ever.'],
];

export default function Impact() {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card border-t-4 border-crunch p-5">
          <p className="label-sm !text-crunch-ink">Without Crunch Forecast</p>
          <p className="mt-2 font-heading text-xl font-semibold">Breaks in week 7, waits 3 weeks.</p>
        </div>
        <div className="card border-t-4 border-calm p-5">
          <p className="label-sm !text-calm-ink">With Crunch Forecast</p>
          <p className="mt-2 font-heading text-xl font-semibold">Warned in week 5, crisis avoided.</p>
        </div>
      </div>
      <p className="-mt-2 text-xs text-ink-soft">Illustrative: Ananya’s sample story, not measured results.</p>

      <div className="card p-5">
        <p className="label-sm">Privacy rules</p>
        <ul className="mt-3 space-y-3">
          {RULES.map(([t, d]) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-calm-soft text-sm font-bold text-calm-ink">✓</span>
              <span><b>{t}.</b> <span className="text-ink-soft">{d}</span></span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-center font-heading text-2xl font-bold text-teal-800 sm:text-3xl">
        We don’t wait for students to break. We help them see it coming.
      </p>
    </div>
  );
}
