// Synthetic cohort: 180 2nd-year Engineering students (index 0 = Ananya, computed from her own calendar).
// Generated deterministically so every demo run shows the same numbers.

export interface WeekCounts {
  d: number; // deadlines
  e: number; // exams
  l: number; // labs / presentations
}

export const COHORT_SIZE = 180;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// base deadlines / exams per week for the core curriculum (week 7 handled separately)
const BASE: Record<number, [d: number, e: number]> = {
  1: [0, 0], 2: [1, 0], 3: [1, 0], 4: [2, 0], 5: [0, 0], 6: [1, 0],
  8: [1, 0], 9: [0, 0], 10: [2, 0], 11: [1, 0], 12: [1, 1],
};

/** Returns counts for the 179 classmates (Ananya is added separately from her real calendar). */
export function generateClassmates(): WeekCounts[][] {
  const rng = mulberry32(20260711);
  const students: WeekCounts[][] = [];
  for (let s = 0; s < COHORT_SIZE - 1; s++) {
    const weeks: WeekCounts[] = [];
    for (let w = 1; w <= 12; w++) {
      if (w === 7) {
        if (s < 41) {
          // crunch bucket: 4 deadlines + 1-2 exams
          weeks.push({ d: 4, e: rng() < 0.6 ? 2 : 1, l: rng() < 0.5 ? 1 : 0 });
        } else if (s < 130) {
          // 3 deadlines, no exam (busy)
          weeks.push({ d: 3, e: 0, l: Math.floor(rng() * 3) });
        } else {
          weeks.push({ d: rng() < 0.5 ? 1 : 2, e: 0, l: rng() < 0.5 ? 1 : 0 });
        }
        continue;
      }
      const [bd, be] = BASE[w];
      const r = rng();
      let d = bd;
      if (r < 0.18) d = Math.max(0, bd - 1);
      else if (r > 0.86) d = bd + 1;
      if (w === 5 || w === 9) d = Math.min(d, 1);
      weeks.push({ d, e: be, l: rng() < 0.75 ? 1 : 0 });
    }
    students.push(weeks);
  }
  return students;
}

export const CLASSMATES = generateClassmates();

/** Other programmes for the leadership heatmap: average load points per student per week. */
export const OTHER_PROGRAMMES: { name: string; size: number; loads: number[] }[] = [
  { name: '1st-year Engineering', size: 210, loads: [1.2, 2.1, 2.6, 3.4, 2.8, 3.6, 4.4, 3.9, 3.1, 4.2, 3.3, 5.6] },
  { name: '2nd-year Computer Science', size: 150, loads: [1.0, 2.4, 3.0, 3.1, 3.8, 4.6, 4.1, 3.2, 4.9, 3.5, 3.6, 5.9] },
  { name: '1st-year Business', size: 240, loads: [0.8, 1.6, 2.2, 2.9, 2.4, 3.0, 3.6, 2.7, 2.6, 3.4, 3.2, 4.8] },
  { name: '2nd-year Nursing', size: 95, loads: [1.5, 2.2, 2.4, 3.6, 4.1, 3.3, 2.9, 4.5, 3.2, 3.0, 4.0, 5.1] },
  { name: '3rd-year Law', size: 120, loads: [1.1, 1.9, 2.8, 3.3, 3.0, 4.0, 3.4, 3.1, 4.2, 4.6, 3.8, 6.1] },
  { name: 'MSc Astrophysics', size: 7, loads: [2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 4, 6] },
];

export const MIN_GROUP = 10;
