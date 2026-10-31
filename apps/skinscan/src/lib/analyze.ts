import type {
  AnalysisResult,
  AnalyzedIngredient,
  IngredientRating,
  LibraryIngredient,
  ResultTag,
  SkinProfile,
  Verdict,
} from '../types';
import { findIngredient, getIngredientById, splitInci } from './ingredients';
import { BENEFIT_LABELS, CONCERN_LABELS, RISK_LABELS, SKIN_TYPE_LABELS } from './labels';
import { MOCK_LABELS } from '../data/mockLabels';

export const DISCLAIMER =
  'SkinScan provides general cosmetic-ingredient information, not medical advice. ' +
  'Results depend on label readability and may be incomplete. Patch test new products and ' +
  'consult a dermatologist for skin conditions, allergies, or pregnancy.';

const WORKER_URL = process.env.EXPO_PUBLIC_ANALYZE_WORKER_URL ?? '';
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_ANALYZE !== 'false' || !WORKER_URL;

export interface AnalyzeOptions {
  profile: Pick<SkinProfile, 'skinType' | 'concerns'>;
  signal?: AbortSignal;
}

/**
 * Entry point used by the UI. Takes a local image URI of an ingredient label (never a face)
 * and returns a structured AnalysisResult.
 */
export async function analyzeIngredientLabel(
  imageUri: string,
  opts: AnalyzeOptions,
): Promise<AnalysisResult> {
  if (USE_MOCK) return mockAnalyze(imageUri, opts);
  return workerAnalyze(imageUri, opts);
}

/* ------------------------------------------------------------------ */
/* Worker (real) — TODO                                                */
/* ------------------------------------------------------------------ */

/**
 * TODO(worker): implement Cloudflare Worker `POST /v1/analyze`.
 *   Request: multipart/form-data { image: File(jpeg), profile: JSON(SkinProfile subset) }
 *   Response: AnalysisResult (schemaVersion 1) — see src/types.ts
 *   Worker does: OCR/vision LLM → INCI list → match ingredient DB → rate per profile.
 *   Add auth header (RevenueCat appUserID + signed entitlement check) before launch.
 */
