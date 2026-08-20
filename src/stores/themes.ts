import { defineStore } from 'pinia';
import _themeIdeas from '@/data/themeIdeas.json';
import _themes from '@/data/themes.json';
import { set as GASet } from 'vue-gtag';
import { ThemeData, Theme } from '@/utils/types';
import { readJSON, writeJSON } from '@/utils/storage';

const themes: Theme[] = _themes;
const themeIdeas: Theme[] = _themeIdeas;

// The color is reported to analytics every time it changes ('unset' when the default is used)
function trackColor(color: string): void {
  GASet({ user_properties: { color } });
}

interface State {
  color: string,
  theme: object,
}

export default defineStore('themes', {
  state: (): State => ({
    color: import.meta.env.VITE_EDIT_COLORS === 'true' ? themeIdeas[themeIdeas.length - 1].suggestedColor : themes[0].suggestedColor,
    theme: import.meta.env.VITE_EDIT_COLORS === 'true' ? themeIdeas[themeIdeas.length - 1] : themes[0],
  }),
  actions: {
    initializeTheme(): void {
      if (localStorage.color && import.meta.env.VITE_EDIT_COLORS !== 'true') {
        this.setColor(localStorage.color);
      } else {
        trackColor('unset');
      }
      const storedTheme = readJSON<Theme | null>('theme', null);
      if (storedTheme && import.meta.env.VITE_EDIT_COLORS !== 'true') {
        this.setTheme({ theme: storedTheme, useThemeColor: false });
      }
    },
    setColor(color:string): void {
      this.color = color;
      localStorage.color = color;
      trackColor(color);
    },
    setTheme(data: ThemeData): void {
      const { useThemeColor, theme } = data;
      if (useThemeColor) {
        this.setColor(theme.suggestedColor);
      }
      this.theme = theme;
      writeJSON('theme', theme);
    },
  },
});
