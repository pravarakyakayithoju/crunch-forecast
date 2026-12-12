import { CURRENT_WEEK, MIN_GROUP, PROGRAMMES, type ClassDeadline } from '../../data';
import { classPct3, weekList } from '../../logic';

/** Programme × week heatmap (% with 3+ deadlines). Mech Eng Y2 is live from Dr. Iyer's class. */
export const heatRows = (dl: ClassDeadline[]) =>
  PROGRAMMES.map((p) => ({
    ...p,
    hidden: p.size < MIN_GROUP,
    pct: p.pct ?? weekList.map((w) => classPct3(dl, w)),
  }));

const SCHOOL: Record<string, string> = {
  'Mech Eng': 'School of Mechanical Engineering', 'Electrical Eng': 'School of Electrical Engineering', 'Civil Eng': 'School of Civil Engineering',
  'Computer Science': 'School of Computing', Business: 'Business School', Pharmacy: 'School of Pharmacy', Physics: 'School of Physics',
};
export const schoolOf = (name: string) => SCHOOL[Object.keys(SCHOOL).find((k) => name.startsWith(k)) ?? ''] ?? 'the department';

/** Forward-looking recommendations: the peak week ahead for each visible programme at 40%+. */
export function recommendations(dl: ClassDeadline[]) {
  return heatRows(dl)
    .filter((r) => !r.hidden)
    .map((r) => {
      const weeks = weekList.filter((w) => w >= CURRENT_WEEK);
      const peak = weeks.reduce((b, w) => (r.pct[w - 1] > r.pct[b - 1] ? w : b), weeks[0]);
      return { key: `${r.name}-${peak}`, programme: r.name, size: r.size, week: peak, pct: r.pct[peak - 1] };
    })
    .filter((x) => x.pct >= 40)
    .sort((a, b) => a.week - b.week || b.pct - a.pct);
}
