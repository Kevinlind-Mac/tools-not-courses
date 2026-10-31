import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen, SectionTitle } from '../components/ui';
import { RecentRow } from '../components/RecentRow';
import { CONCERN_LABELS, SKIN_TYPE_LABELS } from '../lib/labels';
import { getHistory, getProfile } from '../lib/storage';
import { colors, radius, space, type } from '../theme';
import type { AnalysisResult, SkinProfile } from '../types';

/** Placeholder image used in dev when no camera/library is available (web, simulator). */
const DEMO_URI = 'mock://demo-label';

export default function Scan() {
  const [profile, setProfile] = useState<SkinProfile | null>(null);
  const [recent, setRecent] = useState<AnalysisResult[]>([]);

  useFocusEffect(
    useCallback(() => {
      getProfile().then(setProfile);
      getHistory().then((h) => setRecent(h.slice(0, 3)));
    }, []),
  );

  const go = (uri: string) => router.push({ pathname: '/analyzing', params: { uri } });

  // TODO(camera): replace with an in-app camera (expo-camera) with a label-framing overlay.
  const takePhoto = async () => {
    if (Platform.OS === 'web') return go(`${DEMO_URI}-${Date.now()}`);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert('Camera access needed', 'Allow camera access to photograph ingredient labels.');
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) go(res.assets[0].uri);
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) go(res.assets[0].uri);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <View>
          <Text style={type.caption}>SkinScan</Text>
          <Text style={[type.title, { marginTop: 2 }]}>Scan a label</Text>
        </View>
        <Pressable onPress={() => router.push('/history')} style={styles.iconBtn} accessibilityLabel="History">
          <Text style={{ fontSize: 18 }}>🗂️</Text>
        </Pressable>
      </View>

      {profile ? (
        <Pressable onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })}>
          <View style={styles.profile}>
            <Text style={[type.small, { color: colors.ink }]}>
              {SKIN_TYPE_LABELS[profile.skinType].emoji} {SKIN_TYPE_LABELS[profile.skinType].title} skin
              {profile.concerns.length ? ` · ${profile.concerns.map((c) => CONCERN_LABELS[c]).join(', ')}` : ''}
            </Text>
            <Text style={[type.small, { color: colors.primaryDark, fontWeight: '600' }]}>Edit</Text>
          </View>
        </Pressable>
      ) : null}

      <Card style={styles.hero}>
        <View style={styles.frame}>
          <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 }]} />
          <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 }]} />
          <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 }]} />
          <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 }]} />
          <Text style={{ fontSize: 40 }}>🧴</Text>
          <Text style={[type.h3, { marginTop: space.md, textAlign: 'center' }]}>Photograph the ingredient list</Text>
          <Text style={[type.small, { textAlign: 'center', marginTop: 4 }]}>
            Flat, well-lit, and in focus. Labels only — no faces.
          </Text>
        </View>
        <Button title="Take photo" icon="📷" onPress={takePhoto} style={{ marginTop: space.lg }} />
        <Button title="Choose from library" variant="secondary" onPress={pickPhoto} style={{ marginTop: space.sm }} />
        {__DEV__ ? (
          <Button title="Use demo label (dev)" variant="ghost" onPress={() => go(`${DEMO_URI}-${Date.now()}`)} />
        ) : null}
      </Card>

      {recent.length ? (
        <>
          <SectionTitle
            right={
              <Pressable onPress={() => router.push('/history')}>
                <Text style={[type.small, { color: colors.primaryDark, fontWeight: '600' }]}>See all</Text>
              </Pressable>
            }
          >
            Recent
          </SectionTitle>
          <View style={{ gap: space.sm }}>
            {recent.map((r) => (
              <RecentRow key={r.id} r={r} />
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  profile: {
    marginTop: space.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.lilac,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  hero: { marginTop: space.lg },
  frame: {
    height: 220,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: colors.primary, margin: 12 },
});
