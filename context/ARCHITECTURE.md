# Muscle Mummy — Architecture & Build Plan

How the app described in [PRD.md](./PRD.md) is put together, and the order to build it in.

---

## 1. Guiding Principles

1. **Logic in plain functions, UI kept thin.** Streaks, day close-out, watch tracking and YouTube URL parsing are written as plain TypeScript functions in `src/lib/` that don't depend on React or the device. Screens just call them. That makes the tricky parts easy to unit test.
2. **One store, saved to the phone.** A single Zustand store holds `AppState`. It's saved to AsyncStorage and carries a `schemaVersion` so the saved data can be upgraded later.
3. **Store facts, calculate the rest.** Streaks, totals, "today's video" and calendar colors are always calculated from the stored data, never stored themselves.
4. **One clock.** All "what is today" logic goes through `src/lib/clock.ts`, so a debug date offset can be used to test streaks and missed days without waiting real days.
5. **Expo Go compatible.** Only libraries that run in Expo Go are used. There are no custom native modules.

---

## 2. Project Setup

```bash
npx create-expo-app my-react-native-app --template blank   # also runs git init
# then the contents were moved up so muscle_mummy/ itself is the app and the git repo root
# blank template is plain JavaScript with no router → convert to TypeScript + Expo Router
npx expo install typescript @types/react expo-router expo-linking expo-constants \
  react-native-safe-area-context react-native-screens expo-status-bar
npx expo install react-native-youtube-iframe react-native-webview \
  @react-native-async-storage/async-storage expo-notifications expo-haptics \
  expo-crypto react-native-reanimated react-native-worklets @expo-google-fonts/dm-sans expo-font \
  expo-splash-screen expo-image react-native-svg
npm i zustand date-fns
npm i -D sharp jest-expo jest @types/jest
```

Full step-by-step instructions are in [BUILD_PLAN.md](./BUILD_PLAN.md). **Claude never commits or pushes. Only the user does.**

`app.json`:
- `name: "Muscle Mummy"`, `slug: "muscle-mummy"`, `orientation: "portrait"`
- `icon` and `android.adaptiveIcon` → generated from `logo` (see section 6)
- `splash` → logo on a white background
- `plugins: ["expo-router", "expo-font", "expo-notifications"]`
- `userInterfaceStyle: "light"`

---

## 3. Folder Structure

