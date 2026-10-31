import type { Concern, IngredientRating, SkinType, Verdict } from '../types';

export const SKIN_TYPE_LABELS: Record<SkinType, { title: string; hint: string; emoji: string }> = {
  oily: { title: 'Oily', hint: 'Shiny by midday, visible pores', emoji: '💧' },
  dry: { title: 'Dry', hint: 'Tight, flaky, craves moisture', emoji: '🌵' },
  combination: { title: 'Combination', hint: 'Oily T-zone, drier cheeks', emoji: '🌗' },
  normal: { title: 'Normal', hint: 'Balanced, rarely reactive', emoji: '🌿' },
  sensitive: { title: 'Sensitive', hint: 'Stings, flushes, reacts easily', emoji: '🌸' },
};

export const CONCERN_LABELS: Record<Concern, string> = {
  acne: 'Acne & breakouts',
  redness: 'Redness',
  hyperpigmentation: 'Dark spots',
  aging: 'Fine lines',
  dryness: 'Dehydration',
  pores: 'Pores',
  pregnancy: 'Pregnancy-safe',
};

export const VERDICT_META: Record<Verdict, { label: string; color: string; bg: string; emoji: string }> = {
  suitable: { label: 'Good match', color: '#2F7D5B', bg: '#E4F4EC', emoji: '✓' },
  caution: { label: 'Use with care', color: '#B7791F', bg: '#FDF1DC', emoji: '!' },
  avoid: { label: 'Not recommended', color: '#C0463E', bg: '#FBE6E4', emoji: '✕' },
};

export const RATING_META: Record<IngredientRating, { label: string; color: string; bg: string }> = {
  good: { label: 'Good', color: '#2F7D5B', bg: '#E4F4EC' },
  neutral: { label: 'Neutral', color: '#6B6470', bg: '#F1EEF2' },
  caution: { label: 'Caution', color: '#B7791F', bg: '#FDF1DC' },
  avoid: { label: 'Avoid', color: '#C0463E', bg: '#FBE6E4' },
};

export const RISK_LABELS: Record<string, string> = {
  fragrance: 'Contains fragrance',
  allergen: 'Known allergen',
  irritant: 'Potential irritant',
  drying: 'Can be drying',
  comedogenic: 'Pore-clogging',
  exfoliant: 'Active exfoliant',
  photosensitizing: 'Use SPF',
  'essential-oil': 'Essential oil',
  paraben: 'Paraben',
  'pregnancy-check': 'Check if pregnant',
};

export const BENEFIT_LABELS: Record<string, string> = {
  hydrating: 'Hydrating',
  plumping: 'Plumping',
  brightening: 'Brightening',
  'oil-control': 'Oil control',
  'barrier-support': 'Barrier support',
  soothing: 'Soothing',
  moisturizing: 'Moisturizing',
  exfoliating: 'Exfoliating',
  'pore-clearing': 'Pore clearing',
  'anti-aging': 'Anti-aging',
  texture: 'Smooths texture',
  antioxidant: 'Antioxidant',
  'anti-redness': 'Calms redness',
  'anti-acne': 'Fights breakouts',
  'sun-protection': 'Sun protection',
  smoothing: 'Smoothing',
  'gentle-cleansing': 'Gentle cleansing',
};
