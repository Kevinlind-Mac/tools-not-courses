import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Button, Screen } from '../components/ui';
import { analyzeIngredientLabel } from '../lib/analyze';
import { addToHistory, getProfile } from '../lib/storage';
import { colors, space, type } from '../theme';

const STEPS = ['Reading the label…', 'Matching ingredients…', 'Checking against your skin profile…'];

export default function Analyzing() {
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 700);
    return () => {
      loop.stop();
      clearInterval(t);
    };
  }, [pulse]);

  useEffect(() => {
    if (!uri) return;
    const ctrl = new AbortController();
    (async () => {
      try {
        const profile = await getProfile();
        if (!profile) return router.replace('/onboarding');
        const result = await analyzeIngredientLabel(uri, { profile, signal: ctrl.signal });
        await addToHistory(result);
        router.replace({ pathname: '/result/[id]', params: { id: result.id } });
      } catch (e) {
        if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'Something went wrong');
      }
    })();
    return () => ctrl.abort();
  }, [uri]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  return (
    <Screen style={styles.center}>
      {error ? (
        <>
          <Text style={{ fontSize: 44 }}>😕</Text>
          <Text style={[type.title, { marginTop: space.lg }]}>Couldn’t read that label</Text>
          <Text style={[type.small, { textAlign: 'center', marginTop: space.sm }]}>{error}</Text>
          <Button title="Try again" onPress={() => router.back()} style={{ marginTop: space.xl, alignSelf: 'stretch' }} />
        </>
      ) : (
        <>
          <Animated.View style={[styles.orb, { transform: [{ scale }] }]}>
            <Text style={{ fontSize: 44 }}>🔬</Text>
          </Animated.View>
          <Text style={[type.title, { marginTop: space.xl }]}>Analyzing</Text>
          <View style={{ marginTop: space.lg, gap: space.sm }}>
            {STEPS.map((s, i) => (
              <Text key={s} style={[type.body, { color: i <= step ? colors.ink : colors.faint, textAlign: 'center' }]}>
                {i < step ? '✓ ' : ''}
                {s}
              </Text>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  orb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
