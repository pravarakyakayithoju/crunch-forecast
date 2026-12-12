// All data in this file is synthetic. Every name is fictional.
import type { Department, HelpCase, Module, Task } from './types';

export const WEEKS = Array.from({ length: 12 }, (_, i) => i + 1);

export const ANANYA = {
  name: 'Ananya R.',
  first: 'Ananya',
  programme: '2nd-year Engineering',
  tutor: 'Dr. Arjun Menon',
};

export const KABIR = {
  name: 'Kabir S.',
  first: 'Kabir',
  programme: '2nd-year Business Studies',
  tutor: 'Ms. Helen Dsouza',
};

export const MODULES: Module[] = [
  { code: 'THM201', name: 'Thermodynamics', short: 'Thermo', lecturer: 'Dr. S. Rao' },
  { code: 'ELE203', name: 'Circuits & Electronics', short: 'Circuits', lecturer: 'Dr. P. Varghese' },
  { code: 'FLM205', name: 'Fluid Mechanics', short: 'Fluids', lecturer: 'Prof. L. Fernandes' },
  { code: 'MAT210', name: 'Engineering Mathematics III', short: 'Maths III', lecturer: 'Dr. T. Bose' },
  { code: 'MSC207', name: 'Materials Science', short: 'Materials', lecturer: 'Dr. Kavya Nair' },
  { code: 'CSE209', name: 'Programming for Engineers', short: 'Programming', lecturer: 'Mr. J. Pinto' },
];

export const KABIR_MODULES: Module[] = [
  { code: 'BUS201', name: 'Marketing Principles', short: 'Marketing', lecturer: 'Dr. A. Khan' },
  { code: 'BUS204', name: 'Business Statistics', short: 'Statistics', lecturer: 'Dr. M. Iyer' },
  { code: 'BUS207', name: 'Organisational Behaviour', short: 'Org. Behaviour', lecturer: 'Ms. R. Gill' },
  { code: 'BUS210', name: 'Accounting II', short: 'Accounting', lecturer: 'Mr. D. Shah' },
  { code: 'BUS215', name: 'Business Writing', short: 'Writing', lecturer: 'Dr. N. Paul' },
];

export function moduleName(code: string): string {
  return [...MODULES, ...KABIR_MODULES].find((m) => m.code === code)?.name ?? code;
}

type Raw = [id: string, module: string, title: string, type: Task['type'], week: number, canMove?: boolean];

const ANANYA_RAW: Raw[] = [
  ['cse-lab1', 'CSE209', 'Python lab 1', 'lab', 1],
  ['cse-a1', 'CSE209', 'Assignment 1: data logger', 'deadline', 2],
  ['ele-lab1', 'ELE203', 'Op-amp lab session', 'lab', 2],
  ['mat-ps1', 'MAT210', 'Problem sheet 1', 'deadline', 3],
  ['thm-lab1', 'THM201', 'Heat-engine lab', 'lab', 3],
  ['flm-a1', 'FLM205', 'Assignment 1: pipe flow', 'deadline', 4],
  ['msc-q1', 'MSC207', 'Online quiz 1', 'deadline', 4],
  ['msc-lab1', 'MSC207', 'Tensile-testing lab', 'lab', 4],
  ['mat-ps2', 'MAT210', 'Problem sheet 2', 'deadline', 5],
  ['ele-lab2', 'ELE203', 'Filter design lab', 'lab', 5],
  ['cse-a2', 'CSE209', 'Assignment 2: sensor dashboard', 'deadline', 6],
  ['thm-pres', 'THM201', 'Group presentation', 'lab', 6],
  // Week 7: 4 deadlines + 2 exams = 14 points (crunch)
  ['thm-report', 'THM201', 'Thermodynamics lab report', 'deadline', 7, true],
  ['ele-report', 'ELE203', 'Circuits lab report', 'deadline', 7, true],
  ['flm-a2', 'FLM205', 'Assignment 2: open-channel flow', 'deadline', 7, true],
  ['msc-cw2', 'MSC207', 'Coursework 2: alloy selection', 'deadline', 7, true],
  ['mat-mid', 'MAT210', 'Midterm exam', 'exam', 7],
  ['ele-mid', 'ELE203', 'Midterm exam', 'exam', 7],
  ['mat-ps3', 'MAT210', 'Problem sheet 3', 'deadline', 8],
  ['flm-lab1', 'FLM205', 'Wind-tunnel lab', 'lab', 8],
  ['cse-m1', 'CSE209', 'Project milestone', 'deadline', 9],
  ['ele-lab3', 'ELE203', 'Amplifier lab', 'lab', 9],
  ['thm-ps2', 'THM201', 'Problem set 2', 'deadline', 10],
  ['flm-a3', 'FLM205', 'Assignment 3: turbines', 'deadline', 10],
  ['ele-pres', 'ELE203', 'Design presentation', 'lab', 10],
  ['msc-lab2', 'MSC207', 'Lab write-up: corrosion', 'deadline', 11],
  ['cse-lab2', 'CSE209', 'Python lab 2', 'lab', 11],
  ['cse-final', 'CSE209', 'Final project', 'deadline', 12],
  ['thm-final', 'THM201', 'Final exam', 'exam', 12],
  ['flm-final', 'FLM205', 'Final exam', 'exam', 12],
];

