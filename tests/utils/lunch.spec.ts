import { describe, expect, it } from 'vitest';
import lunches from '@/data/lunch.json';
import getLunch from '@/utils/lunch';

const lunchesByDay = lunches as Record<string, unknown>;
const [dayWithLunch] = Object.keys(lunchesByDay);
const dayWithoutLunch = [...Array(31).keys()]
  .map((i) => String(i + 1))
  .find((day) => !(day in lunchesByDay)) as string;

describe('getLunch', () => {
  it('returns the lunch for the day of the month', () => {
    const date = new Date(2019, 0, Number(dayWithLunch));
    expect(getLunch(date)).toEqual(lunchesByDay[dayWithLunch]);
  });

  it('ignores the month, year, and time of day', () => {
    const day = Number(dayWithLunch);
    expect(getLunch(new Date(2024, 6, day, 23, 59))).toEqual(lunchesByDay[dayWithLunch]);
  });

  it('returns null for a day without a lunch', () => {
    expect(getLunch(new Date(2019, 0, Number(dayWithoutLunch)))).toBeNull();
  });
});
