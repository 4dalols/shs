import { describe, expect, it } from 'vitest';
import testDate from '@/utils/dateparser';

// Reference dates (all constructed in local time)
const monday = new Date(2019, 0, 7); // Monday, January 7, 2019
const wednesday = new Date(2019, 0, 9);
const friday = new Date(2019, 0, 11);
const saturday = new Date(2019, 0, 12);
const sunday = new Date(2019, 0, 13);

describe('wildcard and specific dates', () => {
  it('matches every date with "*"', () => {
    expect(testDate(monday, ['*'])).toBe(true);
    expect(testDate(saturday, ['*'])).toBe(true);
  });

  it('matches a full date (m/d/yyyy)', () => {
    expect(testDate(monday, ['1/7/2019'])).toBe(true);
    expect(testDate(monday, ['1/8/2019'])).toBe(false);
    expect(testDate(new Date(2020, 0, 7), ['1/7/2019'])).toBe(false);
  });

  it('matches a month/day (m/d) in any year', () => {
    expect(testDate(monday, ['1/7'])).toBe(true);
    expect(testDate(new Date(2020, 0, 7), ['1/7'])).toBe(true);
    expect(testDate(new Date(2020, 1, 7), ['1/7'])).toBe(false);
  });

  it('matches a day of month (d) in any month', () => {
    expect(testDate(monday, ['7'])).toBe(true);
    expect(testDate(new Date(2019, 5, 7), ['7'])).toBe(true);
    expect(testDate(new Date(2019, 5, 8), ['7'])).toBe(false);
  });

  it('matches an entire year (yyyy)', () => {
    expect(testDate(monday, ['2019'])).toBe(true);
    expect(testDate(saturday, ['2019'])).toBe(true);
    expect(testDate(new Date(2018, 0, 7), ['2019'])).toBe(false);
  });

  it('ignores the time of day', () => {
    expect(testDate(new Date(2019, 0, 7, 23, 59, 59), ['1/7/2019'])).toBe(true);
  });

  it('returns false when no selector matches', () => {
    expect(testDate(monday, [])).toBe(false);
    expect(testDate(monday, ['1/8/2019', 'saturday'])).toBe(false);
  });

  it('matches if any selector in the list matches', () => {
    expect(testDate(monday, ['saturday', '1/7/2019'])).toBe(true);
  });
});

describe('keywords', () => {
  it('matches days of the week, with or without a trailing "s"', () => {
    expect(testDate(monday, ['monday'])).toBe(true);
    expect(testDate(monday, ['Mondays'])).toBe(true);
    expect(testDate(wednesday, ['monday'])).toBe(false);
  });

  it('is case- and whitespace-insensitive', () => {
    expect(testDate(monday, ['  MoNdAy '])).toBe(true);
  });

  it('matches months', () => {
    expect(testDate(monday, ['january'])).toBe(true);
    expect(testDate(new Date(2019, 2, 7), ['january'])).toBe(false);
  });

  it('matches weekdays and weekends', () => {
    expect(testDate(monday, ['weekdays'])).toBe(true);
    expect(testDate(friday, ['weekday'])).toBe(true);
    expect(testDate(saturday, ['weekdays'])).toBe(false);

    expect(testDate(saturday, ['weekends'])).toBe(true);
    expect(testDate(sunday, ['weekend'])).toBe(true);
    expect(testDate(monday, ['weekends'])).toBe(false);
  });
});

describe('operators', () => {
  it('supports ranges of dates', () => {
    const range = '12/24/2018-1/7/2019';
    expect(testDate(new Date(2018, 11, 24), [range])).toBe(true); // inclusive start
    expect(testDate(new Date(2019, 0, 7), [range])).toBe(true); // inclusive end
    expect(testDate(new Date(2018, 11, 31), [range])).toBe(true);
    expect(testDate(new Date(2019, 0, 8), [range])).toBe(false);
  });

  it('supports ranges of days of the week', () => {
    expect(testDate(monday, ['monday-wednesday'])).toBe(true);
    expect(testDate(wednesday, ['monday-wednesday'])).toBe(true);
    expect(testDate(friday, ['monday-wednesday'])).toBe(false);
  });

  it('supports AND (&)', () => {
    expect(testDate(monday, ['1/1/2019-1/31/2019 & monday'])).toBe(true);
    expect(testDate(wednesday, ['1/1/2019-1/31/2019 & monday'])).toBe(false);
  });

  it('supports OR (|)', () => {
    expect(testDate(monday, ['monday|friday'])).toBe(true);
    expect(testDate(friday, ['monday|friday'])).toBe(true);
    expect(testDate(wednesday, ['monday|friday'])).toBe(false);
  });

  it('gives OR a higher precedence than AND', () => {
    const selector = '1/1/2019-1/31/2019 & monday|friday';
    expect(testDate(monday, [selector])).toBe(true);
    expect(testDate(friday, [selector])).toBe(true);
    expect(testDate(wednesday, [selector])).toBe(false);
    expect(testDate(new Date(2019, 1, 4), [selector])).toBe(false); // a Monday outside the range
  });

  it('supports NOT (!)', () => {
    expect(testDate(monday, ['!saturday'])).toBe(true);
    expect(testDate(saturday, ['!saturday'])).toBe(false);
    expect(testDate(saturday, ['!weekday'])).toBe(true);
    expect(testDate(monday, ['1/1/2019-1/31/2019 & !saturday & !sunday'])).toBe(true);
    expect(testDate(saturday, ['1/1/2019-1/31/2019 & !saturday & !sunday'])).toBe(false);
  });
});

describe('nth day of the month', () => {
  it('matches the nth given day of the week', () => {
    // January 2019: Mondays fall on the 7th, 14th, 21st, and 28th
    expect(testDate(new Date(2019, 0, 21), ['3rd monday & january'])).toBe(true);
    expect(testDate(new Date(2019, 0, 14), ['3rd monday & january'])).toBe(false);
    expect(testDate(new Date(2019, 0, 7), ['1st monday'])).toBe(true);
    expect(testDate(new Date(2019, 0, 14), ['1st monday'])).toBe(false);
  });

  it('matches the nth day only in the requested month', () => {
    // February 18, 2019 is the 3rd Monday of February, not of January
    expect(testDate(new Date(2019, 1, 18), ['3rd monday & january'])).toBe(false);
    expect(testDate(new Date(2019, 1, 18), ['3rd monday & february'])).toBe(true);
  });

  it('matches the last given day of the week in the month', () => {
    expect(testDate(new Date(2019, 0, 25), ['last friday'])).toBe(true);
    expect(testDate(new Date(2019, 0, 18), ['last friday'])).toBe(false);
    expect(testDate(new Date(2019, 1, 22), ['last friday'])).toBe(true); // February 2019
  });

  it('returns false when there is no nth matching day', () => {
    expect(testDate(new Date(2019, 0, 28), ['5th monday'])).toBe(false);
  });
});
