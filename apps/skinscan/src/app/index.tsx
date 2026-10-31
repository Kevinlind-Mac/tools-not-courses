import { Redirect, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { isPro } from '../lib/purchases';
import { isOnboarded } from '../lib/storage';
import { colors } from '../theme';

/** Launch gate: onboarding → paywall → scan. */
export default function Index() {
  const [target, setTarget] = useState<Href | null>(null);

  useEffect(() => {
    (async () => {
      if (!(await isOnboarded())) return setTarget('/onboarding');
      setTarget((await isPro()) ? '/scan' : '/paywall');
    })();
  }, []);

  if (!target) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return <Redirect href={target} />;
}
