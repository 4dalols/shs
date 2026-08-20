import { describe, expect, it } from 'vitest';
import Bell from '@/utils/bell';
import { intoCountdownString, schoolResumesString } from '@/utils/countdown';
import schedules from '../fixtures/schedules';

describe('intoCountdownString', () => {
  it('clamps negative values to zero', () => {
    expect(intoCountdownString(-1)).toBe('0:00');
    expect(intoCountdownString(-1000)).toBe('0:00');
  });

  it('shows minutes and seconds, padding the seconds', () => {
    expect(intoCountdownString(0)).toBe('0:00');
    expect(intoCountdownString(5)).toBe('0:05');
    expect(intoCountdownString(59)).toBe('0:59');
    expect(intoCountdownString(65)).toBe('1:05');
    expect(intoCountdownString(600)).toBe('10:00');
  });

  it('shows hours (padding the minutes) once there is at least one hour left', () => {
    expect(intoCountdownString(3600)).toBe('1:00:00');
    expect(intoCountdownString(3665)).toBe('1:01:05');
    expect(intoCountdownString(45296)).toBe('12:34:56');
  });

  it('shows the number of days once there is more than a day left', () => {
    expect(intoCountdownString(60 * 60 * 24)).toBe('24:00:00'); // exactly one day
    expect(intoCountdownString(60 * 60 * 24 + 1)).toBe('2 days');
    expect(intoCountdownString(60 * 60 * 24 * 3)).toBe('3 days');
  });
});

describe('schoolResumesString', () => {
  it('returns null while school is in session', () => {
    const date = new Date(2019, 0, 7, 9, 30);
    expect(schoolResumesString(new Bell(date, schedules), date)).toBeNull();
  });

  it('returns null once the next school day has been reached', () => {
    const bellDate = new Date(2019, 0, 7, 16);
    const bell = new Bell(bellDate, schedules);
    expect(schoolResumesString(bell, bell.nextSchoolDay)).toBeNull();
  });

  it('says "today" before school on a school day', () => {
    const date = new Date(2019, 0, 7, 7);
    expect(schoolResumesString(new Bell(date, schedules), date)).toBe('School resumes \ntoday');
  });

  it('says "tomorrow" when school resumes the next day', () => {
    const date = new Date(2019, 0, 7, 16);
    expect(schoolResumesString(new Bell(date, schedules), date)).toBe('School resumes \ntomorrow');
  });

  it('gives the date when school resumes later than the next day', () => {
    const date = new Date(2019, 0, 12, 10); // Saturday
    expect(schoolResumesString(new Bell(date, schedules), date)).toBe('School resumes Monday, January 14');
  });
});
