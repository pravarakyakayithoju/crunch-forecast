# Crunch Forecast

A student-owned early-warning system for wellbeing. This is a prototype for the ServiceNow student-wellbeing innovation challenge, Track 02: Early Warning System.

A student opts in and sees her own term forecast (workload plus optional mood check-ins). She gets nudges about two weeks before her crunch weeks and decides herself when to ask for help. Staff see nothing about an individual until she taps **Get help**. Leaders see only anonymous cohort patterns.

> All data is synthetic and every name is fictional. There is no backend, no login and no external calls. State lives in memory, so a page refresh resets the demo.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Stack: React 18, Vite, TypeScript, Tailwind CSS, Recharts, Framer Motion. Fonts (Outfit, Inter) are bundled locally through `@fontsource`, so the app makes no network requests.

### Deploy to Vercel

Import the folder in Vercel. It detects Vite on its own: build command `npm run build`, output folder `dist`. `vercel.json` already rewrites every route to `index.html`.

## Recording setup

- Use a browser window about **1280–1440 px wide** at 100 % zoom. On desktop the student app sits in a phone frame, with a **Behind the screen** panel beside it showing the live risk maths and who can see what.
- Click **Presenter** (top right) to open the list of demo cases. Clicking a case resets the whole demo, jumps to that case's first screen and shows a one-line caption at the bottom. You can close the caption with ×.
- The **Behind the screen** panel lets you change the **term week** (◀ ▶) and switch between **Day and Night**.
- The ☾/☀ button switches between light and dark mode.
- Mobile layout: at 390 px the phone frame disappears and the app goes full width.

## The risk model (shown in the UI as "Why?")

```
weekly_load = deadlines × 2 + exams × 3 + labs/presentations × 1
calm 0–4 (green) · busy 5–8 (amber) · crunch 9+ (coral)
risk = load level, raised one level if latest mood ≤ 2 or mood fell 2 weeks in a row
       (the mood raise applies to the current week and the next two)
```

Ananya's week 7: 4 deadlines (+8) + 2 exams (+6) = **14 → crunch**.

## Walking through each case

| Case | Starts on | What to click | What the audience sees |
|---|---|---|---|
| **A. Ananya acts early** | Student onboarding, week 5 | Continue → (point out the toggles and the "never tracks" box) → **Start my forecast** → tap week 7, open **Why?** → nudges → **Plan** tab → **Move earlier** on the Thermodynamics report (14→12) → **Move earlier** on the Circuits report (→10) → **Extension** → **Send request** (→8, **amber**) → in the side panel, **Fast-forward past week 7** → Forecast → **Tell us** → "Harder than forecast" | Week 7 goes from red to amber live. The before/after card reads "Without: breaks in week 7, waits 3 weeks. With it: warned in week 5, crisis avoided." Next term's forecast adapts to her answer. |
| **B. Mood drops in a crunch** | Mood check-in, week 6 (her plan from case A already applied) | Pick **Okay** → read the "How this changes your forecast" box and its **Why?** → **Save check-in** → **See my early signs** → **See support that fits right now** → **Book a drop-in** → pick a slot | Weeks 6–8 move up one step (busy → crunch) because "mood dropped 2 weeks in a row (+1 level)". Her own early signs appear in her words. Stepped support suggests a drop-in, and it gets booked. |
| **C. She asks for help** | Leadership help inbox | Show the banner "Nothing about Ananya R. here" → **Presenter: go to her phone** → Start → "1 to 4 weeks" → Sleep + Study → Next → "Yes, I feel safe" → **Try Hindi sample** → Next → review routing and sharing → **Send** → **Presenter: see what staff receive** | Her case appears in the inbox: routed services with reasons ("Exams and deadlines came up → Academic Skills"), her summary with the Hindi original plus an English summary, and a **High priority** with **Why this priority?** (crunch week +2, etc.). Staff press **Confirm**. |
| **D. Crisis** | Forecast, week 7 (Crunch+: crunch week and low mood) | Tap **Need help right now?** → **Yes, please call me** → **Presenter: see the urgent case staff receive**. Alternative path: Get help → … → "No" to "Do you feel safe?" | The crisis screen shows 112 and Tele-MANAS 14416, and the duty counsellor (Meera Iyer) will call by a set time. The inbox shows a red **Urgent** card with a countdown. |
| **E. Privacy choice** | Settings, week 5 | Switch off **Weekly mood check** (sharing is already off) → Forecast tab → Me → Privacy & settings → **Delete my data** → **Delete** | The forecast still works ("Mood check is off: forecast uses workload only"). The side panel shows staff see nothing. After the delete, the phone shows "Your data has been deleted" with 0 items stored. |
| **F. Student who never asks** | Forecast, week 6, two nudges already skipped | Point out the card "Would you like someone to call you? One tap." → **Yes, call me** (or **No thanks**) | The nudge escalates gently but the choice stays hers. A call request appears in the staff inbox only if she taps. |
| **G. Lecturer prevents a crisis** | Lecturer view | Click **W7** → clash alert "73% of this class already has 3+ deadlines in week 7. Suggested: week 5 or week 9." → **Use week 9** → **Set deadline for week 9** → **Presenter: see one student's forecast change** | The chart preview changes live. Result: week 7 goes from 73% → 23% of the class with 3+ deadlines. Ananya's week 7 drops from 14 → 12, and her app shows "Good news from Materials Science". |
| **H. Leader sees the pattern** | Leadership view | Point at the coral week-7 cell for 2nd-year Engineering and at "Hidden for privacy" (MSc Astrophysics, 7 students) → **Recommend spreading deadlines** → **Send note** | Shows anonymous totals only, hides small groups, and sends a one-click note to the department. |
| **I. Calm student** | Kabir's forecast (light term) | Scroll the forecast; open Plan and Support | Everything is green and "All calm ahead". There's one light, encouraging message and no nagging. |

**Night mode** (any case): set Night 23:32 in the side panel. The phone shows the 24/7 lines first, and Get help says "A counsellor will see your message in the morning".

**Story page**: the pitch narrative. It runs: opening hook → problem (40% / 12 / 3 weeks) → Ananya's two endings → Forecast → Nudge → Act → Help → impact (labelled illustrative) → trust principles → closing line.

## Guardrails, and where to find them

- Opt-in only, every signal can be switched off, one-tap delete: onboarding, Settings, case E.
- The student sees her forecast first and staff see nothing until she asks: side panel "Who can see Ananya right now", inbox banner, case C.
- Never diagnoses, and staff confirm every priority: "Why?" on every warning, **Confirm** in the inbox.
- Leaders see anonymous totals only, and any group under 10 is hidden: lecturer and leadership views.
- Crisis help on every student screen: the "Need help right now?" bar (112, Tele-MANAS 14416, duty counsellor within the hour).
- No tracking: the app uses only the course calendar plus what the student chooses to share, never location, messages, browsing, attendance or phone data. This is shown on onboarding and on the Trust & privacy page.

## Project layout

```
src/
  data/       synthetic data: Ananya and Kabir, 180-student cohort, programmes, 12 departments, 3 counsellors
  lib/        risk.ts (model + "Why?"), cohort.ts (clash stats), triage.ts (routing + priority), nudges.ts
  state/      in-memory store and the presenter cases A–I
  components/ shared UI, crisis bar, timeline
  views/      student/ (phone screens), Lecturer, Leadership, Pages (Home, Trust, Story)
```
