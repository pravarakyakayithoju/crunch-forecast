import { useState } from 'react';
import { moduleName } from '../../data/sample';
import type { Task } from '../../data/types';
import { LOAD_NAMES, RISK_NAMES, RISK_PHRASE, type WeekForecast } from '../../lib/risk';
import { useStore } from '../../state/store';
import { Icon, Modal, RiskChip, Why } from '../../components/ui';

export function typeLabel(t: Task['type']) {
  return t === 'deadline' ? 'Deadline · +2' : t === 'exam' ? 'Exam · +3' : 'Lab / presentation · +1';
}

export function WeekDetail({ f }: { f: WeekForecast }) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">Week {f.week}</h3>
        <RiskChip risk={f.risk} />
      </div>
      {f.tasks.length === 0 ? (
        <p className="muted">Nothing due. A good week to rest or get ahead.</p>
      ) : (
        <ul className="space-y-2">
          {f.tasks.map((t) => (
            <li key={t.id} className="flex items-start gap-3 rounded-xl bg-sand-50 px-3 py-2 dark:bg-night-700">
              <Icon name={t.type === 'exam' ? 'book' : t.type === 'lab' ? 'present' : 'calendar'} className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" />
              <div className="min-w-0">
                <p className="font-medium leading-snug">{t.title}</p>
                <p className="text-sm muted">
                  {moduleName(t.module)} · {typeLabel(t.type)}
                  {t.movedBy === 'student' && ` · planned early (due week ${t.originalWeek})`}
                  {t.movedBy === 'extension' && ` · extension from week ${t.originalWeek}`}
                  {t.movedBy === 'lecturer' && ` · moved by lecturer from week ${t.originalWeek}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2">
        <Why
          defaultOpen={f.risk >= 2}
          label={`Why is week ${f.week} ${RISK_PHRASE[f.risk].split(',')[0]}?`}
          items={f.why.length ? f.why : ['Nothing due this week']}
          total={`${f.points} points → ${LOAD_NAMES[f.load].toLowerCase()} (${f.load === 2 ? '9+' : f.load === 1 ? '5–8' : '0–4'})${f.moodRaised ? `, moved up one level because of mood → ${RISK_NAMES[f.risk]}` : ''}`}
        />
      </div>
    </div>
  );
}

export function ScreenHeader({ title, sub, back }: { title: string; sub?: string; back?: () => void }) {
  return (
    <div className="mb-4">
      {back && (
        <button onClick={back} className="btn-ghost -ml-3 mb-1 px-3 text-[15px]">
          <Icon name="chevron" className="h-4 w-4 rotate-180" /> Back
        </button>
      )}
      <h2 className="text-2xl font-semibold">{title}</h2>
      {sub && <p className="mt-1 muted">{sub}</p>}
    </div>
  );
}

/** One-tap early extension request to the academic advisor, with confirmation. */
export function useExtension() {
  const { s, d, set, moveTask, toast } = useStore();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const task = s.tasks.find((t) => t.id === 'flm-a2');
  const modal = (
    <Modal open={open} onClose={() => setOpen(false)} title="Request an extension">
      {!sent ? (
        <>
          <p className="mb-3">
            To: <strong>{d.student.tutor}</strong>, academic advisor
          </p>
          <div className="mb-4 rounded-xl bg-sand-50 p-3 text-[15px] dark:bg-night-700">
            <p className="font-semibold">{task ? `${moduleName(task.module)}: ${task.title}` : 'Assignment'}</p>
            <p className="muted">Due week {task?.originalWeek ?? 7} → requesting week {(task?.originalWeek ?? 7) + 1}</p>
            <p className="mt-2">
              "Week 7 has 4 deadlines and 2 exams for me. I'm asking early so I can plan properly."
            </p>
          </div>
          <p className="mb-4 text-sm muted">Only this request is sent. Your forecast and mood are not shared.</p>
          <div className="flex gap-2">
            <button className="btn-soft flex-1" onClick={() => setOpen(false)}>Cancel</button>
            <button
              className="btn-primary flex-1"
              onClick={() => {
                setSent(true);
                set((p) => ({ extensions: [...p.extensions, 'flm-a2'] }));
                setTimeout(() => {
                  moveTask('flm-a2', 8, 'extension');
                  toast('Extension approved: Fluid Mechanics Assignment 2 now due week 8');
                }, 1300);
              }}
            >
              Send request
            </button>
          </div>
        </>
      ) : (
        <div className="text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-calm-soft text-calm-ink">
            <Icon name="check" className="h-6 w-6" />
          </span>
          <p className="text-lg font-semibold">Request sent</p>
          <p className="mb-4 muted">Early requests are usually approved within a day. We'll tell you here.</p>
          <button className="btn-primary w-full" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </Modal>
  );
  return {
    available: !!task && task.week === 7 && !s.extensions.includes('flm-a2'),
    open: () => {
      setSent(false);
      setOpen(true);
    },
    modal,
  };
}
