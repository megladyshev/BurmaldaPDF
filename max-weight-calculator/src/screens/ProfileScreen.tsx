import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PROFILE_SOURCES, type Profile, type Sex } from '../profile';
import { colors, spacing } from '../theme';

interface Props {
  profile: Profile;
  /** Persists the profile; resolves once it is written. */
  onSave: (profile: Profile) => Promise<void>;
  /** Moves on to the calculator. */
  onContinue: () => void;
}

const SEXES: { value: Sex; label: string }[] = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
];

// The unit lives in the label, leaving each input the full width of its column.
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

export function ProfileScreen({ profile, onSave, onContinue }: Props) {
  const [draft, setDraft] = useState<Profile>(profile);
  const [saved, setSaved] = useState(false);

  // A profile loaded from storage after mount replaces an untouched draft.
  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  function edit(patch: Partial<Profile>) {
    setDraft({ ...draft, ...patch });
    setSaved(false);
  }

  async function handleSave() {
    await onSave(draft);
    setSaved(true);
  }

  async function handleContinue() {
    await onSave(draft);
    onContinue();
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ваши данные</Text>
        <Text style={styles.subtitle}>
          Они не меняют расчёт максимума — по исследованиям пол и возраст почти
          не влияют на то, сколько повторений выходит при заданной доле веса.
          Зато без них нельзя сказать, много ваш максимум или мало.
        </Text>

        <View style={styles.sexRow}>
          {SEXES.map(({ value, label }) => {
            const active = draft.sex === value;
            return (
              <Pressable
                key={value}
                onPress={() => edit({ sex: value })}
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
                value={draft[key] === null ? '' : String(draft[key])}
                onChangeText={(text) => edit({ [key]: parse(text) })}
                keyboardType="numeric"
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>На что это влияет</Text>
        <Text style={styles.noteText}>
          <Text style={styles.noteStrong}>Вес тела</Text> — относительная сила и
          поправка по шкале DOTS, которая убирает преимущество большей массы.
        </Text>
        <Text style={styles.noteText}>
          <Text style={styles.noteStrong}>Пол</Text> — своя кривая DOTS и свой
          ориентир по нормативам.
        </Text>
        <Text style={styles.noteText}>
          <Text style={styles.noteStrong}>Возраст</Text> — коэффициент McCulloch
          с 40 лет: приводит результат ветерана к открытой категории.
        </Text>
        <Text style={styles.noteText}>
          <Text style={styles.noteStrong}>Рост</Text> — ИМТ. Валидированной
          поправки «рост → максимум» в литературе нет, поэтому её здесь и нет.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.buttonSecondary,
            pressed && styles.pressed,
          ]}
          onPress={handleSave}
        >
          <Text style={styles.buttonSecondaryText}>
            {saved ? 'Сохранено' : 'Сохранить'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.buttonPrimary,
            pressed && styles.pressed,
          ]}
          onPress={handleContinue}
        >
          <Text style={styles.buttonPrimaryText}>Продолжить</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Источники</Text>
        {PROFILE_SOURCES.map((source) => (
          <View key={source.url}>
            <Text style={styles.sourceLabel}>{source.label}</Text>
            <Text style={styles.sourceDetail}>{source.detail}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTitle: {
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
    paddingVertical: spacing.sm + 2,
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
  noteText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  noteStrong: {
    color: colors.text,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  buttonSecondaryText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
  },
  buttonPrimaryText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
  sourceLabel: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  sourceDetail: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
});
