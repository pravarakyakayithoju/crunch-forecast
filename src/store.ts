import { create } from 'zustand';
import {
  CLASS_SIZE, COUNSELLORS, INITIAL_CHECKINS, INITIAL_CLASS_DEADLINES, INITIAL_TASKS, STUDENT, seedRequests,
  type Checkin, type ClassDeadline, type Notif, type PlanStep, type Priority, type ReqStatus, type ReqType,
  type Request, type Role, type Share, type Task, type Urgent, type UrgentStatus,
} from './data';
import { forecastText, generatePlan, levelChange, nextCrunch, routeRequest, suggestPriority } from './logic';

export interface Settings { forecast: boolean; checkins: boolean; prompts: boolean; autoNotifyTutor: boolean }
export interface Banner { text: string; tone: 'calm' | 'crunch' | 'info' }
export interface Draft { type: ReqType; taskId?: string; module?: string; relaxation?: string; note: string; share: Share; affectsLife: boolean; auto?: boolean }

interface Data {
  tasks: Task[]; plan: PlanStep[]; planAccepted: boolean; checkins: Checkin[]; settings: Settings;
  requests: Request[]; urgent: Urgent[]; notifs: Notif[]; classDeadlines: ClassDeadline[];
  dismissedAlerts: string[]; undo: { tasks: Task[]; plan: PlanStep[]; label: string }[];
  banner: Banner | null; toast: { id: number; text: string } | null; deleted: boolean; recsDone: string[]; selectedWeek: number;
}

