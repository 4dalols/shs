import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { RouteLocationNormalized } from 'vue-router';
import useClockStore from '@/stores/clock';

const now = new Date(2019, 0, 7, 9, 30);

const route = (query: Record<string, unknown> = {}) => (
  { query } as unknown as RouteLocationNormalized
);

describe('clock store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defaults to the current date in 'current' mode", () => {
    const store = useClockStore();
    expect(store.clockMode).toBe('current');
    expect(store.date.getTime()).toBe(now.getTime());
  });

  it('advances the date once the clock is started', () => {
    const store = useClockStore();
    store.startClock();
    vi.advanceTimersByTime(5000);
    expect(store.date.getTime()).toBe(now.getTime() + 5000);
  });

  it('stops advancing the date once the clock is stopped', () => {
    const store = useClockStore();
    store.startClock();
    vi.advanceTimersByTime(2000);
    store.stopClock();
    vi.advanceTimersByTime(10000);
    expect(store.clockInterval).toBeNull();
    expect(store.date.getTime()).toBe(now.getTime() + 2000);
  });

  it("switches to 'day' mode when only a date is given in the url", () => {
    const store = useClockStore();
    store.setModeFromRoute(route({ date: '1/8/2019' }));
    expect(store.clockMode).toBe('day');
    expect(store.clockInterval).toBeNull();
  });

  it("stays in 'current' mode when a time is given in the url", () => {
    const store = useClockStore();
    store.setModeFromRoute(route({ date: '1/8/2019', time: '10.30.00' }));
    expect(store.clockMode).toBe('current');
    expect(store.clockInterval).not.toBeNull();
    store.stopClock();
  });

  it('parses the date and time from the url', () => {
    const store = useClockStore();
    store.pageLoaded(route({ date: '1-8-2019', time: '10.30.00' }));
    expect(store.date.getTime()).toBe(new Date(2019, 0, 8, 10, 30).getTime());
    store.stopClock();
  });

  it("returns midnight of the given day in 'day' mode", () => {
    const store = useClockStore();
    store.pageLoaded(route({ date: '1/8/2019' }));
    expect(store.date.getTime()).toBe(new Date(2019, 0, 8).getTime());
  });

  it('falls back to the current date for an unparseable url date', () => {
    const store = useClockStore();
    store.pageLoaded(route({ date: 'not-a-date' }));
    expect(store.urlDate.getTime()).toBe(now.getTime());
    store.stopClock();
  });

  it('falls back to the current date when the url has repeated parameters', () => {
    const store = useClockStore();
    store.pageLoaded(route({ date: ['1/8/2019', '1/9/2019'] }));
    expect(store.urlDate.getTime()).toBe(now.getTime());
  });

  it('exposes a bell for the current date', () => {
    const store = useClockStore();
    expect(store.bell.date.getTime()).toBe(now.getTime());
  });
});