```
muscle_mummy/                  # GIT REPO ROOT and the Expo app
├─ context/                    # planning docs: PRD.md, ARCHITECTURE.md, BUILD_PLAN.md
├─ ui/                         # design references (git-ignored; user deletes later)
├─ assets/source-images/       # SOURCE avatar JPEGs (unchanged originals)
├─ scripts/
│  └─ prepare-assets.mjs       # JPEG → transparent PNGs (black + white), icon, splash
├─ assets/
│  ├─ avatars/
│  │  ├─ black/<name>.png      # generated
│  │  └─ white/<name>.png      # generated
│  ├─ icon.png                 # generated
│  ├─ adaptive-icon.png        # generated
│  └─ splash.png               # generated
├─ app/                        # Expo Router screens
│  ├─ _layout.tsx              # root: fonts, waits for saved data to load, app lifecycle, notifications
│  ├─ (tabs)/
│  │  ├─ _layout.tsx           # custom black/white tab bar
│  │  ├─ index.tsx             # Today
│  │  ├─ plan.tsx              # Plan
│  │  ├─ progress.tsx          # Progress
│  │  └─ settings.tsx          # Settings
│  ├─ player/[slotId].tsx      # Player (full screen stack)
│  ├─ celebration.tsx          # Celebration (full screen modal)
│  └─ plan/
│     ├─ new.tsx               # choose: library / paste links
│     ├─ library.tsx           # pick a bundled template
│     ├─ links.tsx             # name + paste links
│     ├─ edit.tsx              # rename / reorder / delete / add
│     └─ swap/[slotId].tsx     # swap one video's link (modal)
└─ src/
   ├─ theme/
   │  ├─ tokens.ts             # colors, radius, spacing
   │  └─ type.ts               # font families + text styles
   ├─ components/
   │  ├─ Screen.tsx            # safe area + grey background + big title
   │  ├─ Button.tsx            # black pill / outline pill / text button
   │  ├─ Card.tsx              # grey or black ("hero") variant
   │  ├─ StatTile.tsx
   │  ├─ Avatar.tsx            # <Avatar name="yoga" tone="black|white" size={…} />
   │  ├─ ProgressRing.tsx      # react-native-svg circle ring with 90% marker
   │  ├─ CalendarMonth.tsx
   │  ├─ VideoRow.tsx          # thumbnail, title, status icon
   │  ├─ WorkoutCard.tsx       # Today's hero card
   │  ├─ EmptyState.tsx
   │  └─ TabBar.tsx
   ├─ lib/                     # plain functions, no React (unit tested)
   │  ├─ clock.ts              # today(), now(), debug offset
   │  ├─ dates.ts              # toDateKey, addDays, eachDayBetween, weekday helpers
   │  ├─ youtube.ts            # parseYouTubeId, thumbnailUrl, watchUrl
   │  ├─ oembed.ts             # fetchVideoMeta(youtubeId)
   │  ├─ watchTracking.ts      # applyTick, mergeRanges, totalSeconds, isComplete
   │  ├─ plan.ts               # nextVideo, planProgress, isPlanComplete, plan builders
   │  ├─ days.ts               # dayStatusFor, closeOutDays, todayStatus
   │  ├─ stats.ts              # currentStreak, bestStreak, totalMinutes, workoutsCompleted
   │  ├─ milestones.ts         # MILESTONES, milestoneFor(streak), avatar rotation
   │  ├─ copy.ts               # all user-facing cheeky messages in one place
   │  └─ ids.ts                # uuid()
   ├─ services/
   │  └─ notifications.ts      # permission, Android channel, rescheduleAll(state)
   ├─ store/
   │  ├─ types.ts              # all types from PRD section 7
   │  ├─ store.ts              # zustand + persist + actions
   │  ├─ migrations.ts
   │  └─ selectors.ts          # useTodayView, useStats, useActivePlan …
   ├─ hooks/
   │  ├─ useAppLifecycle.ts    # close-out + reschedule on launch/foreground
   │  ├─ useWatchTracker.ts    # polling loop around the player ref
   │  └─ useMetaBackfill.ts    # retry oEmbed for videos missing titles
   ├─ data/
   │  └─ plans.json            # bundled plan library
   └─ __tests__/               # jest tests for src/lib
```

---

## 4. Layers & Data Flow

```
┌──────────── app/ (screens) ─────────────┐
│ read via selectors, call store actions  │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼──────────┐   ┌──────────────────────────┐
│ src/store (Zustand)      │──▶│ AsyncStorage (persist)   │
│ state + actions          │   └──────────────────────────┘
└───────────────┬──────────┘
                │ uses
┌───────────────▼──────────┐   ┌──────────────────────────┐
│ src/lib (plain functions)│   │ src/services             │
│ days, stats, tracking…   │   │ notifications, oEmbed    │
└──────────────────────────┘   └──────────────────────────┘
```

- Screens **never** change state directly. They call store actions.
- Store actions use `src/lib` functions to work out the new state.
- Side effects (notifications, haptics, network) happen in hooks or screens **after** an action, never inside the logic functions.

---

## 5. Key Modules in Detail

### 5.1 `lib/clock.ts`

```ts
let debugOffsetDays = 0;                    // only settable in __DEV__
export const setDebugOffsetDays = (n: number) => { if (__DEV__) debugOffsetDays = n; };
export const now = () => addDays(new Date(), debugOffsetDays);
export const todayKey = () => toDateKey(now()); // "YYYY-MM-DD" in local time
```
A hidden **Debug** section in Settings (dev builds only) shows `+1 day / -1 day / reset` buttons to test close-out, streaks and milestones.

### 5.2 `lib/youtube.ts`

```ts
parseYouTubeId(input: string): string | null
```
- Trims the input. Accepts a raw 11-character ID, `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, `/live/`, `m.` and `music.` hosts, and ignores extra parameters.
- Validates the ID against `/^[A-Za-z0-9_-]{11}$/`.
- `thumbnailUrl(id) = https://i.ytimg.com/vi/${id}/hqdefault.jpg`

### 5.3 `lib/oembed.ts`

```ts
fetchVideoMeta(id): Promise<{ title: string; channel: string } | null>
// GET https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json
```
Returns `null` on any failure. Doesn't provide duration. `useMetaBackfill` retries for videos with `title === null` when the Plan screen is shown.

### 5.4 `lib/watchTracking.ts`: the 90% rule

