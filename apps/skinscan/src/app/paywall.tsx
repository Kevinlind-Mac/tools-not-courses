import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../components/ui';
import {
  ALLOW_PAYWALL_SKIP,
  devGrantPro,
  FALLBACK_PLAN,
  getWeeklyPlan,
  IS_MOCK_PURCHASES,
  purchaseWeekly,
  restorePurchases,
  type PlanInfo,
} from '../lib/purchases';
import { colors, radius, space, type } from '../theme';

const PERKS = [
  { icon: '📷', title: 'Unlimited label scans', body: 'Snap any ingredient list — serums, sunscreen, cleansers.' },
  { icon: '🎯', title: 'Verdicts for your skin', body: 'Good match, use with care, or skip — tuned to your profile.' },
  { icon: '🧪', title: 'Ingredient breakdown', body: 'What each ingredient does and why it matters for you.' },
  { icon: '✨', title: 'Shareable result cards', body: 'Send a clean verdict card to friends before they buy.' },
];

export default function Paywall() {
  const [plan, setPlan] = useState<PlanInfo>(FALLBACK_PLAN);
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  useEffect(() => {
    getWeeklyPlan().then(setPlan);
  }, []);

  const done = () => router.replace('/scan');

  const buy = async () => {
    setBusy('buy');
    const r = await purchaseWeekly(plan);
    setBusy(null);
    if (r.ok) return done();
    if (!r.cancelled) Alert.alert('Purchase failed', r.message ?? 'Please try again.');
  };

  const restore = async () => {
    setBusy('restore');
    const ok = await restorePurchases();
    setBusy(null);
    if (ok) done();
    else Alert.alert('Nothing to restore', 'No active subscription found for this account.');
  };

  const skip = async () => {
    await devGrantPro();
    done();
  };

  const trial = plan.trialDays > 0;

  return (
    <LinearGradient colors={['#FDEDE8', colors.bg, colors.bg]} style={{ flex: 1 }}>
      <Screen scroll style={{ paddingBottom: space.xxl }}>
        <Text style={[type.caption, { color: colors.primaryDark, marginTop: space.lg }]}>SkinScan Pro</Text>
        <Text style={[type.display, { marginTop: space.sm }]}>Know what’s in it{'\n'}before it’s on you.</Text>
        <Text style={[type.small, { marginTop: space.sm }]}>
          Photograph the ingredient list. We never need a photo of your face.
        </Text>

        <View style={{ marginTop: space.xl, gap: space.md }}>
          {PERKS.map((p) => (
            <View key={p.title} style={styles.perk}>
              <Text style={styles.perkIcon}>{p.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={type.h3}>{p.title}</Text>
                <Text style={type.small}>{p.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <Card style={styles.plan}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={type.h3}>Weekly</Text>
              <Text style={type.small}>{trial ? `${plan.trialDays}-day free trial, then` : 'Billed'} {plan.priceString}/week</Text>
            </View>
            {trial ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{plan.trialDays} DAYS FREE</Text>
              </View>
            ) : null}
          </View>
        </Card>

        <Button
          title={trial ? 'Start free trial' : `Subscribe for ${plan.priceString}/week`}
          onPress={buy}
          loading={busy === 'buy'}
          style={{ marginTop: space.lg }}
        />
        <Text style={[type.small, styles.legal]}>
          {trial
            ? `Free for ${plan.trialDays} days, then ${plan.priceString}/week. `
            : `${plan.priceString}/week. `}
          Auto-renews until cancelled. Cancel anytime in your store account settings at least 24 hours before renewal.
        </Text>

        <View style={styles.links}>
          <Button title="Restore" variant="ghost" onPress={restore} loading={busy === 'restore'} />
          {/* TODO: replace with real URLs before submission */}
          <Button title="Terms" variant="ghost" onPress={() => Linking.openURL('https://example.com/terms')} />
          <Button title="Privacy" variant="ghost" onPress={() => Linking.openURL('https://example.com/privacy')} />
        </View>

        {ALLOW_PAYWALL_SKIP ? (
          <Button
            title={`Skip (dev${IS_MOCK_PURCHASES ? ' · mock purchases' : ''})`}
            variant="secondary"
            onPress={skip}
            style={{ marginTop: space.sm }}
          />
        ) : null}
      </Screen>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  perk: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  perkIcon: { fontSize: 22, width: 36, height: 36, textAlign: 'center', lineHeight: 36, backgroundColor: colors.card, borderRadius: 18, overflow: 'hidden' },
  plan: { marginTop: space.xl, borderWidth: 2, borderColor: colors.primary },
  badge: { backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  legal: { textAlign: 'center', marginTop: space.md, fontSize: 11 },
  links: { flexDirection: 'row', justifyContent: 'center', marginTop: space.sm },
});
