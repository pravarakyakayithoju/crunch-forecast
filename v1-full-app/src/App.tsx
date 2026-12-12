import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ROLES, RoleBanner } from './components/Role';
import { Icon, type IconName } from './components/ui';
import type { View } from './data/types';
import { CASES, StoreProvider, useStore } from './state/store';
import { Lecturer } from './views/Lecturer';
import { Leadership } from './views/Leadership';
import { Home, Story, Trust } from './views/Pages';
import { StudentApp } from './views/student/StudentApp';

const VIEWS: { v: View; label: string; icon: IconName }[] = [
  { v: 'student', label: 'Student app', icon: 'phone' },
  { v: 'lecturer', label: 'Lecturer', icon: 'calendar' },
  { v: 'leadership', label: 'Leadership', icon: 'users' },
  { v: 'trust', label: 'Trust & privacy', icon: 'shield' },
  { v: 'story', label: 'Story', icon: 'book' },
];

function TopBar() {
  const { s, view, dark, setDark, presenter, setPresenter } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-teal-900/10 bg-sand-100/90 backdrop-blur dark:border-white/10 dark:bg-night-900/90">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
        <button onClick={() => view('home')} className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl pr-2" aria-label="Crunch Forecast home">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="hidden font-heading text-xl font-bold sm:inline">Crunch Forecast</span>
        </button>
        <nav aria-label="Views" className="no-scrollbar -mx-1 flex flex-1 gap-1 overflow-x-auto px-1">
          {VIEWS.map(({ v, label, icon }) => (
            <button
              key={v}
              onClick={() => view(v)}
              aria-current={s.view === v ? 'page' : undefined}
              className={`flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[15px] font-semibold transition-colors ${s.view === v ? (ROLES[v]?.tab ?? 'bg-ink text-white dark:bg-sand-100 dark:text-ink') : 'text-ink-soft hover:bg-white dark:text-sand-200 dark:hover:bg-night-700'}`}
            >
              {ROLES[v] && <span className={`h-2.5 w-2.5 rounded-full ${s.view === v ? 'bg-white' : ROLES[v]!.dot}`} aria-hidden />}
              {!ROLES[v] && <Icon name={icon} className="h-4 w-4" />}
              {label}
            </button>
          ))}
        </nav>
        <button onClick={() => setDark(!dark)} className="btn-ghost shrink-0 px-3" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <Icon name={dark ? 'sun' : 'moon'} />
        </button>
        <button
          onClick={() => setPresenter(!presenter)}
          aria-pressed={presenter}
          className={`btn shrink-0 px-3 ${presenter ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'bg-white text-teal-800 ring-1 ring-teal-700/20 dark:bg-night-800 dark:text-teal-100'}`}
        >
          <Icon name="present" /> <span className="hidden md:inline">Presenter</span>
        </button>
      </div>
    </header>
  );
}

function PresenterPanel() {
  const { s, presenter, setPresenter, loadCase, reset } = useStore();
  return (
    <AnimatePresence>
      {presenter && (
        <motion.aside
          initial={{ x: 380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 380, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          aria-label="Presenter mode"
          className="fixed bottom-3 right-3 top-[68px] z-50 flex w-[min(360px,calc(100vw-24px))] flex-col rounded-2xl bg-white shadow-phone ring-1 ring-teal-900/10 dark:bg-night-800 dark:ring-white/10"
        >
          <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3 dark:border-night-600">
            <div>
              <p className="font-heading text-lg font-semibold">Presenter mode</p>
              <p className="text-sm muted">Each case resets the demo and jumps to its start.</p>
            </div>
            <button className="btn-ghost px-2" onClick={() => setPresenter(false)} aria-label="Close presenter mode">
              <Icon name="x" />
            </button>
          </div>
          <ol className="flex-1 space-y-1.5 overflow-y-auto p-3">
            {CASES.map((c) => {
              const active = s.caption?.id === c.id;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => loadCase(c.id)}
                    className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-colors ${active ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'hover:bg-sand-100 dark:hover:bg-night-700'}`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-heading font-bold ${active ? 'bg-white/20' : 'bg-teal-50 text-teal-800 dark:bg-teal-900/60 dark:text-teal-100'}`}>{c.id}</span>
                    <span>
                      <span className="block font-semibold leading-tight">{c.title}</span>
                      <span className={`block text-sm leading-snug ${active ? 'opacity-90' : 'muted'}`}>{c.caption}</span>
                    </span>
                  </button>
                  {active && c.steps && (
                    <ol className="mx-2 mb-1 mt-1 space-y-1 rounded-xl bg-sand-50 p-3 text-[15px] dark:bg-night-700">
                      <li className="text-xs font-bold uppercase tracking-wider muted">Click in this order</li>
                      {c.steps.map((st, i) => (
                        <li key={st} className="flex gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white dark:bg-teal-300 dark:text-teal-950">{i + 1}</span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="border-t border-sand-200 p-3 dark:border-night-600">
            <button className="btn-soft w-full" onClick={reset}>Reset everything</button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Caption() {
  const { s, set } = useStore();
  return (
    <AnimatePresence>
      {s.caption && (
        <motion.div
          key={s.caption.id}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          role="status"
          className="fixed inset-x-0 bottom-4 z-[45] mx-auto flex w-[min(860px,calc(100vw-24px))] items-center gap-3 rounded-2xl bg-teal-900 px-4 py-3 text-white shadow-phone"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 font-heading text-xl font-bold">{s.caption.id}</span>
          <p className="flex-1 text-[17px] font-medium leading-snug">{s.caption.text}</p>
          <button className="btn shrink-0 px-2 text-white hover:bg-white/10" onClick={() => set({ caption: undefined })} aria-label="Hide caption">
            <Icon name="x" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Toast() {
  const { s } = useStore();
  return (
    <AnimatePresence>
      {s.toast && (
        <motion.div
          key={s.toast}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 top-[72px] z-[80] mx-auto flex w-fit max-w-[calc(100vw-24px)] items-center gap-2 rounded-xl bg-ink px-4 py-3 text-[15px] font-semibold text-white shadow-phone dark:bg-sand-50 dark:text-ink"
        >
          <Icon name="check" className="h-5 w-5 text-[#7fd1a4] dark:text-calm" /> {s.toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Main() {
  const { s } = useStore();
  return (
    <main id="main" className={s.caption ? 'pb-28' : 'pb-8'}>
      <RoleBanner view={s.view} />
      <motion.div key={s.view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {s.view === 'home' && <Home />}
          {s.view === 'student' && <StudentApp />}
          {s.view === 'lecturer' && <Lecturer />}
          {s.view === 'leadership' && <Leadership />}
          {s.view === 'trust' && <Trust />}
          {s.view === 'story' && <Story />}
      </motion.div>
    </main>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[90] focus:rounded-xl focus:bg-white focus:p-3">
          Skip to content
        </a>
        <TopBar />
        <Main />
        <PresenterPanel />
        <Caption />
        <Toast />
      </StoreProvider>
    </MotionConfig>
  );
}
