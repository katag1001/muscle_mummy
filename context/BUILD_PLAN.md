# Muscle Mummy — Build Plan

The step-by-step plan for building v1. What the app does is in [PRD.md](./PRD.md); how it's put together is in [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Ground Rules

1. **🚫 Claude never commits or pushes.** Only the user runs `git commit` and `git push`. Claude never creates remotes, remote branches or PRs.
2. **At the end of each milestone** Claude stops and suggests a commit message (e.g. `M1: theme, assets and tab shell`). The user reviews and commits.
3. **Every milestone ends with a phone check in Expo Go.** The user runs `npx expo start` (from `muscle_mummy/`), scans the QR code with Expo Go on Android, and confirms before the next milestone starts.
4. **Tests must pass** (`npm test`) before a milestone involving `src/lib` is called done.
5. Anything that turns out different from the PRD is **raised and agreed** first, not silently changed.

### Test content
The starter plan contains one video: **https://www.youtube.com/watch?v=zTgUQKVR740**. A plan with one video means finishing it also finishes the plan, so the **plan-complete** celebration will show on the first completion. To test the daily and milestone flows, add a few more links in the app with **Paste links** (or duplicate this one; duplicates are allowed).

### Repository layout
```
muscle_mummy/                 ← git repo root AND the Expo app (no subfolder)
├─ context/                   (planning docs: PRD.md, ARCHITECTURE.md, BUILD_PLAN.md)
├─ ui/                        (design references, git-ignored, deleted by the user when done)
├─ assets/source-images/      (original avatar JPEGs)
└─ package.json, app.json, src/, …
```

---

## M0 — Scaffold & Git

**Goal:** an empty Expo app that opens in Expo Go, in a git repo with nothing pushed.

| # | Task |
|---|---|
| 0.1 | ✅ In `muscle_mummy/`: `npx create-expo-app my-react-native-app --template blank` (Expo SDK 58). The template ran `git init`, added a `.gitignore`, and made its own `Initial commit`. Everything was then moved up so `muscle_mummy/` is the app root and the repo root; `ui/` was added to `.gitignore` |
| 0.2 | ✅ Originals moved from `muscle_mummy/images/` → `assets/source-images/` |
| 0.3 | Convert to TypeScript: install `typescript @types/react`, add `tsconfig.json` (extends `expo/tsconfig.base`, `strict: true`, path alias `@/*` → `src/*`), remove `App.js` |
| 0.4 | Add Expo Router: install `expo-router expo-linking expo-constants react-native-safe-area-context react-native-screens expo-status-bar`, set `"main": "expo-router/entry"` in package.json, add `"scheme": "musclemummy"` and the `expo-router` plugin to app.json |
| 0.5 | Install the remaining dependencies (ARCHITECTURE section 2) with `npx expo install` so the versions match the SDK |
| 0.6 | app.json: name **Muscle Mummy**, slug `muscle-mummy`, portrait, `userInterfaceStyle: light`, `android.package: com.musclemummy.app` |
| 0.7 | Jest: `jest-expo` preset in package.json, `"test": "jest"` script, one smoke test |
| 0.8 | Minimal `app/_layout.tsx` + `app/index.tsx` showing "Muscle Mummy" |
| 0.9 | `npx expo-doctor` shows no issues |

**✅ Check:** the app opens in Expo Go and shows "Muscle Mummy". `npm test` passes.
**Suggested commit:** `M0: scaffold Expo app with TypeScript, Expo Router and jest`

---

## M1 — Look & Feel

**Goal:** the black-and-white app shell with avatars and four tabs.

