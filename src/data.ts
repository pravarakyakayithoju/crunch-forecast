// Synthetic sample data. Every person here is fictional.

export type Role = 'student' | 'faculty' | 'admin';
export type Kind = 'deadline' | 'exam' | 'lab' | 'presentation';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type Priority = 'High' | 'Medium' | 'Standard';
export type ReqType = 'extension' | 'talk' | 'relaxation' | 'wellbeing';
export type ReqStatus = 'sent' | 'seen' | 'approved' | 'alternative' | 'talk' | 'relaxed' | 'referred' | 'support';
export type UrgentStatus = 'received' | 'acknowledged' | 'assigned' | 'calling' | 'resolved';

export interface Task {
  id: string; title: string; module: string; kind: Kind; week: number; status: TaskStatus;
  classId?: string; extended?: boolean; movedFrom?: number;
}
export interface PlanStep { id: string; taskId: string; title: string; week: number; done: boolean }
export interface Checkin { label: string; value: number }
export interface Share { note: boolean; forecast: boolean; stress: boolean }
export interface HistoryItem { status: ReqStatus; at: number; text: string }
export interface Request {
  id: string; student: string; programme: string; type: ReqType; relaxation?: string;
  taskId?: string; taskTitle?: string; module?: string; to: string; dept: string;
  note: string; share: Share; forecastText?: string; stressTrend?: number[]; affectsLife: boolean;
  status: ReqStatus; history: HistoryItem[]; created: number; fromAnanya: boolean;
  confirmedPriority?: Priority; auto?: boolean; outcome?: string;
}
export interface Urgent { id: string; student: string; created: number; status: UrgentStatus; counsellor?: string; note?: string; source: string; fromAnanya: boolean }
export interface Notif { id: string; role: Role; text: string; at: number; read: boolean; href?: string }
export interface ClassDeadline { id: string; title: string; week: number }

export const CURRENT_WEEK = 5;
export const WEEKS = 12;
export const POINTS: Record<Kind, number> = { deadline: 2, exam: 3, lab: 1, presentation: 1 };
export const KIND_LABEL: Record<Kind, string> = { deadline: 'Deadline', exam: 'Exam', lab: 'Lab', presentation: 'Presentation' };

export const STUDENT = { name: 'Ananya R.', programme: 'Mechanical Engineering, Year 2', short: 'Mech Eng Y2' };
export const FACULTY = { name: 'Dr. S. Iyer', role: 'Fluid Mechanics lecturer · Personal tutor', module: 'FLM205' };
export const ADMIN = { name: 'Meera Rao', role: 'Wellbeing Hub lead' };

export const MODULES: Record<string, { name: string; lecturer: string }> = {
  THM201: { name: 'Thermodynamics', lecturer: 'Dr. P. Menon' },
  ELE203: { name: 'Electronics', lecturer: 'Dr. R. Das' },
  FLM205: { name: 'Fluid Mechanics', lecturer: 'Dr. S. Iyer' },
  MSC207: { name: 'Materials Science', lecturer: 'Dr. K. Nair' },
  MAT210: { name: 'Engineering Maths', lecturer: 'Prof. A. Shah' },
  CAD209: { name: 'Design & CAD', lecturer: 'Dr. L. Fernandes' },
};

export const DEPARTMENTS = [
  'School of Mechanical Engineering', 'Academic Office', 'Wellbeing Hub', 'Counselling Service',
  'Academic Skills Centre', 'Disability & Inclusion', 'Accommodation', 'Finance & Bursaries',
  'International Office', 'Careers Service', 'Health Centre', "Students' Union Advice",
];

export const COUNSELLORS = ['Arjun Mehta', 'Fatima Sheikh', 'Daniel Okafor'];
export const TALK_SLOTS = ['Tue 14:00', 'Wed 10:30', 'Thu 16:00'];
export const RELAXATIONS = ['Deadline swap', 'Exam arrangement', 'Attendance relaxation', 'Reduced load'];

const t = (id: string, title: string, module: string, kind: Kind, week: number, status: TaskStatus = 'todo', classId?: string): Task =>
  ({ id, title, module, kind, week, status, classId });