async function workerAnalyze(imageUri: string, opts: AnalyzeOptions): Promise<AnalysisResult> {
  const form = new FormData();
  // React Native FormData file shape
  form.append('image', { uri: imageUri, name: 'label.jpg', type: 'image/jpeg' } as unknown as Blob);
  form.append('profile', JSON.stringify(opts.profile));

  const res = await fetch(`${WORKER_URL.replace(/\/$/, '')}/v1/analyze`, {
    method: 'POST',
    body: form,
    signal: opts.signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Analyze failed (${res.status})`);
  const json = (await res.json()) as AnalysisResult;
  if (json.schemaVersion !== 1) throw new Error('Unsupported result schema');
  return { ...json, imageUri, source: 'worker' };
}

/* ------------------------------------------------------------------ */
/* Mock                                                                */
/* ------------------------------------------------------------------ */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function mockAnalyze(imageUri: string, opts: AnalyzeOptions): Promise<AnalysisResult> {
  await sleep(process.env.NODE_ENV === "test" ? 0 : 1600 + Math.random() * 800);
  const sample = MOCK_LABELS[hash(imageUri) % MOCK_LABELS.length] ?? MOCK_LABELS[0]!;
  return scoreInciList(sample.inci, { ...opts, imageUri, productName: sample.productName });
}

/**
 * Deterministic rule engine over the local library. Also useful as an offline fallback
 * once the Worker exists (Worker returns INCI text → client can re-score locally).
 */
export function scoreInciList(
  inciText: string,
  opts: AnalyzeOptions & { imageUri: string; productName: string | null },
): AnalysisResult {
  const { skinType, concerns } = opts.profile;
  const tokens = splitInci(inciText);
  const riskKeys = new Set<string>();
  const benefitKeys = new Set<string>();

  const ingredients: AnalyzedIngredient[] = tokens.map((raw, i) => {
    const lib = findIngredient(raw);
    const position = i + 1;
    if (!lib) {
      return { position, raw, id: null, name: raw, functions: [], rating: 'neutral', reason: 'Not in our library yet.' };
    }
    const { rating, reason } = rateIngredient(lib, position, opts.profile);
    if (rating === 'caution' || rating === 'avoid') lib.risks.forEach((r) => riskKeys.add(r));
    if (lib.pregnancyCaution && concerns.includes('pregnancy')) riskKeys.add('pregnancy-check');
    if (rating === 'good') lib.benefits.forEach((b) => benefitKeys.add(b));
    return { position, raw, id: lib.id, name: lib.name, functions: lib.functions, rating, reason };
  });

  const count = (r: IngredientRating) => ingredients.filter((x) => x.rating === r).length;
  const avoid = count('avoid');
  const caution = count('caution');
  const good = count('good');

  const score = Math.max(0, Math.min(100, Math.round(70 + good * 4 - caution * 8 - avoid * 18)));
  const verdict: Verdict = avoid > 0 || score < 45 ? 'avoid' : caution > 1 || score < 70 ? 'caution' : 'suitable';

  const tags: ResultTag[] = [
    ...[...riskKeys].map((key) => ({ kind: 'risk' as const, key, label: RISK_LABELS[key] ?? key })),
    ...[...benefitKeys].slice(0, 5).map((key) => ({ kind: 'benefit' as const, key, label: BENEFIT_LABELS[key] ?? key })),
  ];

  const skin = SKIN_TYPE_LABELS[skinType].title.toLowerCase();
  const headline =
    verdict === 'suitable'
      ? `A good fit for ${skin} skin`
      : verdict === 'caution'
        ? `Mostly okay — watch a few ingredients`
        : `Not ideal for ${skin} skin`;

  const flagged = ingredients.filter((x) => x.rating === 'avoid' || x.rating === 'caution').slice(0, 3);
  const helped = concerns.filter((c) => c !== 'pregnancy' && ingredients.some((x) => x.id && helpsConcern(x.id, c)));
  const summaryParts: string[] = [];
  if (helped.length) summaryParts.push(`Targets ${helped.map((c) => CONCERN_LABELS[c].toLowerCase()).join(', ')}.`);
  if (flagged.length) summaryParts.push(`Watch: ${flagged.map((x) => x.name).join(', ')}.`);
  if (!flagged.length) summaryParts.push('No red-flag ingredients for your profile.');

  return {
    schemaVersion: 1,
    id: newId(),
    createdAt: new Date().toISOString(),
    imageUri: opts.imageUri,
    productName: opts.productName,
    profile: { skinType, concerns },
    verdict,
    score,
    headline,
    summary: summaryParts.join(' '),
    tags,
    ingredients,
    confidence: 0.86,
    disclaimer: DISCLAIMER,
    source: 'mock',
  };
}

function helpsConcern(id: string, c: string): boolean {
  const lib = getIngredientById(id);
  return !!lib && (lib.helps as string[]).includes(c);
}

function rateIngredient(
  lib: LibraryIngredient,
  position: number,
  profile: AnalyzeOptions['profile'],
): { rating: IngredientRating; reason: string } {
  const { skinType, concerns } = profile;
  const skin = SKIN_TYPE_LABELS[skinType].title.toLowerCase();
  const highOnList = position <= 5;

  if (concerns.includes('pregnancy') && lib.pregnancyCaution) {
    return { rating: 'avoid', reason: 'Commonly avoided during pregnancy — ask your doctor.' };
  }
  if (lib.avoidFor.includes(skinType)) {
    return { rating: 'avoid', reason: `Often problematic for ${skin} skin. ${lib.note}` };
  }
  if (concerns.includes('acne') && lib.comedogenic >= 4) {
    return { rating: 'avoid', reason: `High pore-clogging rating (${lib.comedogenic}/5).` };
  }
  if (lib.cautionFor.includes(skinType)) {
    const where = highOnList ? ' High on the list, so likely a meaningful amount.' : '';
    return { rating: 'caution', reason: `May not suit ${skin} skin.${where} ${lib.note}` };
  }
  if (concerns.includes('redness') && lib.irritancy >= 2) {
    return { rating: 'caution', reason: 'Can trigger redness in reactive skin.' };
  }
  const helps = lib.helps.filter((c) => concerns.includes(c));
  if (lib.goodFor.includes(skinType) || helps.length) {
    const why = helps.length ? `Helps with ${helps.map((c) => CONCERN_LABELS[c].toLowerCase()).join(', ')}.` : lib.note;
    return { rating: 'good', reason: why };
  }
  return { rating: 'neutral', reason: lib.note };
}
