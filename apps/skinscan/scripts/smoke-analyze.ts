/* Quick sanity check for the mock analyzer: `npm run test:mock` */
import { analyzeIngredientLabel } from '../src/lib/analyze';
import { MOCK_LABELS } from '../src/data/mockLabels';
import { SKIN_TYPES } from '../src/types';

async function main() {
  for (const skinType of SKIN_TYPES) {
    for (let i = 0; i < MOCK_LABELS.length; i++) {
      const r = await analyzeIngredientLabel(`mock://label-${i}-${skinType}`, {
        profile: { skinType, concerns: skinType === 'oily' ? ['acne'] : ['redness'] },
      });
      const unknown = r.ingredients.filter((x) => !x.id).map((x) => x.raw);
      if (r.schemaVersion !== 1 || !r.ingredients.length) throw new Error('bad result');
      console.log(
        `${skinType.padEnd(11)} ${(r.productName ?? '').padEnd(26)} ${r.verdict.padEnd(8)} ${String(r.score).padStart(3)}  tags=${r.tags.length}${unknown.length ? `  UNKNOWN=${unknown.join('|')}` : ''}`,
      );
    }
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
