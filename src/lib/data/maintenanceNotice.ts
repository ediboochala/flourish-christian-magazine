/**
 * SITE-WIDE MAINTENANCE POP-UP
 * Shown on every page until the site owner says to take it down: set
 * `enabled` to false (or delete <MaintenanceNotice /> from app/layout.tsx).
 *
 * Timing: it first appears a few seconds after a visitor arrives. Once
 * closed, it stays away for `repeatEveryMinutes`, then pops up again,
 * including across page changes (the last close time is remembered in the
 * visitor's browser).
 */
export const maintenanceNotice = {
  enabled: false,
  title: "Maintenance Notice",
  message:
    "Maintenance is required on this website in the next few days. Please update its features to keep the website running smoothly.",
  /** Delay before the first appearance on a visit. */
  firstShowAfterSeconds: 4,
  /** How long it stays closed before popping up again. */
  repeatEveryMinutes: 1,
};
