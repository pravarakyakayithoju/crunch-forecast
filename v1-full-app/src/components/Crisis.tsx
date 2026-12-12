import { useStore } from '../state/store';
import { Icon } from './ui';

export function CrisisLines({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid gap-2 ${compact ? 'grid-cols-2' : ''}`}>
      <a
        href="tel:112"
        className="flex min-h-[48px] items-center gap-3 rounded-xl bg-white px-3 py-2 font-semibold text-crunch-ink ring-1 ring-crunch/30 hover:bg-crunch-soft dark:bg-night-800 dark:text-[#ffb7a6]"
      >
        <Icon name="phone" />
        <span className="leading-tight">
          <span className="block text-lg">112</span>
          <span className="block text-xs font-medium">Emergency services</span>
        </span>
      </a>
      <a
        href="tel:14416"
        className="flex min-h-[48px] items-center gap-3 rounded-xl bg-white px-3 py-2 font-semibold text-teal-800 ring-1 ring-teal-600/30 hover:bg-teal-50 dark:bg-night-800 dark:text-teal-100"
      >
        <Icon name="phone" />
        <span className="leading-tight">
          <span className="block text-lg">14416</span>
          <span className="block text-xs font-medium">Tele-MANAS, free 24/7</span>
        </span>
      </a>
    </div>
  );
}

/** Shown at the top of every student screen. */
export function CrisisBar() {
  const { s, go } = useStore();
  if (s.screen === 'crisis') return null;
  if (s.night) {
    return (
      <div className="border-b border-teal-900/10 bg-teal-50 px-4 py-3 dark:border-white/10 dark:bg-teal-950">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-900 dark:text-teal-100">
          <Icon name="moon" className="h-4 w-4" /> It's late. These lines are open right now, 24/7:
        </p>
        <CrisisLines compact />
        <button onClick={() => go('crisis')} className="mt-2 min-h-[44px] w-full text-left text-sm font-semibold text-teal-800 underline underline-offset-4 dark:text-teal-200">
          Need help right now? Get a call from the duty counsellor
        </button>
      </div>
    );
  }
  return (
    <button
      onClick={() => go('crisis')}
      className="flex min-h-[44px] w-full items-center justify-between gap-2 border-b border-crunch/20 bg-crunch-soft/70 px-4 py-2 text-left text-[15px] font-semibold text-crunch-ink hover:bg-crunch-soft dark:bg-crunch/20 dark:text-[#ffc4b6]"
    >
      <span className="flex items-center gap-2">
        <Icon name="heart" className="h-4 w-4" /> Need help right now?
      </span>
      <span className="text-sm font-medium">112 · Tele-MANAS 14416 →</span>
    </button>
  );
}
