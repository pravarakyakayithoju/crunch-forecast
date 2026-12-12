import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ANANYA, ANANYA_MOOD_HISTORY, COUNSELLORS, DEFAULT_SIGNS, KABIR, KABIR_MOOD_HISTORY, SAMPLE_CASES,
  ananyaTasks, kabirTasks,
} from '../data/sample';
import type { HelpCase, Persona, StudentScreen, Task, View } from '../data/types';
import type { LecturerDeadline } from '../lib/cohort';
import { forecastTerm, moodSignal, nearTermRisk, nextCrunch, type WeekForecast } from '../lib/risk';

export type CaseId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export interface Booking {
  kind: 'skills' | 'peer' | 'dropin' | 'counsellor' | 'studygroup';
  label: string;
}

export interface State {
  view: View;
  persona: Persona;
  screen: StudentScreen;
  onboarded: boolean;
  consent: { calendar: boolean; mood: boolean; shareTutor: boolean };
  tasks: Task[];
  moods: Record<number, number>;
  currentWeek: number;
  signs: { signs: string; helps: string };
  extensions: string[]; // task ids with an extension request
  bookings: Booking[];
  cases: HelpCase[];
  cw2Week: number;
  lecturerAdded: LecturerDeadline[];
  notesSent: string[];
  night: boolean;
  reflection?: 'easier' | 'right' | 'harder';
  dismissed: string[];
  ignoredNudges: number;
  selectedWeek?: number;
  caption?: { id: CaseId; text: string };
  toast?: string;
  focusInbox?: boolean;
}

const fullHistory = (persona: Persona, upTo: number) => {
  const src = persona === 'kabir' ? KABIR_MOOD_HISTORY : ANANYA_MOOD_HISTORY;
  return Object.fromEntries(Object.entries(src).filter(([w]) => Number(w) <= upTo).map(([w, v]) => [Number(w), v]));
};

export function baseState(): State {
  return {
    view: 'home',
    persona: 'ananya',
    screen: 'onboarding',
    onboarded: false,
    consent: { calendar: true, mood: true, shareTutor: false },
    tasks: ananyaTasks(),
    moods: fullHistory('ananya', 4),
    currentWeek: 5,
    signs: { ...DEFAULT_SIGNS },
    extensions: [],
    bookings: [],
    cases: SAMPLE_CASES.map((c) => ({ ...c })),
    cw2Week: 7,
    lecturerAdded: [],
    notesSent: [],
    night: false,
    dismissed: [],
    ignoredNudges: 0,
  };
}

const actedTasks = () =>
  ananyaTasks().map((t) =>
    t.id === 'thm-report' ? { ...t, week: 5, movedBy: 'student' as const }
      : t.id === 'ele-report' ? { ...t, week: 6, movedBy: 'student' as const }
        : t.id === 'flm-a2' ? { ...t, week: 8, movedBy: 'extension' as const }
          : t,
  );

export const CASES: { id: CaseId; title: string; caption: string; steps?: string[] }[] = [
  { id: 'A', title: 'Ananya acts early', caption: 'Week 5. Ananya opts in, spots her week 7 crunch two weeks early, and plans her way down to amber.' , steps: ['Continue → Start my forecast', 'Point at the red week 7 card', 'Plan tab → Move earlier, twice', 'Tap Extension → Send request (week 7 turns amber)', 'Side panel: Fast-forward past week 7', 'Tap "Tell us" → Harder than forecast'] },
  { id: 'B', title: 'Mood drops in a crunch', caption: 'Week 6. Her mood fell last week. Pick "Okay" (3/5): a second drop in a row raises her risk, with the reason shown.' , steps: ['Tap "Okay"', 'Read "How this changes your forecast"', 'Save check-in → See my early signs', 'See support → Book a drop-in → pick a slot'] },
  { id: 'C', title: 'She asks for help', caption: 'The help inbox has nothing about Ananya. Staff see nothing until she taps "Get help" on her phone.' , steps: ['Point at "Nothing about Ananya"', 'Go to her phone → Start', '1 to 4 weeks → Sleep + Study → Next', 'Yes, I feel safe → Try Hindi sample → Next', 'Send → see what staff receive'] },
  { id: 'D', title: 'Crisis', caption: 'Week 7. Tap "Need help right now?" on the phone, or answer "No" to "Do you feel safe?" in Get help.' , steps: ['Tap "Need help right now?" at the top of the phone', 'Yes, please call me', 'See the urgent case staff receive'] },
  { id: 'E', title: 'Privacy choice', caption: 'Switch off the mood check and keep sharing off: the forecast still works on workload alone. Then delete everything.' , steps: ['Switch off "Weekly mood check"', 'Forecast tab: "workload only"', 'Me → Privacy & settings → Delete my data → Delete'] },
  { id: 'F', title: 'Student who never asks', caption: 'Week 6. Ananya ignored two nudges and her risk is still high. The nudge offers a call: one tap, still her choice.' , steps: ['Point at "Would you like someone to call you?"', 'Tap "Yes, call me" (or No thanks)'] },
  { id: 'G', title: 'Lecturer prevents a crisis', caption: 'Dr. Nair is about to set Coursework 2 in week 7. Pick week 7, see the clash, then move it to week 9.' , steps: ['Click W7: red clash alert', 'Click "Use week 9"', 'Set deadline for week 9: 73% → 23%', "See one student's forecast change"] },
  { id: 'H', title: 'Leader sees the pattern', caption: 'Leaders see only anonymous totals. Week 7 spikes for 2nd-year Engineering: send one note to spread deadlines.' , steps: ['Point at the red week 7 square', 'Point at "Hidden for privacy"', 'Recommend spreading deadlines → Send note'] },
  { id: 'I', title: 'Calm student', caption: "Kabir's term is light. The app stays green and quiet: light encouragement only, no nagging." , steps: ['Show the green "All calm ahead" card', 'Open Plan and Support: nothing nags'] },
];

