import {
  CURRENT_WEEK, KIND_LABEL, MODULES, OTHER_AVG, OTHER_GE1, OTHER_GE2, OTHER_GE3, POINTS, WEEKS,
  type ClassDeadline, type Kind, type PlanStep, type Priority, type ReqType, type Request, type Task,
} from './data';

export type Level = 0 | 1 | 2;
export const LEVELS = ['Calm', 'Busy', 'Crunch'] as const;
/** Calm 0–4, Busy 5–11, Crunch 12+. */
export const levelOf = (points: number): Level => (points >= 12 ? 2 : points >= 5 ? 1 : 0);
export const weekList = Array.from({ length: WEEKS }, (_, i) => i + 1);

export const taskPoints = (t: Task) => (t.status === 'done' ? 0 : POINTS[t.kind]);
export const weekTasks = (tasks: Task[], w: number) => tasks.filter((t) => t.week === w);
export const weekLoad = (tasks: Task[], w: number) => weekTasks(tasks, w).reduce((s, t) => s + taskPoints(t), 0);
export const weekTotal = (tasks: Task[], w: number) => weekTasks(tasks, w).reduce((s, t) => s + POINTS[t.kind], 0);

/** Stress >= 7 raises any week in the next 2 weeks by one level. */
export const stressRaises = (stress: number | undefined, w: number) =>
  stress !== undefined && stress >= 7 && w >= CURRENT_WEEK && w <= CURRENT_WEEK + 2;

