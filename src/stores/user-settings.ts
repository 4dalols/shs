import { defineStore } from "pinia";
import { readBoolean, writeBoolean } from '@/utils/storage';

interface State {
  grade: string;
  showPWCSchedule: boolean;
}

export default defineStore("grades", {
  state: (): State => ({
    grade: 'None',
    showPWCSchedule: true,
  }),
  actions: {
    initializeGrade(): void {
      if (localStorage.grade) {
        this.setGrade(localStorage.grade);
      }
    },
    initializeShowPWCSchedule(): void {
      this.setShowPWCSchedule(readBoolean('showPWCSchedule', this.showPWCSchedule));
    },
    setGrade(grade: string): void {
      this.grade = grade;
      localStorage.grade = grade;
    },
    setShowPWCSchedule(showPWCSchedule: boolean): void {
      this.showPWCSchedule = showPWCSchedule;
      writeBoolean('showPWCSchedule', showPWCSchedule);
    },
  },
});