```ts
type TrackerState = { ranges: [number, number][]; lastPos: number | null };

const MAX_STEP = 2.5; // seconds; covers 1s polling at up to 2× speed

applyTick(s: TrackerState, pos: number): TrackerState
  if s.lastPos !== null:
     d = pos - s.lastPos
     if 0 < d <= MAX_STEP: ranges = mergeRanges([...s.ranges, [s.lastPos, pos]])
     // d <= 0 (paused/rewound) or d > MAX_STEP (skipped ahead) → nothing added
  return { ranges, lastPos: pos }

resetAnchor(s) → { ...s, lastPos: null }   // call on pause / buffering / seek / unmount
mergeRanges(r)  → sort by start, merge overlapping/adjacent
totalSeconds(r) → Σ (end - start)
isComplete(watchedSec, durationSec) → durationSec > 0 && watchedSec / durationSec >= 0.9
```

### 5.5 `hooks/useWatchTracker.ts`

Wraps `react-native-youtube-iframe`:

- `<YoutubePlayer ref videoId play initialPlayerParams={{ start: lastPositionSec }} onChangeState onReady onError />`
- **onReady:** `await ref.getDuration()`. If the video has no saved duration, it's recorded with `setVideoDuration(slotId, d)`.
- **onChangeState:**
  - `playing` → start a 1-second `setInterval`
  - `paused` / `buffering` / `ended` → stop the interval and call `resetAnchor`
- **Each tick:** `pos = await ref.getCurrentTime()` → `applyTick` → update local state → if 5 seconds have passed since the last save, call `recordProgress(sessionId, ranges, pos, duration)`.
- **Unmount / app goes to background:** stop the interval, save immediately.
- **The completion check** runs on every tick. The first time `isComplete` becomes true, it calls `completeSession(sessionId)` and the screen moves to `/celebration`.
- **onError:** shows an error message with **Swap this video** and **Try again** buttons.

### 5.6 `lib/plan.ts`

```ts
nextVideo(plan): PlanVideo | null            // first with completedOn === null
planProgress(plan): { done: number; total: number }
isPlanComplete(plan): boolean                // total > 0 && done === total
buildPlanFromTemplate(t: PlanTemplate): Plan // parse every url, carry title/duration
buildPlanFromLinks(name, urls[]): Plan
```

### 5.7 `lib/days.ts`: day close-out

```ts
planActiveOn(plans, date): boolean
  // some plan with toDateKey(createdAt) <= date
  //   and (completedAt === null || toDateKey(completedAt) >= date)

dayStatusFor(state, date): DayStatus
  if sessions.some(s => s.date === date && s.completed && !s.isRewatch) → 'done'
  if restWeekdays.includes(weekday(date)) || manualRestDates.includes(date) → 'rest'
  if !planActiveOn(plans, date) → 'no-plan'
  → 'missed'

closeOutDays(state, today): Pick<AppState, 'dayLog' | 'lastClosedDate'>
  start = lastClosedDate ? addDays(lastClosedDate, 1) : firstUseDate
  for each date in [start, today - 1]:
     dayLog[date] = { date, status: dayStatusFor(state, date) }
  lastClosedDate = today - 1   (only if that's >= start - 1)

todayStatus(state, today): 'done' | 'rest' | 'pending' | 'no-plan'
```

This is **run** on app start (after saved data loads) and on every switch back to the foreground, through `useAppLifecycle`.

### 5.8 `lib/stats.ts`

```ts
// statuses = dayLog plus today's live status (pending is treated as neutral)
currentStreak(dayLog, todayStatus, today):
  count = todayStatus === 'done' ? 1 : 0
  walk d = today-1, today-2 … back to firstUseDate:
     done            → count++
     rest | no-plan  → continue (bridge)
     missed          → stop
  return count

bestStreak(dayLog, todayStatus, today)  // one pass forward, same rules, keep max
totalMinutes(sessions) = floor(Σ watchedSec / 60)
workoutsCompleted(dayLog, todayStatus) = #done (+1 if today done)
streakJustBroken(dayLog, lastSeenStreak) // drives the "tired" message on Today
```

### 5.9 `lib/milestones.ts`

```ts
MILESTONES = [3, 7, 14, 30, 50, 100]
MILESTONE_AVATARS = ['running', 'skipping', 'boxing', 'kettle_bell']
milestoneFor(streak): { days, headline, avatar } | null   // exact match only
```
Avatar = `MILESTONE_AVATARS[MILESTONES.indexOf(days) % 4]`. Headlines live in `copy.ts`.

