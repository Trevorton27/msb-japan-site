// Roles that only open the member portal, not the admin dashboard.
const PORTAL_ONLY_ROLES = new Set(["Member", "Stream Watcher"]);

/** True if the user has at least one role that opens the admin dashboard. */
export function canUseAssistant(roles: string[]): boolean {
  return roles.some((r) => !PORTAL_ONLY_ROLES.has(r));
}
