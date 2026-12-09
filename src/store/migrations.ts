export const CURRENT_SCHEMA_VERSION = 1;

/**
 * Upgrades saved data from older versions. Add a case per version bump, e.g.
 *   if (version < 2) { state = { ...state, newField: default }; }
 */
export function migrate(persisted: unknown, version: number) {
  const state = (persisted ?? {}) as Record<string, unknown>;
  if (version < 1) {
    // No earlier versions exist yet.
  }
  return { ...state, schemaVersion: CURRENT_SCHEMA_VERSION } as never;
}
