import { Undo2 } from 'lucide-react';
import { CURRENT_WEEK } from '../../data';
import { useStore } from '../../store';
import { Card, PageHeader, Sample } from '../../components/ui';
import TermBars, { BarLegend } from '../../components/TermBars';
import { Banner, WeekPanel } from './shared';

export default function Forecast() {
  const s = useStore();
  const stress = s.checkins.at(-1)?.value;
  const last = s.undo.at(-1);
  return (
    <div>
      <PageHeader title="Term forecast" sub={`Week ${CURRENT_WEEK} of 12 · every change recalculates instantly`}
        right={<div className="flex items-center gap-3"><Sample />
          <button className="btn-outline" onClick={s.undoLast} disabled={!last} title={last ? `Undo: ${last.label}` : 'Nothing to undo'}><Undo2 size={16} />Undo last change</button></div>} />
      <Banner />
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <Card>
          <TermBars tasks={s.tasks} stress={stress} selected={s.selectedWeek} onSelect={s.selectWeek} tall />
          <div className="mt-4"><BarLegend /></div>
          <p className="mt-4 text-sm text-muted">Past weeks are greyed out. Completed tasks count 0. Stress of 7 or more raises the next 2 weeks by one level.</p>
        </Card>
        <Card><WeekPanel week={s.selectedWeek} /></Card>
      </div>
    </div>
  );
}
