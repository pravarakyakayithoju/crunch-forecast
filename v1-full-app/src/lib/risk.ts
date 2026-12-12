import type { Task } from '../data/types';

/** weekly_load = deadlines x 2 + exams x 3 + labs/presentations x 1 */
export const POINTS = { deadline: 2, exam: 3, lab: 1 } as const;

export type LoadLevel = 0 | 1 | 2; // calm | busy | crunch
export type RiskLevel = 0 | 1 | 2 | 3; // low | medium | high | very high

export const LOAD_NAMES = ['Calm', 'Busy', 'Crunch'] as const;
/** One vocabulary everywhere. Crunch+ = a crunch week and low/falling mood. */
export const RISK_NAMES = ['Calm', 'Busy', 'Crunch', 'Crunch+'] as const;
export const RISK_PHRASE = ['calm', 'busy', 'a crunch', 'a crunch, and mood is low'] as const;

export interface Thresholds {
  busy: number;
  crunch: number;
}
export const DEFAULT_THRESHOLDS: Thresholds = { busy: 5, crunch: 9 };

export function loadPoints(d: number, e: number, l: number) {
  return d * POINTS.deadline + e * POINTS.exam + l * POINTS.lab;
}

export function loadLevel(points: number, t: Thresholds = DEFAULT_THRESHOLDS): LoadLevel {
  if (points >= t.crunch) return 2;
  if (points >= t.busy) return 1;
  return 0;
}

export interface MoodSignal {
  raised: boolean;
  reason?: string;
  low: boolean;
  falling: boolean;
  latestWeek?: number;
  latest?: number;
}

/** risk is raised one level if latest mood <= 2 or mood fell two weeks in a row */
export function moodSignal(moods: Record<number, number>, currentWeek: number): MoodSignal {
  const weeks = Object.keys(moods)
    .map(Number)
    .filter((w) => w <= currentWeek)
    .sort((a, b) => a - b);
  if (!weeks.length) return { raised: false, low: false, falling: false };
  const L = weeks[weeks.length - 1];
  const m0 = moods[L];
  const m1 = moods[L - 1];
  const m2 = moods[L - 2];
  const low = m0 <= 2;
  const falling = m1 !== undefined && m2 !== undefined && m0 < m1 && m1 < m2;
  const reason = falling
    ? 'mood dropped 2 weeks in a row'
    : low
      ? `mood check-in was ${m0}/5`
      : undefined;
  return { raised: low || falling, reason, low, falling, latestWeek: L, latest: m0 };
}

export interface WeekForecast {
  week: number;
  tasks: Task[];
  deadlines: number;
  exams: number;
  labs: number;
  points: number;
  load: LoadLevel;
  risk: RiskLevel;
  moodRaised: boolean;
  why: string[];
  headline: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Mood affects the current week and the next two (the near-term window). */
export const MOOD_WINDOW = 2;

export function forecastWeek(
  week: number,
  tasks: Task[],
  mood: MoodSignal,
  currentWeek: number,
  moodEnabled: boolean,
  t: Thresholds = DEFAULT_THRESHOLDS,
): WeekForecast {
  const wt = tasks.filter((x) => x.week === week);
  const deadlines = wt.filter((x) => x.type === 'deadline').length;
  const exams = wt.filter((x) => x.type === 'exam').length;
  const labs = wt.filter((x) => x.type === 'lab').length;
  const points = loadPoints(deadlines, exams, labs);
  const load = loadLevel(points, t);
  const inWindow = week >= currentWeek && week <= currentWeek + MOOD_WINDOW;
  const moodRaised = moodEnabled && mood.raised && inWindow;
  const risk = Math.min(3, load + (moodRaised ? 1 : 0)) as RiskLevel;

  const why: string[] = [];
  if (deadlines) why.push(`${plural(deadlines, 'deadline', 'deadlines')} (+${deadlines * 2})`);
  if (exams) why.push(`${plural(exams, 'exam', 'exams')} (+${exams * 3})`);
  if (labs) why.push(`${plural(labs, 'lab/presentation', 'labs/presentations')} (+${labs})`);
  if (moodRaised && mood.reason) why.push(`${mood.reason} (+1 level)`);

  const headline = `Week ${week} looks ${RISK_PHRASE[risk]}${why.length ? ': ' + why.join(', ') : ': nothing due'}`;
  return { week, tasks: wt, deadlines, exams, labs, points, load, risk, moodRaised, why, headline };
}

export function forecastTerm(
  tasks: Task[],
  moods: Record<number, number>,
  currentWeek: number,
  moodEnabled: boolean,
  t: Thresholds = DEFAULT_THRESHOLDS,
): WeekForecast[] {
  const mood = moodSignal(moods, currentWeek);
  return Array.from({ length: 12 }, (_, i) => forecastWeek(i + 1, tasks, mood, currentWeek, moodEnabled, t));
}

/** The next high-risk week from the current week onward (or undefined). */
export function nextCrunch(f: WeekForecast[], currentWeek: number): WeekForecast | undefined {
  return f.filter((w) => w.week >= currentWeek && w.risk >= 2).sort((a, b) => b.risk - a.risk || a.week - b.week)[0];
}

/** Highest risk in the near-term window (current week + 2). Drives stepped support. */
export function nearTermRisk(f: WeekForecast[], currentWeek: number): RiskLevel {
  return f
    .filter((w) => w.week >= currentWeek && w.week <= currentWeek + MOOD_WINDOW)
    .reduce((m, w) => (w.risk > m ? w.risk : m), 0 as RiskLevel);
}

export const levelTone = (r: number) => (r <= 0 ? 'calm' : r === 1 ? 'busy' : 'crunch');