export function caseState(id: CaseId): State {
  const s = baseState();
  const caption = { id, text: CASES.find((c) => c.id === id)!.caption };
  const on = { ...s, onboarded: true, view: 'student' as View, screen: 'forecast' as StudentScreen, caption };
  switch (id) {
    case 'A':
      return { ...s, view: 'student', screen: 'onboarding', caption };
    case 'B':
      return { ...on, currentWeek: 6, tasks: actedTasks(), extensions: ['flm-a2'], moods: { 1: 4, 2: 4, 3: 4, 4: 5, 5: 4 }, screen: 'mood' };
    case 'C':
      return { ...on, currentWeek: 6, moods: fullHistory('ananya', 6), view: 'leadership', focusInbox: true };
    case 'D':
      return { ...on, currentWeek: 7, moods: fullHistory('ananya', 7) };
    case 'E':
      return { ...on, currentWeek: 5, screen: 'settings' };
    case 'F':
      return { ...on, currentWeek: 6, moods: fullHistory('ananya', 6), ignoredNudges: 2, dismissed: ['n-thermo', 'n-skills', 'n-ext', 'n-group'] };
    case 'G':
      return { ...on, view: 'lecturer' };
    case 'H':
      return { ...on, view: 'leadership' };
    case 'I':
      return { ...on, persona: 'kabir', tasks: kabirTasks(), moods: fullHistory('kabir', 5), currentWeek: 5 };
  }
}

export function nowLabel(night: boolean, plusMinutes = 0) {
  const base = night ? 23 * 60 + 32 : 13 * 60 + 52;
  const t = (base + plusMinutes) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

interface Derived {
  student: typeof ANANYA;
  forecast: WeekForecast[];
  crunch?: WeekForecast;
  nearRisk: number;
  mood: ReturnType<typeof moodSignal>;
}

interface Ctx {
  s: State;
  d: Derived;
  set: (patch: Partial<State> | ((s: State) => Partial<State>)) => void;
  go: (screen: StudentScreen) => void;
  view: (v: View) => void;
  loadCase: (id: CaseId) => void;
  reset: () => void;
  toast: (msg: string) => void;
  moveTask: (id: string, week: number, by?: Task['movedBy']) => void;
  addCase: (c: Omit<HelpCase, 'id' | 'createdAt' | 'createdWeek' | 'student' | 'programme' | 'confirmed'>) => HelpCase;
  deleteData: () => void;
  dark: boolean;
  setDark: (v: boolean) => void;
  presenter: boolean;
  setPresenter: (v: boolean) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(baseState);
  const [dark, setDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  const [presenter, setPresenter] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => setS((p) => ({ ...p, toast: undefined })), 3800);
    return () => clearTimeout(t);
  }, [s.toast]);

  const set = useCallback<Ctx['set']>((patch) => {
    setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }));
  }, []);

  const d = useMemo<Derived>(() => {
    const student = s.persona === 'kabir' ? KABIR : ANANYA;
    const moodOn = s.consent.mood;
    const forecast = forecastTerm(s.tasks, moodOn ? s.moods : {}, s.currentWeek, moodOn);
    return {
      student,
      forecast,
      crunch: nextCrunch(forecast, s.currentWeek),
      nearRisk: nearTermRisk(forecast, s.currentWeek),
      mood: moodSignal(moodOn ? s.moods : {}, s.currentWeek),
    };
  }, [s.persona, s.tasks, s.moods, s.currentWeek, s.consent.mood]);

  const value = useMemo<Ctx>(() => {
    const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    return {
      s, d, set, dark, setDark, presenter, setPresenter,
      go: (screen) => set({ screen, selectedWeek: undefined }),
      view: (v) => {
        set((p) => ({ view: v, focusInbox: false, caption: ['story', 'trust', 'home'].includes(v) ? undefined : p.caption }));
        scrollTop();
      },
      loadCase: (id) => {
        setS(caseState(id));
        scrollTop();
      },
      reset: () => setS(baseState()),
      toast: (msg) => set({ toast: msg }),
      moveTask: (id, week, by = 'student') =>
        set((p) => ({
          tasks: p.tasks.map((t) => (t.id === id ? { ...t, week, movedBy: week === t.originalWeek ? undefined : by } : t)),
        })),
      addCase: (c) => {
        const created: HelpCase = {
          ...c,
          id: `C-${1100 + Math.floor(Math.random() * 800)}`,
          createdAt: `Today ${nowLabel(s.night)}`,
          createdWeek: s.currentWeek,
          student: d.student.name,
          programme: d.student.programme,
          confirmed: false,
          assignedTo: c.assignedTo ?? (c.kind !== 'help' ? COUNSELLORS[s.night ? 2 : 0].name : undefined),
        };
        set((p) => ({ cases: [created, ...p.cases] }));
        return created;
      },
      deleteData: () =>
        set((p) => ({
          screen: 'deleted',
          onboarded: false,
          moods: {},
          signs: { signs: '', helps: '' },
          bookings: [],
          extensions: [],
          dismissed: [],
          reflection: undefined,
          tasks: p.persona === 'kabir' ? kabirTasks() : ananyaTasks(),
          cases: p.cases.filter((c) => c.student !== (p.persona === 'kabir' ? KABIR.name : ANANYA.name)),
          consent: { calendar: false, mood: false, shareTutor: false },
        })),
    };
  }, [s, d, set, dark, presenter]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
