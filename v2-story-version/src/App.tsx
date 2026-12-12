import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { STEPS } from './data';
import { Sample } from './ui';
import Meet from './steps/Meet';
import SeeIt from './steps/SeeIt';
import FixIt from './steps/FixIt';
import Help from './steps/Help';
import Source from './steps/Source';
import Impact from './steps/Impact';

const SCREENS = [Meet, SeeIt, FixIt, Help, Source, Impact];

export default function App() {
  const [step, setStep] = useState(0);
  const go = (n: number) => setStep(Math.max(0, Math.min(STEPS.length - 1, n)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') setStep((s) => Math.min(STEPS.length - 1, s + 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);

  const Screen = SCREENS[step];
  const info = STEPS[step];

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-10 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-3">
          <h1 className="font-heading text-lg font-bold text-teal-800">Crunch Forecast</h1>
          <Sample text="Sample data · Ananya is fictional" />
        </div>
        <nav className="mx-auto grid max-w-6xl grid-cols-6 gap-1 px-4 py-3" aria-label="Story steps">
          {STEPS.map((s, i) => (
            <button key={s.title} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined} className="text-left">
              <div className={`h-1.5 rounded-full ${i <= step ? 'bg-teal-600' : 'bg-sand-200'}`} />
              <div className={`mt-1 flex items-center gap-1 text-xs ${i === step ? 'font-semibold text-teal-800' : 'text-ink-soft'}`}>
                <span className="shrink-0">{i + 1}</span>
                <span className="hidden truncate sm:inline">{s.title}</span>
              </div>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <p className="text-sm font-semibold text-teal-700">Step {step + 1} of 6</p>
          <h2 className="mb-5 text-3xl font-bold">{info.title}</h2>
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <section aria-label="Working screen">
              <Screen />
            </section>
            <aside className="card h-fit space-y-4 p-5" aria-label="Explainer">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${info.innovation ? 'bg-calm-soft text-calm-ink' : 'bg-sand-200 text-sand-800'}`}>
                {info.innovation ? `Innovation ${info.innovation}` : info.tag}
              </span>
              <Block title="What’s happening" text={info.happening} />
              <Block title={info.innovation ? 'Why it’s new' : 'Why it matters'} text={info.whyNew} />
              <Block title="Without it" text={info.without} tone="text-crunch-ink" />
            </aside>
          </div>
        </motion.div>
      </main>

      <footer className="sticky bottom-0 border-t border-sand-200 bg-sand-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button className="btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>← Back</button>
          <span className="hidden text-xs text-ink-soft sm:inline">Tip: use the ← → arrow keys</span>
          <button className="btn-primary" onClick={() => go(step + 1)} disabled={step === STEPS.length - 1}>Next →</button>
        </div>
      </footer>
    </MotionConfig>
  );
}

function Block({ title, text, tone = 'text-ink' }: { title: string; text: string; tone?: string }) {
  return (
    <div>
      <h3 className="label-sm">{title}</h3>
      <p className={`mt-1 ${tone}`}>{text}</p>
    </div>
  );
}
