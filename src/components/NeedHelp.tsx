import { create } from 'zustand';
import { LifeBuoy, Phone } from 'lucide-react';
import { useStore } from '../store';
import { Modal, Timeline } from './ui';
import { fmtAgo } from '../logic';
import { useNow } from '../hooks';

export const useHelpDialog = create<{ open: boolean; set: (o: boolean) => void }>((set) => ({ open: false, set: (open) => set({ open }) }));

const STEPS = ['Received', 'Seen by Wellbeing Hub', 'Counsellor assigned', 'Calling you', 'Resolved'];
const IDX = { received: 0, acknowledged: 1, assigned: 2, calling: 3, resolved: 4 } as const;

export function UrgentStatus({ compact = false }: { compact?: boolean }) {
  const u = useStore((s) => s.urgent.find((x) => x.fromAnanya));
  const now = useNow();
  if (!u) return null;
  return (
    <div className={`relative overflow-hidden rounded-[22px] border border-urgent/25 bg-gradient-to-br from-urgent/10 via-surface to-surface shadow-card ${compact ? 'p-4' : 'p-5 sm:p-6'}`} aria-live="polite">
      <p className="flex items-center gap-2 font-bold"><span className="relative flex h-2.5 w-2.5"><span className="absolute inset-0 animate-ping rounded-full bg-urgent opacity-60 motion-reduce:hidden" /><span className="relative h-2.5 w-2.5 rounded-full bg-urgent" /></span>Your urgent call-back</p>
      <p className="mb-3 text-sm text-muted">
        {u.status === 'resolved' ? 'Completed.' : `Requested ${fmtAgo(now - u.created)} ago · target: a call within 60 minutes`}
        {u.counsellor && u.status !== 'received' && u.status !== 'acknowledged' ? ` · ${u.counsellor}` : ''}
      </p>
      <Timeline steps={STEPS} current={IDX[u.status]} />
    </div>
  );
}

export function HelplineList() {
  return (
    <div className="space-y-2">
      <a href="tel:112" className="btn-urgent w-full justify-between"><span className="flex items-center gap-2"><Phone size={18} />Emergency services</span><span className="num font-bold">112</span></a>
      <a href="tel:14416" className="btn w-full justify-between border border-line bg-surface text-ink hover:border-pine/40 hover:bg-pine-soft">
        <span className="text-left"><span className="block">Tele-MANAS</span><span className="block text-xs text-muted">Free, 24/7 mental-health support</span></span><span className="num font-bold">14416</span>
      </a>
    </div>
  );
}

/** Floating "Need help now" on every student page. */
export default function NeedHelp() {
  const { open, set } = useHelpDialog();
  const requestCallback = useStore((s) => s.requestCallback);
  const active = useStore((s) => s.urgent.some((u) => u.fromAnanya && u.status !== 'resolved'));
  return (
    <>
      <button onClick={() => set(true)} className="btn fixed bottom-5 right-5 z-40 rounded-full bg-gradient-to-r from-urgent to-crunch py-3 pl-3 pr-5 text-white shadow-[0_16px_36px_-12px_rgb(var(--urgent)/.8)] ring-4 ring-urgent/15 hover:brightness-110">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20"><LifeBuoy size={18} aria-hidden /></span>Need help now
      </button>
      <Modal open={open} onClose={() => set(false)} title="Need help now">
        <p className="mb-4 text-muted">If you are in danger or might hurt yourself, call now. You don’t have to explain anything.</p>
        <HelplineList />
        <div className="my-5 h-px bg-line" />
        <p className="font-bold">Or ask the Wellbeing Hub to call you</p>
        <p className="mb-3 text-sm text-muted">This goes straight to the Wellbeing Hub because you asked. A counsellor calls within 60 minutes.</p>
        {active ? <UrgentStatus compact /> : (
          <button className="btn-primary w-full" onClick={() => requestCallback('Need help now button')}>Request urgent call-back</button>
        )}
      </Modal>
    </>
  );
}
