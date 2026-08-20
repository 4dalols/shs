import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import useUserSettingsStore from '@/stores/user-settings';

describe('user settings store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('has defaults', () => {
    const store = useUserSettingsStore();
    expect(store.grade).toBe('None');
    expect(store.showPWCSchedule).toBe(true);
  });

  it('persists the grade', () => {
    const store = useUserSettingsStore();
    store.setGrade('Junior');
    expect(store.grade).toBe('Junior');
    expect(localStorage.grade).toBe('Junior');
  });

  it('persists whether the PWC schedule is shown', () => {
    const store = useUserSettingsStore();
    store.setShowPWCSchedule(false);
    expect(store.showPWCSchedule).toBe(false);
    expect(localStorage.showPWCSchedule).toBe('false');
  });

  it('initializes the grade from localStorage', () => {
    localStorage.grade = 'Senior';
    const store = useUserSettingsStore();
    store.initializeGrade();
    expect(store.grade).toBe('Senior');
  });

  it('keeps the default grade when nothing is stored', () => {
    const store = useUserSettingsStore();
    store.initializeGrade();
    expect(store.grade).toBe('None');
  });

  it('initializes the PWC schedule setting from localStorage', () => {
    localStorage.showPWCSchedule = 'false';
    const store = useUserSettingsStore();
    store.initializeShowPWCSchedule();
    expect(store.showPWCSchedule).toBe(false);

    localStorage.showPWCSchedule = 'true';
    store.initializeShowPWCSchedule();
    expect(store.showPWCSchedule).toBe(true);
  });
});