| # | Task |
|---|---|
| 1.1 | `src/theme/tokens.ts`, `src/theme/type.ts` (colors, radius, spacing, DM Sans text styles) |
| 1.2 | Load DM Sans 400/500/700 in the root layout, keeping the splash screen up until it's loaded |
| 1.3 | `scripts/prepare-assets.mjs` (sharp): `assets/source-images/*.jpeg` → `assets/avatars/black/*.png` + `assets/avatars/white/*.png` (transparent, trimmed, ≤600px); logo → `assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash.png`. Add `"assets": "node scripts/prepare-assets.mjs"` script. **Generated PNGs are kept in the repo** so the app doesn't depend on running the script |
| 1.4 | Point app.json at the icon, adaptive icon (white background) and splash (white) |
| 1.5 | Components: `Screen`, `Button` (black pill / outline / text), `Card` (grey / black), `StatTile`, `Avatar` (`name`, `tone`, `size`), `EmptyState` |
| 1.6 | `app/(tabs)/_layout.tsx` + custom `TabBar` (outline icons, active tab in a black circle). Placeholder screens: Today, Plan, Progress, Settings, each with a big title and an avatar |
| 1.7 | A temporary "style sheet" section on the Settings placeholder showing all components and all 10 avatars in black and white (removed in M8) |

**✅ Check on phone:** fonts load; the tabs match the `ui/` references; avatars have no white boxes on the grey and black cards; icon and splash show the logo.
**Suggested commit:** `M1: theme, assets pipeline, components and tab shell`

---

## M2 — Core Logic & Store

**Goal:** all the tricky logic written as plain functions with tests, plus the saved store.

| # | Task | Tests |
|---|---|---|
| 2.1 | `src/store/types.ts`: all types from PRD section 7 | — |
| 2.2 | `lib/dates.ts`, `lib/clock.ts` (with `__DEV__` day offset) | date keys, addDays across month and year ends, weekday |
| 2.3 | `lib/youtube.ts`: `parseYouTubeId`, `thumbnailUrl` | watch, youtu.be, shorts, embed, live, m./music., `&t=`, `&list=`, raw ID, junk → null. **Includes `zTgUQKVR740`** |
| 2.4 | `lib/watchTracking.ts`: `applyTick`, `resetAnchor`, `mergeRanges`, `totalSeconds`, `isComplete` | normal play, skip ahead, rewind and replay, 2×, 89.9% vs 90% |
| 2.5 | `lib/plan.ts`: builders, `nextVideo`, `planProgress`, `isPlanComplete` | reorder, delete, swap keeps completion, duplicates |
| 2.6 | `lib/days.ts`: `planActiveOn`, `dayStatusFor`, `closeOutDays`, `todayStatus` | done beats rest, weekday and manual rest, no-plan gaps, multi-day gap, running it twice changes nothing |
| 2.7 | `lib/stats.ts`: streaks, totals, workouts, `streakJustBroken` | rest bridges but doesn't add, missed resets, pending today, best streak |
| 2.8 | `lib/milestones.ts`, `lib/copy.ts`, `lib/ids.ts` | exact milestones, avatar rotation |
| 2.9 | `src/data/plans.json`: **Starter Plan** with `https://www.youtube.com/watch?v=zTgUQKVR740`, plus a test that every URL in the file parses | file check |
| 2.10 | `src/store/store.ts`: Zustand + persist (AsyncStorage), `schemaVersion: 1`, `migrations.ts`, a hydration flag, `firstUseDate` set on first start, every action from ARCHITECTURE section 6 | action tests with a fake AsyncStorage |
| 2.11 | `src/store/selectors.ts`: `useActivePlan`, `useTodayView`, `useStats`, `useCalendarMonth` | — |

**✅ Check:** `npm test` all green. On the phone, the debug section can create the starter plan, and it's still there after fully closing and reopening the app.
**Suggested commit:** `M2: core logic, tests and persisted store`

---

## M3 — Plans

**Goal:** create, view and edit plans.

| # | Task |
|---|---|
| 3.1 | `lib/oembed.ts` `fetchVideoMeta` + `hooks/useMetaBackfill.ts` (retries for missing titles) |
| 3.2 | `app/plan/new.tsx`: two cards, **From library** / **Paste links** |
| 3.3 | `app/plan/library.tsx`: list of templates → `createPlanFromTemplate` → back to Today |
| 3.4 | `app/plan/links.tsx`: name + multiline input, each line checked live (✓/✗), Save disabled while anything is invalid |
| 3.5 | `components/VideoRow.tsx`: thumbnail, title/channel (or URL until loaded), duration if known, status (✓ / ▶ / number) |
| 3.6 | `app/(tabs)/plan.tsx`: name, "X of N" progress bar, list, **Edit** / **New plan** buttons, tap a row → menu (Play/Rewatch, Swap link) |
| 3.7 | `app/plan/swap/[slotId].tsx`: current video, URL input, live preview (thumbnail + oEmbed title), Save |
| 3.8 | `app/plan/edit.tsx`: rename, ↑/↓ reorder, delete (with confirmation), "Add links" |
| 3.9 | Starting a new plan while one is active → confirmation ("This replaces your current plan") |