const KABIR_RAW: Raw[] = [
  ['k1', 'BUS201', 'Brand audit draft', 'deadline', 2],
  ['k2', 'BUS204', 'Stats worksheet 1', 'lab', 3],
  ['k3', 'BUS207', 'Reflective journal', 'deadline', 4],
  ['k4', 'BUS210', 'Ledger exercise', 'lab', 5],
  ['k5', 'BUS215', 'Short memo', 'deadline', 6],
  ['k6', 'BUS204', 'Midterm quiz', 'exam', 7],
  ['k7', 'BUS201', 'Campaign pitch', 'lab', 8],
  ['k8', 'BUS210', 'Case write-up', 'deadline', 9],
  ['k9', 'BUS207', 'Team presentation', 'lab', 10],
  ['k10', 'BUS215', 'Report', 'deadline', 11],
  ['k11', 'BUS204', 'Final exam', 'exam', 12],
];

const toTasks = (raw: Raw[]): Task[] =>
  raw.map(([id, module, title, type, week, canMove]) => ({
    id, module, title, type, week, originalWeek: week, canMove: !!canMove,
  }));

export const ananyaTasks = () => toTasks(ANANYA_RAW);
export const kabirTasks = () => toTasks(KABIR_RAW);

/** 8 weeks of weekly mood check-ins (1 = very low, 5 = great). */
export const ANANYA_MOOD_HISTORY: Record<number, number> = { 1: 4, 2: 4, 3: 4, 4: 4, 5: 3, 6: 3, 7: 2, 8: 3 };
export const KABIR_MOOD_HISTORY: Record<number, number> = { 1: 4, 2: 4, 3: 5, 4: 4, 5: 4, 6: 4, 7: 4, 8: 5 };

export const DEFAULT_SIGNS = {
  signs:
    "I stop replying to my friends' messages. I skip breakfast and stay up past 2am. I keep re-reading the same page and nothing goes in.",
  helps:
    'A short walk with Priya. Telling my tutor early instead of hiding. Breaking work into 25-minute blocks. Calling home on Sunday.',
};