### 5.10 `services/notifications.ts`

- **Setup (root layout):** `setNotificationHandler` (show alert while app open), create Android channel `"workouts"` with high importance.
- **`ensurePermission()`:** asks the first time reminders are needed (after a plan is created). The result is shown in Settings.
- **`rescheduleAll(state)`:**
  1. `cancelAllScheduledNotificationsAsync()`
  2. If there's no active plan → stop.
  3. For each day `d` from today to today+6:
     - Skip if `d` is a rest day (weekday or manual).
     - Skip today entirely if `todayStatus === 'done'`.
     - Schedule the **reminder** at `reminderTime` on `d` if it's in the future.
     - If `nudgeEnabled`, schedule the **nudge** at `nudgeTime` on `d` if it's in the future.
  4. Trigger: `{ type: SchedulableTriggerInputTypes.DATE, date, channelId: 'workouts' }`
  5. Message text is taken from `copy.ts`, rotating through a few variants.
- **Called after:** launch, returning to foreground, `completeSession`, `markRestToday` / `undoRestToday`, settings changes, plan created or completed.
- **Tapping a notification** → `router.push('/')` through `addNotificationResponseReceivedListener`.

> Expo Go note: notifications scheduled on the phone still work in Expo Go on Android. Only remote push notifications were removed, and we don't use them.

---

## 6. Store (`src/store/store.ts`)

```ts
const useStore = create<AppState & Actions>()(
  persist((set, get) => ({ ...initialState, ...actions }), {
    name: 'muscle-mummy',
    storage: createJSONStorage(() => AsyncStorage),
    version: 1,
    migrate,                         // from migrations.ts
    onRehydrateStorage: () => () => useHydrated.setState({ done: true }),
  })
);
```

`firstUseDate` is set to today the first time the app starts.

### Actions

| Action | What it does |
|---|---|
| `createPlanFromTemplate(templateId)` | Builds the plan, appends it, sets `activePlanId` |
| `createPlanFromLinks(name, urls)` | Same, from pasted links |
| `renamePlan(planId, name)` | |
| `addVideos(planId, urls)` | Adds to the end of the plan |
| `removeVideo(planId, slotId)` | |
| `moveVideo(planId, slotId, toIndex)` | Reorders the plan |
| `swapVideo(planId, slotId, url)` | Updates youtubeId, url; resets title, channel and durationSec to null (then re-fetched); keeps `completedOn` |
| `setVideoMeta(slotId, {title, channel})` | |
| `setVideoDuration(slotId, sec)` | |
| `startOrResumeSession(slotId)` → `WatchSession` | Finds the session for (today, slotId) or creates one. `isRewatch = video.completedOn !== null` |
| `recordProgress(sessionId, ranges, lastPos, duration)` | Updates the ranges, `watchedSec`, `lastPositionSec` |
| `completeSession(sessionId)` → `CompletionResult` | Marks the session completed. If it's not a rewatch, sets `video.completedOn = today`, and if the plan is now complete, sets `plan.completedAt`. Returns `{ kind: 'daily' \| 'milestone' \| 'plan' \| 'rewatch', streak, minutesAdded, milestone? , planRecap? }` |
| `markRestToday()` / `undoRestToday()` | |
| `closeOutPastDays()` | Runs `closeOutDays` |
| `updateSettings(partial)` | |
| `resetAll()` | Back to the starting state (keeps settings) |

**Rules in `completeSession`:**
- Celebration type priority: `plan` > `milestone` > `daily`. A rewatch → `rewatch` (no celebration, just a toast).
- A milestone is checked only if this is the **first** plan completion today (the streak only goes up once per day).
- `minutesAdded = round(session.watchedSec / 60)`.

### Selectors (`selectors.ts`)
- `useActivePlan()`
- `useTodayView()` → `{ status, video, session (for resume %), plan progress, showStreakBroken }`
- `useStats()` → `{ currentStreak, bestStreak, totalMinutes, workoutsCompleted }`
- `useCalendarMonth(year, month)` → `[{ date, status | 'today' | 'future' | 'before-start' }]`

Use `useShallow` or memoized selectors so the screens don't re-render on every tracking tick.

---

## 7. Screens

