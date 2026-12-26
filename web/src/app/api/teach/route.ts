import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import {
  activateAssessment, addAssessmentQuestion, createAssessment,
  markManualAssessmentResponse,
  type AssessmentType, type QuestionType,
} from '@/lib/assessment';
import { createCourse, importOutline } from '@/lib/authoring';
import {
  importErrorMessage, importSentence, outlineCounts, outlinePayload, parseOutline,
  summariseOutline,
} from '@/lib/csv-import';

/**
 * Course authoring writes.
 *
 * One route with an `action`, because these authoring writes share the same
 * auth story: you are the author or you are not, and the policies decide which. Nothing here grants permission — it
 * forwards to the database and reports what came back.
 *
 * Who a course is for, its language, a version's subjects and what finishing
 * it earns were four actions here until 2026-11-30. They are
 * `/api/teach/settings` now, which answers by name and not with a sentence.
 * So are the curriculum's eight (a section, a lesson, a free preview, a
 * content, a move, a transcript, sending a version for review, a new draft),
 * since the same day: `/api/teach/curriculum`. What is left here is creating
 * a course, the import of an outline, and the assessments.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: 'rejected', message: 'Supabase is not configured.' },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: 'rejected', message: 'Malformed request.' },
      { status: 400 },
    );
  }

  const b = body as {
    action?: unknown;
    courseId?: unknown;
    title?: unknown;
    type?: unknown;
    versionId?: unknown;
    assessmentId?: unknown;
    responseId?: unknown;
    score?: unknown;
    isCorrect?: unknown;
    feedback?: unknown;
    passThreshold?: unknown;
    attemptLimit?: unknown;
    lessonId?: unknown;
    instructions?: unknown;
    prompt?: unknown;
    choices?: unknown;
    answerId?: unknown;
    answerIds?: unknown;
    gradingMethod?: unknown;
    csv?: unknown;
  };

  const uuid = /^[0-9a-f-]{36}$/i;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, code: 'rejected', message: 'Sign in first.' },
      { status: 401 },
    );
  }

  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const isUuid = (v: unknown): v is string => typeof v === 'string' && uuid.test(v);

  // ---------------------------------------------------------------------
  if (b.action === 'create_course') {
    // A reason, never a sentence: `/teach` is written in the reader's language
    // and says it. No answer from the database is 502, as on the switchboard:
    // nobody can say whether the course is there.
    const outcome = await createCourse(supabase, {
      title: str(b.title),
      userId: user.id,
    });
    if (outcome.ok) return NextResponse.json(outcome, { status: 200 });
    const status = outcome.code === 'duplicate' ? 409 : outcome.code === 'unsure' ? 502 : 400;
    return NextResponse.json(outcome, { status });
  }

  // ---------------------------------------------------------------------
  if (b.action === 'mark_manual_response') {
    if (!isUuid(b.responseId) || typeof b.score !== 'number' || typeof b.isCorrect !== 'boolean') {
      return NextResponse.json(
        { ok: false, message: 'Choose a score and verdict for this response.' },
        { status: 400 },
      );
    }
    const outcome = await markManualAssessmentResponse(supabase, {
      responseId: b.responseId,
      score: b.score,
      isCorrect: b.isCorrect,
      // Optional, and validated in the library and again in the database: a
      // comment is the part of marking a learner can act on, so refusing it here
      // for being slightly too long would be the wrong kind of strict.
      feedback:
        typeof b.feedback === 'string' || b.feedback === null || b.feedback === undefined
          ? b.feedback
          : '',
    });
    return NextResponse.json(outcome, { status: outcome.ok ? 200 : 400 });
  }

  // ---------------------------------------------------------------------
  if (b.action === 'create_assessment') {
    if (
      !isUuid(b.versionId) || typeof b.title !== 'string' ||
      (b.type !== 'practice' && b.type !== 'graded' && b.type !== 'final') ||
      (b.passThreshold !== null && typeof b.passThreshold !== 'number') ||
      (b.attemptLimit !== null && typeof b.attemptLimit !== 'number') ||
      (b.lessonId !== null && typeof b.lessonId !== 'string') ||
      typeof b.instructions !== 'string'
    ) {
      return NextResponse.json(
        { ok: false, message: 'Check the assessment details and try again.' },
        { status: 400 },
      );
    }
    if (b.lessonId !== null && !isUuid(b.lessonId)) {
      return NextResponse.json(
        { ok: false, message: 'Choose a lesson from this version.' },
        { status: 400 },
      );
    }
    const outcome = await createAssessment(supabase, {
      versionId: b.versionId,
      title: b.title,
      type: b.type as AssessmentType,
      passThreshold: b.passThreshold,
      attemptLimit: b.attemptLimit,
      lessonId: b.lessonId,
      instructions: b.instructions,
    });
    return NextResponse.json(outcome, { status: outcome.ok ? 200 : 400 });
  }

  // ---------------------------------------------------------------------
  if (b.action === 'add_assessment_question') {
    const validQuestionType =
      b.type === 'single_choice' || b.type === 'multiple_choice' || b.type === 'true_false';
    const validGradingMethod = b.gradingMethod === 'automatic';
    const choicesValid = Array.isArray(b.choices) && b.choices.every((choice) =>
      typeof choice === 'object' && choice !== null &&
      typeof (choice as { id?: unknown }).id === 'string' &&
      typeof (choice as { text?: unknown }).text === 'string');
    if (
      !isUuid(b.assessmentId) || !validQuestionType || !validGradingMethod ||
      typeof b.prompt !== 'string' || !choicesValid ||
      (b.answerId !== undefined && typeof b.answerId !== 'string') ||
      (b.answerIds !== undefined &&
        (!Array.isArray(b.answerIds) || !b.answerIds.every((id) => typeof id === 'string')))
    ) {
      return NextResponse.json(
        { ok: false, message: 'Check the question details and try again.' },
        { status: 400 },
      );
    }
    const outcome = await addAssessmentQuestion(supabase, {
      assessmentId: b.assessmentId,
      type: b.type as QuestionType,
      gradingMethod: b.gradingMethod as 'automatic' | 'manual',
      prompt: b.prompt,
      choices: b.choices as { id: string; text: string }[],
      answerId: b.answerId as string | undefined,
      answerIds: b.answerIds as string[] | undefined,
    });
    return NextResponse.json(outcome, { status: outcome.ok ? 200 : 400 });
  }

  // ---------------------------------------------------------------------
  if (b.action === 'activate_assessment') {
    if (!isUuid(b.assessmentId)) {
      return NextResponse.json(
        { ok: false, message: 'Choose an assessment to activate.' },
        { status: 400 },
      );
    }
    const outcome = await activateAssessment(supabase, b.assessmentId);
    return NextResponse.json(outcome, { status: outcome.ok ? 200 : 400 });
  }

  // ---------------------------------------------------------------------
  // Importing an outline. Two actions over one parser: `import_preview` reads the
  // file and writes nothing, `import_apply` reads the *same* text again and only
  // writes when it is clean. The browser cannot send a prepared structure, so the
  // screen a teacher confirmed and the rows that land are the same parse.
  if (b.action === 'import_preview' || b.action === 'import_apply') {
    if (!isUuid(b.versionId)) {
      return NextResponse.json(
        { ok: false, code: 'rejected', message: 'Choose the draft to import into.' },
        { status: 400 },
      );
    }

    if (typeof b.csv !== 'string' || b.csv.trim() === '') {
      return NextResponse.json(
        { ok: false, code: 'rejected', message: 'Choose a CSV file or paste its rows first.' },
        { status: 400 },
      );
    }

    // 400 000 characters is several thousand rows more than the limits allow.
    // The cap exists so a file that is really a video cannot be posted here.
    if (b.csv.length > 400_000) {
      return NextResponse.json(
        { ok: false, code: 'rejected', message: 'That file is too large to be an outline.' },
        { status: 413 },
      );
    }

    const parsed = parseOutline(b.csv);

    if (b.action === 'import_preview') {
      return NextResponse.json(
        {
          ok: true,
          value: {
            counts: outlineCounts(parsed),
            problems: parsed.problems,
            summary: summariseOutline(parsed),
            sentence: importSentence(parsed),
          },
        },
        { status: 200 },
      );
    }

    if (parsed.problems.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          code: 'rejected',
          message:
            `${parsed.problems.length} ` +
            `${parsed.problems.length === 1 ? 'line needs' : 'lines need'} fixing before ` +
            'anything is added.',
          problems: parsed.problems,
        },
        { status: 400 },
      );
    }

    const outcome = await importOutline(supabase, {
      versionId: b.versionId,
      sections: outlinePayload(parsed),
    });

    if (!outcome.ok) {
      return NextResponse.json(
        { ok: false, code: outcome.code, message: importErrorMessage(outcome.message ?? '') },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, value: outcome.value }, { status: 200 });
  }

  return NextResponse.json(
    { ok: false, code: 'rejected', message: 'Unknown action.' },
    { status: 400 },
  );
}
