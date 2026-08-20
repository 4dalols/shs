export function getNameWithoutConflicts(name: string, doesNameExistFunction: (n: string) => boolean): string {
  let newName = name;
  for (let i = 2; doesNameExistFunction(newName); i++) {
    newName = `${name} ${i}`;
  }
  return newName;
}

// Returns an empty object ({}) if it can't parse the JSON
export function tryParseJSON(json: string): object {
  try {
    return JSON.parse(json);
  } catch (e) {
    return {};
  }
}

export function deepCopy<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function is2DArray(arr: unknown[]): arr is unknown[][] {
  return Array.isArray(arr[0]);
}

export function toSeconds(hour = 0, minute = 0, second = 0): number {
  return (hour * 60 + minute) * 60 + second;
}

export function formatDate(date: Date): string {
  return date
    .toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
}

// Calculates the number of seconds since 12:00AM on given date, up to the time
// on the given date
export function dateToSeconds(date: Date): number {
  return toSeconds(date.getHours(), date.getMinutes(), date.getSeconds());
}

// period is in the format of a human readable 24-hour time string (e.g. "13:40")
export function periodToSeconds(period: string): number {
  return toSeconds(...period.split(':').map(Number));
}

// Pads a number (or numeric string) with a leading zero if it only has one digit
export function padTwoDigits(value: number | string): string {
  return String(value).padStart(2, '0');
}

// Splits a 24-hour time string (e.g. "13:40") into its numeric parts
export function parseTime(time: string): { hours: number, minutes: number } {
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

// Number of minutes since 12:00AM for a 24-hour time string (e.g. "13:40" -> 820)
export function timeToMinutes(time: string): number {
  const { hours, minutes } = parseTime(time);
  return hours * 60 + minutes;
}

// Number of minutes since 12:00AM on the given date
export function dateToMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export type Time12Hour = { hour: number, minute: string, suffix: 'AM' | 'PM' };

// Converts a 24-hour time string (e.g. "13:40") to its 12-hour parts
export function to12HourTime(time: string): Time12Hour {
  const { hours, minutes } = parseTime(time);
  return {
    hour: hours % 12 === 0 ? 12 : hours % 12,
    minute: padTwoDigits(minutes),
    suffix: hours < 12 ? 'AM' : 'PM',
  };
}

export type Duration = { days: number, hours: number, minutes: number, seconds: number };

// Splits a number of seconds into days, hours, minutes, and seconds (negative durations are 0)
export function secondsToDuration(totalSeconds: number): Duration {
  const seconds = Math.max(Math.floor(totalSeconds), 0);
  return {
    days: Math.floor(seconds / (60 * 60 * 24)),
    hours: Math.floor(seconds / (60 * 60)) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}

export function millisecondsToDuration(milliseconds: number): Duration {
  return secondsToDuration(milliseconds / 1000);
}
