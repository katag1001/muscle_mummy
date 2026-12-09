// Generated avatar images (see scripts/prepare-assets.mjs).
export const AVATAR_NAMES = ['boxing', 'celebrate', 'kettle_bell', 'lifting', 'logo', 'running', 'skipping', 'thumbs_up', 'tired', 'yoga'] as const;
export type AvatarName = (typeof AVATAR_NAMES)[number];

const black = {
  boxing: require('../../assets/avatars/black/boxing.png'),
  celebrate: require('../../assets/avatars/black/celebrate.png'),
  kettle_bell: require('../../assets/avatars/black/kettle_bell.png'),
  lifting: require('../../assets/avatars/black/lifting.png'),
  logo: require('../../assets/avatars/black/logo.png'),
  running: require('../../assets/avatars/black/running.png'),
  skipping: require('../../assets/avatars/black/skipping.png'),
  thumbs_up: require('../../assets/avatars/black/thumbs_up.png'),
  tired: require('../../assets/avatars/black/tired.png'),
  yoga: require('../../assets/avatars/black/yoga.png'),
};
const white = {
  boxing: require('../../assets/avatars/white/boxing.png'),
  celebrate: require('../../assets/avatars/white/celebrate.png'),
  kettle_bell: require('../../assets/avatars/white/kettle_bell.png'),
  lifting: require('../../assets/avatars/white/lifting.png'),
  logo: require('../../assets/avatars/white/logo.png'),
  running: require('../../assets/avatars/white/running.png'),
  skipping: require('../../assets/avatars/white/skipping.png'),
  thumbs_up: require('../../assets/avatars/white/thumbs_up.png'),
  tired: require('../../assets/avatars/white/tired.png'),
  yoga: require('../../assets/avatars/white/yoga.png'),
};

export const avatarSources: Record<'black' | 'white', Record<AvatarName, number>> = { black, white };
