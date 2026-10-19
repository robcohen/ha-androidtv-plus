import { describe, expect, it } from 'vitest';
import {
  RECOVER_GRACE_MS,
  RECOVER_MIN_INTERVAL_MS,
  shouldRequestRecover,
} from './recover';

const NOW = 1_000_000;

describe('shouldRequestRecover', () => {
  it('never fires while online or without the service', () => {
    expect(shouldRequestRecover(false, true, NOW, NOW - 999_999, undefined)).toBe(false);
    expect(shouldRequestRecover(true, false, NOW, NOW - 999_999, undefined)).toBe(false);
  });

  it('waits out the grace period', () => {
    expect(shouldRequestRecover(true, true, NOW, NOW, undefined)).toBe(false);
    expect(shouldRequestRecover(true, true, NOW, NOW - RECOVER_GRACE_MS + 1, undefined)).toBe(false);
    expect(shouldRequestRecover(true, true, NOW, NOW - RECOVER_GRACE_MS, undefined)).toBe(true);
  });

  it('requires an offline start time', () => {
    expect(shouldRequestRecover(true, true, NOW, undefined, undefined)).toBe(false);
  });

  it('spaces out repeated searches', () => {
    const since = NOW - 600_000;
    expect(shouldRequestRecover(true, true, NOW, since, undefined)).toBe(true);
    expect(shouldRequestRecover(true, true, NOW, since, NOW - RECOVER_MIN_INTERVAL_MS + 1)).toBe(false);
    expect(shouldRequestRecover(true, true, NOW, since, NOW - RECOVER_MIN_INTERVAL_MS)).toBe(true);
  });
});
