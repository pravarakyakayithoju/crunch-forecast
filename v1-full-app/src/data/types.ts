export type TaskType = 'deadline' | 'exam' | 'lab';

export interface Task {
  id: string;
  module: string; // module code
  title: string;
  type: TaskType;
  week: number;
  originalWeek: number;
  /** how it moved, if it did */
  movedBy?: 'student' | 'extension' | 'lecturer';
  canMove?: boolean;
}

export interface Module {
  code: string;
  name: string;
  short: string;
  lecturer: string;
}

export type Persona = 'ananya' | 'kabir';

export type View = 'home' | 'student' | 'lecturer' | 'leadership' | 'trust' | 'story';

export type StudentScreen =
  | 'onboarding'
  | 'forecast'
  | 'plan'
  | 'support'
  | 'signs'
  | 'mood'
  | 'help'
  | 'crisis'
  | 'reflect'
  | 'settings'
  | 'me'
  | 'deleted';

export type Priority = 'Routine' | 'Medium' | 'High' | 'Urgent';

export interface HelpCase {
  id: string;
  createdAt: string; // display time
  createdWeek: number;
  student: string;
  programme: string;
  kind: 'help' | 'crisis' | 'callback';
  routedTo: string[];
  reasons: string[];
  summary?: string; // only if shared
  original?: { lang: string; text: string };
  priority: Priority;
  priorityWhy: string[];
  confirmed: boolean;
  assignedTo?: string;
  sla: string;
  sample?: boolean;
}

export interface Department {
  id: string;
  name: string;
  blurb: string;
}