/** Ananya's term. Week 7 = 4 deadlines + 2 exams = 14 points. */
export const INITIAL_TASKS: Task[] = [
  t('cad-lab1', 'CAD lab 1', 'CAD209', 'lab', 1, 'done'),
  t('thm-ps1', 'Problem set 1', 'THM201', 'deadline', 2, 'done'),
  t('ele-lab1', 'Electronics lab 1', 'ELE203', 'lab', 2, 'done'),
  t('mat-quiz', 'Maths quiz 1', 'MAT210', 'deadline', 3, 'done'),
  t('cad-lab2', 'CAD lab 2', 'CAD209', 'lab', 3, 'done'),
  t('flm-a1', 'Fluid Mechanics assignment 1', 'FLM205', 'deadline', 4, 'done', 'c-flm-a1'),
  t('msc-cw1', 'Materials coursework 1', 'MSC207', 'deadline', 4, 'done'),
  t('ele-lab2', 'Electronics lab 2', 'ELE203', 'lab', 4, 'done'),
  t('thm-ps2', 'Problem set 2', 'THM201', 'deadline', 5, 'doing'),
  t('cad-pres', 'Design review presentation', 'CAD209', 'presentation', 5),
  t('ele-lab3', 'Electronics lab 3', 'ELE203', 'lab', 6),
  t('mat-quiz2', 'Maths quiz 2', 'MAT210', 'deadline', 6),
  t('thm-report', 'Thermodynamics report', 'THM201', 'deadline', 7),
  t('ele-report', 'Electronics lab report', 'ELE203', 'deadline', 7),
  t('flm-lab', 'Fluid Mechanics lab report', 'FLM205', 'deadline', 7, 'todo', 'c-flm-lab'),
  t('msc-cw2', 'Materials coursework 2', 'MSC207', 'deadline', 7),
  t('mat-mid', 'Maths mid-term', 'MAT210', 'exam', 7),
  t('ele-mid', 'Electronics mid-term', 'ELE203', 'exam', 7),
  t('cad-lab3', 'CAD lab 3', 'CAD209', 'lab', 8),
  t('thm-ps3', 'Problem set 3', 'THM201', 'deadline', 8),
  t('ele-lab4', 'Electronics lab 4', 'ELE203', 'lab', 9),
  t('msc-cw3', 'Materials coursework 3', 'MSC207', 'deadline', 10),
  t('cad-proj', 'CAD project', 'CAD209', 'deadline', 10),
  t('cad-pitch', 'CAD project pitch', 'CAD209', 'presentation', 10),
  t('flm-lab2', 'Fluid Mechanics lab 2', 'FLM205', 'lab', 11),
  t('thm-ps4', 'Problem set 4', 'THM201', 'deadline', 11),
  t('thm-final', 'Thermodynamics final', 'THM201', 'exam', 12),
  t('mat-final', 'Maths final', 'MAT210', 'exam', 12),
];

export const INITIAL_CHECKINS: Checkin[] = [
  { label: 'Wk 0', value: 3 }, { label: 'Wk 1', value: 3 }, { label: 'Wk 2', value: 4 },
  { label: 'Wk 3', value: 5 }, { label: 'Wk 4', value: 6 }, { label: 'Wk 5', value: 6 },
];

/** Dr. Iyer's FLM205 class (180 students). Deadlines set by her for the whole class. */
export const CLASS_SIZE = 180;
export const INITIAL_CLASS_DEADLINES: ClassDeadline[] = [
  { id: 'c-flm-a1', title: 'Fluid Mechanics assignment 1', week: 4 },
  { id: 'c-flm-lab', title: 'Fluid Mechanics lab report', week: 7 },
];
/** % of the class with at least 1 / 2 / 3 deadlines from OTHER modules, per week. */
export const OTHER_GE1 = [10, 35, 40, 55, 45, 50, 92, 48, 30, 52, 40, 70];
export const OTHER_GE2 = [2, 8, 10, 22, 14, 18, 73, 20, 8, 25, 12, 40];
export const OTHER_GE3 = [0, 2, 3, 8, 4, 6, 41, 6, 2, 9, 3, 15];
/** Average points per student from other modules, per week. */
export const OTHER_AVG = [1.4, 3.0, 3.2, 3.9, 3.4, 3.6, 9.0, 3.8, 2.4, 4.2, 3.0, 8.5];

