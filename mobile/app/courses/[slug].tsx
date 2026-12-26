import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { displayVersion, subjectNames } from '@ayahspring/learning-core/catalogue';
import { AppScreen, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { fetchCourseBySlug, type NativeCourse } from '@/lib/learning-data';
import { useSession } from '@/providers/session-provider';
import { colors } from '@/theme';

const AUDIENCE: Record<string, string> = {
  child: 'Young learners',
  adult: 'Adults',
  both: 'All ages',
};

const DIFFICULTY: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function CourseDetailScreen() {
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] ?? '' : params.slug;
  const { client, configured } = useSession();
  const [course, setCourse] = useState<NativeCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    void fetchCourseBySlug(client, slug)
      .then((value) => { if (active) setCourse(value); })
      .catch(() => { if (active) setError('The course could not be loaded. Check your connection and try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [client, slug]);

  const version = course ? displayVersion(course) : null;
  const sections = [...(version?.course_sections ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  const subjects = version ? subjectNames(version) : [];

  return (
    <AppScreen topSafeArea={false}>
      {loading ? <StateBlock title="Loading course" detail="Course details are on their way." busy /> : null}
      {error ? <StateBlock title="Course unavailable" detail={error} /> : null}
      {!loading && !error && !course ? (
        <StateBlock title="Course not found" detail="This course is not currently available in the catalogue." />
      ) : null}

      {course && version ? (
        <>
          <PageIntro
            eyebrow="Course"
            title={course.title}
            detail={course.description?.trim() || 'A published course outline.'}
          />
          <Surface>
            <Text style={styles.heading}>Course details</Text>
            <Fact label="Audience" value={AUDIENCE[course.audience] ?? course.audience} />
            <Fact label="Level" value={DIFFICULTY[course.difficulty] ?? course.difficulty} />
            <Fact label="Course language" value={version.language.toUpperCase()} />
            <Fact label="Version" value={String(version.version_number)} />
            {course.age_bands?.length ? <Fact label="Age bands" value={course.age_bands.join(', ')} /> : null}
            {subjects.length ? <Fact label="Subjects" value={subjects.join(' · ')} /> : null}
          </Surface>

          <View style={styles.outlineSection}>
            <Text style={styles.sectionHeading}>Course outline</Text>
            {sections.length === 0 ? (
              <Surface><Text style={styles.body}>No outline is available yet.</Text></Surface>
            ) : sections.map((section, sectionIndex) => {
              const lessons = [...(section.lessons ?? [])].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
              return (
                <Surface key={section.id}>
                  <Text style={styles.sectionTitle}>
                    {sectionIndex + 1}. {section.title?.trim() || 'Section'}
                  </Text>
                  {lessons.length === 0 ? <Text style={styles.muted}>No lessons listed.</Text> : null}
                  {lessons.map((lesson, lessonIndex) => (
                    <View key={lesson.id} style={styles.lessonRow}>
                      <Text style={styles.lessonNumber}>{lessonIndex + 1}</Text>
                      <Text style={styles.lessonTitle}>{lesson.title?.trim() || 'Untitled lesson'}</Text>
                    </View>
                  ))}
                </Surface>
              );
            })}
          </View>

          <Notice title="Course access is not available in this app slice">
            This native screen shows course information only. Enrollment, eligibility, pricing and checkout are not implemented here, and no payment is taken.
          </Notice>
        </>
      ) : null}
    </AppScreen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.factRow}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.greenDark, fontSize: 17, fontWeight: '700' },
  outlineSection: { gap: 11 },
  sectionHeading: { color: colors.greenDark, fontSize: 21, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: '700' },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingVertical: 8, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
  lessonNumber: { minWidth: 24, color: colors.muted, fontVariant: ['tabular-nums'] },
  lessonTitle: { flex: 1, color: colors.text, lineHeight: 22, writingDirection: 'auto' },
  factRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, paddingVertical: 7, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
  factLabel: { flex: 1, color: colors.muted, fontSize: 13 },
  factValue: { flex: 1.2, color: colors.text, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  muted: { color: colors.muted, fontSize: 14 },
});