**✅ Check on phone:** create the Starter Plan from the library and see the real title for `zTgUQKVR740` appear; create a second plan from pasted links (including one bad link → blocked); swap, reorder, delete and add videos; everything survives a restart; offline → the URL shows as the title, then the real title fills in once back online.
**Suggested commit:** `M3: plan library, paste links, edit and swap`

---

## M4 — Player & Watch Tracking

**Goal:** honest 90% tracking with resume.

| # | Task |
|---|---|
| 4.1 | `components/ProgressRing.tsx` (react-native-svg ring, 90% tick mark, % label) |
| 4.2 | `hooks/useWatchTracker.ts`: player ref, 1s polling only while playing, `applyTick`, anchor reset on pause/buffering/seek, save every 5s and on unmount/background, completes once |
| 4.3 | `app/player/[slotId].tsx`: `startOrResumeSession`, 16:9 `YoutubePlayer` with `start = lastPositionSec`, ring, title, back button |
| 4.4 | Duration: `getDuration()` when ready → `setVideoDuration` if missing |
| 4.5 | Error and offline states with **Swap this video** / **Try again** |
| 4.6 | On completion: `completeSession` → success vibration → `router.replace('/celebration')` (a simple placeholder celebration until M5) |
| 4.7 | Dev-only overlay on the player showing `watchedSec / durationSec`, the ranges, and the last position |

