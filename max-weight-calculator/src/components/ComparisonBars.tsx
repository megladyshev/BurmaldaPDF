import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';

interface Props {
  epley: number;
  brzycki: number;
}

/** Side-by-side bars comparing the 1RM each formula predicts. */
export function ComparisonBars({ epley, brzycki }: Props) {
  const max = Math.max(epley, brzycki);
  const rows = [
    { label: 'Эпли', value: epley, color: colors.epley },
    { label: 'Бржицки', value: brzycki, color: colors.brzycki },
  ];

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
                  // Scale relative to the larger estimate so the difference reads.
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
    width: 72,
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
