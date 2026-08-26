import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { Profile, Sex } from '../profile';
import { colors, spacing } from '../theme';

interface Props {
  profile: Profile;
  onChange: (profile: Profile) => void;
}

const SEXES: { value: Sex; label: string }[] = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
];

// The unit lives in the label, matching the working-set card and leaving the
// input the full width of its column.
const FIELDS = [
  { key: 'age', label: 'Возраст, лет', placeholder: '30' },
  { key: 'bodyweight', label: 'Вес тела, кг', placeholder: '80' },
  { key: 'height', label: 'Рост, см', placeholder: '180' },
] as const;

function parse(text: string): number | null {
  if (text.trim() === '') return null;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function ProfileCard({ profile, onChange }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Ваши данные</Text>
      <Text style={styles.subtitle}>
        Не меняют расчёт максимума — нужны, чтобы понять, много это или мало
        именно для вас.
      </Text>

      <View style={styles.sexRow}>
        {SEXES.map(({ value, label }) => {
          const active = profile.sex === value;
          return (
            <Pressable
              key={value}
              onPress={() => onChange({ ...profile, sex: value })}
              style={[styles.sexButton, active && styles.sexButtonActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.sexText, active && styles.sexTextActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.fieldRow}>
        {FIELDS.map(({ key, label, placeholder }) => (
          <View key={key} style={styles.field}>
            <Text style={styles.fieldLabel} numberOfLines={1}>
              {label}
            </Text>
            <TextInput
              style={styles.input}
              value={profile[key] === null ? '' : String(profile[key])}
              onChangeText={(text) => onChange({ ...profile, [key]: parse(text) })}
              keyboardType="numeric"
              placeholder={placeholder}
              placeholderTextColor={colors.textMuted}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  sexRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  sexButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  sexButtonActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  sexText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  sexTextActive: {
    color: colors.accent,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  field: {
    flex: 1,
    // Without this a web TextInput keeps its intrinsic width and the row
    // overflows the card instead of the three fields sharing it.
    minWidth: 0,
    gap: spacing.xs,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontSize: 11,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm + 2,
    // Web inputs otherwise keep an intrinsic width and overflow the row.
    minWidth: 0,
  },
});
