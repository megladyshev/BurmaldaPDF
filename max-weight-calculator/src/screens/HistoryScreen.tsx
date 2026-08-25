import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciseIcon } from '../components/ExerciseIcon';
import { getExercise } from '../exercises';
import { clearHistory, deleteEntry } from '../storage';
import { colors, spacing } from '../theme';
import type { HistoryEntry } from '../types';

interface Props {
  history: HistoryEntry[];
  onChange: (history: HistoryEntry[]) => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryScreen({ history, onChange }: Props) {
  async function handleDelete(id: string) {
    onChange(await deleteEntry(id));
  }

  function confirmClear() {
    Alert.alert('Очистить историю?', 'Все сохранённые расчёты будут удалены.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Очистить',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          onChange([]);
        },
      },
    ]);
  }

  if (history.length === 0) {
    return (
      <View style={[styles.screen, styles.empty]}>
        <Text style={styles.emptyText}>История пуста</Text>
        <Text style={styles.emptyHint}>
          Сохраните расчёт на вкладке «Калькулятор».
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.date}>{formatDate(item.date)}</Text>
              <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                <Text style={styles.delete}>Удалить</Text>
              </Pressable>
            </View>

            <View style={styles.setRow}>
              <ExerciseIcon id={item.exerciseId} size={48} tint={colors.text} />
              <View style={styles.setText}>
                <Text style={styles.exerciseName}>
                  {getExercise(item.exerciseId).name}
                </Text>
                <Text style={styles.set}>
                  {item.weight} кг × {item.reps}
                </Text>
              </View>
            </View>

            <View style={styles.values}>
              {(
                [
                  ['Marzagão', item.marzagao, colors.marzagao],
                  ['Эпли', item.epley, colors.epley],
                  ['Бржицки', item.brzycki, colors.brzycki],
                ] as const
              ).map(([label, value, color]) => (
                <View key={label} style={styles.valueBox}>
                  <Text style={[styles.valueLabel, { color }]}>{label}</Text>
                  <Text style={styles.value}>{value.toFixed(1)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      />

      <Pressable style={styles.clearButton} onPress={confirmClear}>
        <Text style={styles.clearText}>Очистить историю</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyHint: {
    color: colors.textMuted,
    fontSize: 13,
  },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    color: colors.textMuted,
    fontSize: 12,
  },
  delete: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  setText: {
    flex: 1,
  },
  exerciseName: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  set: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  values: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  valueBox: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    padding: spacing.sm,
  },
  valueLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  value: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  clearButton: {
    margin: spacing.md,
    marginTop: 0,
    paddingVertical: spacing.sm + 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  clearText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
});
