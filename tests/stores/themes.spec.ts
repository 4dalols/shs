import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { set as GASet } from 'vue-gtag';
import themes from '@/data/themes.json';
import useThemesStore from '@/stores/themes';
import { Theme } from '@/utils/types';

vi.mock('vue-gtag', () => ({ set: vi.fn() }));

const defaultTheme = themes[0] as Theme;
const otherTheme = themes[1] as Theme;

describe('themes store', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(GASet).mockClear();
    setActivePinia(createPinia());
  });

  it('defaults to the first theme', () => {
    const store = useThemesStore();
    expect(store.theme).toEqual(defaultTheme);
    expect(store.color).toBe(defaultTheme.suggestedColor);
  });

  it('persists the color and reports it to analytics', () => {
    const store = useThemesStore();
    store.setColor('#123456');
    expect(store.color).toBe('#123456');
    expect(localStorage.color).toBe('#123456');
    expect(GASet).toHaveBeenCalledWith({ user_properties: { color: '#123456' } });
  });

  it('persists the theme without changing the color', () => {
    const store = useThemesStore();
    store.setTheme({ theme: otherTheme, useThemeColor: false });
    expect(store.theme).toEqual(otherTheme);
    expect(JSON.parse(localStorage.theme)).toEqual(otherTheme);
    expect(store.color).toBe(defaultTheme.suggestedColor);
    expect(localStorage.color).toBeUndefined();
  });

  it("adopts the theme's suggested color when requested", () => {
    const store = useThemesStore();
    store.setTheme({ theme: otherTheme, useThemeColor: true });
    expect(store.color).toBe(otherTheme.suggestedColor);
    expect(localStorage.color).toBe(otherTheme.suggestedColor);
  });

  it('initializes the color and theme from localStorage', () => {
    localStorage.color = '#abcdef';
    localStorage.theme = JSON.stringify(otherTheme);

    const store = useThemesStore();
    store.initializeTheme();

    expect(store.color).toBe('#abcdef');
    expect(store.theme).toEqual(otherTheme);
  });

  it('reports an unset color to analytics when nothing is stored', () => {
    const store = useThemesStore();
    store.initializeTheme();
    expect(GASet).toHaveBeenCalledWith({ user_properties: { color: 'unset' } });
    expect(store.color).toBe(defaultTheme.suggestedColor);
    expect(store.theme).toEqual(defaultTheme);
  });
});
