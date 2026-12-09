# Muscle Mummy — Product Requirements Document (v1)

**Status:** Draft for build
**Date:** 2026-12-09
**Audience:** Personal use (single user, one Android phone)

---

## 1. Overview

Muscle Mummy is a personal Android app that turns YouTube workout videos into a daily habit. The user follows one **plan**, an ordered list of YouTube workout videos. Each day the app reminds her to do the next video, plays it inside the app, checks that she actually watched at least 90% of it, and tracks her progress (streak, total minutes and a calendar). It celebrates with a hand-drawn avatar.

There is **no backend**. All data lives on the device. Video playback uses YouTube's official embedded player.

### 1.1 Goals
- Make it effortless to know **what workout to do today**.
- Make completion **honest**: it only counts if at least 90% of the video was actually played.
- Keep motivation up with **streaks, total minutes, a calendar and celebrations**.
- Provide a simple, clean **black-and-white** look with a friendly avatar.

### 1.2 Non-goals (v1)
- Publishing to the Play Store or App Store, or supporting other users.
- iOS support.
- Accounts, login, cloud sync, backup or a backend of any kind.
- The YouTube Data API (search, browsing, playlists) and API keys.
- Downloading videos, offline playback, background or audio-only playback.
- Dark mode.
- Social features or sharing.

---

## 2. Platform and Constraints

| Item | Decision |
|---|---|
| Platform | Android only |
| Framework | React Native via **Expo** (latest SDK), TypeScript |
| Runtime (v1) | **Expo Go** during development. A standalone build comes later and is out of scope here. |
| Backend | None. All data is stored on the device. |
| Video | Official YouTube IFrame player (`react-native-youtube-iframe`) |
| Video info | YouTube **oEmbed** (no API key) for title and channel. Duration is learned from the player or set in the plan file. |
| Network | Required to play videos. Everything else works offline. |

**YouTube rules followed:** the player is not modified or covered, ads are not blocked, nothing is downloaded, and only video IDs plus our own data are stored.

---

## 3. Core Concepts

