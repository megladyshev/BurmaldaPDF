import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EXERCISES, type ExerciseId } from '../exercises';
import { colors, spacing } from '../theme';
import { ExerciseIcon } from './ExerciseIcon';

interface Props {
  selected: ExerciseId;
  onSelect: (id: ExerciseId) => void;
}

export function ExercisePicker({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {EXERCISES.map((exercise) => {
        const active = exercise.id === selected;
        return (
          <Pressable
            key={exercise.id}
            onPress={() => onSelect(exercise.id)}
            style={[styles.card, active && styles.cardActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={exercise.name}
          >
            <ExerciseIcon
              id={exercise.id}
              size={58}
              tint={active ? colors.text : colors.textMuted}
            />
            <Text style={[styles.name, active && styles.nameActive]} numberOfLines={2}>
              {exercise.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  card: {
    width: 96,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    gap: spacing.xs,
  },
  cardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  name: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  nameActive: {
    color: colors.text,
  },
});