interface Actions {
  reset: () => void; toggleDark: () => void; showToast: (text: string) => void; clearBanner: () => void; selectWeek: (w: number) => void;
  setTaskStatus: (id: string, status: Task['status']) => void; startEarlier: (id: string, week: number) => void; undoLast: () => void;
  acceptPlan: () => void; togglePlanStep: (id: string) => void; checkIn: (value: number) => void;
  sendRequest: (d: Draft) => void; requestCallback: (source: string) => void; updateSettings: (s: Partial<Settings>) => void; deleteData: () => void;
  facultySeeAll: () => void; decide: (reqId: string, status: ReqStatus, text: string, newWeek?: number) => void;
  moveClassDeadline: (id: string, week: number, how?: 'move' | 'extension') => void; dismissAlert: (id: string) => void; addClassDeadline: (title: string, week: number) => void;
  urgentAction: (id: string, status: UrgentStatus, extra?: { counsellor?: string; note?: string }) => void;
  confirmPriority: (reqId: string, p: Priority) => void; adminUpdate: (reqId: string, status: ReqStatus, text: string) => void;
  recAction: (key: string, kind: 'dropins' | 'note', ctx: { programme: string; week: number; school: string }) => void; markRead: (role: Role) => void;
}

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${++seq}`;
const note = (role: Role, text: string, href?: string, read = false): Notif => ({ id: uid('n'), role, text, at: Date.now(), read, href });

const initial = (): Data => ({
  tasks: INITIAL_TASKS.map((t) => ({ ...t })),
  plan: [], planAccepted: false,
  checkins: INITIAL_CHECKINS.map((c) => ({ ...c })),
  settings: { forecast: true, checkins: true, prompts: true, autoNotifyTutor: false },
  requests: seedRequests(), urgent: [],
  notifs: [
    note('student', 'Week 7 is a crunch: 4 deadlines + 2 exams', '#/student/forecast'),
    note('faculty', 'Class workload alert: week 7 (73% have 3+ deadlines)', '#/faculty/alerts'),
    note('faculty', 'New extension request (Rohan K.)', '#/faculty/inbox', true),
    note('admin', 'New High priority request (Leah M.)', '#/admin'),
  ],
  classDeadlines: INITIAL_CLASS_DEADLINES.map((d) => ({ ...d })),
  dismissedAlerts: [], undo: [],
  banner: { text: 'Week 7 is a crunch: 2 weeks away', tone: 'crunch' },
  toast: null, deleted: false, recsDone: [], selectedWeek: 7,
});

export const useStore = create<Data & Actions & { dark: boolean }>((set, get) => {
  const notify = (n: Notif) => set((s) => ({ notifs: [n, ...s.notifs] }));
  const toast = (text: string) => set({ toast: { id: Date.now(), text } });
  const latestStress = () => get().checkins.at(-1)?.value;

  /** Replace tasks; announce any level change on the student side. */
  const applyTasks = (next: Task[], opts: { undoLabel?: string; prefix?: string } = {}) => {
    const s = get();
    const change = levelChange(s.tasks, next);
    const banner = change
      ? { text: (opts.prefix ? `${opts.prefix}. ` : '') + change.text, tone: change.tone }
      : opts.prefix ? { text: opts.prefix, tone: 'info' as const } : s.banner;
    set({
      tasks: next, banner,
      undo: opts.undoLabel ? [...s.undo, { tasks: s.tasks, plan: s.plan, label: opts.undoLabel }] : [],
    });
    if (change) notify(note('student', change.text, '#/student/forecast'));
  };

  const updateReq = (id: string, patch: Partial<Request>, hist?: { status: ReqStatus; text: string }) =>
    set((s) => ({
      requests: s.requests.map((r) => r.id !== id ? r : {
        ...r, ...patch, ...(hist ? { status: hist.status, history: [...r.history, { ...hist, at: Date.now() }] } : {}),
      }),
    }));

  return {
    ...initial(),
    dark: false,
    reset: () => { set({ ...initial() }); toast('Demo reset'); },
    toggleDark: () => set((s) => ({ dark: !s.dark })),
    showToast: toast,
    clearBanner: () => set({ banner: null }),
    selectWeek: (w) => set({ selectedWeek: w }),

    setTaskStatus: (id, status) => {
      const s = get();
      const task = s.tasks.find((t) => t.id === id)!;
      const plan = status === 'done' ? s.plan.map((p) => (p.taskId === id ? { ...p, done: true } : p)) : s.plan;
      set({ plan });
      applyTasks(s.tasks.map((t) => (t.id === id ? { ...t, status } : t)), { undoLabel: `${task.title} → ${status}` });
      toast(status === 'done' ? `Marked done: ${task.title}. Week ${task.week} recalculated.` : `${task.title}: ${status === 'doing' ? 'In progress' : 'To do'}`);
    },
    startEarlier: (id, week) => {
      const s = get();
      const task = s.tasks.find((t) => t.id === id)!;
      applyTasks(s.tasks.map((t) => (t.id === id ? { ...t, week, movedFrom: t.movedFrom ?? t.week } : t)), { undoLabel: `Moved ${task.title}` });
      toast(`${task.title}: your own target is now week ${week}`);
    },
    undoLast: () => {
      const s = get();
      const last = s.undo.at(-1);
      if (!last) return;
      const change = levelChange(s.tasks, last.tasks);
      set({ tasks: last.tasks, plan: last.plan, undo: s.undo.slice(0, -1), banner: change ? { text: change.text, tone: change.tone } : s.banner });
      toast(`Undone: ${last.label}`);
    },
    acceptPlan: () => {
      const steps = generatePlan(get().tasks);
      set({ plan: steps, planAccepted: true });
      toast(`Study plan accepted: ${steps.length} small steps added to weeks ${[...new Set(steps.map((p) => p.week))].join(' and ')}`);
    },
    togglePlanStep: (id) => {
      const s = get();
      const plan = s.plan.map((p) => (p.id === id ? { ...p, done: !p.done } : p));
      set({ plan });
      const step = plan.find((p) => p.id === id)!;
      const siblings = plan.filter((p) => p.taskId === step.taskId);
      if (siblings.every((p) => p.done)) {
        const task = s.tasks.find((t) => t.id === step.taskId)!;
        applyTasks(s.tasks.map((t) => (t.id === task.id ? { ...t, status: 'done' } : t)), { undoLabel: `Finished ${task.title}` });
        toast(`All steps done, so ${task.title} is complete`);
      }
    },

    checkIn: (value) => {
      const s = get();
      const checkins = s.checkins.at(-1)?.label === 'Today' ? [...s.checkins.slice(0, -1), { label: 'Today', value }] : [...s.checkins, { label: 'Today', value }];
      set({ checkins });
      toast(`Check-in saved: ${value}/10`);
      if (value >= 9) get().requestCallback('Stress check-in 9+/10');
      else if (value >= 8 && s.settings.autoNotifyTutor) {
        get().sendRequest({ type: 'talk', note: 'Automatic message: my stress check-in was 8+ (I turned this on in settings).', share: { note: true, forecast: true, stress: true }, affectsLife: false, auto: true });
      }
    },

    sendRequest: (d) => {
      const s = get();
      const { to, dept } = routeRequest(d.type, d.module, d.relaxation);
      const task = s.tasks.find((t) => t.id === d.taskId);
      const week = task?.week ?? nextCrunch(s.tasks) ?? 7;
      const req: Request = {
        id: uid('r'), student: STUDENT.name, programme: STUDENT.short, type: d.type, relaxation: d.relaxation,
        taskId: task?.id, taskTitle: task?.title, module: task?.module ?? d.module, to, dept,
        note: d.note, share: d.share, affectsLife: d.affectsLife, auto: d.auto,
        forecastText: d.share.forecast ? forecastText(s.tasks, week, latestStress()) : undefined,
        stressTrend: d.share.stress ? s.checkins.slice(-4).map((c) => c.value) : undefined,
        status: 'sent', history: [{ status: 'sent', at: Date.now(), text: `Sent to ${to}` }], created: Date.now(), fromAnanya: true,
      };
      set({ requests: [req, ...s.requests] });
      const pr = suggestPriority(req).priority;
      if (to === 'Dr. S. Iyer') notify(note('faculty', `New ${d.type === 'extension' ? 'extension request' : 'talk request'}${task ? ` (${task.title})` : ''} from Ananya R.`, '#/faculty/inbox'));
      else notify(note('admin', pr === 'High' ? `New High priority request (Ananya R.)` : `New request for ${dept} (Ananya R.)`, '#/admin'));
      toast(d.auto ? 'Your tutor was notified automatically (your setting)' : `Sent to ${to}. Track it under Requests.`);
    },

    requestCallback: (source) => {
      const s = get();
      if (s.urgent.some((u) => u.fromAnanya && u.status !== 'resolved')) { toast('Your call-back request is already with the Wellbeing Hub'); return; }
      set({ urgent: [{ id: uid('u'), student: STUDENT.name, created: Date.now(), status: 'received', source, fromAnanya: true }, ...s.urgent] });
      notify(note('admin', `URGENT: call-back requested (Ananya R.)`, '#/admin'));
      notify(note('student', 'Call-back request received by the Wellbeing Hub', undefined, true));
      toast('Urgent call-back requested. A counsellor will call within 60 minutes.');
    },
    updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
    deleteData: () => {
      set((s) => ({
        checkins: [], plan: [], planAccepted: false, deleted: true, undo: [],
        requests: s.requests.filter((r) => !r.fromAnanya), urgent: s.urgent.filter((u) => !u.fromAnanya),
        notifs: s.notifs.filter((n) => n.role !== 'student'),
        settings: { forecast: true, checkins: true, prompts: true, autoNotifyTutor: false }, banner: null,
      }));
      toast('Your check-ins, requests and plan were deleted');
    },

    facultySeeAll: () => get().requests.filter((r) => r.to === 'Dr. S. Iyer' && r.status === 'sent')
      .forEach((r) => updateReq(r.id, {}, { status: 'seen', text: 'Seen by Dr. S. Iyer' })),

    decide: (reqId, status, text, newWeek) => {
      const s = get();
      const r = s.requests.find((x) => x.id === reqId)!;
      updateReq(reqId, { outcome: text }, { status, text });
      if (status === 'referred') notify(note('admin', `Referral from Dr. S. Iyer (${r.student})`, '#/admin'));
      if (!r.fromAnanya) { toast(`Decision sent to ${r.student}`); return; }
      if (status === 'approved' && r.taskId && newWeek) {
        const title = r.taskTitle ?? 'task';
        notify(note('student', `Dr. Iyer approved: ${title} moved to week ${newWeek}`, '#/student/requests'));
        applyTasks(s.tasks.map((t) => (t.id === r.taskId ? { ...t, week: newWeek, extended: true, movedFrom: t.movedFrom ?? t.week } : t)),
          { prefix: `Dr. Iyer approved your extension: ${title} moved to week ${newWeek}` });
      } else {
        notify(note('student', `Dr. Iyer: ${text}`, '#/student/requests'));
      }
      toast('Decision sent. Ananya’s tracker and forecast are updated.');
    },

    moveClassDeadline: (id, week, how = 'move') => {
      const s = get();
      const d = s.classDeadlines.find((x) => x.id === id)!;
      set({ classDeadlines: s.classDeadlines.map((x) => (x.id === id ? { ...x, week } : x)) });
      const mine = s.tasks.find((t) => t.classId === id);
      const verb = how === 'extension' ? 'gave the whole class a 1-week extension on' : 'moved';
      if (mine && !mine.extended) {
        notify(note('student', `Dr. Iyer ${verb} ${d.title}: now week ${week}`, '#/student/forecast'));
        applyTasks(s.tasks.map((t) => (t.id === mine.id ? { ...t, week } : t)), { prefix: `${d.title} is now due in week ${week}` });
      } else if (mine) {
        notify(note('student', `Dr. Iyer ${verb} ${d.title} for the class. Your extension (week ${mine.week}) still applies.`, '#/student/forecast'));
      }
      toast(`${d.title} is now week ${week} for all ${CLASS_SIZE} students`);
    },
    dismissAlert: (id) => { set((s) => ({ dismissedAlerts: [...s.dismissedAlerts, id] })); toast('Alert dismissed'); },
    addClassDeadline: (title, week) => {
      const s = get();
      const id = uid('c');
      set({ classDeadlines: [...s.classDeadlines, { id, title, week }] });
      notify(note('student', `New deadline from Dr. Iyer: ${title} (week ${week})`, '#/student/forecast'));
      applyTasks([...s.tasks, { id: uid('t'), title, module: 'FLM205', kind: 'deadline', week, status: 'todo', classId: id }], { prefix: `New deadline: ${title} in week ${week}` });
      toast(`${title} added in week ${week} for all ${CLASS_SIZE} students`);
    },

    urgentAction: (id, status, extra = {}) => {
      const u = get().urgent.find((x) => x.id === id)!;
      const counsellor = extra.counsellor ?? u.counsellor ?? COUNSELLORS[0];
      set((s) => ({ urgent: s.urgent.map((x) => (x.id === id ? { ...x, status, ...extra, counsellor: status === 'received' ? undefined : counsellor } : x)) }));
      if (u.fromAnanya) {
        const msg = { received: '', acknowledged: 'The Wellbeing Hub has seen your call-back request', assigned: `Counsellor assigned: ${counsellor}`, calling: `${counsellor} is calling you now`, resolved: 'Your call-back is complete. Take care.' }[status];
        if (msg) notify(note('student', msg));
      }
      toast({ received: '', acknowledged: 'Acknowledged', assigned: `Assigned to ${counsellor}`, calling: 'Marked as calling now', resolved: 'Case resolved' }[status]);
    },
    confirmPriority: (reqId, p) => { updateReq(reqId, { confirmedPriority: p }); toast(`Priority confirmed: ${p}`); },
    adminUpdate: (reqId, status, text) => {
      const r = get().requests.find((x) => x.id === reqId)!;
      updateReq(reqId, { outcome: text }, { status, text });
      if (r.fromAnanya) notify(note('student', `Wellbeing Hub: ${text}`, '#/student/requests'));
      toast(text);
    },
    recAction: (key, kind, { programme, week, school }) => {
      set((s) => ({ recsDone: [...s.recsDone, `${key}:${kind}`] }));
      const ours = programme === 'Mech Eng Y2';
      if (kind === 'dropins') {
        if (ours) notify(note('student', `The Wellbeing Hub added 2 extra drop-in sessions in week ${week}`));
        toast(`2 drop-in sessions scheduled for ${programme}, week ${week}`);
      } else {
        if (ours) notify(note('faculty', `Wellbeing Hub: week ${week} pressure spike in ${programme}. Please consider spreading deadlines.`, '#/faculty/alerts'));
        toast(`Note sent to ${school}`);
      }
    },
    markRead: (role) => set((s) => ({ notifs: s.notifs.map((n) => (n.role === role ? { ...n, read: true } : n)) })),
  };
});

export const useLatestStress = () => useStore((s) => s.checkins.at(-1)?.value);
