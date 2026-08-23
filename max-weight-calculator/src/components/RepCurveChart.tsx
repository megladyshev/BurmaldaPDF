import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import type { RepCurve } from '../formulas';
import { colors, spacing } from '../theme';

const CHART_HEIGHT = 220;
const PADDING = { top: 16, right: 16, bottom: 28, left: 44 };
const GRID_LINES = 4;

interface Props {
  curve: RepCurve;
  width: number;
}

function buildPath(
  values: number[],
  reps: number[],
  x: (rep: number) => number,
  y: (value: number) => number,
): string {
  return values
    .map((value, i) => `${i === 0 ? 'M' : 'L'}${x(reps[i])},${y(value)}`)
    .join(' ');
}

export function RepCurveChart({ curve, width }: Props) {
  const plotWidth = width - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  const all = [...curve.epley, ...curve.brzycki];
  const rawMin = Math.min(...all);
  const rawMax = Math.max(...all);
  // Pad the range so the curves never sit flush against the frame.
  const pad = (rawMax - rawMin) * 0.1 || 1;
  const min = rawMin - pad;
  const max = rawMax + pad;

  const firstRep = curve.reps[0];
  const lastRep = curve.reps[curve.reps.length - 1];

  const x = (rep: number) =>
    PADDING.left + ((rep - firstRep) / (lastRep - firstRep)) * plotWidth;
  const y = (value: number) =>
    PADDING.top + (1 - (value - min) / (max - min)) * plotHeight;

  const gridValues = Array.from(
    { length: GRID_LINES + 1 },
    (_, i) => min + ((max - min) * i) / GRID_LINES,
  );

  return (
    <View>
      <Svg width={width} height={CHART_HEIGHT}>
        {gridValues.map((value) => (
          <React.Fragment key={value}>
            <Line
              x1={PADDING.left}
              y1={y(value)}
              x2={width - PADDING.right}
              y2={y(value)}
              stroke={colors.border}
              strokeWidth={1}
            />
            <SvgText
              x={PADDING.left - 6}
              y={y(value) + 4}
              fill={colors.textMuted}
              fontSize={10}
              textAnchor="end"
            >
              {Math.round(value)}
            </SvgText>
          </React.Fragment>
        ))}

        {curve.reps.map((rep) => (
          <SvgText
            key={rep}
            x={x(rep)}
            y={CHART_HEIGHT - 8}
            fill={colors.textMuted}
            fontSize={10}
            textAnchor="middle"
          >
            {rep}
          </SvgText>
        ))}

        <Path
          d={buildPath(curve.epley, curve.reps, x, y)}
          stroke={colors.epley}
          strokeWidth={2.5}
          fill="none"
        />
        <Path
          d={buildPath(curve.brzycki, curve.reps, x, y)}
          stroke={colors.brzycki}
          strokeWidth={2.5}
          fill="none"
        />

        {curve.epley.map((value, i) => (
          <Circle
            key={`e-${curve.reps[i]}`}
            cx={x(curve.reps[i])}
            cy={y(value)}
            r={3}
            fill={colors.epley}
          />
        ))}
        {curve.brzycki.map((value, i) => (
          <Circle
            key={`b-${curve.reps[i]}`}
            cx={x(curve.reps[i])}
            cy={y(value)}
            r={3}
            fill={colors.brzycki}
          />
        ))}
      </Svg>

      <Text style={styles.axisLabel}>Повторения</Text>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: colors.epley }]} />
          <Text style={styles.legendText}>Эпли</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: colors.brzycki }]} />
          <Text style={styles.legendText}>Бржицки</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  axisLabel: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  swatch: {
    width: 12,
    height: 3,
    borderRadius: 2,
  },
  legendText: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
