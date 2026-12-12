import { motion } from 'framer-motion';
import { useState } from 'react';
import { Chip, Icon, Modal, RiskChip } from '../../components/ui';
import { RISK_NAMES } from '../../lib/risk';
import { useStore } from '../../state/store';
import { ScreenHeader } from './shared';

const STEPS = [
  { key: 'toolkit', title: 'Self-help toolkit', body: 'Plan-a-week template, 25-minute focus timer, sleep tips, a 4-minute breathing audio.', icon: 'book' as const, cta: 'Open toolkit' },
  { key: 'peer', title: 'Peer supporter chat', body: 'Ishaan, 3rd-year Engineering, trained peer supporter. Online now.', icon: 'chat' as const, cta: 'Start chat' },
  { key: 'dropin', title: 'Drop-in session', body: 'Wellbeing drop-in with a practitioner, 20 minutes. No referral needed.', icon: 'users' as const, cta: 'Book a drop-in' },
  { key: 'counsellor', title: 'Counsellor appointment', body: 'One-to-one with a counsellor. First slot in 3 days, not 3 weeks.', icon: 'heart' as const, cta: 'See slots' },
];

const SLOTS: Record<string, string[]> = {
  dropin: ['Wed 14:00 · Student Centre', 'Thu 10:30 · Engineering block', 'Fri 15:00 · Online'],
  counsellor: ['Mon 10:00 · Daniel Okafor', 'Mon 16:30 · Sana Qureshi', 'Tue 11:00 · Daniel Okafor'],
};

export function Support() {
  const { s, d, go, set, toast } = useStore();
  const risk = d.nearRisk;
  const [modal, setModal] = useState<string | null>(null);
  const booked = (k: string) => s.bookings.find((b) => b.kind === k);

  const book = (kind: 'dropin' | 'counsellor', slot: string) => {
    set((p) => ({ bookings: [...p.bookings.filter((b) => b.kind !== kind), { kind, label: `${kind === 'dropin' ? 'Drop-in' : 'Counsellor'} · ${slot}` }] }));
    setModal(null);
    toast(`Booked: ${kind === 'dropin' ? 'drop-in' : 'counsellor'} ${slot.split(' · ')[0]}`);
  };

  return (
    <div className="space-y-4">
      <ScreenHeader title="Support" sub="Help that steps up with your forecast. You choose what to use." />

      <div className="card flex items-center justify-between gap-2 p-4">
        <div>
          <p className="text-sm muted">Next 2 weeks</p>
          <RiskChip risk={risk} />
        </div>
        <p className="max-w-[60%] text-right text-[15px]">
          Suggested now: <strong>{STEPS[risk].title}</strong>
        </p>
      </div>

      {risk >= 2 && s.signs.signs && (
        <button onClick={() => go('signs')} className="card flex w-full items-start gap-3 p-4 text-left ring-2 ring-teal-600/40">
          <Icon name="sparkle" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" />
          <span>
            <span className="block font-semibold">Your early signs, in your words</span>
            <span className="block text-[15px] muted">"{s.signs.signs.split('.')[0]}."</span>
          </span>
        </button>
      )}

      <ol className="relative space-y-3">
        {STEPS.map((st, i) => {
          const active = i === risk;
          const below = i < risk;
          const b = booked(st.key);
          return (
            <motion.li
              key={st.key}
              layout
              className={`card relative p-4 ${active ? 'ring-2 ring-teal-600 dark:ring-teal-300' : ''} ${i > risk ? 'opacity-80' : ''}`}
            >
              <div className="flex items-start gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200'}`}>
                  <Icon name={st.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">
                      {i + 1}. {st.title}
                    </p>
                    {active && <Chip tone="teal">Suggested for a {RISK_NAMES[risk].toLowerCase()} week</Chip>}
                    {below && <Chip tone="neutral">Also open</Chip>}
                  </div>
                  <p className="text-[15px] muted">{st.body}</p>
                  {b ? (
                    <p className="mt-2 flex items-center gap-2 font-semibold text-calm-ink dark:text-[#9be0b8]">
                      <Icon name="check" className="h-4 w-4" /> {b.label}
                    </p>
                  ) : (
                    <button
                      className={`${active ? 'btn-primary' : 'btn-soft'} mt-2`}
                      onClick={() => {
                        if (st.key === 'toolkit') setModal('toolkit');
                        else if (st.key === 'peer') setModal('peer');
                        else setModal(st.key);
                      }}
                    >
                      {st.cta}
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>

      <div className="card p-4">
        <p className="font-semibold">Something else going on?</p>
        <p className="mb-3 text-[15px] muted">Three gentle questions, then we route you to the right team. You'll only tell your story once.</p>
        <button className="btn-primary w-full text-lg" onClick={() => go('help')}>
          <Icon name="heart" /> Get help
        </button>
      </div>

      <Modal open={modal === 'toolkit'} onClose={() => setModal(null)} title="Self-help toolkit">
        <ul className="space-y-2">
          {['Plan-a-week template (5 min)', '25-minute focus timer', 'Sleep in a crunch week: 6 tips', 'Breathing audio, 4 minutes', 'How to ask for an extension'].map((x) => (
            <li key={x} className="flex min-h-[44px] items-center gap-2 rounded-xl bg-sand-50 px-3 dark:bg-night-700">
              <Icon name="book" className="h-4 w-4 text-teal-700" /> {x}
            </li>
          ))}
        </ul>
      </Modal>
      <Modal open={modal === 'peer'} onClose={() => setModal(null)} title="Peer supporter chat">
        <div className="space-y-2 text-[15px]">
          <p className="rounded-2xl rounded-bl-sm bg-teal-50 p-3 dark:bg-teal-900/50">Hi, I'm Ishaan, 3rd-year Mech. I had a brutal week 7 last year too. Want to talk it through?</p>
          <p className="muted text-sm">Peer supporters are trained students, not counsellors. They can link you to more help.</p>
          <button
            className="btn-primary w-full"
            onClick={() => {
              set((p) => ({ bookings: [...p.bookings, { kind: 'peer', label: 'Peer chat with Ishaan started' }] }));
              setModal(null);
              toast('Chat started with Ishaan (peer supporter)');
            }}
          >
            Say hi
          </button>
        </div>
      </Modal>
      {(['dropin', 'counsellor'] as const).map((k) => (
        <Modal key={k} open={modal === k} onClose={() => setModal(null)} title={k === 'dropin' ? 'Book a drop-in' : 'Counsellor slots'}>
          <p className="mb-3 text-[15px] muted">Only your first name and slot are shared with the team. Not your forecast.</p>
          <div className="space-y-2">
            {SLOTS[k].map((slot) => (
              <button key={slot} className="btn-soft w-full justify-between" onClick={() => book(k, slot)}>
                {slot} <Icon name="arrow" className="h-4 w-4" />
              </button>
            ))}
          </div>
        </Modal>
      ))}
    </div>
  );
}
