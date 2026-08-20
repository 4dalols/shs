import { describe, expect, it } from 'vitest';
import Bell, { isBellOnSchoolDay } from '@/utils/bell';
import { MultiDaySchedule, SingleDaySchedule } from '@/utils/types';
import schedules from '../fixtures/schedules';

const standard = schedules[0].modes[0] as SingleDaySchedule;
const finals = schedules[1].modes[0] as MultiDaySchedule;

// Monday, January 7, 2019 at the given time
const onMonday = (hour: number, minute = 0) => new Date(2019, 0, 7, hour, minute);

describe('Bell.getScheduleType', () => {
  it('gets the schedule type matching the date', () => {
    expect(Bell.getScheduleType(onMonday(9), schedules).name).toBe('Standard Schedule');
    expect(Bell.getScheduleType(new Date(2019, 0, 12), schedules).name).toBe('No School');
  });

  it('prefers the last matching schedule type', () => {
    // 12/19/2018 is a Wednesday, so it matches both 'Standard Schedule' and 'Finals'
    expect(Bell.getScheduleType(new Date(2018, 11, 19), schedules).name).toBe('Finals');
  });

  it('throws when no schedule type matches', () => {
    expect(() => Bell.getScheduleType(onMonday(9), [])).toThrow(/doesn't match any schedules/);
  });
});

describe('Bell.getSchedule', () => {
  it('defaults to the first mode', () => {
    expect(Bell.getSchedule(schedules[0].modes, '')?.name).toBe('Normal');
    expect(Bell.getSchedule(schedules[0].modes, 'Nonexistent')?.name).toBe('Normal');
  });

  it('returns the requested mode', () => {
    expect(Bell.getSchedule(schedules[0].modes, 'Half Periods')?.name).toBe('Half Periods');
  });

  it('returns null when there are no modes', () => {
    expect(Bell.getSchedule([], 'Normal')).toBeNull();
  });
});

describe('Bell.isBetweenTime', () => {
  it('includes the start time and excludes the end time', () => {
    expect(Bell.isBetweenTime(onMonday(8, 30), '8:30', '9:21')).toBe(true);
    expect(Bell.isBetweenTime(onMonday(9, 21), '8:30', '9:21')).toBe(false);
    expect(Bell.isBetweenTime(onMonday(9, 20), '8:30', '9:21')).toBe(true);
    expect(Bell.isBetweenTime(onMonday(8, 29), '8:30', '9:21')).toBe(false);
  });
});

describe('Bell.getPeriod', () => {
  it('returns the current period', () => {
    expect(Bell.getPeriod(standard, onMonday(9, 30))).toEqual({
      name: '2',
      start: '9:26',
      end: '10:13',
    });
  });

  it('returns a passing period between two periods', () => {
    expect(Bell.getPeriod(standard, onMonday(9, 22))).toEqual({
      name: '!Passing',
      start: '9:21',
      end: '9:26',
    });
  });

  it('returns beforeSchool and afterSchool outside of school hours', () => {
    expect(Bell.getPeriod(standard, onMonday(7))).toEqual({ beforeSchool: true });
    expect(Bell.getPeriod(standard, onMonday(16))).toEqual({ afterSchool: true });
  });
});

describe('Bell multi-day schedules', () => {
  it('identifies single-day and multi-day schedules', () => {
    expect(Bell.isSingleDaySchedule(standard)).toBe(true);
    expect(Bell.isMultiDaySchedule(standard)).toBe(false);
    expect(Bell.isSingleDaySchedule(finals)).toBe(false);
    expect(Bell.isMultiDaySchedule(finals)).toBe(true);
  });

  it('picks the periods for the right day of the sequence', () => {
    const { dates } = schedules[1];
    expect(Bell.getMultiDay(finals, new Date(2018, 11, 19), dates).periods).toEqual(['1', '2', '4']);
    expect(Bell.getMultiDay(finals, new Date(2018, 11, 20), dates).periods).toEqual(['3', '7', '5']);
    expect(Bell.getMultiDay(finals, new Date(2018, 11, 21), dates).periods).toEqual(['8', '6', '!Makeup']);
  });

  it('converts a multi-day schedule into a single-day one without mutating the original', () => {
    const processed = Bell.processMultiDay(finals, new Date(2018, 11, 20), schedules[1].dates);
    expect(processed.periods).toEqual(['3', '7', '5']);
    expect(processed.start).toEqual(['8:30', '10:10', '11:50']);
    expect(finals.periods).toEqual([['1', '2', '4'], ['3', '7', '5'], ['8', '6', '!Makeup']]);
  });

  it('leaves single-day schedules untouched', () => {
    expect(Bell.processMultiDay(standard, onMonday(9), schedules[0].dates)).toBe(standard);
  });
});

describe('Bell time formatting helpers', () => {
  it('formats period names', () => {
    expect(Bell.formatPeriodName('3')).toBe('Period 3');
    expect(Bell.formatPeriodName('!Passing')).toBe('Passing');
  });

  it('converts military time to 12-hour time', () => {
    expect(Bell.convertMilitaryTime('8:30')).toBe('8:30');
    expect(Bell.convertMilitaryTime('13:46')).toBe('1:46');
    expect(Bell.convertMilitaryTime('12:00')).toBe('12:00');
    expect(Bell.convertMilitaryTime('0:05')).toBe('12:05');
  });

  it('gets the AM/PM suffix', () => {
    expect(Bell.getSuffix('0:00')).toBe('AM');
    expect(Bell.getSuffix('11:59')).toBe('AM');
    expect(Bell.getSuffix('12:00')).toBe('PM');
    expect(Bell.getSuffix('15:25')).toBe('PM');
  });

  it('converts a time to a comparable number of minutes', () => {
    expect(Bell.timeToNumber('0:00')).toBe(0);
    expect(Bell.timeToNumber('8:30')).toBe(510);
    expect(Bell.timeToNumber('15:25')).toBe(925);
  });
});

describe('Bell.getNextSchoolDay', () => {
  it('returns the following day when it is a school day', () => {
    expect(Bell.getNextSchoolDay(onMonday(9), schedules).getDate()).toBe(8);
  });

  it('skips over days without school', () => {
    // Friday, January 11, 2019 -> Monday, January 14, 2019
    expect(Bell.getNextSchoolDay(new Date(2019, 0, 11), schedules).getDate()).toBe(14);
    // 1/1/2019 (a Tuesday) has no school, so 12/31/2018 -> 1/2/2019
    const next = Bell.getNextSchoolDay(new Date(2018, 11, 31), schedules);
    expect([next.getMonth(), next.getDate()]).toEqual([0, 2]);
  });
});

describe('Bell on a school day', () => {
  const bell = new Bell(onMonday(9, 30), schedules);

  it('exposes the schedule type, mode, and period', () => {
    expect(bell.isSchoolDay).toBe(true);
    expect(isBellOnSchoolDay(bell)).toBe(true);
    expect(bell.type).toBe('Standard Schedule');
    expect(bell.mode).toBe('Normal');
    expect(bell.period).toEqual({ name: '2', start: '9:26', end: '10:13' });
    expect(bell.inSchool).toBe(true);
  });

  it('uses the requested schedule mode', () => {
    expect(new Bell(onMonday(9, 30), schedules, 'Half Periods').mode).toBe('Half Periods');
  });

  it('formats the range and name of the current period', () => {
    expect(bell.getRange()).toBe('9:26 – 10:13');
    expect(bell.getPeriodName()).toBe('Period 2');
  });

  it('counts the seconds until the end of the current period', () => {
    expect(bell.getSecondsUntilNextTarget()).toBe(10 * 3600 + 13 * 60);
  });
});

describe('Bell outside of school hours', () => {
  it('shows the range for the whole day and no period name before school', () => {
    const bell = new Bell(onMonday(7), schedules);
    expect(bell.period).toEqual({ beforeSchool: true });
    expect(bell.inSchool).toBe(false);
    expect(bell.getRange()).toBe('8:30 – 11:05');
    expect(bell.getPeriodName()).toBe('');
    // seconds until school starts today
    expect(bell.getSecondsUntilNextTarget()).toBe(8 * 3600 + 30 * 60);
  });

  it('counts the seconds until the next school day after school', () => {
    const bell = new Bell(onMonday(16), schedules);
    expect(bell.period).toEqual({ afterSchool: true });
    expect(bell.getSecondsUntilNextTarget()).toBe(8 * 3600 + 30 * 60 + 24 * 3600);
  });

  it('skips the weekend when counting from a Friday after school', () => {
    const bell = new Bell(new Date(2019, 0, 11, 16), schedules);
    expect(bell.getSecondsUntilNextTarget()).toBe(8 * 3600 + 30 * 60 + 3 * 24 * 3600);
  });
});

describe('Bell on a day with no school', () => {
  const bell = new Bell(new Date(2019, 0, 12, 10), schedules); // Saturday

  it('has no schedule, mode, or period', () => {
    expect(bell.isSchoolDay).toBe(false);
    expect(isBellOnSchoolDay(bell)).toBe(false);
    expect(bell.type).toBe('No School');
    expect(bell.mode).toBeUndefined();
    expect(bell.schedule).toBeUndefined();
    expect(bell.period).toBeUndefined();
    expect(bell.inSchool).toBe(false);
  });

  it('has an empty range and period name', () => {
    expect(bell.getRange()).toBe('');
    expect(bell.getPeriodName()).toBe('');
  });

  it('counts the seconds until school starts on the next school day', () => {
    expect(bell.nextSchoolDay.getDate()).toBe(14);
    expect(bell.getSecondsUntilNextTarget()).toBe(8 * 3600 + 30 * 60 + 2 * 24 * 3600);
  });
});
