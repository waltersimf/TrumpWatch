import AsyncStorage from '@react-native-async-storage/async-storage';
import { SITE_URL } from '../config/site';
import { normalizeDashboard, type DashboardSnapshot } from './transform';

export type { DashboardSnapshot, MetricCard } from './transform';

// Change the name whenever the snapshot's shape changes.
const CACHE_KEY = 'trumpwatch.dashboard.snapshot.v6';
const REQUEST_TIMEOUT_MS = 15_000;

async function download(): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${SITE_URL}/data.json`, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** The last snapshot stored on this device, or null when there is none. */
export async function readCache(): Promise<DashboardSnapshot | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try {
    return { ...(JSON.parse(raw) as DashboardSnapshot), source: 'cache' };
  } catch {
    await AsyncStorage.removeItem(CACHE_KEY);
    return null;
  }
}

/** Downloads fresh data; without a connection returns the stored snapshot. */
export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  try {
    const snapshot = normalizeDashboard(await download());
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
    return snapshot;
  } catch (error) {
    const cached = await readCache();
    if (cached) return cached;
    throw error;
  }
}
