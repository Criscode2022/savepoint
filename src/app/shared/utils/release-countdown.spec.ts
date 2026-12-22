import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canAddWishlistToLibrary, formatReleaseCountdown } from './release-countdown';

// Release dates are read in the player's own time zone, so these moments are local too.
const now = new Date(2026, 5, 10, 12, 0);

describe('wishlist release countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });
  afterEach(() => vi.useRealTimers());

  it('counts days, hours and minutes to midnight of the release day', () => {
    expect(formatReleaseCountdown({ releaseDate: '2026-06-13' }, now)).toMatchObject({
      label: '2d 12h 0m',
      isReleased: false,
      isUnknown: false,
    });
  });

  it('drops the days, then the hours, as the release gets close', () => {
    const release = { releaseDate: '2026-06-11' };
    expect(formatReleaseCountdown(release, new Date(2026, 5, 10, 20, 30)).label).toBe('3h 30m');
    expect(formatReleaseCountdown(release, new Date(2026, 5, 10, 23, 45)).label).toBe('15m');
  });

  it('is out from the first minute of the release day', () => {
    const release = { releaseDate: '2026-06-11' };
    expect(canAddWishlistToLibrary(release, new Date(2026, 5, 10, 23, 59))).toBe(false);
    expect(canAddWishlistToLibrary(release, new Date(2026, 5, 11, 0, 0))).toBe(true);
    expect(formatReleaseCountdown(release, new Date(2026, 5, 11, 0, 0)).label).toBe('Out now');
  });

  it('counts to 1 January when only a future year is known', () => {
    const countdown = formatReleaseCountdown({ releaseYear: 2027 }, now);
    expect(countdown.target).toEqual(new Date(2027, 0, 1));
    expect(countdown.isReleased).toBe(false);
  });

  it('is out when only a past year is known', () => {
    const release = { releaseYear: 2024 };
    expect(formatReleaseCountdown(release, now)).toMatchObject({
      label: 'Out now',
      isReleased: true,
      isUnknown: false,
    });
    expect(canAddWishlistToLibrary(release, now)).toBe(true);
  });

  it('says the date is unknown without a date, or with one it cannot read', () => {
    for (const release of [{}, { releaseDate: 'soon' }]) {
      expect(formatReleaseCountdown(release, now)).toMatchObject({
        label: 'Release date TBD',
        isUnknown: true,
        isReleased: false,
      });
      expect(canAddWishlistToLibrary(release, now)).toBe(false);
    }
  });
});
