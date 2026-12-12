// All data here is synthetic. Ananya is a made-up student.

export type Level = 0 | 1 | 2 | 3;
export const LEVEL_NAME = ['Calm', 'Busy', 'Crunch', 'Crunch+'] as const;
export const LEVEL_HEX = ['#2f8f5b', '#d99a1e', '#e0614a', '#a23a26'];

/** Points: deadline = 2, exam = 3, lab = 1. Calm 0–4, Busy 5–8, Crunch 9+. */
export const levelOf = (points: number): Level => (points >= 9 ? 2 : points >= 5 ? 1 : 0);

/** Ananya's term: [deadlines, exams, labs] per week (weeks 1–12). */
export const WEEKS: [number, number, number][] = [
  [0, 0, 1], [1, 0, 1], [1, 0, 1], [2, 0, 1], [1, 0, 1], [1, 0, 1],
  [4, 2, 0], [1, 0, 1], [1, 0, 1], [2, 0, 1], [1, 0, 1], [1, 2, 0],
];
export const pointsOf = ([d, e, l]: [number, number, number]) => d * 2 + e * 3 + l;
export const LOADS = WEEKS.map(pointsOf); // 1,3,3,5,3,3,14,3,3,5,3,8

export const WEEK7_ITEMS = [
  { kind: 'Deadline', name: 'Thermodynamics report' },
  { kind: 'Deadline', name: 'Electronics lab report' },
  { kind: 'Deadline', name: 'Fluid Mechanics assignment 2' },
  { kind: 'Deadline', name: 'Materials Science coursework 2' },
  { kind: 'Exam', name: 'Maths mid-term' },
  { kind: 'Exam', name: 'Electronics mid-term' },
];

/** Work Ananya can start early in step 3 (each is a 2-point deadline). */
export const MOVABLE = [
  { id: 'thm', name: 'Thermodynamics report', to: 5 },
  { id: 'ele', name: 'Electronics lab report', to: 6 },
  { id: 'flm', name: 'Fluid Mechanics assignment 2', to: 8 },
];

/** Lecturer view (step 5): a class of 180, anonymous totals only. */
export const CLASS_AVG = [2.1, 3.0, 3.2, 4.4, 3.6, 3.9, 8.2, 4.5, 4.1, 4.8, 3.9, 6.0];
export const CLASS_PCT3 = [2, 6, 8, 21, 12, 15, 73, 22, 18, 26, 14, 41]; // % with 3+ deadlines
export const SUGGESTED_WEEK = 9;

export type StepInfo = { title: string; innovation?: number; tag?: string; happening: string; whyNew: string; without: string };

export const STEPS: StepInfo[] = [
  {
    title: 'Meet Ananya', tag: 'The problem',
    happening: 'Ananya is a second-year engineering student. Her week 7 holds 4 deadlines and 2 exams, all set by different lecturers who cannot see each other’s dates.',
    whyNew: 'Today, support only starts after a student breaks down and asks. By then the waiting list is already 3 weeks long.',
    without: 'Ananya finds out in week 7 itself, when it is too late to spread the work out.',
  },
  {
    title: 'She sees it coming', innovation: 1,
    happening: 'Ananya’s app turns her deadlines and exams into a 12-week forecast. Week 7 is red. Tap any week to see exactly how its score is worked out.',
    whyNew: 'A weather forecast for workload. It warns her weeks ahead, and the score is a simple sum she can check herself: no hidden AI and no diagnosis.',
    without: 'Each module shows its own dates in its own place. Nobody adds them up, including Ananya.',
  },
  {
    title: 'She fixes it early', innovation: 2,
    happening: 'Two weeks out, the app nudges her to start early. The what-if planner shows week 7 drop live as she moves her own work into quieter weeks.',
    whyNew: 'Advice comes with a button that does something. She can see the result before week 7 arrives, so she acts while there is still time.',
    without: 'Generic “look after yourself” emails that come too late to change anything.',
  },
  {
    title: 'Help on her terms', innovation: 3,
    happening: 'The staff inbox starts empty. Ananya taps “Get help”, answers 3 questions, is routed to the right two services and picks exactly what to share.',
    whyNew: 'One front door instead of 12 departments, and nothing reaches staff until she sends it. She shares a summary, not her data.',
    without: 'She has to work out which of 12 departments to email, tell her story again at each one, then wait 3 weeks.',
  },
  {
    title: 'Stopping it at the source', innovation: 4,
    happening: 'A lecturer sets a new deadline in week 7. Before publishing, they see that 73% of the class already has 3+ deadlines that week. One click moves it to week 9.',
    whyNew: 'Prevention for the whole class, not one student at a time. Lecturers see anonymous totals only, never names or moods.',
    without: 'Deadlines get set in isolation and the same crunch week happens every term.',
  },
  {
    title: 'Impact & trust', tag: 'The result',
    happening: 'Ananya was warned in week 5, spread out her work and got help before breaking. The class’s week 7 got lighter too.',
    whyNew: 'Students only use a system they trust, so we built one that never watches them.',
    without: 'A crisis in week 7, a 3-week wait, and the same pattern repeated next term.',
  },
];
