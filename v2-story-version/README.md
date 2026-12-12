# Crunch Forecast: guided pitch demo

A single-page, 6-step story for a recorded 10-minute pitch (ServiceNow student-wellbeing challenge, Track 02: Early Warning System).
All data is synthetic and held in memory. Ananya is a fictional student. There is no backend, no login and no network calls.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/ (deploy dist/ to Vercel; vercel.json included)
```

## How to present
Use **Next / Back** or the **← →** arrow keys. Each step shows the working screen on the left and an explainer on the right ("What's happening", "Why it's new", "Without it").

| Step | Click this | You'll see |
|---|---|---|
| 1 Meet Ananya | nothing | 40% / 12 departments / 3 weeks, and her week 7 |
| 2 She sees it coming | a bar, then the mood checkbox | Why the week scores what it does (deadline ×2, exam ×3, lab ×1); falling mood raises it one level |
| 3 She fixes it early | the three **Move to week…** buttons | week 7 drops 14 → 12 → 10 → 8 and turns from red to amber |
| 4 Help on her terms | **Get help** → Exams and deadlines → A lot → Yes → Send | the empty staff inbox fills with only what she chose to share |
| 5 Stopping it at the source | **Move to week 9** | the 73% clash alert clears and week 7 for the class drops 10.2 → 8.2 |
| 6 Impact & trust | nothing | before/after (illustrative), privacy rules, closing line |

Every phone screen has a **Need help right now?** link showing 112 and Tele-MANAS 14416. Answering "No, I'm not safe" in step 4 shows both numbers straight away.

## Code
- `src/App.tsx`: progress bar, steps, Back/Next, arrow keys
- `src/steps/*.tsx`: one file per step
- `src/ui.tsx`: phone frame, crisis link, weekly bars
- `src/data.ts`: all sample data and the scoring rule

The earlier multi-view version is kept in `v1-full-app/` (not part of the build).