### Root `app/_layout.tsx`
1. Keep the splash screen up until fonts are loaded **and** the saved data has loaded.
2. Set the first-use date if needed → `closeOutPastDays()` → `rescheduleAll()`.
3. Mount `useAppLifecycle` (AppState `active` → close-out + reschedule).
4. Stack: `(tabs)`, `player/[slotId]` (fullScreen), `celebration` (fullScreenModal, no back gesture), `plan/*` (modals).

### Today `(tabs)/index.tsx`
Switches on `useTodayView().status`:
- `no-plan` → `EmptyState` (running avatar) + "Create a plan" → `/plan/new`
- `pending` → `WorkoutCard` (black hero) with Start or Resume NN% → `/player/[slotId]` + "Rest today" text button
- `rest` → yoga avatar + "Rest day 🌿" + "Work out anyway" + "Undo rest" (manual rest only)
- `done` → thumbs_up avatar + "Done for today ✓" + a link to rewatch
- When the plan is complete and nothing is active → lifting avatar + "Create a new plan"
- Top: logo, streak tile (black) + minutes tile (grey)
- If `showStreakBroken`, a dismissible banner with the tired avatar is shown

### Player `player/[slotId].tsx`
- Calls `startOrResumeSession(slotId)` when the screen opens
- 16:9 player at full width, then `ProgressRing` (watched %, 90% marker) and the title
- Back arrow saves progress
- On completion → `router.replace('/celebration', result)` + `Haptics.notificationAsync(Success)`

### Celebration `celebration.tsx`
- White screen. The avatar scales from 0.6 → 1 with a spring (reanimated), then the headline and stats fade in.
- `daily` → celebrate avatar, "Workout done! 💪", "12 🔥 streak · +28 min"
- `milestone` → milestone avatar, milestone headline
- `plan` → lifting avatar, recap card, "CREATE A NEW PLAN" button + "Later" button
- A black **DONE** pill → `router.dismissTo('/')`

### Plan `(tabs)/plan.tsx`
- Plan name, "X of N" + bar, **Edit** and **New plan** buttons
- A list of `VideoRow` items (✓ done, ▶ next, number for upcoming). Tapping one opens a menu: Play/Rewatch, Swap link
- Mounts `useMetaBackfill`

### New / Library / Links / Edit / Swap
- **New:** two big cards: "From library" and "Paste links"
- **Library:** the list of `plans.json` templates (name + video count) → create → back to Today
- **Links:** name input + multiline input. Each line is parsed live and shown with ✓ or ✗, and the Save button is disabled while any line is invalid. Info is fetched after saving.
- **Edit:** rename, up/down buttons to reorder (simple and reliable, with no drag-and-drop library), delete with a confirmation, "Add links"
- **Swap:** shows the current video, a URL input, a live preview of the new video's thumbnail and title, and a Save button

### Progress `(tabs)/progress.tsx`
- A 2×2 grid of `StatTile`s (current streak in black)
- `CalendarMonth` with ‹ › buttons to change month
- Active plan progress bar

### Settings `(tabs)/settings.tsx`
- Reminder time and nudge time (a simple hour/minute stepper, so no time-picker library is needed), nudge on/off switch
- Rest weekday chips M T W T F S S (black when selected)
- Notification permission status + "Open settings" link
- Reset progress (asks twice)
- Debug section (`__DEV__` only): date offset ±1 day, "Fill demo history"

---

## 8. Design System (`src/theme`)

```ts
export const colors = {
  black: '#111111', white: '#FFFFFF', bg: '#F4F4F4', card: '#E8E8E8',
  border: '#DDDDDD', muted: '#8A8A8A',
};
export const radius = { card: 20, tile: 16, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const fonts = { regular: 'DMSans_400Regular', medium: 'DMSans_500Medium', bold: 'DMSans_700Bold' };
export const text = {
  title:  { fontFamily: fonts.bold, fontSize: 34, color: colors.black },
  h2:     { fontFamily: fonts.bold, fontSize: 22 },
  body:   { fontFamily: fonts.regular, fontSize: 15 },
  label:  { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  button: { fontFamily: fonts.bold, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase' },
  big:    { fontFamily: fonts.bold, fontSize: 40 },
};
```

