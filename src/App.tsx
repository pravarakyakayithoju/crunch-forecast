import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  BarChart3, BellRing, CalendarPlus, CalendarRange, ClipboardList, GraduationCap, HeartHandshake, Home as HomeIcon,
  Inbox, LayoutDashboard, ListChecks, Moon, RotateCcw, Send, Settings as SettingsIcon, ShieldCheck, Sun, TrendingUp, type LucideIcon,
} from 'lucide-react';
import { ADMIN, FACULTY, STUDENT, type Role } from './data';
import { useStore } from './store';
import { navigate, useHashRoute } from './hooks';
import Bell from './components/Bell';
import NeedHelp from './components/NeedHelp';
import Home from './pages/student/Home';
import Forecast from './pages/student/Forecast';
import Tasks from './pages/student/Tasks';
import Requests from './pages/student/Requests';
import Settings from './pages/student/Settings';
import FacultyOverview from './pages/faculty/Overview';
import FacultyAlerts from './pages/faculty/Alerts';
import FacultyInbox from './pages/faculty/Inbox';
import FacultyPlanner from './pages/faculty/Planner';
import AdminRequests from './pages/admin/Requests';
import AdminAnalytics from './pages/admin/Analytics';
import AdminPlanning from './pages/admin/Planning';
import { UrgentQueue } from './pages/admin/Urgent';

type NavItem = { page: string; label: string; icon: LucideIcon; el: () => JSX.Element };
const NAV: Record<Role, NavItem[]> = {
  student: [
    { page: '', label: 'Home', icon: HomeIcon, el: Home },
    { page: 'forecast', label: 'Forecast', icon: CalendarRange, el: Forecast },
    { page: 'tasks', label: 'Tasks & plan', icon: ListChecks, el: Tasks },
    { page: 'requests', label: 'Requests', icon: Send, el: Requests },
    { page: 'settings', label: 'Settings & privacy', icon: SettingsIcon, el: Settings },
  ],
  faculty: [
    { page: '', label: 'Overview', icon: LayoutDashboard, el: FacultyOverview },
    { page: 'alerts', label: 'Class alerts', icon: BellRing, el: FacultyAlerts },
    { page: 'inbox', label: 'Student requests', icon: Inbox, el: FacultyInbox },
    { page: 'planner', label: 'Deadline planner', icon: CalendarPlus, el: FacultyPlanner },
  ],
  admin: [
    { page: '', label: 'Support requests', icon: ClipboardList, el: AdminRequests },
    { page: 'analytics', label: 'Analytics', icon: BarChart3, el: AdminAnalytics },
    { page: 'planning', label: 'Planning', icon: TrendingUp, el: AdminPlanning },
  ],
};
const ROLES: { role: Role; label: string; short: string; icon: LucideIcon; person: { name: string; role?: string; programme?: string } }[] = [
  { role: 'student', label: 'Student', short: 'Student', icon: GraduationCap, person: STUDENT },
  { role: 'faculty', label: 'Faculty', short: 'Faculty', icon: ClipboardList, person: FACULTY },
  { role: 'admin', label: 'Wellbeing Admin', short: 'Admin', icon: HeartHandshake, person: ADMIN },
];

