import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';

interface Props {
  marzagao: number;
  epley: number;
  brzycki: number;
}

/** Side-by-side bars comparing what each formula predicts. */
export function ComparisonBars({ marzagao, epley, brzycki }: Props) {
  const rows = [
    { label: 'Marzagão', value: marzagao, color: colors.marzagao },
    { label: 'Эпли', value: epley, color: colors.epley },
    { label: 'Бржицки', value: brzycki, color: colors.brzycki },
  ];
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <View style={styles.container}>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={styles.label}>{row.label}</Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: row.color,
                  // Scale relative to the largest estimate so gaps read.
                  width: `${max > 0 ? (row.value / max) * 100 : 0}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.value}>{row.value.toFixed(1)} кг</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    width: 78,
  },
  track: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 6,
  },
  value: {
    color: colors.text,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    width: 76,
    textAlign: 'right',
  },
});