### Asset pipeline (`scripts/prepare-assets.mjs`, uses `sharp`)
For each `assets/source-images/*.jpeg`:
1. Convert to greyscale and trim the extra white margin around the drawing.
2. **Alpha = 255 − brightness** (white becomes transparent, black lines stay solid; anti-aliased edges are kept).
3. Write `assets/avatars/black/<name>.png` (RGB = #111) and `assets/avatars/white/<name>.png` (RGB = #FFF).
4. Resize to at most 600px on the long side.

Then for the logo:
- `icon.png`: 1024×1024, white background, logo at about 70%
- `adaptive-icon.png`: 1024×1024, transparent, logo at about 55% (inside Android's safe area), with `backgroundColor: '#FFFFFF'` in app.json
- `splash.png`: the logo, used with `resizeMode: contain` on a white background

`Avatar.tsx` keeps a fixed list of `require()`d files: `{ black: { celebrate: require(...) … }, white: { … } }`.

---

## 9. Plan Library File (`src/data/plans.json`)

```json
[
  {
    "id": "starter",
    "name": "Starter Plan",
    "videos": [
      { "url": "https://www.youtube.com/watch?v=zTgUQKVR740" }
    ]
  }
]
```
v1 ships with **one starter plan containing the single test video** `zTgUQKVR740`. Its title and channel come from oEmbed, and its duration from the player. Real plans are added together later. When the file is read, it's checked: invalid URLs are logged in dev and skipped.

---

## 10. Testing

### Unit tests (jest-expo) for `src/lib`
| Module | Key cases |
|---|---|
| `youtube` | All URL formats, junk input, raw IDs, extra parameters |
| `watchTracking` | Normal play → full coverage; skip ahead → no coverage; rewind and replay → no double count; 2× speed counted; exactly 90% boundary |
| `days` | Done beats rest; rest weekday; manual rest; no-plan before the first plan and after a plan is completed; multi-day gap close-out; doesn't run twice for the same day |
| `stats` | Rest days bridge but don't add; missed day resets; today pending doesn't break it; best streak across a gap |
| `plan` | nextVideo after reorder/delete; swap keeps completion; plan complete detection |
| `milestones` | Exact matches only; avatar rotation |

### Manual on-device checklist
Go through PRD section 11 (acceptance criteria) in Expo Go, using the debug date offset for the multi-day scenarios.

---

## 11. Build Order (Milestones)

Each milestone ends with something working on the phone.

| # | Milestone | Done when |
|---|---|---|
| **M0** | **Scaffold**: Expo app, dependencies, git, TypeScript, jest set up | App opens in Expo Go |
| **M1** | **Look & feel**: theme, fonts, asset script + generated PNGs, `Screen`, `Button`, `Card`, `StatTile`, `Avatar`, custom tab bar, 4 placeholder tabs, icon and splash | Tabs show in the black-and-white style with avatars |
| **M2** | **Core logic + store**: types, `lib/*` functions with unit tests, Zustand store saved to the phone, first-use setup | `npm test` passes; state survives an app restart |
| **M3** | **Plans**: plans.json, New/Library/Links/Edit/Swap screens, oEmbed info, Plan tab list | A plan can be created both ways and fully edited |
| **M4** | **Player + tracking**: player screen, `useWatchTracker`, ring, resume, error handling | Skipping ahead doesn't complete; real watching does; resume works |
| **M5** | **Today + celebrations**: all Today states, Rest today, celebration screen (daily, milestone, plan), haptics | The full daily loop works start to finish |
| **M6** | **Days + Progress**: close-out on launch and foreground, streak-broken banner, stat tiles, calendar, debug date offset | Multi-day scenarios behave correctly with the debug offset |
| **M7** | **Notifications + Settings**: permission, channel, `rescheduleAll`, Settings screen, opening the app from a notification | Reminders and the nudge fire on time; none on rest days; nudge cancelled after completion |
| **M8** | **Polish & QA**: copy pass, empty and error states, PRD acceptance checklist | All acceptance criteria pass |

After v1: build a standalone APK through EAS (free tier), then fill `plans.json` with real plans together.

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| A video doesn't allow embedding | Clear error message + one-tap Swap |
| `getCurrentTime()` calls to the WebView player are slow or uneven | 2.5s maximum step, anchor reset on pause and buffering, polling only while playing |
| Notifications stop if the app isn't opened for a week | Documented limitation; 7-day rolling schedule |
| Saved data structure changes later | `schemaVersion` + `migrate` function from day one |
| Dates and time zones | All date keys are local `YYYY-MM-DD` from one clock module; date-fns used for date maths |
| Re-render cost during playback | Tracking state stays local to the player screen and is saved at most every 5 seconds |
