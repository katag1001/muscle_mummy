export const CURRENT_SCHEMA_VERSION = 2;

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
  return { ...next, schemaVersion: CURRENT_SCHEMA_VERSION } as never;
}
