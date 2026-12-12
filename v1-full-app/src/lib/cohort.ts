import { CLASSMATES, COHORT_SIZE, type WeekCounts } from '../data/cohort';
import type { Task } from '../data/types';
import { loadPoints } from './risk';

export interface LecturerDeadline {
  id: string;
  module: string;
  title: string;
  week: number;
}

export interface CohortInput {
  ananyaTasks: Task[];
  /** where Coursework 2 (msc-cw2) currently sits for the whole class */
  cw2Week: number;
  added: LecturerDeadline[];
}

/** Counts for all 180 students (index 0 = Ananya). */
export function cohortCounts(input: CohortInput, exclude?: { week: number }): WeekCounts[][] {
  const ananya: WeekCounts[] = Array.from({ length: 12 }, (_, i) => {
    const w = i + 1;
    const t = input.ananyaTasks.filter((x) => x.week === w);
    return {
      d: t.filter((x) => x.type === 'deadline').length,
      e: t.filter((x) => x.type === 'exam').length,
      l: t.filter((x) => x.type === 'lab').length,
    };
  });
  const classmates = CLASSMATES.map((weeks) => {
    const copy = weeks.map((c) => ({ ...c }));
    if (input.cw2Week !== 7) {
      // Coursework 2 is one of every classmate's week-7 deadlines
      copy[6].d = Math.max(0, copy[6].d - 1);
      copy[input.cw2Week - 1].d += 1;
    }
    for (const a of input.added) copy[a.week - 1].d += 1;
    return copy;
  });
  const all = [ananya, ...classmates];
  if (exclude) {
    for (const s of all) s[exclude.week - 1].d = Math.max(0, s[exclude.week - 1].d - 1);
  }
  return all;
}

export interface WeekStat {
  week: number;
  avgLoad: number;
  pct3plus: number;
  crunchCount: number; // incl. Ananya
}

export function weekStats(all: WeekCounts[][], extraDeadlineWeek?: number): WeekStat[] {
  return Array.from({ length: 12 }, (_, i) => {
    const w = i + 1;
    let sum = 0;
    let three = 0;
    let crunch = 0;
    for (const s of all) {
      const c = s[i];
      const d = c.d + (extraDeadlineWeek === w ? 1 : 0);
      const p = loadPoints(d, c.e, c.l);
      sum += p;
      if (d >= 3) three++;
      if (p >= 9) crunch++;
    }
    return {
      week: w,
      avgLoad: Math.round((sum / COHORT_SIZE) * 10) / 10,
      pct3plus: Math.round((three / COHORT_SIZE) * 100),
      crunchCount: crunch,
    };
  });
}

/** Best week before and after `week` (within 3 weeks) for a new deadline. */
export function suggestWeeks(stats: WeekStat[], week: number): number[] {
  const pick = (cands: number[]) =>
    cands
      .filter((w) => w >= 1 && w <= 12)
      .map((w) => stats[w - 1])
      .sort((a, b) => a.pct3plus - b.pct3plus || a.avgLoad - b.avgLoad || Math.abs(a.week - week) - Math.abs(b.week - week))[0]?.week;
  const before = pick([week - 1, week - 2, week - 3]);
  const after = pick([week + 1, week + 2, week + 3]);
  return [before, after].filter((x): x is number => !!x);
}
