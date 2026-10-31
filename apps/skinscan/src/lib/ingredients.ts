import library from '../../assets/ingredients.json';
import type { LibraryIngredient } from '../types';

const INGREDIENTS = library.ingredients as LibraryIngredient[];

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[*†.]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const aliasIndex: Map<string, LibraryIngredient> = (() => {
  const map = new Map<string, LibraryIngredient>();
  for (const ing of INGREDIENTS) {
    for (const key of [ing.inci, ing.name, ...ing.aliases]) map.set(normalize(key), ing);
  }
  return map;
})();

export function getLibrary(): readonly LibraryIngredient[] {
  return INGREDIENTS;
}

const byId = new Map(INGREDIENTS.map((i) => [i.id, i]));

export function getIngredientById(id: string): LibraryIngredient | null {
  return byId.get(id) ?? null;
}

export function findIngredient(raw: string): LibraryIngredient | null {
  const n = normalize(raw);
  const exact = aliasIndex.get(n) ?? aliasIndex.get(n.replace(/\s*\([^)]*\)\s*/g, ' ').trim());
  if (exact) return exact;
  // loose contains-match for things like "Sodium Hyaluronate Crosspolymer"
  for (const [alias, ing] of aliasIndex) {
    if (alias.length > 7 && n.includes(alias)) return ing;
  }
  return null;
}

/** Split a raw INCI string ("Aqua, Glycerin, Niacinamide…") into ingredient tokens. */
export function splitInci(text: string): string[] {
  return text
    .replace(/^ingredients?\s*[:：]/i, '')
    .split(/[,;•\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}
