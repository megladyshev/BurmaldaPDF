import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { CalculatorScreen } from './src/screens/CalculatorScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { EMPTY_PROFILE, type Profile } from './src/profile';
import { loadHistory, loadProfile } from './src/storage';
import { colors, spacing } from './src/theme';
import type { HistoryEntry } from './src/types';

type Tab = 'calculator' | 'history';

const TABS: { key: Tab; label: string }[] = [
  { key: 'calculator', label: 'Калькулятор' },
  { key: 'history', label: 'История' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('calculator');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);

  useEffect(() => {
    loadHistory().then(setHistory).catch(() => setHistory([]));
    loadProfile().then(setProfile).catch(() => setProfile(EMPTY_PROFILE));
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>Максимальный вес</Text>
        <Text style={styles.subtitle}>Marzagão, Эпли и Бржицки</Text>
      </View>

      <View style={styles.body}>
        {tab === 'calculator' ? (
          <CalculatorScreen
            profile={profile}
            onProfileChange={setProfile}
            onSaved={(updated) => {
              setHistory(updated);
              setTab('history');
            }}
          />
        ) : (
          <HistoryScreen history={history} onChange={setHistory} />
        )}
      </View>

      <View style={styles.tabBar}>
        {TABS.map(({ key, label }) => (
          <Pressable key={key} style={styles.tab} onPress={() => setTab(key)}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label}
            </Text>
            {tab === key && <View style={styles.tabIndicator} />}
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  tabText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.accent,
  },
  tabIndicator: {
    position: 'absolute',
    top: 0,
    height: 2,
    width: '40%',
    // Absolute children ignore the tab's alignItems, so centre it explicitly.
    left: '30%',
    backgroundColor: colors.accent,
  },
});
