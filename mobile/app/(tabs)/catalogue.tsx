import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import { useObserveInteractive } from '@/lib/use-observe-interactive';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';
import {
  displayVersion,
  disciplines,
  fetchCataloguePage,
  fetchSubjectAreas,
  type CatalogueCourse,
  type SubjectArea,
} from '@ayahspring/learning-core/catalogue';

const AUDIENCE: Record<string, string> = {
  child: 'Young learners',
  adult: 'Adults',
  both: 'All ages',
};

export default function CatalogueScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ audience?: string | string[]; subject?: string | string[] }>();
  const { client, configured, ready } = useSession();
  const requestedAudience = Array.isArray(params.audience) ? params.audience[0] : params.audience;
  const requestedSubject = Array.isArray(params.subject) ? params.subject[0] : params.subject;
  const initialAudience = requestedAudience === 'child' || requestedAudience === 'adult' ? requestedAudience : 'all';
  const [courses, setCourses] = useState<CatalogueCourse[]>([]);
  const [subjects, setSubjects] = useState<SubjectArea[]>([]);
  const [total, setTotal] = useState(0);
  const [nextOffset, setNextOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [audience, setAudience] = useState<'all' | 'child' | 'adult'>(initialAudience);
  const [subject, setSubject] = useState(requestedSubject ?? '');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subjectsReady, setSubjectsReady] = useState(false);
  const [firstPageReady, setFirstPageReady] = useState(false);

  useObserveInteractive((!configured || ready) && subjectsReady && firstPageReady);

  useEffect(() => {
    setAudience(requestedAudience === 'child' || requestedAudience === 'adult' ? requestedAudience : 'all');
    setSubject(requestedSubject ?? '');
  }, [requestedAudience, requestedSubject]);

  useEffect(() => {
    if (!client) {
      setSubjects([]);
      setSubjectsReady(true);
      return;
    }

    let active = true;
    setSubjectsReady(false);
    void fetchSubjectAreas(client)
      .then((rows) => {
        if (active) setSubjects(disciplines(rows));
      })
      .catch(() => {
        if (active) setSubjects([]);
      })
      .finally(() => {
        if (active) setSubjectsReady(true);
      });

    return () => {
      active = false;
    };
  }, [client]);

  useFocusEffect(useCallback(() => {
    if (!client) {
      setLoading(false);
      setFirstPageReady(true);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    void fetchCataloguePage(client, { q: activeSearch, audience, subject }, { limit: 24, offset: 0 })
      .then((page) => {
        if (!active) return;
        setCourses(page.courses.filter((course) => displayVersion(course)));
        setTotal(page.total);
        setNextOffset(page.offset + page.limit);
      })
      .catch(() => {
        if (active) setError('Courses could not be loaded just now. Check your connection and try again.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setFirstPageReady(true);
        }
      });

    return () => { active = false; };
  }, [client, activeSearch, audience, subject, refreshKey]));

  async function loadMore() {
    if (!client || loadingMore || nextOffset >= total) return;
    setLoadingMore(true);
    setError(null);
    try {
      const page = await fetchCataloguePage(client, { q: activeSearch, audience, subject }, { limit: 24, offset: nextOffset });
      setCourses((current) => {
        const known = new Set(current.map((course) => course.id));
        return [...current, ...page.courses.filter((course) => !known.has(course.id) && displayVersion(course))];
      });
      setTotal(page.total);
      setNextOffset(page.offset + page.limit);
    } catch {
      setError('More courses could not be loaded. Try again when the connection is steady.');
    } finally {
      setLoadingMore(false);
    }
  }

  function submitSearch() {
    const next = search.trim();
    if (next === activeSearch) setRefreshKey((key) => key + 1);
    else setActiveSearch(next);
  }

  return (
    <AppScreen>
      <BrandHeader subtitle="Learning for every stage" />
      <PageIntro
        eyebrow="Explore"
        title="Find a course"
        detail="Browse published courses and open an outline to see what you will study."
      />

      <View style={styles.searchRow}>
        <TextInput
          accessibilityLabel="Search courses"
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Search courses"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
        />
        <AppButton title="Search" icon="search-outline" onPress={submitSearch} />
      </View>

      <View style={styles.filters}>
        <Text style={styles.filterHeading}>Browse by audience</Text>
        <View style={styles.filterRow}>
          <FilterChip label="Everyone" selected={audience === 'all'} onPress={() => setAudience('all')} />
          <FilterChip label="Children" selected={audience === 'child'} onPress={() => setAudience('child')} />
          <FilterChip label="Adults" selected={audience === 'adult'} onPress={() => setAudience('adult')} />
        </View>
      </View>

      {subjects.length > 0 ? (
        <View style={styles.filters}>
          <Text style={styles.filterHeading}>Subjects</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            <FilterChip label="All subjects" selected={!subject} onPress={() => setSubject('')} />
            {subjects.map((row) => (
              <FilterChip
                key={row.id}
                label={row.name}
                selected={subject === row.code}
                onPress={() => setSubject(subject === row.code ? '' : row.code)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {(audience !== 'all' || subject) ? (
        <AppButton title="Clear filters" icon="close-circle-outline" tone="quiet" onPress={() => { setAudience('all'); setSubject(''); }} />
      ) : null}

      {!configured ? (
        <Notice title="Connect the learning service">
          Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to mobile/.env.local, then restart Expo. Only the public anon key belongs in the app.
        </Notice>
      ) : null}

      {error ? (
        <StateBlock
          title="The catalogue is unavailable"
          detail={error}
          action={<AppButton title="Try again" icon="refresh-outline" tone="secondary" onPress={() => setRefreshKey((key) => key + 1)} />}
        />
      ) : null}

      {loading ? <StateBlock title="Loading courses" detail="The catalogue is on its way." busy /> : null}

      {!loading && configured && !error && courses.length === 0 ? (
        <StateBlock
          title={activeSearch ? 'No matching courses' : audience !== 'all' || subject ? 'No courses match these filters' : 'No published courses yet'}
          detail={activeSearch ? 'Try a shorter or different search.' : audience !== 'all' || subject ? 'Change the audience or subject, or clear the filters to browse everything.' : 'Published courses will appear here when they are available.'}
        />
      ) : null}

      {!loading && courses.length > 0 ? (
        <View style={styles.list}>
          <Text style={styles.resultCount}>
            {activeSearch ? `Search results · ${total} ${total === 1 ? 'course' : 'courses'}` : `${total} ${total === 1 ? 'course' : 'courses'}`}
          </Text>
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onPress={() => router.push({ pathname: '/courses/[slug]', params: { slug: course.slug } })}
            />
          ))}
          {nextOffset < total ? (
            <AppButton
              title={loadingMore ? 'Loading…' : 'Load more courses'}
              icon={loadingMore ? 'hourglass-outline' : 'add-circle-outline'}
              onPress={loadMore}
              disabled={loadingMore}
              tone="secondary"
            />
          ) : null}
          {loadingMore ? <ActivityIndicator color={colors.green} accessibilityLabel="Loading more courses" /> : null}
          {error ? <Text style={styles.inlineError}>{error}</Text> : null}
        </View>
      ) : null}

      {configured ? <RefreshControlNote onRefresh={() => setRefreshKey((key) => key + 1)} /> : null}
    </AppScreen>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.filterChip, selected ? styles.filterChipSelected : null, pressed ? styles.pressed : null]}
    >
      {selected ? <Ionicons name="checkmark" size={14} color={colors.buttonText} accessibilityElementsHidden /> : null}
      <Text style={[styles.filterChipText, selected ? styles.filterChipTextSelected : null]}>{label}</Text>
    </Pressable>
  );
}

function CourseCard({ course, onPress }: { course: CatalogueCourse; onPress: () => void }) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const version = displayVersion(course);
  if (!version) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open course: ${course.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.courseCard, pressed ? styles.pressed : null]}
    >
      <View style={styles.cardHeading}>
        <View style={styles.courseIconBadge}>
          <Ionicons name="book-outline" size={22} color={colors.green} accessibilityElementsHidden />
        </View>
        <View style={styles.cardHeadingCopy}>
          <View style={styles.cardTopline}>
            <Text style={styles.audience}>{AUDIENCE[course.audience] ?? course.audience}</Text>
            <Text style={styles.language}>{version.language.toUpperCase()}</Text>
          </View>
          <Text style={styles.courseTitle} numberOfLines={2}>
            {course.title}
          </Text>
        </View>
      </View>
      {course.description?.trim() ? (
        <Text style={styles.description} numberOfLines={3}>{course.description.trim()}</Text>
      ) : null}
      <View style={styles.openRow}>
        <Text style={styles.openLabel}>View course</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.green} accessibilityElementsHidden />
      </View>
    </Pressable>
  );
}

