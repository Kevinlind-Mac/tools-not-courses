import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { VERDICT_META } from '../lib/labels';
import { colors, radius, space, type } from '../theme';
import type { AnalysisResult } from '../types';
import { ScoreBadge } from './result';

export function RecentRow({ r }: { r: AnalysisResult }) {
  const m = VERDICT_META[r.verdict];
  const isRealImage = !r.imageUri.startsWith('mock://');
  return (
    <Pressable onPress={() => router.push({ pathname: '/result/[id]', params: { id: r.id } })}>
      <View style={styles.recent}>
        {isRealImage ? (
          <Image source={{ uri: r.imageUri }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, { alignItems: 'center', justifyContent: 'center' }]}>
            <Text>🧴</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={type.h3} numberOfLines={1}>
            {r.productName ?? 'Scanned product'}
          </Text>
          <Text style={[type.small, { color: m.color, fontWeight: '600' }]}>{m.label}</Text>
          <Text style={type.small}>{new Date(r.createdAt).toLocaleDateString()}</Text>
        </View>
        <ScoreBadge score={r.score} verdict={r.verdict} size={48} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  recent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 52, height: 52, borderRadius: 12, backgroundColor: colors.primarySoft },
});
