import type { Priority } from '../data/types';
import { RISK_NAMES, type MoodSignal, type WeekForecast } from './risk';

export type Duration = 'days' | 'weeks' | 'months';
export type Effect = 'sleep' | 'eating' | 'study';
export type Safe = 'yes' | 'unsure' | 'no';

export interface TriageAnswers {
  duration?: Duration;
  effects: Effect[];
  safe?: Safe;
  text: string;
  lang?: string; // 'Hindi' | 'Telugu' if sample used
}

export interface Route {
  dept: string;
  reason: string;
}

/** Route to the right service among the 12 departments, always with a reason in plain words. */
export function routeHelp(a: TriageAnswers, crunch?: WeekForecast): Route[] {
  const routes: Route[] = [];
  const text = a.text.toLowerCase();
  const exams = a.effects.includes('study') || !!crunch || /exam|deadline|assignment|परीक्षा|పరీక్ష/.test(text);
  const overwhelmed =
    a.effects.includes('sleep') || a.duration === 'months' || /overwhelm|stress|anxious|दबाव|ఒత్తిడి/.test(text);
  if (exams)
    routes.push({
      dept: 'skills',
      reason: crunch
        ? `Exams and deadlines came up (week ${crunch.week}) → Academic Skills Centre`
        : 'Exams and deadlines came up → Academic Skills Centre',
    });
  if (overwhelmed || a.safe === 'unsure') routes.push({ dept: 'counselling', reason: 'You feel overwhelmed → Counselling Service' });
  if (a.effects.includes('eating')) routes.push({ dept: 'health', reason: 'Eating has changed → Campus Health Centre' });
  if (/money|rent|fees|पैसे|డబ్బు/.test(text)) routes.push({ dept: 'finance', reason: 'Money worries came up → Financial Support Office' });
  if (!routes.length) routes.push({ dept: 'peer', reason: 'A chat with someone who has been there → Peer Support Network' });
  return routes.slice(0, 3);
}

/** Forecast-based priority: the system suggests, staff confirm. */
export function suggestPriority(
  a: TriageAnswers,
  crunch: WeekForecast | undefined,
  currentWeek: number,
  mood: MoodSignal,
  moodEnabled: boolean,
): { priority: Priority; why: string[] } {
  if (a.safe === 'no' || a.safe === 'unsure') {
    return {
      priority: 'Urgent',
      why: [a.safe === 'no' ? 'Said she does not feel safe → Urgent' : 'Not sure she is safe → Urgent', 'Duty counsellor calls within the hour'],
    };
  }
  let score = 0;
  const why: string[] = [];
  if (a.duration === 'weeks') {
    score += 1;
    why.push('Problem for 1–4 weeks (+1)');
  } else if (a.duration === 'months') {
    score += 2;
    why.push('Problem for over a month (+2)');
  } else why.push('Problem for less than a week (+0)');
  for (const e of a.effects) {
    score += 1;
    why.push(`${e === 'sleep' ? 'Sleep' : e === 'eating' ? 'Eating' : 'Study'} affected (+1)`);
  }
  if (crunch && crunch.week <= currentWeek + 2) {
    score += 2;
    why.push(
      crunch.week === currentWeek
        ? `In her predicted crunch week (week ${crunch.week}, ${RISK_NAMES[crunch.risk]}) (+2)`
        : `Predicted crunch in week ${crunch.week}, ${crunch.week - currentWeek} week${crunch.week - currentWeek > 1 ? 's' : ''} away (+2)`,
    );
  }
  if (moodEnabled && mood.raised) {
    score += 1;
    why.push(mood.falling ? 'Mood falling 2 weeks in a row (+1)' : `Low mood check-in (${mood.latest}/5) (+1)`);
  }
  const priority: Priority = score >= 4 ? 'High' : score >= 2 ? 'Medium' : 'Routine';
  why.push(`Total ${score} → ${priority}${priority === 'High' ? ', seen sooner' : ''}`);
  return { priority, why };
}
