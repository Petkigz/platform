import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';

import { AppButton, Notice, Surface } from '@/components/ui';
import {
  choicesForQuestion,
  hasAssessmentAnswer,
  promptForQuestion,
  sameAssessmentAnswer,
  saveAssessmentAnswer,
  submitAssessmentAttempt,
  type AnswerWriteResult,
  type NativeAssessmentAttempt,
  type NativeQuestion,
} from '@/lib/assessment-data';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export function AssessmentQuiz({
  client,
  attempt,
  questions,
  initialAnswers,
  onSubmitted,
}: {
  client: SupabaseClient;
  attempt: NativeAssessmentAttempt;
  questions: NativeQuestion[];
  initialAnswers: Record<string, unknown>;
  onSubmitted: (attempt: NativeAssessmentAttempt) => void;
}) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const [answers, setAnswers] = useState<Record<string, unknown>>(initialAnswers);
  const [savedAnswers, setSavedAnswers] = useState<Record<string, unknown>>(initialAnswers);
  const [savingQuestions, setSavingQuestions] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const writeQueues = useRef(new Map<string, Promise<AnswerWriteResult>>());

  function saveAnswer(questionId: string, content: unknown): Promise<AnswerWriteResult> {
    const previous = writeQueues.current.get(questionId) ?? Promise.resolve({ ok: true, held: true } as const);
    setSavingQuestions((current) => new Set(current).add(questionId));
    setError(null);

    const write = previous
      .catch(() => ({ ok: false, reason: 'unavailable' } as const))
      .then(async () => {
        const outcome = await saveAssessmentAnswer(client, {
          attemptId: attempt.id,
          questionId,
          content,
        });
        if (outcome.ok) {
          setError(null);
          setSavedAnswers((current) => {
            const next = { ...current };
            if (outcome.held) next[questionId] = content;
            else delete next[questionId];
            return next;
          });
        } else {
          setError(outcome.reason === 'already_submitted'
            ? 'This attempt has already been submitted. Refresh the assessment to see its result.'
            : 'That answer could not be saved. Check your connection and try again.');
        }
        return outcome;
      });

    writeQueues.current.set(questionId, write);
    const clearSaving = () => {
      if (writeQueues.current.get(questionId) === write) {
        writeQueues.current.delete(questionId);
        setSavingQuestions((current) => {
          const next = new Set(current);
          next.delete(questionId);
          return next;
        });
      }
    };
    void write.then(clearSaving, clearSaving);
    return write;
  }

  function updateAnswer(questionId: string, value: unknown) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);

    questions
      .filter((question) => !sameAssessmentAnswer(
        hasAssessmentAnswer(answers[question.id]) ? answers[question.id] : null,
        hasAssessmentAnswer(savedAnswers[question.id]) ? savedAnswers[question.id] : null,
      ))
      .forEach((question) => {
        void saveAnswer(
          question.id,
          hasAssessmentAnswer(answers[question.id]) ? answers[question.id] : null,
        );
      });

    // Read the latest queued write per question after adding any dirty values;
    // an older failed write must not override a successful retry of the same answer.
    let saved: AnswerWriteResult[];
    try {
      saved = await Promise.all([...writeQueues.current.values()]);
    } catch {
      setError('Answers could not be confirmed. Check your connection and try again.');
      setBusy(false);
      return;
    }
    if (saved.some((outcome) => !outcome.ok)) {
      setBusy(false);
      return;
    }

    const answerCount = questions.filter((question) => hasAssessmentAnswer(answers[question.id])).length;
    if (answerCount !== questions.length) {
      setError('Answer every question before you submit.');
      setBusy(false);
      return;
    }

    const result = await submitAssessmentAttempt(client, attempt.id);
    setBusy(false);
    if (!result.ok) {
      setError(result.reason === 'unanswered'
        ? 'Answer every question before you submit.'
        : result.reason === 'already_submitted'
          ? 'This attempt has already been submitted. Refresh the assessment to see its result.'
          : 'Your answers could not be submitted. Check your connection and try again.');
      return;
    }

    onSubmitted(result.attempt);
  }

  const answeredCount = questions.filter((question) => hasAssessmentAnswer(answers[question.id])).length;

  return (
    <View style={styles.quiz}>
      <Notice title="Your answers save as you go">
        The learning service grades the assessment when you submit. This app never calculates a score or reads the answer key.
      </Notice>

      {questions.map((question, index) => {
        const value = answers[question.id];
        const prompt = promptForQuestion(question);
        const choices = choicesForQuestion(question);
        const multiple = question.type === 'multiple_choice';
        const isShortAnswer = question.type === 'short_answer';
        const isAnswered = hasAssessmentAnswer(value);
        const isConfirmed = sameAssessmentAnswer(
          isAnswered ? value : null,
          hasAssessmentAnswer(savedAnswers[question.id]) ? savedAnswers[question.id] : null,
        );

        return (
          <Surface key={question.id}>
            <View style={styles.questionHeading}>
              <Text style={styles.questionNumber}>Question {index + 1}</Text>
              <Text style={styles.points}>{question.points} {question.points === 1 ? 'point' : 'points'}</Text>
            </View>
            <Text accessibilityRole="header" style={styles.prompt}>
              {prompt || 'Untitled question'}
            </Text>

            {isShortAnswer ? (
              <>
                <Text style={styles.answerLabel}>Your answer</Text>
                <TextInput
                  accessibilityLabel={`Your answer to question ${index + 1}`}
                  accessibilityHint="Your response is saved when you leave this field or submit the assessment."
                  multiline
                  onEndEditing={(event) => {
                    const previouslySaved = typeof savedAnswers[question.id] === 'string' ? savedAnswers[question.id] : '';
                    if (event.nativeEvent.text !== previouslySaved) void saveAnswer(question.id, event.nativeEvent.text);
                  }}
                  onChangeText={(text) => updateAnswer(question.id, text)}
                  placeholder="Write your answer"
                  placeholderTextColor={colors.muted}
                  returnKeyType="default"
                  style={styles.answerInput}
                  textAlignVertical="top"
                  value={typeof value === 'string' ? value : ''}
                />
              </>
            ) : choices.length > 0 ? (
              <View style={styles.choices}>
                <Text style={styles.choiceHint}>{multiple ? 'Choose all that apply.' : 'Choose one answer.'}</Text>
                {choices.map((choice) => {
                  const selected = multiple
                    ? Array.isArray(value) && value.includes(choice.id)
                    : value === choice.id;
                  return (
                    <Pressable
                      key={choice.id}
                      accessibilityRole={multiple ? 'checkbox' : 'radio'}
                      accessibilityLabel={choice.text}
                      accessibilityState={{ checked: selected }}
                      onPress={() => {
                        if (multiple) {
                          const current = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
                          const next = current.includes(choice.id)
                            ? current.filter((item) => item !== choice.id)
                            : [...current, choice.id];
                          const sorted = next.sort();
                          updateAnswer(question.id, sorted);
                          void saveAnswer(question.id, sorted);
                        } else {
                          updateAnswer(question.id, choice.id);
                          void saveAnswer(question.id, choice.id);
                        }
                      }}
                      style={({ pressed }) => [styles.choice, selected ? styles.choiceSelected : null, pressed ? styles.choicePressed : null]}
                    >
                      <View style={[styles.indicator, multiple ? styles.checkbox : null, selected ? styles.indicatorSelected : null]}>
                        {selected ? <View style={[styles.indicatorDot, multiple ? styles.checkboxDot : null]} /> : null}
                      </View>
                      <Text style={styles.choiceText}>{choice.text}</Text>
                      {selected ? <Text style={styles.selectedLabel}>Selected</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.unavailable}>The answer choices for this question are unavailable.</Text>
            )}

            <Text style={styles.saveState} accessibilityLiveRegion="polite">
              {savingQuestions.has(question.id)
                ? 'Saving answer…'
                : isConfirmed
                  ? isAnswered ? 'Answer saved' : 'No answer saved'
                  : 'Answer not saved'}
            </Text>
          </Surface>
        );
      })}

      <View style={styles.submitBlock}>
        <Text style={styles.answerCount} accessibilityLiveRegion="polite">
          {answeredCount} of {questions.length} questions answered
        </Text>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <AppButton
          title={busy ? 'Submitting…' : 'Submit assessment'}
          icon={busy ? 'hourglass-outline' : 'checkmark-circle-outline'}
          onPress={submit}
          disabled={busy || answeredCount !== questions.length}
        />
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  quiz: { gap: 13 },
  questionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  questionNumber: { color: colors.green, fontSize: 12, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  points: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  prompt: { color: colors.text, fontSize: 17, lineHeight: 25, fontWeight: '700', writingDirection: 'auto' },
  answerLabel: { color: colors.text, fontSize: 14, fontWeight: '700' },
  choices: { gap: 8 },
  choiceHint: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  choice: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    backgroundColor: colors.surface,
  },
  choiceSelected: { borderColor: colors.green, backgroundColor: colors.softGreen },
  choicePressed: { opacity: 0.78 },
  indicator: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  checkbox: { borderRadius: 5 },
  indicatorSelected: { borderColor: colors.green, borderWidth: 2 },
  indicatorDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.green },
  checkboxDot: { borderRadius: 2 },
  choiceText: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 22, writingDirection: 'auto' },
  selectedLabel: { color: colors.greenDark, fontSize: 11, fontWeight: '800' },
  answerInput: {
    minHeight: 116,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    writingDirection: 'auto',
  },
  unavailable: { color: colors.warning, fontSize: 14, lineHeight: 21 },
  saveState: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  submitBlock: { gap: 10, paddingTop: 4 },
  answerCount: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 14, lineHeight: 21 },
  });
}