function RefreshControlNote({ onRefresh }: { onRefresh: () => void }) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  // Keep an explicit refresh control available to screen-reader and switch users.
  return (
    <Surface style={styles.refreshCard}>
      <Text style={styles.refreshText}>Update the catalogue list.</Text>
      <AppButton title="Refresh" icon="refresh-outline" onPress={onRefresh} tone="quiet" />
    </Surface>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: 9, alignItems: 'stretch' },
  filters: { gap: 8 },
  filterHeading: { color: colors.greenDark, fontSize: 13, fontWeight: '800' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterScroll: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  filterChip: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 13, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  filterChipSelected: { borderColor: colors.green, backgroundColor: colors.green },
  filterChipText: { color: colors.greenDark, fontSize: 13, fontWeight: '700' },
  filterChipTextSelected: { color: colors.buttonText },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    color: colors.text,
    backgroundColor: colors.surface,
    fontSize: 15,
  },
  list: { gap: 12 },
  resultCount: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  courseCard: {
    padding: 18,
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    shadowColor: colors.greenDark,
    shadowOpacity: 0.065,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  pressed: { opacity: 0.82, transform: [{ scale: 0.995 }] },
  cardHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  courseIconBadge: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.softGreen, borderWidth: 1, borderColor: colors.greenSoft },
  cardHeadingCopy: { flex: 1, minWidth: 0, gap: 6 },
  cardTopline: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  audience: { color: colors.green, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  language: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  courseTitle: { color: colors.greenDark, fontSize: 20, lineHeight: 27, fontWeight: '700', writingDirection: 'auto' },
  description: { color: colors.text, fontSize: 14, lineHeight: 21, writingDirection: 'auto' },
  openRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 2 },
  openLabel: { color: colors.green, fontWeight: '800', fontSize: 13 },
  inlineError: { color: colors.danger, lineHeight: 21 },
  refreshCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  refreshText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  });
}
