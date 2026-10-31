import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RATING_META, SKIN_TYPE_LABELS, VERDICT_META } from '../lib/labels';
import { colors, radius, space, type } from '../theme';
import type { AnalysisResult, AnalyzedIngredient, ResultTag, Verdict } from '../types';
import { Pill } from './ui';

export function ScoreBadge({ score, verdict, size = 88 }: { score: number; verdict: Verdict; size?: number }) {
  const m = VERDICT_META[verdict];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 6,
        borderColor: m.color,
        backgroundColor: m.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.32, fontWeight: '800', color: m.color }}>{score}</Text>
      <Text style={{ fontSize: 10, fontWeight: '600', color: m.color, marginTop: -2 }}>/ 100</Text>
    </View>
  );
}

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  const m = VERDICT_META[verdict];
  return <Pill label={`${m.emoji}  ${m.label}`} color={m.color} bg={m.bg} />;
}

export function TagList({ tags }: { tags: ResultTag[] }) {
  if (!tags.length) return <Text style={type.small}>No notable flags.</Text>;
  return (
    <View style={styles.wrap}>
      {tags.map((t) => (
        <Pill
          key={`${t.kind}-${t.key}`}
          label={t.kind === 'risk' ? `⚠︎ ${t.label}` : `✦ ${t.label}`}
          color={t.kind === 'risk' ? '#B7791F' : colors.sage}
          bg={t.kind === 'risk' ? '#FDF1DC' : colors.sageSoft}
        />
      ))}
    </View>
  );
}

export function IngredientRow({ item, last }: { item: AnalyzedIngredient; last?: boolean }) {
  const m = RATING_META[item.rating];
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.pos}>{item.position}</Text>
      <View style={{ flex: 1 }}>
        <View style={styles.rowHead}>
          <Text style={[type.h3, { flex: 1, fontSize: 15 }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Pill label={m.label} color={m.color} bg={m.bg} />
        </View>
        {item.functions.length ? <Text style={[type.small, { marginTop: 2 }]}>{item.functions.join(' · ')}</Text> : null}
        <Text style={[type.small, { color: colors.ink, marginTop: 4 }]}>{item.reason}</Text>
      </View>
    </View>
  );
}

export type ShareCardHandle = ComponentRef<typeof View>;

/** Branded card captured as an image for sharing. No face, no photo — just the verdict. */
export function ShareCard({ result, ref }: { result: AnalysisResult; ref?: Ref<ShareCardHandle> }) {
  const m = VERDICT_META[result.verdict];
  const top = result.ingredients.filter((i) => i.rating === 'good').slice(0, 3);
  const flags = result.ingredients.filter((i) => i.rating === 'avoid' || i.rating === 'caution').slice(0, 3);
  return (
    <View ref={ref} collapsable={false} style={styles.share}>
      <Text style={[type.caption, { color: colors.primaryDark }]}>SkinScan</Text>
      <Text style={[type.title, { marginTop: space.sm }]} numberOfLines={2}>
        {result.productName ?? 'Scanned product'}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: space.lg, gap: space.lg }}>
        <ScoreBadge score={result.score} verdict={result.verdict} size={76} />
        <View style={{ flex: 1 }}>
          <Text style={[type.h3, { color: m.color }]}>{m.label}</Text>
          <Text style={type.small}>for {SKIN_TYPE_LABELS[result.profile.skinType].title.toLowerCase()} skin</Text>
        </View>
      </View>
      {top.length ? (
        <Text style={[type.small, { marginTop: space.lg, color: colors.ink }]}>
          ✦ Loves: {top.map((i) => i.name).join(', ')}
        </Text>
      ) : null}
      {flags.length ? (
        <Text style={[type.small, { marginTop: 4, color: colors.ink }]}>⚠︎ Watch: {flags.map((i) => i.name).join(', ')}</Text>
      ) : null}
      <Text style={[type.small, { marginTop: space.lg, fontSize: 11 }]}>Scan your skincare at skinscan.app · Not medical advice</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', paddingVertical: 12, gap: 12 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pos: { width: 20, fontSize: 12, fontWeight: '700', color: colors.faint, marginTop: 2 },
  share: {
    width: 320,
    padding: space.xl,
    borderRadius: radius.lg,
    backgroundColor: '#FFF6F2',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