export const DEPARTMENTS: Department[] = [
  { id: 'counselling', name: 'Counselling Service', blurb: 'Talk to a trained counsellor, one-to-one.' },
  { id: 'skills', name: 'Academic Skills Centre', blurb: 'Planning, study and exam techniques.' },
  { id: 'advising', name: 'Academic Advising', blurb: 'Extensions, deferrals and course changes.' },
  { id: 'peer', name: 'Peer Support Network', blurb: 'Trained students who have been there.' },
  { id: 'health', name: 'Campus Health Centre', blurb: 'Sleep, eating and physical health.' },
  { id: 'disability', name: 'Disability & Inclusion', blurb: 'Adjustments and learning support.' },
  { id: 'finance', name: 'Financial Support Office', blurb: 'Hardship funds and money advice.' },
  { id: 'housing', name: 'Accommodation Office', blurb: 'Housing problems and roommates.' },
  { id: 'international', name: 'International Student Office', blurb: 'Visas, homesickness, settling in.' },
  { id: 'faith', name: 'Chaplaincy & Faith', blurb: 'Space to talk, any faith or none.' },
  { id: 'careers', name: 'Careers Service', blurb: 'Placements, internships and next steps.' },
  { id: 'union', name: 'Student Union Advice', blurb: 'Independent advice and advocacy.' },
];

export const deptName = (id: string) => DEPARTMENTS.find((d) => d.id === id)?.name ?? id;

export const COUNSELLORS = [
  { name: 'Meera Iyer', role: 'Duty counsellor (today)' },
  { name: 'Daniel Okafor', role: 'Counsellor, Engineering link' },
  { name: 'Sana Qureshi', role: 'Counsellor, evenings' },
];

export const SAMPLE_CASES: HelpCase[] = [
  {
    id: 'S-1042',
    createdAt: 'Mon 09:14',
    createdWeek: 5,
    student: 'Rohit V.',
    programme: '1st-year Business',
    kind: 'help',
    routedTo: ['finance'],
    reasons: ['Money worries came up → Financial Support Office'],
    summary: 'Part-time job hours cut; worried about rent next month. Sleep OK. Feels safe.',
    priority: 'Medium',
    priorityWhy: ['Problem for 1–4 weeks (+1)', 'Not in a predicted crunch week (+0)'],
    confirmed: true,
    assignedTo: 'Financial Support Office',
    sla: 'Reply within 2 working days',
    sample: true,
  },
  {
    id: 'S-1047',
    createdAt: 'Tue 16:40',
    createdWeek: 5,
    student: 'Leah M.',
    programme: '2nd-year Nursing',
    kind: 'help',
    routedTo: ['counselling'],
    reasons: ['Feeling overwhelmed → Counselling Service'],
    priority: 'Medium',
    priorityWhy: ['Sleep affected (+1)', 'Problem for less than a week (+0)'],
    confirmed: false,
    sla: 'First contact within 3 days',
    sample: true,
  },
];

/** Hindi / Telugu sample text with mocked English summaries. */
export const LANGUAGE_SAMPLES = [
  {
    lang: 'Hindi',
    text: 'मुझे बहुत ज़्यादा काम का दबाव महसूस हो रहा है। सातवें हफ़्ते में चार असाइनमेंट और दो परीक्षाएँ हैं, और मैं ठीक से सो नहीं पा रही हूँ।',
    english:
      'I feel a lot of work pressure. In week 7 I have four assignments and two exams, and I am not able to sleep properly.',
  },
  {
    lang: 'Telugu',
    text: 'నాకు చాలా ఒత్తిడిగా ఉంది. ఏడవ వారంలో నాలుగు డెడ్‌లైన్లు, రెండు పరీక్షలు ఉన్నాయి. ఎవరితో మాట్లాడాలో తెలియడం లేదు.',
    english:
      'I feel very stressed. In week 7 there are four deadlines and two exams. I do not know who to talk to.',
  },
];

/** Help requests per week across the university (sample). */
export const HELP_TREND_LAST_TERM = [11, 12, 14, 18, 23, 29, 52, 41, 24, 21, 25, 34];
export const HELP_TREND_THIS_TERM = [10, 13, 16, 21, 27, 31, 36, 30, 22, 20, 22, 27];

/** Next-term preview used by the "after the crunch" reflection. Load points per week. */
export const NEXT_TERM_LOADS = [2, 3, 4, 6, 3, 8, 12, 5, 4, 7, 4, 9];