| Concept | Definition |
|---|---|
| **Plan** | An ordered list of YouTube videos, which acts as a queue. Only one plan is active at a time. |
| **Plan library** | Plan templates bundled with the app in a JSON file (`plans.json`). The user copies one to start a plan. |
| **Today's workout** | The **first unfinished video** in the active plan. |
| **Completion** | A video counts as complete when **at least 90% of its duration has been actually played** (unique seconds; skipping ahead doesn't count). |
| **Rest day** | A day with no workout expected. It is either a fixed weekly rest day (set in Settings) or a "Rest today" tap. Rest days don't advance the plan and don't break the streak. |
| **Missed day** | A past day that wasn't completed, wasn't a rest day, and had an active plan. It resets the streak. The plan doesn't move on; the same video is waiting next time. |
| **Streak** | The number of **workout days** in a row. Rest days and no-plan days bridge the gap but don't add to the count. A missed day resets it to 0. |
| **Total minutes** | All video time actually played: every session, including unfinished attempts and rewatches. |
| **Rewatch** | Playing an already-finished video. Its minutes count toward the total, but it doesn't advance the plan or count for the streak. |

---

## 4. Functional Requirements

### 4.1 Plans

- **FR-P1:** On first launch with no plans, the app shows an empty state with the avatar and a "Create your first plan" button.
- **FR-P2: Create a plan from the library.** The user picks a template from `plans.json`. The app makes a copy that she can edit. Later edits never change the bundled file.
- **FR-P3: Create a plan from links.** The user enters a plan name and pastes YouTube links, one per line or one at a time. The app accepts these formats:
  - `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/shorts/ID`, `m.youtube.com/...`, and links with extra parameters (`&t=`, `&list=`, etc.)
  - Invalid links are flagged next to the link and can't be saved.
- **FR-P4: Video info.** For each video, the app gets the title and channel via oEmbed. If that fails (offline, private video), the video still saves and shows the URL as its title, and the app tries again later.
- **FR-P5: Duration.** Taken from the plan file if given. Otherwise it's recorded from the player the first time the video loads and then saved.
- **FR-P6: Edit a plan.** The user can rename it, **swap a video's link**, **reorder**, **delete** and **add** videos, including in a plan she has already started.
  - Swapping a link on a **finished** video keeps it finished. Only what plays on a rewatch changes.
  - After any change, today's workout is again the first unfinished video in the current order.
- **FR-P7: One active plan.** Starting a new plan makes it the active one. Older plans are kept as history but can't be resumed in v1.
- **FR-P8: Plan complete.** When the last video is completed, the plan is marked complete, the plan-complete celebration plays (see 4.6), and then the app asks "Create a new plan?". Until a new plan is started, days are recorded as `no-plan` and don't break the streak.

### 4.2 Today (home)

- **FR-T1:** Shows the logo or header, the **current streak 🔥** and **total minutes**.
- **FR-T2: Today's workout card** (black card): thumbnail, title, channel, duration, "Video X of N" and a **Start** button. It shows **Resume (NN%)** if there's an unfinished session today.
- **FR-T3: Rest day.** If today is a fixed rest day or was marked rest, it shows the **yoga** avatar and "Rest day". There's also a "Work out anyway" option, which counts normally if completed.
- **FR-T4: "Rest today" button.** Marks today as a rest day (there's no limit on how many). It can be undone the same day. It's hidden once today's workout is done.
- **FR-T5: Done for today.** After completion, it shows the **thumbs_up** avatar and a "Done for today ✓" message. Rewatching or doing an extra video is still possible.
- **FR-T6: Streak broken.** If the streak was reset by a missed day since the last visit, it shows the **tired** avatar with a cheeky, encouraging message ("Let's get back to it").
- **FR-T7: No active plan.** Shows the empty state with the "Create a plan" button.

### 4.3 Player and Watch Tracking

- **FR-W1:** Plays the video in the official YouTube player inside the app. Fullscreen is allowed.
- **FR-W2: Tracking.** About once a second while the player is **playing**, the app reads the current position:
  - If the position moved forward by a normal amount since the last reading (≤ ~2.5s), that stretch is added to the watched ranges.
  - Jumps (skipping ahead or back) aren't counted. Tracking continues from the new position.
  - Watched ranges are merged, so replaying a section doesn't count twice. `watchedSec` = total length of the merged ranges.
- **FR-W3: Progress ring.** Shows watched % with a marker at 90%.
- **FR-W4: Completion.** When `watchedSec / durationSec ≥ 0.9`, the session is marked complete and the celebration starts. If the duration is unknown, completion is checked once the player reports it.
- **FR-W5: Resume.** Reopening the same video on the same day continues the same session (same ranges) and starts playback from the last position.
- **FR-W6: Saving.** Session progress is saved regularly (at least every 5 seconds and when leaving the screen or backgrounding the app), so a crash loses very little.
- **FR-W7: Errors.** If a video can't play (embedding disabled, removed, private, or no internet), the app shows a clear message and offers **"Swap this video"** (go to swapping the link) or "Try again".
- **FR-W8: Rewatches** of finished videos are tracked the same way but marked `isRewatch`. They add minutes only.

### 4.4 Rest Days, Missed Days and the Day Log

- **FR-D1: Fixed rest weekdays** are set in Settings (any combination of Mon–Sun).
- **FR-D2: Closing out past days.** On app launch and when the app returns to the foreground, every past day since the last close-out (and on or after first use) is given a fixed status:
  1. A finished plan video that day (not a rewatch) → `done`
  2. Otherwise, a fixed rest weekday or a manual rest tap → `rest`
  3. Otherwise, no active plan that day → `no-plan`
  4. Otherwise → `missed`
- **FR-D3:** Statuses are permanent once set. Changing rest weekdays later doesn't rewrite history.
- **FR-D4:** **Today** is never written to the log. Its status (done, rest or pending) is worked out live.
- **FR-D5:** All dates use the phone's **local date** (`YYYY-MM-DD`).
- **FR-D6:** One completed plan video per day counts for the day. More completions on the same day still advance the plan (the user can do extra videos) but don't add extra streak days.

> **Note on FR-D6:** doing two plan videos in one day advances the queue by two but counts as one workout day for the streak.

### 4.5 Progress

- **FR-S1: Stat tiles:** current streak (black tile), best streak, total minutes and workouts completed.
- **FR-S2: Calendar:** a month grid. Filled black = done, outlined = rest, small dot or faded = missed, plain = no-plan or before first use. Today is highlighted. The user can switch between months.
- **FR-S3: Active plan progress:** "X of N videos" and a progress bar.

### 4.6 Celebrations

No confetti. Everything stays black and white.

- **FR-C1: Daily completion.** The **celebrate** avatar pops in with a spring bounce, the phone gives a **success vibration** (`expo-haptics`), and the screen shows the updated streak ("12 🔥") and minutes added ("+28 min") as text, plus a black pill **DONE** button that returns to Today.
- **FR-C2: Streak milestones** at **3, 7, 14, 30, 50 and 100** workout days. These use the same celebration, but with a milestone avatar that rotates through **running, skipping, boxing, kettle_bell** and a milestone headline (e.g. "ONE WEEK STRONG"). A milestone celebrates again each time it's reached, including after a reset.
- **FR-C3: Plan complete.** The **lifting** avatar and a recap card (videos completed, total minutes for this plan, best streak during the plan), then a **"Create a new plan"** button.
- **FR-C4:** Rewatches don't trigger a celebration.

### 4.7 Notifications

- **FR-N1: Daily reminder** at a time the user chooses (default 08:00).
- **FR-N2: Evening nudge** at a second time (default 19:00), which can be turned off.
- **FR-N3:** There are **no notifications on rest days** (fixed or manual).
- **FR-N4: Rolling schedule.** Notifications are scheduled on the phone for the **next 7 days**. The app reschedules on launch, on returning to the foreground, after a workout is completed, after "Rest today" is tapped, and after reminder settings change.
- **FR-N5:** Completing today's workout **cancels today's evening nudge**.
- **FR-N6:** When there's no active plan, no workout reminders are sent.
- **FR-N7:** The app asks for notification permission the first time reminders are needed. If permission is denied, Settings shows a note explaining how to turn it on.
- **FR-N8:** Tapping a notification opens Today.
- **Known limitation:** if the app isn't opened for more than 7 days, reminders stop until it's opened again.

**Example message (cheeky and warm):**
- Reminder: "Your workout's ready. Muscle Mummy is waiting 💪"
- Nudge: "Still time! Today's workout won't watch itself."

### 4.8 Settings

- Reminder time, evening nudge on/off and time.
- Fixed rest weekdays.
- Notification permission status.
- **Reset all progress** (with a confirmation step): clears sessions, the day log, plans and streaks.

---

## 5. Screens and Navigation

Bottom tabs: **Today · Plan · Progress · Settings**. The active tab icon sits in a black circle.

| Screen | Contents |
|---|---|
| **Today** | Header, streak and minutes, today's workout card or rest/done/empty state, Rest today button |
| **Player** (full screen, pushed from Today or Plan) | YouTube player, progress ring with 90% marker, title |
| **Celebration** (full screen) | Avatar, headline, streak and minutes text, DONE button |
| **Plan** | Plan name, progress, ordered video list (done ✓, next ▶, upcoming); tap a video to play, rewatch or swap its link; Edit and New plan buttons |
| **New plan** | Choose: From library or Paste links |
| **Edit plan** | Rename, add, swap, reorder and delete videos |
| **Progress** | Stat tiles, calendar |
| **Settings** | Reminders, rest weekdays, reset |

### Main flows
1. **Daily:** notification → Today → Start → Player → 90% → Celebration → DONE → Today ("Done for today ✓")
2. **Rest:** Today → Rest today → yoga state, and the evening nudge is cancelled
3. **Swap a link:** Plan → tap video → Swap link → paste → info is fetched and saved
4. **Plan complete:** last video reaches 90% → plan-complete celebration → Create a new plan → New plan
5. **First launch:** empty state → Create plan → library or links → Today

---

## 6. Design

### 6.1 Visual style
Based on the reference images in `/ui`: minimal, black and white, soft greys and rounded shapes.

| Token | Value |
|---|---|
| Black | `#111111` |
| White | `#FFFFFF` |
| Background grey | `#F4F4F4` |
| Card grey | `#E8E8E8` |
| Border | `#DDDDDD` |
| Secondary text | `#8A8A8A` |
| Corner radius | 16–20 (cards), fully rounded (buttons) |
| Font | **DM Sans** (Regular, Medium, Bold) |
| Page titles | Large and bold (~32–36) |
| Buttons | Black pill with white text; labels uppercase with wide letter spacing |

- The most important card on each screen is **filled black**. The rest are grey.
- Icons are simple outlines.
- No accent color. No dark mode.

### 6.2 Avatar usage

| Asset | Used for |
|---|---|
| `logo` | App icon, splash screen, Today header |
| `celebrate` | Daily completion celebration |
| `thumbs_up` | Today's "Done for today" state |
| `yoga` | Rest day state |
| `tired` | Streak broken / missed day message |
| `lifting` | Plan complete celebration |
| `running`, `skipping`, `boxing`, `kettle_bell` | Milestone celebrations (rotating), empty states, decorative spots |

**Asset prep:** the source JPEGs have white backgrounds. They need to be converted to **transparent PNGs** (black lines), plus **white-line versions** for use on black cards. The logo also needs a padded square version for the Android app icon and splash screen.

### 6.3 Tone
Cheeky, warm and encouraging. Short sentences. Emoji used sparingly (🔥 💪 🌿).

---

## 7. Data Model

Everything is stored in one saved state object (Zustand saved to AsyncStorage). Stats are calculated from it, not stored.

```ts
// Bundled library (src/data/plans.json)
type PlanTemplate = {
  id: string;
  name: string;
  videos: { url: string; title?: string; durationSec?: number }[];
};

type Plan = {
  id: string;
  name: string;
  templateId: string | null;
  videos: PlanVideo[];          // order = queue
  createdAt: string;            // ISO timestamp
  completedAt: string | null;
};

type PlanVideo = {
  slotId: string;               // stays the same when the link is swapped
  youtubeId: string;
  url: string;
  title: string | null;
  channel: string | null;
  durationSec: number | null;
  completedOn: string | null;   // YYYY-MM-DD
};

type WatchSession = {
  id: string;
  date: string;                 // YYYY-MM-DD local
  planId: string;
  slotId: string;
  youtubeId: string;
  watchedRanges: [number, number][];
  watchedSec: number;
  lastPositionSec: number;
  durationSec: number | null;
  completed: boolean;
  isRewatch: boolean;
  updatedAt: string;
};

type DayStatus = 'done' | 'rest' | 'missed' | 'no-plan';
type DayRecord = { date: string; status: DayStatus };

type Settings = {
  reminderTime: string;         // "HH:mm"
  nudgeEnabled: boolean;
  nudgeTime: string;            // "HH:mm"
  restWeekdays: number[];       // 0 = Sun … 6 = Sat
};

type AppState = {
  schemaVersion: number;
  plans: Plan[];
  activePlanId: string | null;
  sessions: WatchSession[];
  dayLog: Record<string, DayRecord>;
  manualRestDates: string[];
  lastClosedDate: string | null;
  firstUseDate: string;
  settings: Settings;
};
```

**Calculated values**
- **Current streak:** walk back from today (or from yesterday if today is pending or rest) and count `done` days. Skip over `rest` and `no-plan` days. Stop at the first `missed` day.
- **Best streak:** the longest such run in the log, including today.
- **Total minutes:** `sum(sessions.watchedSec) / 60`, rounded down.
- **Workouts completed:** the number of days with status `done`, plus today if done.

---

## 8. Tech Stack

| Area | Choice |
|---|---|
| Framework | Expo (latest SDK), TypeScript |
| Navigation | Expo Router (tabs + stack) |
| Player | `react-native-youtube-iframe` + `react-native-webview` |
| State | Zustand + `persist` middleware |
| Storage | `@react-native-async-storage/async-storage` |
| Notifications | `expo-notifications` |
| Animation | `react-native-reanimated` |
| Graphics | `react-native-svg` (progress ring, icons) |
| Haptics | `expo-haptics` |
| Fonts | `@expo-google-fonts/dm-sans` |
| Dates | `date-fns` |
| IDs | `expo-crypto` (`randomUUID`) |

---

## 9. Edge Cases

| Case | Behavior |
|---|---|
| Video has embedding disabled, or is removed or private | Error message + "Swap this video" |
| Offline | Today, Plan, Progress and Settings still work. The player shows "You're offline". |
| Video info (oEmbed) fails | Show the URL as the title and try again when the plan is next viewed |
| App not opened for several days | Those days are closed out on next launch (missed or rest). Reminders stop after 7 days. |
| Workout started before midnight, finished after | The session belongs to the date it **started**. Completion counts for that date if it's completed within the same session. |
| Rest weekdays changed | Only affects today and later days |
| Today marked rest, then workout done | Counts as `done` |
| Plan edited so all videos are complete | The plan is marked complete. No celebration; the "Create a new plan" prompt appears on Today. |
| Deleting a whole plan | Not in v1. Starting a new plan replaces the active one, and the old one stays in history. |
| Playback speed above 1× | Allowed. The 90% is measured on video position, not real time (fine for personal use). |
| Duplicate video in a plan | Allowed; each position is tracked separately |

---

## 10. Out of Scope / Future Ideas
- Standalone APK build through EAS (planned next, after v1 works in Expo Go)
- Export and import of data (backup)
- Multiple active plans, or resuming old plans
- YouTube playlist import (would need the Data API)
- Weekly goals, badges screen
- Home screen widget

---

## 11. Acceptance Criteria (v1)

1. A plan can be created from the bundled library and from pasted links, and its links can be swapped, reordered, deleted and added in the app.
2. Today always shows the first unfinished video, or the correct rest/done/empty state.
3. Skipping to the end of a video does **not** complete it. Watching at least 90% does.
4. Closing the app mid-video and reopening it the same day resumes from the same point with the same progress.
5. Rest days (fixed and manual) keep the streak alive without adding to it. Missed days reset it. The plan never skips a video.
6. Total minutes includes all actual watch time.
7. The daily celebration, milestone celebrations and plan-complete celebration appear at the right moments, with haptics.
8. Daily reminders and evening nudges fire at the set times, don't fire on rest days, and the nudge is cancelled after completion.
9. All data survives app restarts.
10. The look matches the black-and-white reference style and uses the avatar assets as described.
