import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { ComparisonBars } from '../components/ComparisonBars';
import { RepCurveChart } from '../components/RepCurveChart';
import {
  MAX_REPS,
  MIN_REPS,
  brzycki,
  epley,
  isValidInput,
  repCurve,
  round,
} from '../formulas';
import { saveEntry } from '../storage';
import { colors, spacing } from '../theme';
import type { HistoryEntry } from '../types';

interface Props {
  onSaved: (history: HistoryEntry[]) => void;
}

export function CalculatorScreen({ onSaved }: Props) {
  const [weightText, setWeightText] = useState('100');
  const [repsText, setRepsText] = useState('5');
  const [saving, setSaving] = useState(false);
  const { width } = useWindowDimensions();

  const weight = Number(weightText.replace(',', '.'));
  const reps = Number(repsText);
  const valid = isValidInput(weight, reps);

  const results = useMemo(() => {
    if (!valid) return null;
    return {
      epley: round(epley(weight, reps)),
      brzycki: round(brzycki(weight, reps)),
      curve: repCurve(weight, reps),
    };
  }, [valid, weight, reps]);

  async function handleSave() {
    if (!results) return;
    setSaving(true);
    try {
      const history = await saveEntry({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: new Date().toISOString(),
        weight,
        reps,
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
            <View style={styles.resultRow}>
              <View style={styles.resultBox}>
                <Text style={[styles.resultLabel, { color: colors.epley }]}>Эпли</Text>
                <Text style={styles.resultValue}>{results.epley.toFixed(1)}</Text>
                <Text style={styles.resultUnit}>кг</Text>
              </View>
              <View style={styles.resultBox}>
                <Text style={[styles.resultLabel, { color: colors.brzycki }]}>
                  Бржицки
                </Text>
                <Text style={styles.resultValue}>{results.brzycki.toFixed(1)}</Text>
                <Text style={styles.resultUnit}>кг</Text>
              </View>
            </View>
            <ComparisonBars epley={results.epley} brzycki={results.brzycki} />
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
  resultRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  resultBox: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  resultValue: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  resultUnit: {
    color: colors.textMuted,
    fontSize: 12,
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