/** Anonymous heatmap: % of students with 3+ deadlines. The Mech Eng Y2 row is computed live. */
export const PROGRAMMES: { name: string; size: number; pct?: number[] }[] = [
  { name: 'Mech Eng Y2', size: 180 },
  { name: 'Mech Eng Y1', size: 210, pct: [0, 4, 8, 15, 10, 22, 35, 18, 12, 20, 14, 30] },
  { name: 'Electrical Eng Y2', size: 150, pct: [2, 6, 10, 18, 12, 20, 58, 16, 10, 24, 18, 36] },
  { name: 'Civil Eng Y3', size: 120, pct: [4, 10, 12, 26, 18, 16, 24, 30, 46, 22, 14, 34] },
  { name: 'Computer Science Y2', size: 240, pct: [2, 8, 12, 14, 20, 18, 22, 26, 30, 62, 24, 38] },
  { name: 'Business Y1', size: 300, pct: [0, 2, 4, 8, 12, 10, 14, 18, 12, 16, 10, 28] },
  { name: 'Pharmacy Y3', size: 90, pct: [6, 8, 14, 20, 24, 30, 28, 22, 18, 26, 44, 40] },
  { name: 'Physics Y2', size: 45, pct: [0, 6, 10, 12, 18, 16, 20, 24, 14, 18, 22, 32] },
  { name: 'MSc Astrophysics', size: 7, pct: [0, 0, 14, 14, 28, 14, 42, 14, 0, 28, 14, 42] },
];
export const MIN_GROUP = 10;

export const REQ_TYPES: Record<ReqType, { label: string; hint: string }> = {
  extension: { label: 'Deadline extension', hint: 'Goes to the module lecturer' },
  talk: { label: 'Talk with lecturer or tutor', hint: 'Goes to your personal tutor' },
  relaxation: { label: 'Academic relaxation', hint: 'Goes to the Academic Office' },
  wellbeing: { label: 'Wellbeing support', hint: 'Goes to the Wellbeing Hub' },
};

const MIN = 60_000;
const other = (id: string, student: string, programme: string, type: ReqType, to: string, dept: string, note: string,
  extra: Partial<Request>, minsAgo: number): Request => ({
  id, student, programme, type, to, dept, note, affectsLife: false, share: { note: true, forecast: false, stress: false },
  status: 'sent', history: [{ status: 'sent', at: Date.now() - minsAgo * MIN, text: 'Request sent' }],
  created: Date.now() - minsAgo * MIN, fromAnanya: false, ...extra,
});

export const seedRequests = (): Request[] => [
  other('r-rohan', 'Rohan K.', 'Mech Eng Y2', 'extension', 'Dr. S. Iyer', DEPARTMENTS[0],
    'I was ill for 4 days last week (doctor’s note attached). Could I have a few extra days on the lab report?',
    { module: 'FLM205', taskTitle: 'Fluid Mechanics lab report' }, 180),
  other('r-zara', 'Zara M.', 'Mech Eng Y2', 'talk', 'Dr. S. Iyer', DEPARTMENTS[0],
    'Could we talk about choosing my third-year options?', { module: 'Personal tutor' }, 300),
  other('r-leah', 'Leah M.', 'Electrical Eng Y2', 'wellbeing', 'Wellbeing Hub', DEPARTMENTS[2],
    'I haven’t been sleeping and I can’t keep up. I don’t know who to talk to.',
    { affectsLife: true, share: { note: true, forecast: true, stress: true }, forecastText: 'Week 7: Crunch (13 points)', stressTrend: [5, 6, 7, 8] }, 95),
  other('r-ishaan', 'Ishaan P.', 'Physics Y2', 'relaxation', 'Academic Office', DEPARTMENTS[5],
    'I need extra time in exams for my dyslexia. My assessment is attached.', { relaxation: 'Exam arrangement' }, 240),
  other('r-priya', 'Priya N.', 'Business Y1', 'wellbeing', 'Finance & Bursaries', DEPARTMENTS[7],
    'My part-time job hours were cut and I’m worried about rent.', { affectsLife: true }, 420),
  other('r-kabir', 'Kabir S.', 'Computer Science Y2', 'wellbeing', 'Accommodation', DEPARTMENTS[6],
    'There’s damp in my room and it’s making it hard to study.', {}, 600),
];

/** Admin analytics (synthetic history). */
export const REQUEST_TREND = [18, 21, 19, 24, 27, 31, 29, 34, 38, 36, 41, 44];
export const TYPE_HISTORY: Record<ReqType, number> = { extension: 64, wellbeing: 52, talk: 38, relaxation: 21 };
