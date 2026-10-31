import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Screen } from '../components/ui';
import { CONCERN_LABELS, SKIN_TYPE_LABELS } from '../lib/labels';
import { isPro } from '../lib/purchases';
import { getProfile, saveProfile } from '../lib/storage';
import { colors, space, type } from '../theme';
import { CONCERNS, SKIN_TYPES, type Concern, type SkinType } from '../types';

const MAX_CONCERNS = 3;

export default function Onboarding() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === '1';
  const [step, setStep] = useState<0 | 1>(0);
  const [skinType, setSkinType] = useState<SkinType | null>(null);
  const [concerns, setConcerns] = useState<Concern[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getProfile().then((p) => {
      if (p) {
        setSkinType(p.skinType);
        setConcerns(p.concerns);
      }
    });
  }, [isEdit]);

  const toggle = (c: Concern) =>
    setConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : prev.length >= MAX_CONCERNS ? prev : [...prev, c],
    );

  const finish = async () => {
    if (!skinType) return;
    setSaving(true);
    await saveProfile({ skinType, concerns });
    setSaving(false);
    if (isEdit) return router.back();
    router.replace((await isPro()) ? '/scan' : '/paywall');
  };

  return (
    <Screen>
      <View style={styles.progress}>
        {[0, 1].map((i) => (
          <View key={i} style={[styles.dot, i <= step && { backgroundColor: colors.primary }]} />
        ))}
      </View>

      {step === 0 ? (
        <>
          <Text style={type.caption}>Step 1 of 2</Text>
          <Text style={[type.display, styles.h]}>What’s your skin type?</Text>
          <Text style={type.small}>We tailor every ingredient verdict to it. You can change this anytime.</Text>
          <View style={styles.list}>
            {SKIN_TYPES.map((t) => (
              <Chip
                key={t}
                label={`${SKIN_TYPE_LABELS[t].emoji}  ${SKIN_TYPE_LABELS[t].title}`}
                sublabel={SKIN_TYPE_LABELS[t].hint}
                selected={skinType === t}
                onPress={() => setSkinType(t)}
              />
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <Button title="Continue" disabled={!skinType} onPress={() => setStep(1)} />
        </>
      ) : (
        <>
          <Text style={type.caption}>Step 2 of 2</Text>
          <Text style={[type.display, styles.h]}>Any focus areas?</Text>
          <Text style={type.small}>Pick up to {MAX_CONCERNS}. Optional.</Text>
          <View style={[styles.list, styles.grid]}>
            {CONCERNS.map((c) => (
              <Chip key={c} label={CONCERN_LABELS[c]} selected={concerns.includes(c)} onPress={() => toggle(c)} />
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <Button title={isEdit ? 'Save' : 'Start scanning'} loading={saving} onPress={finish} />
          <Button title="Back" variant="ghost" onPress={() => setStep(0)} style={{ marginTop: space.xs }} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', gap: 6, marginBottom: space.xl },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  h: { marginTop: space.sm, marginBottom: space.sm },
  list: { marginTop: space.xl, gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