export default function App() {
  const { role, page } = useHashRoute();
  const dark = useStore((s) => s.dark);
  const nav = NAV[role];
  const current = nav.find((n) => n.page === page) ?? nav[0];
  const Page = current.el;
  const persona = ROLES.find((r) => r.role === role)!;

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [role, page]);

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="aurora pointer-events-none fixed inset-0 -z-10" />
      <Sidebar role={role} nav={nav} current={current} persona={persona} />
      <div className="lg:pl-[284px]">
        <TopBar role={role} current={current} persona={persona} />
        <main className="mx-auto min-w-0 max-w-content px-4 pb-28 pt-4 sm:px-8 lg:pt-6">
          <nav aria-label={`${persona.label} navigation`} className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:hidden">
            {nav.map((n) => <NavLink key={n.page} item={n} role={role} active={n === current} compact />)}
          </nav>
          {role === 'admin' && <UrgentQueue />}
          <motion.div key={`${role}/${current.page}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <Page />
          </motion.div>
          <p className="mt-12 border-t border-line/70 pt-5 text-xs text-muted">
            Header photo: University College lawn, University of Toronto, by Ken Eckert,{' '}
            <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
            {' '}(Wikimedia Commons). Used as a generic campus scene; the university in this demo is fictional.
          </p>
        </main>
      </div>
      {role === 'student' && <NeedHelp />}
      <Toast />
    </MotionConfig>
  );
}

type Persona = (typeof ROLES)[number];
const initials = (name: string) => name.replace(/^(Dr\.|Prof\.)\s*/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** Floating dark navigation panel (desktop). */
function Sidebar({ role, nav, current, persona }: { role: Role; nav: NavItem[]; current: NavItem; persona: Persona }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[284px] p-3 lg:block">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-night p-4 text-white shadow-pop">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-[#4F46E5] opacity-40 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-[#C026D3] opacity-25 blur-3xl" />
        <a href="#/student" className="relative flex items-center gap-3 px-2 pt-1" aria-label="Crunch Forecast home">
          <Logo />
          <span className="leading-tight">
            <span className="block font-display text-[19px] font-extrabold">Crunch Forecast</span>
            <span className="block text-xs text-white/50">Term wellbeing radar</span>
          </span>
        </a>

        <div className="relative mt-6 grid grid-cols-3 gap-1 rounded-2xl bg-white/[.06] p-1 ring-1 ring-white/10" role="tablist" aria-label="Switch role">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const on = r.role === role;
            return (
              <button key={r.role} role="tab" aria-selected={on} onClick={() => navigate(`#/${r.role}`)} title={`${r.label}: ${r.person.name}`}
                className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11.5px] font-bold transition-colors ${on ? 'text-night' : 'text-white/60 hover:text-white'}`}>
                {on && <motion.span layoutId="role-pill" className="absolute inset-0 rounded-xl bg-white shadow-lg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <Icon size={17} aria-hidden className="relative" /><span className="relative">{r.short}</span>
              </button>
            );
          })}
        </div>

        <p className="relative mb-2 mt-7 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">{persona.label}</p>
        <nav aria-label={`${persona.label} navigation`} className="relative space-y-1">
          {nav.map((n) => <NavLink key={n.page} item={n} role={role} active={n === current} />)}
        </nav>

        <div className="relative mt-auto rounded-2xl bg-white/[.06] p-3.5 ring-1 ring-white/10">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#C026D3] text-sm font-bold">{initials(persona.person.name)}</span>
            <span className="min-w-0">
              <span className="block truncate font-bold">{persona.person.name}</span>
              <span className="block truncate text-xs text-white/55">{persona.person.role ?? persona.person.programme}</span>
            </span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-white/45"><ShieldCheck size={12} aria-hidden />Fictional persona · sample data</p>
        </div>
      </div>
    </aside>
  );
}

function NavLink({ item, role, active, compact }: { item: NavItem; role: Role; active: boolean; compact?: boolean }) {
  const Icon = item.icon;
  const href = `#/${role}${item.page ? `/${item.page}` : ''}`;
  if (compact) return (
    <a href={href} aria-current={active ? 'page' : undefined}
      className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-all ${active ? 'bg-gradient-to-r from-pine to-pine-2 text-on-pine shadow-glow' : 'border border-line bg-surface/80 text-ink hover:bg-pine-soft'}`}>
      <Icon size={16} aria-hidden />{item.label}
    </a>
  );
  return (
    <a href={href} aria-current={active ? 'page' : undefined}
      className={`group relative flex min-h-[46px] items-center gap-3 rounded-xl px-3 font-medium transition-colors ${active ? 'text-white' : 'text-white/60 hover:bg-white/[.05] hover:text-white'}`}>
      {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/[.14] to-white/[.04] ring-1 ring-white/15" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      {active && <span className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[#818CF8] to-[#E879F9]" aria-hidden />}
      <Icon size={18} aria-hidden className="relative" /><span className="relative">{item.label}</span>
    </a>
  );
}

function TopBar({ role, current, persona }: { role: Role; current: NavItem; persona: Persona }) {
  const { dark, toggleDark, reset } = useStore();
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-paper/70 backdrop-blur-xl lg:border-transparent lg:bg-transparent lg:backdrop-blur-none">
      <div className="mx-auto flex h-[68px] max-w-content items-center gap-1.5 px-3 sm:gap-2 sm:px-8 lg:h-[76px]">
        <a href="#/student" className="flex items-center gap-2.5 lg:hidden" aria-label="Crunch Forecast home">
          <Logo />
          <span className="hidden font-display text-lg font-extrabold sm:inline">Crunch Forecast</span>
        </a>
        <div className="hidden min-w-0 lg:block">
          <p className="label">{persona.label}</p>
          <p className="truncate font-display text-lg font-bold">{current.label}</p>
        </div>
        <div className="mx-auto flex rounded-2xl border border-line bg-surface/80 p-1 lg:hidden" role="tablist" aria-label="Switch role">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const on = r.role === role;
            return (
              <button key={r.role} role="tab" aria-selected={on} onClick={() => navigate(`#/${r.role}`)} title={r.person.name}
                className={`flex min-h-[38px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium transition-colors sm:px-3.5 ${on ? 'bg-gradient-to-r from-pine to-pine-2 text-on-pine' : 'text-muted hover:text-ink'}`}>
                <Icon size={16} aria-hidden /><span className="hidden sm:inline">{r.short}</span><span className="sr-only sm:hidden">{r.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface/80 p-1 shadow-card backdrop-blur lg:ml-auto">
          <Bell role={role} />
          <button className="btn-ghost w-10 px-0" onClick={toggleDark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          <button className="btn-ghost btn-sm hidden sm:inline-flex" onClick={reset}><RotateCcw size={15} />Reset demo</button>
          <button className="btn-ghost w-10 px-0 sm:hidden" onClick={reset} aria-label="Reset demo"><RotateCcw size={18} /></button>
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="38" height="38" viewBox="0 0 34 34" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6366F1" /><stop offset="1" stopColor="#A21CAF" /></linearGradient>
      </defs>
      <rect width="34" height="34" rx="11" fill="url(#logo-bg)" />
      <rect x="7" y="18" width="4" height="9" rx="2" fill="#6EE7B7" />
      <rect x="15" y="9" width="4" height="18" rx="2" fill="#FF8A7A" />
      <rect x="23" y="14" width="4" height="13" rx="2" fill="#FCD34D" />
    </svg>
  );
}

function Toast() {
  const toast = useStore((s) => s.toast);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => useStore.setState({ toast: null }), 3800);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4 lg:pl-[284px]" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
            className="flex max-w-md items-center gap-3 rounded-2xl bg-night/95 px-5 py-3 text-[15px] font-medium text-white shadow-pop ring-1 ring-white/10 backdrop-blur">
            <span className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-[#818CF8] to-[#E879F9]" aria-hidden />
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
