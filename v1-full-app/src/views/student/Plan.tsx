import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Chip, Icon, fillFor } from '../../components/ui';
import { moduleName } from '../../data/sample';
import { LOAD_NAMES, RISK_NAMES } from '../../lib/risk';
import { useStore } from '../../state/store';
import { ScreenHeader, useExtension } from './shared';

const ZONES = [4, 5, 6, 7, 8];

export function Plan() {
  const { s, d, moveTask, set } = useStore();
  const ext = useExtension();
  const [dragOver, setDragOver] = useState<number | null>(null);
  const target = 7;
  const w7 = d.forecast[target - 1];
  const original = 14;
  const movable = s.tasks.filter((t) => t.originalWeek === target && t.type === 'deadline');
  const needed = Math.max(0, w7.points - 8);

  if (s.persona === 'kabir') {
    return (
      <div>
        <ScreenHeader title="What-if planner" sub="Move work between weeks and see the effect live." />
        <div className="card p-4">
          <p className="font-semibold">Nothing to rearrange</p>
          <p className="muted">Every week this term is calm. If that changes, the planner will help.</p>
        </div>
      </div>
    );
  }

  const bestEarlier = (orig: number) => {
    const cands = [orig - 2, orig - 1];
    return cands.sort((a, b) => d.forecast[a - 1].points - d.forecast[b - 1].points || a - b)[0];
  };

  const onDrop = (week: number, id: string) => {
    const t = s.tasks.find((x) => x.id === id);
    setDragOver(null);
    if (!t || week > t.originalWeek) return;
    moveTask(id, week);
  };

  return (
    <div className="space-y-4">
      <ScreenHeader title="What-if planner" sub="Plan to finish work earlier and watch week 7 change, live. Official deadlines don't move." />

      <motion.div layout className="card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="label-sm">Week 7 score</p>
            <div className="flex items-baseline gap-2">
              <motion.span key={w7.points} initial={{ scale: 1.25, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="font-heading text-5xl font-bold tabular-nums">
                {w7.points}
              </motion.span>
              {w7.points !== original && <span className="text-lg font-semibold text-calm-ink dark:text-[#9be0b8]">from {original}</span>}
            </div>
          </div>
          <motion.div layout className={`flex h-20 w-24 flex-col items-center justify-center rounded-2xl text-center ${fillFor(w7.risk)} ${w7.risk === 1 ? 'text-ink' : 'text-white'}`}>
            <span className="text-sm font-semibold">Week 7</span>
            <span className="font-heading text-xl font-bold">{RISK_NAMES[w7.risk]}</span>
          </motion.div>
        </div>
        <p className="mt-2 text-[15px]">
          {w7.load === 2
            ? `${needed} more point${needed === 1 ? '' : 's'} off and week 7 leaves crunch (9+).`
            : `Week 7 is now ${LOAD_NAMES[w7.load].toLowerCase()}, not a crunch.`}
        </p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-sand-200 dark:bg-night-600" aria-hidden>
          <motion.div className={`h-full ${fillFor(w7.load)}`} animate={{ width: `${Math.min(100, (w7.points / 16) * 100)}%` }} />
        </div>
      </motion.div>

      <div className="card p-4">
        <p className="mb-2 font-semibold">Drop a task on a week</p>
        <div className="grid grid-cols-5 gap-2">
          {ZONES.map((w) => {
            const f = d.forecast[w - 1];
            return (
              <div
                key={w}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(w);
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => onDrop(w, e.dataTransfer.getData('text/plain'))}
                className={`flex flex-col items-center rounded-xl border-2 border-dashed p-1.5 transition-colors ${dragOver === w ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/40' : 'border-transparent'}`}
              >
                <div className="flex h-24 w-full items-end">
                  <motion.div
                    animate={{ height: `${18 + Math.min(1, f.points / 16) * 82}%` }}
                    className={`w-full rounded-lg ${fillFor(f.risk)}`}
                  />
                </div>
                <span className="mt-1 text-sm font-bold tabular-nums">{f.points}</span>
                <span className="text-xs font-semibold muted">W{w}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="font-semibold">Week 7 deadlines you can plan earlier</p>
        <AnimatePresence initial={false}>
          {movable.map((t) => {
            const moved = t.week !== t.originalWeek;
            const isExt = t.id === 'flm-a2';
            return (
              <motion.div layout key={t.id}>
              <div
                draggable={!moved}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                className={`card flex flex-wrap items-center gap-3 p-3 ${!moved ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <Icon name="move" className="h-5 w-5 shrink-0 text-ink-soft" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug">{t.title}</p>
                  <p className="text-sm muted">
                    {moduleName(t.module)} · {moved ? (t.movedBy === 'extension' ? `extension → week ${t.week}` : t.movedBy === 'lecturer' ? `moved by lecturer → week ${t.week}` : `planned for week ${t.week}`) : 'week 7 · +2'}
                  </p>
                </div>
                {moved ? (
                  t.movedBy === 'student' ? (
                    <button className="btn-ghost" onClick={() => moveTask(t.id, t.originalWeek)}>Undo</button>
                  ) : (
                    <Chip tone="calm"><Icon name="check" className="h-4 w-4" /> Done</Chip>
                  )
                ) : isExt ? (
                  <div className="flex gap-2">
                    <button className="btn-soft" onClick={() => moveTask(t.id, bestEarlier(t.originalWeek))}>Move earlier</button>
                    {ext.available && <button className="btn-primary" onClick={ext.open}>Extension</button>}
                  </div>
                ) : (
                  <button className="btn-soft" onClick={() => moveTask(t.id, bestEarlier(t.originalWeek))}>
                    Move earlier
                  </button>
                )}
              </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <p className="text-sm muted">Exams can't move. Drag tasks on a laptop, or tap "Move earlier".</p>
      </div>

      {s.tasks.some((t) => t.movedBy === 'student') && (
        <button
          className="btn-ghost w-full"
          onClick={() => set((p) => ({ tasks: p.tasks.map((t) => (t.movedBy === 'student' ? { ...t, week: t.originalWeek, movedBy: undefined } : t)) }))}
        >
          Reset my plan
        </button>
      )}
      {ext.modal}
    </div>
  );
}