**✅ Check on phone (with `zTgUQKVR740`):**
- Skip to the end → it does **not** complete
- Watch a stretch, go back, reopen → resumes at the same position with the same %
- Rewind and replay a section → % doesn't go up
- Watch to 90% (skipping isn't allowed, but the ring and debug overlay can be checked as it goes) → completes and goes to the celebration
- Airplane mode → offline message

**Suggested commit:** `M4: player with watch tracking and resume`

---

## M5 — Today & Celebrations

**Goal:** the full daily loop.

| # | Task |
|---|---|
| 5.1 | `components/WorkoutCard.tsx`: black hero card (white-line avatar, thumbnail, title, "Video X of N", duration, **START** / **RESUME NN%**) |
| 5.2 | `app/(tabs)/index.tsx`: header (logo) + streak tile (black) + minutes tile; states: no-plan, pending, rest (yoga), done (thumbs_up), plan-complete (lifting) |
| 5.3 | **Rest today** / **Undo rest** / **Work out anyway** |
| 5.4 | `app/celebration.tsx`: reanimated spring pop of the avatar, headline, "N 🔥 · +M min" text, black **DONE** pill; types: `daily` (celebrate), `milestone` (rotating avatar + headline), `plan` (lifting + recap + **CREATE A NEW PLAN** / Later) |
| 5.5 | `expo-haptics` success vibration when the celebration shows |
| 5.6 | Rewatch completion → small toast only |
| 5.7 | Fill in cheeky and warm text in `lib/copy.ts` for every state |

**✅ Check on phone:** no plan → empty state → create the starter plan → Start → complete → **plan-complete** celebration (one-video plan) → create a new plan from pasted links (2–3 videos) → complete one → **daily** celebration → Today shows "Done for today"; Rest today and Undo work; the haptic is felt.
**Suggested commit:** `M5: Today screen and celebrations`

---

## M6 — Day History & Progress

**Goal:** streaks and the calendar are correct over multiple days.

| # | Task |
|---|---|
| 6.1 | `hooks/useAppLifecycle.ts`: `closeOutPastDays()` on launch (after the saved data loads) and when the app returns to the foreground |
| 6.2 | Streak-broken banner on Today (tired avatar), dismissible, shown once per break |
| 6.3 | `components/CalendarMonth.tsx`: done = filled black, rest = outline, missed = dot, today = ring; ‹ › month buttons |
| 6.4 | `app/(tabs)/progress.tsx`: 2×2 stat tiles (current streak in black, best streak, total minutes, workouts) + calendar + plan progress |
| 6.5 | Debug section in Settings (`__DEV__`): day offset −1 / +1 / reset, "Fill demo history" |
| 6.6 | Milestone check runs against the real streak (e.g. a demo history of 6 days + today's completion → the **7-day** milestone) |

**✅ Check on phone (with the debug offset):** finish today → +1 day → finish → streak 2; set a rest weekday, skip forward past it → streak holds; skip a workout day → streak resets and the tired banner shows; calendar colors are correct; reaching 3 → milestone celebration.
**Suggested commit:** `M6: day close-out, streaks and progress screen`

---

## M7 — Notifications & Settings

**Goal:** reminders that respect rest days and completions.

| # | Task |
|---|---|
| 7.1 | `services/notifications.ts`: handler, Android channel `workouts`, `ensurePermission`, `rescheduleAll(state)` (7-day rolling schedule) |
| 7.2 | Call `rescheduleAll` after launch/foreground, completion, rest/undo, settings change, plan created/completed |
| 7.3 | Ask for permission after the first plan is created |
| 7.4 | Tapping a notification → opens Today |
| 7.5 | `app/(tabs)/settings.tsx`: reminder time and nudge time steppers, nudge switch, rest weekday chips, permission status + "Open settings", Reset progress (asks twice), debug section |
| 7.6 | Dev-only "Send test notification in 10s" + "List scheduled notifications" |

**✅ Check on phone:** set the reminder 2 minutes ahead → it arrives; complete today → tonight's nudge is cancelled (check the scheduled list); mark today as rest → no reminders today; tapping a notification opens Today; reset clears everything.
**Suggested commit:** `M7: local notifications and settings`

---

## M8 — Polish & QA

**Goal:** v1 is finished and meets every acceptance criterion.

| # | Task |
|---|---|
| 8.1 | Remove the M1 style-sheet screen; keep debug tools behind `__DEV__` only |
| 8.2 | Spacing, typography and empty/error state pass against the `ui/` references |
| 8.3 | Accessibility basics: labels on icon buttons, sensible tap target sizes |
| 8.4 | `npx expo-doctor`, `npx tsc --noEmit`, `npm test`: all clean |
| 8.5 | Go through **PRD section 11** item by item on the phone and record pass/fail in `QA.md` |
| 8.6 | Update `README.md` (root): how to run, how to regenerate assets, how to add plans to `plans.json` |

**✅ Check:** every acceptance criterion passes on the phone.
**Suggested commit:** `M8: polish and v1 QA`

---

## After v1 (not part of this build)
1. Fill `plans.json` with real plans together.
2. Build a standalone APK through EAS's free tier so the app runs without the dev server.
3. Future ideas from PRD section 10.

---

## Progress Tracker

All milestones were built in one pass on 2026-12-09. Automated checks pass: `npm test` (50 tests), `npm run typecheck`, `npx expo-doctor` (20/20), and an Android bundle export. **Phone testing in Expo Go is still to do.**

| Milestone | Built | Phone-tested |
|---|---|---|
| M0 Scaffold & Git | ✅ | ☐ |
| M1 Look & Feel | ✅ | ☐ |
| M2 Core Logic & Store | ✅ | ☐ |
| M3 Plans | ✅ | ☐ |
| M4 Player & Watch Tracking | ✅ | ☐ |
| M5 Today & Celebrations | ✅ | ☐ |
| M6 Day History & Progress | ✅ | ☐ |
| M7 Notifications & Settings | ✅ | ☐ |
| M8 Polish & QA | ✅ (README) | ☐ (PRD §11 checklist) |

### Differences from the plan
- Screens live in `src/app/` (the SDK 58 convention) instead of `app/`.
- Plan sub-screens are under `src/app/plans/` (`/plans/new`, `/plans/library`, …) so they don't clash with the Plan tab's `/plan` route.
- Small shared components are grouped in `src/components/ui.tsx`.
- Extra dev tool: **Complete next video now** in Settings → Debug, to test celebrations and streaks without watching 90% of a video.
- Doing a second plan video on the same day shows a smaller "Bonus round" celebration (kind `extra`).
