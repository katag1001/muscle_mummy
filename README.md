# Muscle Mummy

A personal Android app that turns YouTube workout videos into a daily habit: one plan, one video a day, honest 90% watch tracking, streaks, total minutes and a cheeky black-and-white avatar.

Planning docs live in [`context/`](./context): the PRD, the architecture and the build plan.

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (Android)
npx expo start --tunnel # if the phone can't reach your PC
```

## Install it on the phone (EAS)

The app is an installable APK built by EAS. It gets over-the-air updates from the `preview` channel.

```bash
npx eas-cli@latest build -p android --profile preview   # build the APK (only needed again after native changes)
```

Open the build link on the phone to install it.

## Publishing changes over the air

For any JS change, including new plans in `src/data/plans.json`:

```bash
npm test && npm run typecheck
npx eas-cli@latest update --channel preview --environment preview --platform android --message "Added 30-day pilates" --non-interactive
```

The app is mobile only (no web). Always pass `--platform android`: without it EAS also tries a web export, which fails because `react-native-web` isn't installed. The update is bundled straight from the working folder, so there's no need to commit first.

The phone downloads the update when the app opens and applies it on the next launch. Close and reopen the app, sometimes twice.

**You need a new APK build instead** when you add a library with native code, change native config in `app.json` (plugins, permissions, icon, splash), or upgrade the Expo SDK. Also bump `version` in `app.json` at the same time, because `runtimeVersion` follows it. That stops new updates being sent to old APKs that can't run them.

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

## Testing reminders and updates

**Settings → Reminders** has two buttons:
- **Test** sends a sample reminder 10 seconds later.
- **Upcoming** lists the scheduled reminders. The app keeps a rolling 30 days of them, refreshed every time it opens.

To try the "Fresh update ready" banner, install the preview APK and open it once. Then publish an update with `eas update`, and close and reopen the app. The update downloads in the background and the banner appears. Tap it to restart into the new version. The banner never shows in Expo Go or `expo start`.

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
