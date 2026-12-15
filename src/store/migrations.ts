export const CURRENT_SCHEMA_VERSION = 3;

/**
 * Upgrades saved data from older versions. Add a case per version bump, e.g.
 *   if (version < 2) { state = { ...state, newField: default }; }
 */
export function migrate(persisted: unknown, version: number) {
  const state = (persisted ?? {}) as Record<string, unknown>;
  let next = state;
  if (version < 2) {
    // v2: exercise logged by hand.
    next = { ...next, activities: Array.isArray(next.activities) ? next.activities : [] };
  }
  if (version < 3) {
    // v3: notes removed; "other" activities get a typed name instead (old note carried over for those).
    const list = Array.isArray(next.activities) ? (next.activities as Record<string, unknown>[]) : [];
    next = {
      ...next,
      activities: list.map(({ note, ...a }) => ({
        ...a,
        name: a.type === 'other' && typeof note === 'string' && note.trim() ? note.trim() : null,
      })),
    };
  }
  return { ...next, schemaVersion: CURRENT_SCHEMA_VERSION } as never;
}
