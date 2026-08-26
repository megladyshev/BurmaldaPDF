import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Normalisation } from '../profile';
import { colors, spacing } from '../theme';

interface Props {
  normalisation: Normalisation;
  /** Sends the user to the profile tab when nothing is filled in yet. */
  onFillProfile: () => void;
}

/** Puts the estimated 1RM in context using the anthropometric profile. */
export function StrengthContext({ normalisation, onFillProfile }: Props) {
  const { relative, dots, ageAdjustedDots, ageFactor, bmi, benchmark, benchmarkShare } =
    normalisation;

  if (relative === null) {
    return (
      <Pressable style={styles.prompt} onPress={onFillProfile}>
        <Text style={styles.promptText}>
          Укажите вес тела на вкладке «Профиль» — и максимум можно будет
          сопоставить с нормативами.
        </Text>
        <Text style={styles.promptAction}>Заполнить профиль →</Text>
      </Pressable>
    );
  }

  const rows: { label: string; value: string; hint?: string }[] = [
    { label: 'Относительная сила', value: `${relative.toFixed(2)} × вес тела` },
  ];

  if (dots !== null) {
    rows.push({
      label: 'С поправкой на вес тела',
      value: dots.toFixed(1),
      hint: 'Шкала DOTS: убирает преимущество большей массы, чтобы сравнивать людей разного веса.',
    });
  }
  if (ageAdjustedDots !== null) {
    rows.push({
      label: 'С поправкой на возраст',
      value: ageAdjustedDots.toFixed(1),
      hint: `Коэффициент McCulloch ×${ageFactor.toFixed(3)} приводит результат ветерана к открытой категории.`,
    });
  }
  if (bmi !== null) {
    rows.push({ label: 'ИМТ', value: bmi.toFixed(1) });
  }

  return (
    <View style={styles.container}>
      {benchmarkShare !== null && benchmark !== null && (
        <View style={styles.benchmark}>
          <View style={styles.benchmarkHead}>
            <Text style={styles.benchmarkLabel}>От уровня 90-го процентиля</Text>
            <Text style={styles.benchmarkValue}>
              {Math.round(benchmarkShare * 100)}%
            </Text>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, Math.max(0, benchmarkShare * 100))}%` },
              ]}
            />
          </View>

          <Text style={styles.benchmarkHint}>
            Планка — {benchmark.toFixed(2)} × вес тела: 90-й процентиль среди
            выступающих пауэрлифтеров 18–35 лет по 809 986 результатам (Latella,
            2024). Это соревнующиеся, а не средние люди — мерка жёсткая.
          </Text>
        </View>
      )}

      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <View style={styles.rowHead}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
          {row.hint && <Text style={styles.hint}>{row.hint}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  prompt: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  promptText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  promptAction: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  benchmark: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    padding: spacing.sm + 4,
    gap: spacing.xs,
  },
  benchmarkHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  benchmarkLabel: {
    color: colors.textMuted,
    fontSize: 13,
    flexShrink: 1,
  },
  benchmarkValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginVertical: 2,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  benchmarkHint: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  row: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    padding: spacing.sm + 2,
    gap: 2,
  },
  rowHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    flexShrink: 1,
  },
  value: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  hint: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 15,
  },
});
