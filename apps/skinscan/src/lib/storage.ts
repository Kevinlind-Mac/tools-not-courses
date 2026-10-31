import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnalysisResult, SkinProfile } from '../types';

const KEYS = {
  profile: 'skinscan.profile.v1',
  history: 'skinscan.history.v1',
  onboarded: 'skinscan.onboarded.v1',
} as const;

export const HISTORY_LIMIT = 50;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/* Profile ------------------------------------------------------------ */

export const getProfile = () => readJson<SkinProfile | null>(KEYS.profile, null);

export async function saveProfile(profile: Omit<SkinProfile, 'updatedAt'>): Promise<SkinProfile> {
  const full: SkinProfile = { ...profile, updatedAt: new Date().toISOString() };
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(full));
  await AsyncStorage.setItem(KEYS.onboarded, '1');
  return full;
}

export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.onboarded)) === '1';
}

/* History (local only, newest first, capped at 50) --------------------- */

export const getHistory = () => readJson<AnalysisResult[]>(KEYS.history, []);

export async function getResult(id: string): Promise<AnalysisResult | null> {
  return (await getHistory()).find((r) => r.id === id) ?? null;
}

export async function addToHistory(result: AnalysisResult): Promise<void> {
  const list = await getHistory();
  const next = [result, ...list.filter((r) => r.id !== result.id)].slice(0, HISTORY_LIMIT);
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(next));
}

export async function removeFromHistory(id: string): Promise<void> {
  const list = await getHistory();
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(list.filter((r) => r.id !== id)));
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.history);
}

/** Dev helper: wipe everything (used by "Reset app" in History). */
export async function resetAll(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
