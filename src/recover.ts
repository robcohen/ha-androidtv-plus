/**
 * Decides when the card should ask the `androidtv_ime` companion integration
 * to hunt for the TV (service `androidtv_ime.recover_host`).
 *
 * The remote entity goes `unavailable` both when the TV is merely off and when
 * its IP moved under us. Asking the companion to rescan is only worth it for
 * the second case and takes a few seconds, so: wait out a grace period (a
 * brief blip is just a reconnect), and never fire more often than
 * `RECOVER_MIN_INTERVAL_MS` while the TV stays away.
 */

/** How long the remote must be offline before a search is warranted. */
export const RECOVER_GRACE_MS = 25_000;
/** Minimum spacing between searches while it stays offline. */
export const RECOVER_MIN_INTERVAL_MS = 90_000;

export function shouldRequestRecover(
  offline: boolean,
  hasRecoverService: boolean,
  now: number,
  offlineSince: number | undefined,
  lastRequestedAt: number | undefined,
): boolean {
  if (!offline || !hasRecoverService) return false;
  if (offlineSince === undefined || now - offlineSince < RECOVER_GRACE_MS) return false;
  return lastRequestedAt === undefined || now - lastRequestedAt >= RECOVER_MIN_INTERVAL_MS;
}
