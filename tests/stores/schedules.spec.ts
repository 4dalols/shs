import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import officialSchedules from '@/data/schedules.json';
import useSchedulesStore from '@/stores/schedules';
import { Schedule } from '@/utils/types';

const scheduleType = officialSchedules[0].name;
const officialModeName = officialSchedules[0].modes[0].name;

const customMode = (name: string) => ({
  name,
  start: ['9:00'],
  end: ['10:00'],
  periods: ['1'],
});

const modeNames = (schedules: { name: string, modes: Schedule[] }[], type: string) => schedules
  .find((schedule) => schedule.name === type)!
  .modes.map((mode) => mode.name);

describe('schedules store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('has defaults', () => {
    const store = useSchedulesStore();
    expect(store.customSchedules).toEqual({});
    expect(store.defaultScheduleMode).toBe('Normal');
    expect(store.scheduleMode).toBe('');
  });

  it('returns the official schedules when there are no custom ones', () => {
    expect(useSchedulesStore().schedules).toEqual(officialSchedules);
  });

  it('merges custom schedule modes into the official schedules', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('My Schedule')] });

    const merged = store.schedules;
    expect(modeNames(merged, scheduleType)).toContain('My Schedule');
    expect(merged.find((s) => s.name === scheduleType)!.modes.slice(-1)[0].isCustom).toBe(true);
    // the official schedules must not be modified
    expect(modeNames(officialSchedules, scheduleType)).not.toContain('My Schedule');
  });

  it('renames custom modes that conflict with official mode names', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode(officialModeName)] });
    expect(store.customSchedules[scheduleType][0].name).toBe(`${officialModeName} 2`);
  });

  it('persists custom schedules to localStorage', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('My Schedule')] });
    expect(JSON.parse(localStorage.customSchedules)).toEqual(store.customSchedules);
  });

  it('adds custom schedule modes', () => {
    const store = useSchedulesStore();
    store.addCustomScheduleMode({
      scheduleType,
      scheduleToAdd: customMode('A') as never,
      scheduleToReplace: '',
    });
    store.addCustomScheduleMode({
      scheduleType,
      scheduleToAdd: customMode('B') as never,
      scheduleToReplace: '',
    });
    expect(store.customSchedules[scheduleType].map((mode) => mode.name)).toEqual(['A', 'B']);
  });

  it('replaces an existing custom schedule mode in place', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('A'), customMode('B')] });
    store.addCustomScheduleMode({
      scheduleType,
      scheduleToAdd: customMode('C') as never,
      scheduleToReplace: 'A',
    });
    expect(store.customSchedules[scheduleType].map((mode) => mode.name)).toEqual(['C', 'B']);
  });

  it('appends instead of replacing when the schedule to replace is official', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('A')] });
    store.addCustomScheduleMode({
      scheduleType,
      scheduleToAdd: customMode('B') as never,
      scheduleToReplace: officialModeName,
    });
    expect(store.customSchedules[scheduleType].map((mode) => mode.name)).toEqual(['A', 'B']);
  });

  it('removes a custom schedule mode from the given schedule type', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('A'), customMode('B')] });
    store.removeCustomScheduleMode({ scheduleType, scheduleToRemove: 'A' });
    expect(store.customSchedules[scheduleType].map((mode) => mode.name)).toEqual(['B']);
  });

  it('removes a custom schedule mode from every schedule type when none is given', () => {
    const otherType = officialSchedules[1].name;
    const store = useSchedulesStore();
    store.setCustomSchedules({
      [scheduleType]: [customMode('A')],
      [otherType]: [customMode('A'), customMode('B')],
    });
    store.removeCustomScheduleMode({ scheduleType: '', scheduleToRemove: 'A' });
    expect(store.customSchedules[scheduleType]).toEqual([]);
    expect(store.customSchedules[otherType].map((mode) => mode.name)).toEqual(['B']);
  });

  it('resets all custom schedules', () => {
    const store = useSchedulesStore();
    store.setCustomSchedules({ [scheduleType]: [customMode('A')] });
    store.resetSchedules();
    expect(store.customSchedules).toEqual({});
  });

  it('sets the default and current schedule modes', () => {
    const store = useSchedulesStore();
    store.setDefaultScheduleMode('Half Periods');
    expect(store.defaultScheduleMode).toBe('Half Periods');
    expect(localStorage.defaultScheduleMode).toBe('Half Periods');

    store.setScheduleMode('Normal');
    expect(store.scheduleMode).toBe('Normal');
  });

  it('initializes from localStorage', () => {
    localStorage.customSchedules = JSON.stringify({ [scheduleType]: [customMode('A')] });
    localStorage.defaultScheduleMode = 'Half Periods';

    const store = useSchedulesStore();
    store.initializeSchedule();

    expect(store.customSchedules[scheduleType].map((mode) => mode.name)).toEqual(['A']);
    expect(store.defaultScheduleMode).toBe('Half Periods');
    expect(store.scheduleMode).toBe('Half Periods');
  });

  it('initializes with no custom schedules when localStorage holds invalid JSON', () => {
    localStorage.customSchedules = 'not json';
    const store = useSchedulesStore();
    store.initializeSchedule();
    expect(store.customSchedules).toEqual({});
    expect(store.scheduleMode).toBe('');
  });
});
