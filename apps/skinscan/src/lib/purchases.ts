/**
 * RevenueCat wrapper. All paywall/entitlement logic goes through here so screens never
 * import react-native-purchases directly.
 *
 * Plan: $6.99 / week with a 3-day free trial (configure in App Store Connect / Play Console,
 * then attach to the "default" offering in RevenueCat as the $rc_weekly package).
 *
 * Mock mode (default in dev): no SDK calls, purchase just flips a local flag so you can
 * get past the paywall. Enabled when EXPO_PUBLIC_MOCK_PURCHASES=true, when no API key is
 * set for the current platform, or on web.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

export const ENTITLEMENT_ID = process.env.EXPO_PUBLIC_RC_ENTITLEMENT_ID || 'pro';
const OFFERING_ID = process.env.EXPO_PUBLIC_RC_OFFERING_ID || 'default';

const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_API_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_API_KEY,
  default: undefined,
});

export const IS_MOCK_PURCHASES =
  process.env.EXPO_PUBLIC_MOCK_PURCHASES === 'true' || !API_KEY || Platform.OS === 'web';

const MOCK_KEY = 'skinscan.mockEntitlement.v1';

export interface PlanInfo {
  /** e.g. "$6.99" */
  priceString: string;
  period: 'week';
  trialDays: number;
  /** RevenueCat package when live; null in mock mode */
  pkg: PurchasesPackage | null;
}

export const FALLBACK_PLAN: PlanInfo = { priceString: '$6.99', period: 'week', trialDays: 3, pkg: null };

let configured = false;

export async function initPurchases(appUserId?: string): Promise<void> {
  if (IS_MOCK_PURCHASES || configured) return;
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey: API_KEY as string, appUserID: appUserId ?? null });
  configured = true;
}

/** Fetch the weekly plan from the current offering, falling back to hard-coded copy. */
export async function getWeeklyPlan(): Promise<PlanInfo> {
  if (IS_MOCK_PURCHASES) return FALLBACK_PLAN;
  try {
    const offerings = await Purchases.getOfferings();
    const offering = offerings.all[OFFERING_ID] ?? offerings.current;
    const pkg = offering?.weekly ?? offering?.availablePackages[0] ?? null;
    if (!pkg) return FALLBACK_PLAN;
    const intro = pkg.product.introPrice;
    const trialDays =
      intro && intro.price === 0 ? intro.periodNumberOfUnits * (intro.periodUnit === 'WEEK' ? 7 : 1) : 0;
    return { priceString: pkg.product.priceString, period: 'week', trialDays, pkg };
  } catch (e) {
    console.warn('[purchases] getOfferings failed', e);
    return FALLBACK_PLAN;
  }
}

const hasEntitlement = (info: CustomerInfo) => info.entitlements.active[ENTITLEMENT_ID] !== undefined;

export async function isPro(): Promise<boolean> {
  if (IS_MOCK_PURCHASES) return (await AsyncStorage.getItem(MOCK_KEY)) === '1';
  try {
    return hasEntitlement(await Purchases.getCustomerInfo());
  } catch {
    return false;
  }
}

export type PurchaseOutcome = { ok: true } | { ok: false; cancelled: boolean; message?: string };

export async function purchaseWeekly(plan: PlanInfo): Promise<PurchaseOutcome> {
  if (IS_MOCK_PURCHASES) {
    await AsyncStorage.setItem(MOCK_KEY, '1');
    return { ok: true };
  }
  if (!plan.pkg) return { ok: false, cancelled: false, message: 'Plan unavailable. Try again later.' };
  try {
    const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
    return hasEntitlement(customerInfo) ? { ok: true } : { ok: false, cancelled: false, message: 'Purchase pending.' };
  } catch (e: unknown) {
    const err = e as { userCancelled?: boolean; message?: string };
    return { ok: false, cancelled: !!err.userCancelled, message: err.message };
  }
}

export async function restorePurchases(): Promise<boolean> {
  if (IS_MOCK_PURCHASES) return isPro();
  try {
    return hasEntitlement(await Purchases.restorePurchases());
  } catch {
    return false;
  }
}

/** Dev only: bypass the paywall without buying (mock mode) — also used by "Skip (dev)" button. */
export async function devGrantPro(): Promise<void> {
  await AsyncStorage.setItem(MOCK_KEY, '1');
}

export async function devRevokePro(): Promise<void> {
  await AsyncStorage.removeItem(MOCK_KEY);
}

/** Dev switch shown on the paywall. In production builds set EXPO_PUBLIC_ALLOW_PAYWALL_SKIP=false. */
export const ALLOW_PAYWALL_SKIP = __DEV__ || process.env.EXPO_PUBLIC_ALLOW_PAYWALL_SKIP === 'true';
