/** Shared domain types. The AnalysisResult shape is the contract the Worker must return. */

export const SKIN_TYPES = ['oily', 'dry', 'combination', 'normal', 'sensitive'] as const;
export type SkinType = (typeof SKIN_TYPES)[number];

export const CONCERNS = [
  'acne',
  'redness',
  'hyperpigmentation',
  'aging',
  'dryness',
  'pores',
  'pregnancy',
] as const;
export type Concern = (typeof CONCERNS)[number];

export interface SkinProfile {
  skinType: SkinType;
  concerns: Concern[];
  updatedAt: string; // ISO
}

/** Overall verdict for the user's skin profile. */
export type Verdict = 'suitable' | 'caution' | 'avoid';

/** Per-ingredient rating for the user's skin profile. */
export type IngredientRating = 'good' | 'neutral' | 'caution' | 'avoid';

export interface ResultTag {
  kind: 'risk' | 'benefit';
  /** machine key, e.g. "fragrance", "hydrating" */
  key: string;
  /** human label, e.g. "Contains fragrance" */
  label: string;
}

export interface AnalyzedIngredient {
  /** 1-based position on the label (earlier = higher concentration) */
  position: number;
  /** text as read from the label */
  raw: string;
  /** matched library id, null if unknown */
  id: string | null;
  name: string;
  functions: string[];
  rating: IngredientRating;
  /** short reason tailored to the profile */
  reason: string;
}

export interface AnalysisResult {
  schemaVersion: 1;
  id: string;
  createdAt: string; // ISO
  imageUri: string;
  productName: string | null;
  profile: Pick<SkinProfile, 'skinType' | 'concerns'>;
  verdict: Verdict;
  /** 0–100 match score for this profile */
  score: number;
  headline: string;
  summary: string;
  tags: ResultTag[];
  ingredients: AnalyzedIngredient[];
  /** 0–1 OCR / parsing confidence */
  confidence: number;
  disclaimer: string;
  source: 'mock' | 'worker';
}

export interface LibraryIngredient {
  id: string;
  name: string;
  inci: string;
  aliases: string[];
  functions: string[];
  benefits: string[];
  risks: string[];
  comedogenic: number;
  irritancy: number;
  goodFor: SkinType[];
  cautionFor: SkinType[];
  avoidFor: SkinType[];
  helps: Concern[];
  note: string;
  pregnancyCaution?: boolean;
}
