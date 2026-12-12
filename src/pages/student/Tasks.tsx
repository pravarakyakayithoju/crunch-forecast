import { useState } from 'react';
import { Check, Wand2 } from 'lucide-react';
import { CURRENT_WEEK, KIND_LABEL, MODULES, POINTS, type TaskStatus } from '../../data';
import { LEVELS, generatePlan, levelOf, weekList, weekLoad } from '../../logic';
import { useStore } from '../../store';
import { Card, LevelPill, PageHeader, Sample } from '../../components/ui';

const STATUSES: [TaskStatus, string][] = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']];

export default function Tasks() {
  const s = useStore();
  const [showPast, setShowPast] = useState(false);
  const preview = s.planAccepted ? s.plan : generatePlan(s.tasks);
  const weeks = weekList.filter((w) => showPast || w >= CURRENT_WEEK);

  return (
    <div>
      <PageHeader title="Tasks & study plan" sub="Everything due this term, grouped by week" right={<Sample />} />
      <Card className="mb-6" title="Auto study plan" icon={Wand2}
        action={s.planAccepted ? <span className="flex items-center gap-1 text-sm font-bold text-calm-ink"><Check size={16} />Accepted</span> : null}>
        {preview.length === 0 ? <p className="text-muted">No crunch weeks ahead, so no plan is needed.</p> : (
          <>
            <p className="mb-4 text-muted">Each task in a crunch week is split into small steps in your lighter weeks. {s.planAccepted ? 'The steps are now in your checklist below.' : 'Accept to add them to your checklist.'}</p>
            <div className="grid gap-3 md:grid-cols-2">
              {[...new Set(preview.map((p) => p.week))].sort().map((w) => (
                <div key={w} className="rounded-2xl border border-line p-4">
                  <p className="label mb-2">Week {w}</p>
                  <ul className="space-y-1 text-[15px]">
                    {preview.filter((p) => p.week === w).map((p) => <li key={p.id} className={p.done ? 'text-muted line-through' : ''}>Week {w}: {p.title}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            {!s.planAccepted && <button className="btn-primary mt-4" onClick={s.acceptPlan}>Accept study plan</button>}
          </>
        )}
      </Card>

      <div className="space-y-4">
        {weeks.map((w) => {
          const tasks = s.tasks.filter((t) => t.week === w);
          const steps = s.plan.filter((p) => p.week === w);
          const total = tasks.length + steps.length;
          const done = tasks.filter((t) => t.status === 'done').length + steps.filter((p) => p.done).length;
          const pts = weekLoad(s.tasks, w);
          return (
            <Card key={w}>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold">Week {w}{w === CURRENT_WEEK ? ' (now)' : ''}</h2>
                <LevelPill level={levelOf(pts)} label={`${LEVELS[levelOf(pts)]} · ${pts} pts`} />
                <div className="ml-auto flex min-w-[160px] items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={done} aria-valuemax={total} aria-label={`Week ${w} progress`}>
                    <div className="h-full rounded-full bg-pine transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                  </div>
                  <span className="num text-sm text-muted">{done}/{total}</span>
                </div>
              </div>
              {total === 0 && <p className="text-sm text-muted">Nothing due.</p>}
              <ul className="divide-y divide-line">
                {steps.map((p) => (
                  <li key={p.id} className="flex min-h-[48px] items-center gap-3 py-1">
                    <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--pine))]" checked={p.done} onChange={() => s.togglePlanStep(p.id)} aria-label={p.title} />
                    <span className={`flex-1 ${p.done ? 'text-muted line-through' : ''}`}>{p.title}</span>
                    <span className="rounded-full bg-pine-soft px-2 text-xs font-bold text-pine">Study step</span>
                  </li>
                ))}
                {tasks.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-center gap-3 py-2">
                    <span className={`min-w-[200px] flex-1 ${t.status === 'done' ? 'text-muted line-through' : ''}`}>
                      {t.title}<span className="block text-xs text-muted">{MODULES[t.module].name} · {KIND_LABEL[t.kind]} · {POINTS[t.kind]} pts</span>
                    </span>
                    <div className="flex rounded-xl border border-line p-0.5" role="radiogroup" aria-label={`Status of ${t.title}`}>
                      {STATUSES.map(([v, label]) => (
                        <button key={v} role="radio" aria-checked={t.status === v} onClick={() => t.status !== v && s.setTaskStatus(t.id, v)}
                          className={`min-h-[36px] rounded-lg px-3 text-sm ${t.status === v ? 'bg-pine font-bold text-on-pine' : 'text-muted hover:bg-pine-soft'}`}>{label}</button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
      <button className="btn-ghost mt-4" onClick={() => setShowPast(!showPast)}>{showPast ? 'Hide' : 'Show'} completed weeks 1–4</button>
    </div>
  );
}