export function weekRisk(tasks: Task[], w: number, stress?: number) {
  const points = weekLoad(tasks, w);
  const load = levelOf(points);
  const raised = stressRaises(stress, w);
  const overall = Math.min(2, load + (raised ? 1 : 0)) as Level;
  return { points, load, raised, overall };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Plain "Why?" lines, e.g. "4 deadlines × 2 = 8". */
export function whyLines(tasks: Task[], w: number, stress?: number) {
  const open = weekTasks(tasks, w).filter((t) => t.status !== 'done');
  const done = weekTasks(tasks, w).length - open.length;
  const kinds: Kind[] = ['deadline', 'exam', 'lab', 'presentation'];
  const lines = kinds
    .map((k) => ({ k, n: open.filter((t) => t.kind === k).length }))
    .filter((x) => x.n > 0)
    .map(({ k, n }) => ({ text: `${plural(n, KIND_LABEL[k].toLowerCase())} × ${POINTS[k]}`, value: n * POINTS[k] }));
  const r = weekRisk(tasks, w, stress);
  const notes: string[] = [];
  if (done) notes.push(`${plural(done, 'task')} done, counted as 0`);
  if (r.raised) notes.push(r.load < 2 ? `Stress ${stress}/10 raises one level → ${LEVELS[r.overall]}` : `Stress ${stress}/10 is high too`);
  return { lines, total: r.points, load: r.load, overall: r.overall, raised: r.raised, notes };
}

export const whySentence = (tasks: Task[], w: number, stress?: number) => {
  const y = whyLines(tasks, w, stress);
  const parts = y.lines.map((l) => `${l.text} = ${l.value}`);
  if (y.raised && y.load < 2) parts.push(`stress ${stress}/10 raises one level`);
  return parts.join(', ') || 'Nothing due';
};

export const nextCrunch = (tasks: Task[]) => weekList.find((w) => w >= CURRENT_WEEK && levelOf(weekLoad(tasks, w)) === 2);

export function bestEarlierWeek(tasks: Task[], task: Task) {
  const options = weekList.filter((w) => w >= CURRENT_WEEK && w < task.week);
  if (!options.length) return undefined;
  return options.reduce((best, w) => (weekLoad(tasks, w) < weekLoad(tasks, best) ? w : best), options[0]);
}

/** Compare two task lists: the first upcoming week whose level changed. */
export function levelChange(before: Task[], after: Task[]) {
  for (const w of weekList.filter((x) => x >= CURRENT_WEEK)) {
    const a = levelOf(weekLoad(before, w));
    const b = levelOf(weekLoad(after, w));
    if (a !== b) {
      return b > a
        ? { week: w, tone: 'crunch' as const, text: b === 2 ? `Week ${w} is now a crunch` : `Week ${w} is now busy` }
        : { week: w, tone: 'calm' as const, text: `Week ${w} eased to ${LEVELS[b]}` };
    }
  }
  return null;
}

/** Break each crunch-week task into 2–3 small steps in earlier, lighter weeks. */
export function generatePlan(tasks: Task[]): PlanStep[] {
  const steps: PlanStep[] = [];
  weekList.filter((w) => w >= CURRENT_WEEK && levelOf(weekLoad(tasks, w)) === 2).forEach((w) => {
    const earlier = weekList.filter((x) => x >= CURRENT_WEEK && x < w).sort((a, b) => weekLoad(tasks, a) - weekLoad(tasks, b) || a - b);
    if (!earlier.length) return;
    weekTasks(tasks, w).filter((t) => t.status !== 'done').forEach((t) => {
      const names = t.kind === 'exam'
        ? [`Make a revision plan for ${t.title}`, `Do one past paper for ${t.title}`]
        : [`Outline ${t.title}`, `Draft results for ${t.title}`, `Final check of ${t.title}`];
      const weeks = earlier.slice(0, 2).sort((a, b) => a - b);
      names.slice(0, t.kind === 'exam' ? 2 : 3).forEach((title, i) =>
        steps.push({ id: `${t.id}-s${i}`, taskId: t.id, title, week: weeks[Math.min(i, weeks.length - 1)], done: false }));
    });
  });
  return steps;
}

export const forecastText = (tasks: Task[], w: number, stress?: number) => {
  const r = weekRisk(tasks, w, stress);
  const open = weekTasks(tasks, w).filter((t) => t.status !== 'done');
  const d = open.filter((t) => t.kind === 'deadline').length;
  const e = open.filter((t) => t.kind === 'exam').length;
  return `Week ${w}: ${LEVELS[r.load]} (${r.points} points: ${plural(d, 'deadline')}, ${plural(e, 'exam')})`;
};

export const stressRising = (trend?: number[]) => !!trend && trend.length >= 4 && trend[trend.length - 1] > trend[trend.length - 4];

/** Suggested priority, using ONLY what the student chose to share. Staff confirm. */
export function suggestPriority(r: Request): { priority: Priority; why: string[] } {
  let score = 0;
  const why: string[] = [];
  if (r.share.forecast && r.forecastText?.includes('Crunch')) { score += 2; why.push(`Crunch week ahead (${r.forecastText.split(':')[0]})`); }
  const s = r.share.stress ? r.stressTrend?.at(-1) : undefined;
  if (s !== undefined && s >= 7) { score += 2; why.push(`Stress ${s}/10`); }
  if (r.share.stress && stressRising(r.stressTrend)) { score += 1; why.push('Stress rising for 3 weeks'); }
  if (r.affectsLife) { score += 2; why.push('Affects sleep or studies'); }
  if (!r.share.forecast && !r.share.stress) why.push('Only her note was shared, so the suggestion uses less information');
  if (!why.length) why.push('No urgent signals in what was shared');
  return { priority: score >= 4 ? 'High' : score >= 2 ? 'Medium' : 'Standard', why };
}

export function routeRequest(type: ReqType, module?: string, relaxation?: string): { to: string; dept: string } {
  if (type === 'extension') return { to: MODULES[module ?? 'FLM205']?.lecturer ?? 'Module lecturer', dept: 'School of Mechanical Engineering' };
  if (type === 'talk') return { to: 'Dr. S. Iyer', dept: 'School of Mechanical Engineering' };
  if (type === 'relaxation') return { to: 'Academic Office', dept: relaxation === 'Exam arrangement' ? 'Disability & Inclusion' : 'Academic Office' };
  return { to: 'Wellbeing Hub', dept: 'Wellbeing Hub' };
}

/* ---------- Class-level (anonymous) ---------- */

const flmCount = (dl: ClassDeadline[], w: number, excludeId?: string) => dl.filter((d) => d.week === w && d.id !== excludeId).length;

/** % of the 180 students with 3+ deadlines in week w. */
export function classPct3(dl: ClassDeadline[], w: number, excludeId?: string, extra = 0) {
  const n = flmCount(dl, w, excludeId) + extra;
  return n >= 3 ? 100 : [OTHER_GE3, OTHER_GE2, OTHER_GE1][n][w - 1];
}
export const classAvg = (dl: ClassDeadline[], w: number) => +(OTHER_AVG[w - 1] + 2 * flmCount(dl, w)).toFixed(1);
export const pctLevel = (pct: number): Level => (pct >= 50 ? 2 : pct >= 25 ? 1 : 0);

/** Two better weeks for a deadline (future weeks with the fewest students at 3+). */
export function suggestWeeks(dl: ClassDeadline[], chosen: number, excludeId?: string) {
  return weekList
    .filter((w) => w > CURRENT_WEEK && w !== chosen)
    .map((w) => ({ week: w, pct: classPct3(dl, w, excludeId, 1) }))
    .sort((a, b) => a.pct - b.pct || Math.abs(a.week - chosen) - Math.abs(b.week - chosen))
    .slice(0, 2);
}

export const classAlerts = (dl: ClassDeadline[]) =>
  dl.filter((d) => d.week >= CURRENT_WEEK && classPct3(dl, d.week) >= 50).map((d) => ({ deadline: d, pct: classPct3(dl, d.week) }));

export const fmtAgo = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  if (m >= 60) return `${Math.floor(m / 60)} h ${m % 60} min`;
  return `${m}:${String(s % 60).padStart(2, '0')}`;
};
export const fmtRel = (at: number, now: number) => {
  const m = Math.floor((now - at) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`;
};
