import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { RecentRow } from '../components/RecentRow';
import { Button } from '../components/ui';
import { devRevokePro } from '../lib/purchases';
import { clearHistory, getHistory, HISTORY_LIMIT, resetAll } from '../lib/storage';
import { colors, space, type } from '../theme';
import type { AnalysisResult } from '../types';

export default function History() {
  const [items, setItems] = useState<AnalysisResult[]>([]);

  const load = useCallback(() => {
    getHistory().then(setItems);
  }, []);
  useFocusEffect(load);

  const confirmClear = () =>
    Alert.alert('Clear history?', 'This removes all saved scans on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearHistory().then(load) },
    ]);

  const devReset = async () => {
    await resetAll();
    await devRevokePro();
    router.replace('/');
  };

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.xl, gap: space.sm, flexGrow: 1 }}
      data={items}
      keyExtractor={(r) => r.id}
      renderItem={({ item }) => <RecentRow r={item} />}
      ListHeaderComponent={
        <Text style={[type.small, { marginBottom: space.sm }]}>
          Saved on this device only · last {HISTORY_LIMIT} scans
        </Text>
      }
      ListEmptyComponent={
        <View style={{ alignItems: 'center', marginTop: 80 }}>
          <Text style={{ fontSize: 40 }}>🗂️</Text>
          <Text style={[type.h3, { marginTop: space.md }]}>No scans yet</Text>
          <Text style={[type.small, { marginTop: 4 }]}>Your results will show up here.</Text>
        </View>
      }
      ListFooterComponent={
        <View style={{ marginTop: space.xl, gap: space.xs }}>
          {items.length ? <Button title="Clear history" variant="ghost" onPress={confirmClear} /> : null}
          {__DEV__ ? <Button title="Reset app (dev)" variant="ghost" onPress={devReset} /> : null}
        </View>
      }
    />
  );
}
