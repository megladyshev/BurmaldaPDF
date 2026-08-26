import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Normalisation } from '../profile';
import { colors, spacing } from '../theme';

interface Props {
  normalisation: Normalisation;
}

/** Puts the estimated 1RM in context using the anthropometric profile. */
export function StrengthContext({ normalisation }: Props) {
  const { relative, dots, ageAdjustedDots, ageFactor, bmi } = normalisation;

  if (relative === null && dots === null && bmi === null) {
    return (
      <Text style={styles.empty}>
        Заполните вес тела выше — и максимум можно будет сопоставить с вашими
        данными.
      </Text>
    );
  }

  const rows: { label: string; value: string; hint?: string }[] = [];

  if (relative !== null) {
    rows.push({
      label: 'Относительная сила',
      value: `${relative.toFixed(2)} × вес тела`,
    });
  }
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
  empty: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
});
