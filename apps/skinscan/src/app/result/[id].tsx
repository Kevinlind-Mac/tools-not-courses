import * as Sharing from 'expo-sharing';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { IngredientRow, ScoreBadge, ShareCard, TagList, VerdictPill, type ShareCardHandle } from '../../components/result';
import { Button, Card, Screen, SectionTitle } from '../../components/ui';
import { CONCERN_LABELS, SKIN_TYPE_LABELS, VERDICT_META } from '../../lib/labels';
import { getResult } from '../../lib/storage';
import { colors, radius, space, type } from '../../theme';
import type { AnalysisResult, IngredientRating } from '../../types';

const RATING_ORDER: Record<IngredientRating, number> = { avoid: 0, caution: 1, good: 2, neutral: 3 };

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [result, setResult] = useState<AnalysisResult | null | undefined>(undefined);
  const [flaggedFirst, setFlaggedFirst] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<ShareCardHandle>(null);

  useEffect(() => {
    if (id) getResult(id).then(setResult);
  }, [id]);

  const ingredients = useMemo(() => {
    if (!result) return [];
    const list = [...result.ingredients];
    return flaggedFirst ? list.sort((a, b) => RATING_ORDER[a.rating] - RATING_ORDER[b.rating] || a.position - b.position) : list;
  }, [result, flaggedFirst]);

  if (result === undefined) return <Screen>{null}</Screen>;
  if (result === null) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Text style={type.h3}>Result not found</Text>
      </Screen>
    );
  }

  const m = VERDICT_META[result.verdict];
  const risks = result.tags.filter((t) => t.kind === 'risk');
  const benefits = result.tags.filter((t) => t.kind === 'benefit');
  const counts = (['good', 'caution', 'avoid'] as const).map((r) => ({
    r,
    n: result.ingredients.filter((i) => i.rating === r).length,
  }));

  const doShare = async () => {
    const text = `SkinScan: ${result.productName ?? 'This product'} — ${m.label} for ${SKIN_TYPE_LABELS[result.profile.skinType].title.toLowerCase()} skin (${result.score}/100).`;
    setSharing(true);
    try {
      if (Platform.OS !== 'web' && cardRef.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share result' });
      } else {
        await Share.share({ message: text });
      }
    } catch (e) {
      console.warn('[share] failed', e);
    } finally {
      setSharing(false);
      setShareOpen(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: result.productName ?? 'Result' }} />
      <Screen scroll edges={['bottom']} style={{ paddingBottom: 120 }}>
        {/* 1. Verdict */}
        <Card style={{ backgroundColor: m.bg }}>
          <View style={styles.verdictRow}>
            <ScoreBadge score={result.score} verdict={result.verdict} />
            <View style={{ flex: 1, gap: 6 }}>
              <VerdictPill verdict={result.verdict} />
              <Text style={[type.title, { fontSize: 20 }]}>{result.headline}</Text>
            </View>
          </View>
          <Text style={[type.body, { marginTop: space.md }]}>{result.summary}</Text>
          <Text style={[type.small, { marginTop: space.sm }]}>
            For {SKIN_TYPE_LABELS[result.profile.skinType].title.toLowerCase()} skin
            {result.profile.concerns.length ? ` · ${result.profile.concerns.map((c) => CONCERN_LABELS[c]).join(', ')}` : ''}
          </Text>
          <View style={styles.counts}>
            {counts.map(({ r, n }) => (
              <View key={r} style={styles.countBox}>
                <Text style={[type.title, { fontSize: 18 }]}>{n}</Text>
                <Text style={type.small}>{r === 'good' ? 'Good' : r === 'caution' ? 'Caution' : 'Avoid'}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* 2. Risk / benefit tags */}
        <SectionTitle>Watch-outs</SectionTitle>
        <TagList tags={risks} />
        <SectionTitle>Benefits</SectionTitle>
        <TagList tags={benefits} />

        {/* 3. Ingredient list */}
        <SectionTitle
          right={
            <Pressable onPress={() => setFlaggedFirst((v) => !v)}>
              <Text style={[type.small, { color: colors.primaryDark, fontWeight: '600' }]}>
                {flaggedFirst ? 'Label order' : 'Flagged first'}
              </Text>
            </Pressable>
          }
        >
          {`Ingredients (${result.ingredients.length})`}
        </SectionTitle>
        <Card style={{ paddingVertical: space.xs }}>
          {ingredients.map((i, idx) => (
            <IngredientRow key={`${i.position}-${i.raw}`} item={i} last={idx === ingredients.length - 1} />
          ))}
        </Card>

        {/* 4. Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={[type.small, { fontSize: 12 }]}>
            {result.disclaimer}
            {result.source === 'mock' ? '\n\n[Dev] Mock analysis — not based on your photo.' : ''}
          </Text>
          <Text style={[type.small, { fontSize: 11, marginTop: 6 }]}>
            Read confidence {Math.round(result.confidence * 100)}% · {new Date(result.createdAt).toLocaleString()}
          </Text>
        </View>
      </Screen>

      {/* 5. Share */}
      <View style={styles.footer}>
        <Button title="Share result" icon="↗︎" onPress={() => setShareOpen(true)} />
      </View>

      <Modal visible={shareOpen} transparent animationType="fade" onRequestClose={() => setShareOpen(false)}>
        <View style={styles.backdrop}>
          <ShareCard ref={cardRef} result={result} />
          <View style={{ width: 320, marginTop: space.lg, gap: space.sm }}>
            <Button title="Share" onPress={doShare} loading={sharing} />
            <Button title="Cancel" variant="secondary" onPress={() => setShareOpen(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  verdictRow: { flexDirection: 'row', gap: space.lg, alignItems: 'center' },
  counts: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  countBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: radius.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  disclaimer: {
    marginTop: space.xl,
    padding: space.lg,
    borderRadius: radius.md,
    backgroundColor: colors.lilac,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xxl,
    backgroundColor: 'rgba(251,247,244,0.96)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(42,34,48,0.45)', alignItems: 'center', justifyContent: 'center', padding: space.xl },
});
