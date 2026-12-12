import { useState } from 'react';
import { Ban, Database, ShieldCheck, Trash2 } from 'lucide-react';
import { useStore } from '../../store';
import { Card, Modal, PageHeader, Toggle } from '../../components/ui';

const USE = ['Your timetable: deadlines, exams, labs (from the university)', 'Stress check-ins you choose to give', 'Requests you choose to send, with only what you tick'];
const NEVER = ['Location', 'Messages, calls or contacts', 'Browsing, apps or any phone data', 'Diagnoses: we count workload, we never label people'];

export default function Settings() {
  const s = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <div>
      <PageHeader title="Settings & privacy" sub="You are in control. Staff never see your stress unless you send it." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Consent" icon={ShieldCheck}>
          <div className="divide-y divide-line">
            <Toggle label="Use my timetable for the forecast" checked={s.settings.forecast} onChange={(v) => s.updateSettings({ forecast: v })} />
            <Toggle label="Stress check-ins" desc="Only you see them unless you share" checked={s.settings.checkins} onChange={(v) => s.updateSettings({ checkins: v })} />
            <Toggle label="Smart prompts" checked={s.settings.prompts} onChange={(v) => s.updateSettings({ prompts: v })} />
            <Toggle label="Auto-notify my personal tutor if my stress is 8+" desc="Off by default. If on, Dr. Iyer gets a talk request with your stress trend." checked={s.settings.autoNotifyTutor} onChange={(v) => s.updateSettings({ autoNotifyTutor: v })} />
          </div>
        </Card>
        <Card title="What we use, and never use" icon={Database}>
          <p className="label mb-2">We use</p>
          <ul className="mb-4 list-disc space-y-1 pl-5">{USE.map((u) => <li key={u}>{u}</li>)}</ul>
          <p className="label mb-2 flex items-center gap-1"><Ban size={14} />We never use</p>
          <ul className="list-disc space-y-1 pl-5">{NEVER.map((u) => <li key={u}>{u}</li>)}</ul>
          <p className="mt-4 text-sm text-muted">Lecturers only see anonymous class totals. Groups smaller than 10 students are hidden. A crisis call-back goes to the Wellbeing Hub only when you ask for it or score 9+.</p>
        </Card>
        <Card title="Delete my data" icon={Trash2} className="lg:col-span-2">
          <p className="mb-4 text-muted">Removes your check-ins, study plan, requests and notifications. Your timetable stays because it belongs to the university.</p>
          {s.deleted && <p className="mb-4 rounded-xl bg-calm/20 p-3 text-sm font-medium text-calm-ink">Your data was deleted.</p>}
          <button className="btn-urgent" onClick={() => setConfirm(true)}><Trash2 size={16} />Delete my data</button>
        </Card>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Delete your data?">
        <p className="mb-5 text-muted">This removes your check-ins, plan, requests and notifications. It can’t be undone.</p>
        <div className="flex gap-2">
          <button className="btn-urgent" onClick={() => { s.deleteData(); setConfirm(false); }}>Yes, delete</button>
          <button className="btn-outline" onClick={() => setConfirm(false)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
