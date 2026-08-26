import React, { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { ComparisonBars } from '../components/ComparisonBars';
import { ExerciseIcon } from '../components/ExerciseIcon';
import { ExercisePicker } from '../components/ExercisePicker';
import { ProfileCard } from '../components/ProfileCard';
import { RepCurveChart } from '../components/RepCurveChart';
import { StrengthContext } from '../components/StrengthContext';
import {
  DEFAULT_EXERCISE_ID,
  REP_SD_AT_80_PERCENT,
  SOURCES,
  type ExerciseId,
  getExercise,
} from '../exercises';
import { MAX_REPS, MIN_REPS, estimate, isValidInput, repCurve } from '../formulas';
import { PROFILE_SOURCES, type Profile, normalise } from '../profile';
import { saveEntry, saveProfile } from '../storage';
import { colors, spacing } from '../theme';
import type { HistoryEntry } from '../types';

interface Props {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onSaved: (history: HistoryEntry[]) => void;
}

export function CalculatorScreen({ profile, onProfileChange, onSaved }: Props) {
  const [exerciseId, setExerciseId] = useState<ExerciseId>(DEFAULT_EXERCISE_ID);
  const [weightText, setWeightText] = useState('100');
  const [repsText, setRepsText] = useState('5');
  const [saving, setSaving] = useState(false);
  const { width } = useWindowDimensions();

  const exercise = getExercise(exerciseId);
  const weight = Number(weightText.replace(',', '.'));
  const reps = Number(repsText);
  const valid = isValidInput(weight, reps);

  const results = useMemo(() => {
    if (!valid) return null;
    return {
      ...estimate(weight, reps, exercise.repFactor, REP_SD_AT_80_PERCENT),
      curve: repCurve(weight, reps, exercise.repFactor),
    };
  }, [valid, weight, reps, exercise.repFactor]);

  // The profile normalises the result; it never feeds into the estimate itself.
  const context = useMemo(
    () => (results ? normalise(results.marzagao, profile) : null),
    [results, profile],
  );

  function handleProfileChange(next: Profile) {
    onProfileChange(next);
    saveProfile(next).catch(() => {
      // A failed write only costs the next session its prefill.
    });
  }

  async function handleSave() {
    if (!results) return;
    setSaving(true);
    try {
      const history = await saveEntry({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: new Date().toISOString(),
        exerciseId,
        weight,
        reps,
        marzagao: results.marzagao,
        epley: results.epley,
        brzycki: results.brzycki,
      });
      onSaved(history);
    } catch {
      Alert.alert('Ошибка', 'Не удалось сохранить расчёт.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <ProfileCard profile={profile} onChange={handleProfileChange} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Упражнение</Text>
        <ExercisePicker selected={exerciseId} onSelect={setExerciseId} />

        <View style={styles.exerciseSummary}>
          <ExerciseIcon id={exercise.id} size={64} tint={colors.text} />
          <View style={styles.exerciseSummaryText}>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <Text style={styles.exerciseGroup}>{exercise.group}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Рабочий подход</Text>

        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Вес, кг</Text>
            <TextInput
              style={styles.input}
              value={weightText}
              onChangeText={setWeightText}
              keyboardType="decimal-pad"
              placeholder="100"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Повторения</Text>
            <TextInput
              style={styles.input}
              value={repsText}
              onChangeText={setRepsText}
              keyboardType="number-pad"
              placeholder="5"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        {!valid && (
          <Text style={styles.hint}>
            Введите вес больше 0 и целое число повторений от {MIN_REPS} до {MAX_REPS}.
          </Text>
        )}
      </View>

      {results && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Расчётный максимум (1ПМ)</Text>

            <View style={styles.headline}>
              <Text style={styles.headlineLabel}>Marzagão, 2026</Text>
              <Text style={styles.headlineValue}>
                {results.marzagao.toFixed(1)} кг
              </Text>
              <Text style={styles.headlineNote}>
                Формула на 303 494 подходах и 388 упражнениях — точнее всех
                классических на каждом проверенном упражнении.
              </Text>
            </View>

            <ComparisonBars
              marzagao={results.marzagao}
              epley={results.epley}
              brzycki={results.brzycki}
            />

            <View style={styles.rangeBox}>
              <Text style={styles.rangeLabel}>Вероятный диапазон</Text>
              <Text style={styles.rangeValue}>
                {results.low.toFixed(1)} – {results.high.toFixed(1)} кг
              </Text>
              <Text style={styles.rangeNote}>
                Разброс между людьми при одной и той же доле веса — около 2,5 повторения
                (Nuzzo, 2024). Точное число — всегда оценка.
              </Text>
            </View>
          </View>

          {context && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Что это значит для вас</Text>
              <StrengthContext normalisation={context} />
              <Text style={styles.noteText}>
                Возраст, пол и рост не меняют сам расчёт: Nuzzo (2024) показал,
                что на связь «повторы ↔ %1ПМ» они почти не влияют. Зато они
                определяют уровень силы (Scientific Reports, 2026), поэтому
                участвуют в сопоставлении.
              </Text>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Поправка на упражнение</Text>
            <Text style={styles.noteText}>{exercise.note}</Text>
            <Text style={styles.noteText}>
              Поправка меняет только Эпли и Бржицки: они выведены на жиме лёжа.
              Формула Marzagão подобрана сразу на 388 упражнениях и применяется
              без изменений.
            </Text>
            {exercise.repFactor !== 1 && (
              <Text style={styles.factorValue}>
                Коэффициент повторений: ×{exercise.repFactor.toFixed(2)}
              </Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Вес по числу повторений</Text>
            <RepCurveChart
              curve={results.curve}
              width={width - spacing.md * 2 - spacing.md * 2}
            />
          </View>

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? 'Сохранение…' : 'Сохранить в историю'}
            </Text>
          </Pressable>
        </>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Источники</Text>
        {[...SOURCES, ...PROFILE_SOURCES].map((source) => (
          <Pressable key={source.url} onPress={() => Linking.openURL(source.url)}>
            <Text style={styles.sourceLabel}>{source.label}</Text>
            <Text style={styles.sourceDetail}>{source.detail}</Text>
          </Pressable>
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
    gap: spacing.md,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  exerciseSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: spacing.sm,
  },
  exerciseSummaryText: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  exerciseGroup: {
    color: colors.textMuted,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  inputGroup: {
    flex: 1,
    gap: spacing.xs,
  },
  inputLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  hint: {
    color: colors.danger,
    fontSize: 12,
  },
  headline: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.marzagao,
    padding: spacing.md,
    gap: spacing.xs,
  },
  headlineLabel: {
    color: colors.marzagao,
    fontSize: 12,
    fontWeight: '700',
  },
  headlineValue: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  headlineNote: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  rangeBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: spacing.sm + 4,
    gap: spacing.xs,
  },
  rangeLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  rangeValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  rangeNote: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  noteText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  factorValue: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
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
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '700',
  },
});
