# Crunch Forecast

A frontend-only prototype for the ServiceNow student-wellbeing challenge (Track 02: Early Warning System).
It works like a weather forecast for a student's term: students see crunch weeks coming, plan early and reach the right person; faculty and the Wellbeing Hub get clear, privacy-safe alerts.

All people and numbers are **sample data**. No backend, no login, no network calls (fonts are self-hosted in `public/fonts`).

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/ (Vercel-ready, vercel.json included)
```
Use **Reset demo** (top bar) before every recording. The ☾ button switches dark mode.

## Demo storyline (click by click)
1. **Student → Home.** Banner: "Week 7 is a crunch". The W7 bar is clay with score **14** (4 deadlines × 2 + 2 exams × 3).
2. **Tasks & plan → Accept study plan.** Back on **Home**, under "Due in the next 2 weeks" tick **Materials coursework 2**: W7 animates from 14 to **12**.
3. In **Stress check-in** drag the slider to **8** and press **Save check-in**. Weeks 5–7 get a dashed plum "stress" outline. Smart prompts shows "Week 7 is a crunch and your stress is high. Ask Dr. Iyer…". Press **Send request** (one tap).
4. Switch to **Faculty**. The bell shows the new request and the week-7 class alert.
   - **Student requests:** on Ananya's card press **Approve extension**, keep **Week 9**, then press **Approve extension** again.
   - **Class alerts:** press **Move deadline → Move to week 9**. The class figure for week 7 drops from 73% to 41%.
5. Switch to **Student**. The bell shows "Dr. Iyer approved: Fluid Mechanics lab report moved to week 9". W7 is now **10, Busy (amber)** and the banner reads "Week 7 eased to Busy".
6. Press **Need help now** (bottom right) → **Request urgent call-back**.
7. Switch to **Wellbeing Admin**. The urgent case is pinned at the top with a live timer. Press **Acknowledge → Assign counsellor → Mark "Calling now"**; the student side shows each step.
   - Then open **Analytics** (heatmap; MSc Astrophysics is hidden because it has fewer than 10 students).
   - Then open **Planning** ("Week 7: Mech Eng Y2 pressure spike" → Schedule drop-ins / Send note to department).

## Rules (src/logic.ts)
- Points: deadline 2, exam 3, lab/presentation 1; completed tasks count 0. Calm 0–4, Busy 5–11, Crunch 12+.
- Latest stress ≥ 7 raises any week in the next 2 weeks by one level (shown separately from the workload score).
- Stress ≥ 9 or "Need help now" creates an URGENT case for the Wellbeing Hub.
- Suggested priority uses only what the student shared; staff confirm it.
- Faculty see anonymous class totals and only the requests students send. Groups under 10 are hidden.

## Code layout
- `src/store.ts`: one Zustand store shared by all roles
- `src/data.ts`: sample data
- `src/logic.ts`: scoring rules
- `src/pages/{student,faculty,admin}`: one folder per role
- `src/components`: shared UI pieces

Earlier versions are kept in `v1-full-app/` and `v2-story-version/` (not part of the build).

## Credits
Background photo: "University College Lawn, University of Toronto, Canada" by Ken Eckert, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons (resized; stored at `public/campus.jpg`). It is used as a generic campus scene; the university in this demo is fictional. The same credit is shown at the bottom of every page.
