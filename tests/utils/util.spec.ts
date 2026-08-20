import { describe, expect, it } from 'vitest';
import {
  dateToSeconds,
  deepCopy,
  formatDate,
  getNameWithoutConflicts,
  is2DArray,
  periodToSeconds,
  toSeconds,
  tryParseJSON,
} from '@/utils/util';

describe('getNameWithoutConflicts', () => {
  it('keeps the name when there is no conflict', () => {
    expect(getNameWithoutConflicts('Normal', () => false)).toBe('Normal');
  });

  it('appends the first available number when names conflict', () => {
    const taken = new Set(['Normal', 'Normal 2', 'Normal 3']);
    expect(getNameWithoutConflicts('Normal', (name) => taken.has(name))).toBe('Normal 4');
  });
});

describe('tryParseJSON', () => {
  it('parses valid JSON', () => {
    expect(tryParseJSON('{"a":[1,2]}')).toEqual({ a: [1, 2] });
  });

  it('returns an empty object for invalid JSON', () => {
    expect(tryParseJSON('not json')).toEqual({});
    expect(tryParseJSON(undefined as unknown as string)).toEqual({});
  });
});

describe('deepCopy', () => {
  it('copies nested values without sharing references', () => {
    const original = { periods: ['1', '2'], nested: { start: ['8:30'] } };
    const copy = deepCopy(original);

    expect(copy).toEqual(original);
    expect(copy.nested).not.toBe(original.nested);

    copy.nested.start.push('9:26');
    expect(original.nested.start).toEqual(['8:30']);
  });
});

describe('is2DArray', () => {
  it('is true only when the first element is an array', () => {
    expect(is2DArray([['1'], ['2']])).toBe(true);
    expect(is2DArray(['1', '2'])).toBe(false);
    expect(is2DArray([])).toBe(false);
  });
});

describe('toSeconds', () => {
  it('converts hours, minutes, and seconds', () => {
    expect(toSeconds(1, 2, 3)).toBe(3723);
  });

  it('defaults missing components to 0', () => {
    expect(toSeconds()).toBe(0);
    expect(toSeconds(2)).toBe(7200);
    expect(toSeconds(0, 5)).toBe(300);
  });
});

describe('formatDate', () => {
  it('formats as weekday, month, and day', () => {
    expect(formatDate(new Date(2019, 0, 7))).toBe('Monday, January 7');
  });
});

describe('dateToSeconds', () => {
  it('counts the seconds elapsed since midnight', () => {
    expect(dateToSeconds(new Date(2019, 0, 7, 8, 30, 15))).toBe(30615);
    expect(dateToSeconds(new Date(2019, 0, 7, 0, 0, 0))).toBe(0);
  });
});

describe('periodToSeconds', () => {
  it('converts a 24-hour time string', () => {
    expect(periodToSeconds('13:40')).toBe(49200);
    expect(periodToSeconds('0:00')).toBe(0);
    expect(periodToSeconds('8:30:30')).toBe(30630);
  });
});
