import type { State } from '../state/store';
import type { WeekForecast } from './risk';

export type NudgeAction = 'plan' | 'skills' | 'extension' | 'group' | 'callback' | 'signs' | 'support' | 'mood' | 'reflect';

export interface Nudge {
  id: string;
  tier: 'gentle' | 'firm' | 'care' | 'calm';
  title: string;
  body: string;
  action?: { key: NudgeAction; label: string };
  dismissable: boolean;
}

/** Nudges appear up to 2 weeks before a crunch week. Nothing nags in calm terms. */
export function buildNudges(s: State, forecast: WeekForecast[], crunch?: WeekForecast): Nudge[] {
  const out: Nudge[] = [];
  const w = s.currentWeek;
  const has = (k: string) => s.bookings.some((b) => b.kind === k);

  if (s.consent.mood && !s.moods[w]) {
    out.push({
      id: 'n-mood', tier: 'gentle', title: 'Weekly check-in · 10 seconds',
      body: 'How are you, really? Optional, and it helps your forecast.', action: { key: 'mood', label: 'Check in' }, dismissable: false,
    });
  }

  for (const t of s.tasks.filter((x) => x.movedBy === 'lecturer')) {
    out.push({
      id: `n-lect-${t.id}`, tier: 'calm', title: 'Good news from Materials Science',
      body: `Your lecturer moved "${t.title}" from week ${t.originalWeek} to week ${t.week}. Your week ${t.originalWeek} is 2 points lighter.`,
      dismissable: false,
    });
  }

  if (s.persona === 'kabir') {
    const next = forecast.find((f) => f.week > w && f.tasks.length);
    out.push({
      id: 'n-calm', tier: 'calm', title: 'Your term looks steady',
      body: `Nothing to do right now. ${next ? `Next up: ${next.tasks[0].title} in week ${next.week}.` : ''} Enjoy the space.`,
      dismissable: false,
    });
    return out;
  }

  if (w >= 8 && !s.reflection && s.tasks.some((t) => t.originalWeek === 7)) {
    out.push({
      id: 'n-reflect', tier: 'gentle', title: 'How was week 7 really?',
      body: 'Two taps. Your answer tunes next term’s forecast for you.', action: { key: 'reflect', label: 'Tell us' }, dismissable: false,
    });
  }

  if (!crunch) return out;
  const weeksAway = crunch.week - w;
  const inLead = weeksAway >= 0 && weeksAway <= 2;
  if (!inLead) return out;

  if (crunch.moodRaised) {
    out.push({
      id: 'n-signs', tier: 'care', title: 'You told us to watch for this',
      body: 'Your risk went up. Here are your own early signs, in your own words.', action: { key: 'signs', label: 'See my early signs' }, dismissable: false,
    });
  }

  // Escalation for a student who keeps saying "not now". Still her choice.
  if (s.ignoredNudges >= 2 && !s.cases.some((c) => c.kind === 'callback' && c.student === 'Ananya R.') && !s.dismissed.includes('n-call')) {
    out.push({
      id: 'n-call', tier: 'care', title: `Week ${crunch.week} still looks really heavy`,
      body: 'Would you like someone to call you? One tap. A friendly 10-minute chat, no forms. You can cancel any time.',
      action: { key: 'callback', label: 'Yes, call me' }, dismissable: true,
    });
  }

  const thermo = s.tasks.find((t) => t.id === 'thm-report');
  if (thermo && thermo.week === crunch.week && weeksAway >= 1 && !s.dismissed.includes('n-thermo')) {
    out.push({
      id: 'n-thermo', tier: 'gentle', title: 'Start your Thermodynamics report this week',
      body: `Finishing it in week ${w} takes 2 points off week ${crunch.week}.`, action: { key: 'plan', label: 'Plan it in week ' + w }, dismissable: true,
    });
  }
  if (!has('skills') && !s.dismissed.includes('n-skills')) {
    out.push({
      id: 'n-skills', tier: 'gentle', title: 'Book a study-skills session now',
      body: 'Slots are still free this week. By week 7 they are usually gone.', action: { key: 'skills', label: 'Book Thu 11:30' }, dismissable: true,
    });
  }
  const flm = s.tasks.find((t) => t.id === 'flm-a2');
  if (flm && flm.week === crunch.week && !s.extensions.includes('flm-a2') && !s.dismissed.includes('n-ext')) {
    out.push({
      id: 'n-ext', tier: 'gentle', title: 'Request an extension early',
      body: 'Early requests are far more likely to be approved. One tap sends it to your academic advisor.',
      action: { key: 'extension', label: 'Request extension' }, dismissable: true,
    });
  }
  if (!has('studygroup') && !s.dismissed.includes('n-group')) {
    out.push({
      id: 'n-group', tier: 'gentle', title: "You're not alone",
      body: `41 classmates also have a crunch in week ${crunch.week}. Join the week ${crunch.week} study group?`,
      action: { key: 'group', label: 'Join study group' }, dismissable: true,
    });
  }
  return out;
}
