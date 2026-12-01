import { localDateKey } from '@shared/date';
import { loadJSON, saveJSON } from '@shared/storage';
import { restoreProgress } from '../logic/progress';
import type { Progress } from '../logic/progress';

const KEY = 'algo-trainer:v1:progress';

let progress = restoreProgress(loadJSON<unknown>(KEY, null));
const listeners = new Set<() => void>();

export const today = (): string => localDateKey();

export function getProgress(): Progress {
  return progress;
}

export function updateProgress(fn: (p: Progress) => Progress): void {
  progress = fn(progress);
  saveJSON(KEY, progress);
  for (const l of listeners) l();
}

export function onProgress(listener: () => void): void {
  listeners.add(listener);
}

export type Mode = 'learn' | 'practice' | 'progress';

let navigator: (mode: Mode) => void = () => {};

export function setNavigator(fn: (mode: Mode) => void): void {
  navigator = fn;
}

export function navigate(mode: Mode): void {
  navigator(mode);
}
