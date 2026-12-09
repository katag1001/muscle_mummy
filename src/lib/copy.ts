/** Every user-facing message lives here. Tone: cheeky, warm, encouraging. */

const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length];

export const copy = {
  appName: 'Muscle Mummy',

  todayGreeting: (seed: number) =>
    pick(['Ready when you are.', "Let's get those arms burning.", 'Muscle Mummy reporting for duty.', 'Today’s the day. Again.'], seed),

  noPlanTitle: 'No plan yet',
  noPlanBody: 'Pick a plan from the library or paste some YouTube links to get going.',

  restTitle: 'Rest day 🌿',
  restBody: (seed: number) =>
    pick(['Even mummies need naps.', 'Recovery is part of the plan.', 'Put your feet up. You earned it.'], seed),

  doneTitle: 'Done for today ✓',
  doneBody: (seed: number) =>
    pick(['Look at you go. See you tomorrow.', 'Workout: demolished.', 'That’s how it’s done, mummy.'], seed),

  planCompleteTitle: 'Plan complete!',
  planCompleteBody: 'Every single video. Time to pick your next challenge.',

  streakBrokenTitle: 'Streak reset',
  streakBrokenBody: 'Happens to the best of us. Let’s get back to it today 💪',

  celebrateDaily: (seed: number) =>
    pick(['Workout done! 💪', 'Nailed it!', 'Muscle Mummy strikes again!', 'Another one in the bag!'], seed),
  celebratePlan: 'PLAN COMPLETE',

  rewatchToast: 'Rewatch logged. Extra minutes added 💪',

  notifReminder: (seed: number) =>
    pick(
      [
        { title: 'Workout time 💪', body: 'Your workout’s ready. Muscle Mummy is waiting.' },
        { title: 'Ready, set, sweat', body: 'Today’s video is queued up and ready to go.' },
        { title: 'Hey you 👋', body: 'Those muscles won’t build themselves.' },
      ],
      seed
    ),
  notifNudge: (seed: number) =>
    pick(
      [
        { title: 'Still time!', body: 'Today’s workout won’t watch itself.' },
        { title: 'Streak check 🔥', body: 'A quick workout keeps the streak alive.' },
        { title: 'Evening, mummy', body: 'Squeeze it in before bed?' },
      ],
      seed
    ),

  playerOffline: 'You’re offline. Videos need an internet connection.',
  playerError: 'This video can’t be played here. The creator may have turned off embedding, or it was removed.',
};
