import { useState } from 'react';
import { Phone } from '../ui';

const QUESTIONS = [
  { q: 'What’s weighing on you most?', options: ['Exams and deadlines', 'Feeling overwhelmed', 'Something else'] },
  { q: 'How much is it affecting your sleep or daily life?', options: ['A little', 'A lot'] },
  { q: 'Are you safe right now?', options: ['Yes, I’m safe', 'No, I’m not safe'] },
];

const SHARE = [
  { id: 'forecast', label: 'My week-7 forecast', text: 'Week 7: 4 deadlines + 2 exams (Crunch)' },
  { id: 'answers', label: 'My answers', text: '' },
  { id: 'mood', label: 'My mood trend', text: 'Mood check-ins falling for 2 weeks' },
];

export default function Help() {
  const [stage, setStage] = useState(0); // 0 home, 1-3 questions, 4 route + share, 5 sent, 9 crisis
  const [answers, setAnswers] = useState<string[]>([]);
  const [share, setShare] = useState<string[]>(['forecast', 'answers']);

  const answer = (a: string) => {
    const next = [...answers.slice(0, stage - 1), a];
    setAnswers(next);
    setStage(stage === 3 && a.startsWith('No') ? 9 : stage + 1);
  };
  const reset = () => { setStage(0); setAnswers([]); setShare(['forecast', 'answers']); };

  const routes: [string, string][] = [];
  if (answers[0] === 'Exams and deadlines' || answers[0] === 'Something else') routes.push(['Academic Skills Centre', 'Exams and deadlines came up']);
  if (answers[0] === 'Feeling overwhelmed' || answers[1] === 'A lot') routes.push(['Counselling Service', 'It’s affecting daily life']);
  if (!routes.length) routes.push(['Counselling Service', 'A first chat to see what fits']);
  const shareText = (id: string) => (id === 'answers' ? `“${answers[0]}”, affecting life ${answers[1]?.toLowerCase()}` : SHARE.find((s) => s.id === id)!.text);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Phone>
        {stage === 0 && (
          <div className="flex h-full flex-col gap-3">
            <p className="font-heading text-lg font-semibold">Hi Ananya</p>
            <p className="text-sm text-ink-soft">Week 7 still looks heavy. If it feels like too much, you can talk to someone.</p>
            <button className="btn-primary mt-4" onClick={() => setStage(1)}>Get help</button>
            <p className="text-xs text-ink-soft">3 quick questions. Nothing is sent until you choose.</p>
          </div>
        )}
        {stage >= 1 && stage <= 3 && (
          <div>
            <p className="text-xs text-ink-soft">Question {stage} of 3</p>
            <p className="mt-1 font-heading text-lg font-semibold">{QUESTIONS[stage - 1].q}</p>
            <div className="mt-3 space-y-2">
              {QUESTIONS[stage - 1].options.map((o) => (
                <button key={o} className="btn-soft w-full justify-start" onClick={() => answer(o)}>{o}</button>
              ))}
            </div>
          </div>
        )}
        {stage === 4 && (
          <div className="space-y-3">
            <p className="font-heading text-lg font-semibold">We suggest</p>
            {routes.map(([to, why]) => (
              <div key={to} className="rounded-xl bg-teal-50 p-3 text-sm ring-1 ring-teal-200">
                <p className="font-semibold">{to}</p><p className="text-ink-soft">Because: {why}</p>
              </div>
            ))}
            <p className="label-sm">You choose what to share</p>
            {SHARE.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={share.includes(s.id)} onChange={() => setShare((x) => (x.includes(s.id) ? x.filter((y) => y !== s.id) : [...x, s.id]))} />
                {s.label}
              </label>
            ))}
            <button className="btn-primary w-full" onClick={() => setStage(5)}>Send to {routes.length} service{routes.length > 1 ? 's' : ''}</button>
          </div>
        )}
        {stage === 5 && (
          <div className="space-y-2 text-sm">
            <p className="font-heading text-lg font-semibold">Sent ✓</p>
            <p>A counsellor will reply within 2 working days. You can withdraw this anytime.</p>
            <button className="btn-ghost" onClick={reset}>Start again</button>
          </div>
        )}
        {stage === 9 && (
          <div className="space-y-3 rounded-xl bg-crunch-soft p-4">
            <p className="font-heading text-lg font-semibold text-crunch-ink">Please call someone now</p>
            <a className="btn-coral w-full" href="tel:112">Emergency: 112</a>
            <a className="btn-coral w-full" href="tel:14416">Tele-MANAS (24/7, free): 14416</a>
            <button className="btn-ghost" onClick={reset}>Back</button>
          </div>
        )}
      </Phone>

      <div className="card h-fit overflow-hidden">
        <div className="bg-blue-800 px-4 py-2 text-sm font-semibold text-white">Staff inbox · Student Support</div>
        {stage !== 5 ? (
          <div className="p-6 text-center">
            <p className="text-3xl">📭</p>
            <p className="mt-2 font-semibold">No cases</p>
            <p className="text-sm text-ink-soft">Staff see nothing until she asks.</p>
          </div>
        ) : (
          <div className="space-y-2 p-4 text-sm">
            <p className="font-semibold">Ananya R. · 2nd-year Mech Eng <span className="text-xs text-ink-soft">(sample)</span></p>
            <p><b>Routed to:</b> {routes.map((r) => r[0]).join(' + ')}</p>
            <p className="label-sm pt-1">She chose to share</p>
            <ul className="list-disc space-y-1 pl-5">
              {SHARE.filter((s) => share.includes(s.id)).map((s) => <li key={s.id}>{shareText(s.id)}</li>)}
              {share.length === 0 && <li>Only her request for contact</li>}
            </ul>
            <p className="text-xs text-ink-soft">Not shared: {SHARE.filter((s) => !share.includes(s.id)).map((s) => s.label.replace('My ', '')).join(', ') || 'nothing held back'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
