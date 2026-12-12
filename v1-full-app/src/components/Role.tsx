import type { View } from '../data/types';
import { Icon, type IconName } from './ui';

/** Each role has its own colour so the audience always knows whose screen they're looking at. */
export const ROLES: Partial<Record<View, {
  label: string; icon: IconName; who: string; sees: string; never: string;
  banner: string; tab: string; dot: string;
}>> = {
  student: {
    label: 'Student app', icon: 'phone', who: 'Ananya, 2nd-year Engineering student',
    sees: 'Her own term forecast, first. Private to her.', never: 'Nothing is sent to staff unless she taps "Get help"',
    banner: 'bg-teal-700 text-white dark:bg-teal-800', tab: 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950', dot: 'bg-teal-600',
  },
  lecturer: {
    label: 'Lecturer', icon: 'calendar', who: 'Dr. Kavya Nair, Materials Science lecturer',
    sees: 'Anonymous class totals: how busy each week is', never: 'Any student name, mood or forecast',
    banner: 'bg-violet-700 text-white dark:bg-violet-800', tab: 'bg-violet-700 text-white dark:bg-violet-300 dark:text-violet-950', dot: 'bg-violet-600',
  },
  leadership: {
    label: 'Leadership', icon: 'users', who: 'Head of Student Wellbeing and support staff',
    sees: 'Anonymous patterns + help requests students chose to send', never: 'Anyone who has not asked for help; groups under 10',
    banner: 'bg-blue-800 text-white dark:bg-blue-900', tab: 'bg-blue-800 text-white dark:bg-blue-300 dark:text-blue-950', dot: 'bg-blue-700',
  },
};

export function RoleBanner({ view }: { view: View }) {
  const r = ROLES[view];
  if (!r) return null;
  return (
    <div className={`${r.banner}`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <span className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Icon name={r.icon} /></span>
          <span>
            <span className="block text-xs font-semibold uppercase tracking-wider opacity-80">You are looking at</span>
            <span className="block font-heading text-lg font-bold leading-tight">{r.label} view</span>
          </span>
        </span>
        <span className="text-[15px]"><span className="opacity-80">Who:</span> <strong>{r.who}</strong></span>
        <span className="flex items-center gap-1.5 text-[15px]"><Icon name="eye" className="h-4 w-4" /> Sees: {r.sees}</span>
        <span className="flex items-center gap-1.5 text-[15px]"><Icon name="eyeOff" className="h-4 w-4" /> Never: {r.never}</span>
      </div>
    </div>
  );
}
