# Muscle Mummy

A personal Android app that turns YouTube workout videos into a daily habit: one plan, one video a day, honest 90% watch tracking, streaks, total minutes and a cheeky black-and-white avatar.

Planning docs live in [`context/`](./context): the PRD, the architecture and the build plan.

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (Android)
npx expo start --tunnel # if the phone can't reach your PC
```

## Checks

```bash
npm test           # unit tests for the logic in src/lib and the store
npm run typecheck  # TypeScript
npx expo-doctor    # dependency / config health
```

## Adding plans to the library

Edit [`src/data/plans.json`](./src/data/plans.json). Each plan is a name plus YouTube links in order; `title` and `durationSec` are optional (they're filled in automatically).

```json
{
  "id": "pilates-30",
  "name": "30-Day Pilates",
  "videos": [
    { "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX" },
    { "url": "https://youtu.be/YYYYYYYYYYY", "title": "Day 2: Core", "durationSec": 1200 }
  ]
}
```

`npm test` checks that every link in the file is a valid YouTube link.

## Regenerating the avatar images

The originals are in `assets/source-images/`. To rebuild the transparent PNGs, app icon and splash:

```bash
npm run assets
```

## Testing multi-day behaviour

In development builds, **Settings → Debug** lets you shift "today" by ±1 day, complete the next video instantly, send a test notification and list scheduled reminders.

## Project layout

```
src/app/         screens (Expo Router)
src/components/  UI building blocks
src/lib/         plain logic: dates, YouTube links, watch tracking, days, streaks
src/store/       saved state (Zustand + AsyncStorage) and selectors
src/services/    notifications
src/hooks/       app lifecycle, watch tracker, title backfill
src/data/        bundled plan library
```
