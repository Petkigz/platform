import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton, AppScreen, BrandHeader, Notice, PageIntro, StateBlock, Surface } from '@/components/ui';
import {
  addNativeChild,
  createNativeFamily,
  declareNativeAdult,
  fetchNativeChildCourses,
  fetchNativeFamilyOverview,
  fetchNativeOwnLearner,
  joinNativeFamilyAsAdult,
  leaveNativeFamilyAsAdult,
  NATIVE_CHILD_AGE_BANDS,
  NATIVE_CHILD_NAME_MAX,
  NATIVE_FAMILY_NAME_MAX,
  withdrawNativeAdultDeclaration,
  type NativeAdultDeclaration,
  type NativeAdultFamilyError,
  type NativeChildAgeBand,
  type NativeChildCourse,
  type NativeFamily,
  type NativeOwnLearner,
} from '@/lib/native-family';
import { useSession } from '@/providers/session-provider';
import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

const AGE_LABELS: Record<NativeChildAgeBand, string> = {
  '5-7': 'Ages 5–7',
  '8-10': 'Ages 8–10',
  '11-13': 'Ages 11–13',
  '14-17': 'Ages 14–17',
};

type OwnLearnerReadState =
  | { kind: 'loading' }
  | { kind: 'ready'; profile: NativeOwnLearner | null }
  | { kind: 'unavailable' };

export default function FamilyScreen() {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { client, configured, ready, session } = useSession();
  const [families, setFamilies] = useState<NativeFamily[]>([]);
  const [declaration, setDeclaration] = useState<NativeAdultDeclaration | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [ownLearnerState, setOwnLearnerState] = useState<OwnLearnerReadState>({ kind: 'loading' });
  const [ownLearnerReload, setOwnLearnerReload] = useState(0);
  const [familyName, setFamilyName] = useState('');
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [familyActionNotice, setFamilyActionNotice] = useState<string | null>(null);
  const [declaredCheck, setDeclaredCheck] = useState(false);
  const [declarationBusy, setDeclarationBusy] = useState(false);
  const [declarationMessage, setDeclarationMessage] = useState<string | null>(null);
  const [declarationWarning, setDeclarationWarning] = useState(false);

  useEffect(() => {
    if (!client || !ready || !session) {
      setFamilies([]);
      setDeclaration(null);
      setLoadError(false);
      setFamilyName('');
      setCreateError(null);
      setFamilyActionNotice(null);
      setDeclaredCheck(false);
      setDeclarationMessage(null);
      setDeclarationWarning(false);
      setLoading(false);
      return;
    }
    let active = true;
    setFamilies([]);
    setDeclaration(null);
    setLoading(true);
    setLoadError(false);
    void fetchNativeFamilyOverview(client, session.user.id).then((overview) => {
      if (!active) return;
      setFamilies(overview.families);
      setDeclaration(overview.declaration);
      setDeclarationMessage(null);
      setDeclarationWarning(false);
    }).catch(() => {
      if (!active) return;
      setFamilies([]);
      setDeclaration(null);
      setLoadError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, ready, reload, session]);

  useEffect(() => {
    if (!client || !ready || !session) {
      setOwnLearnerState({ kind: 'loading' });
      return;
    }
    let active = true;
    setOwnLearnerState({ kind: 'loading' });
    void fetchNativeOwnLearner(client, session.user.id).then((profile) => {
      if (active) setOwnLearnerState({ kind: 'ready', profile });
    }).catch(() => {
      if (active) setOwnLearnerState({ kind: 'unavailable' });
    });
    return () => { active = false; };
  }, [client, ownLearnerReload, ready, session]);

  async function makeFamily() {
    if (!client || createBusy) return;
    if (familyName.trim().length > NATIVE_FAMILY_NAME_MAX) {
      setCreateError(`Keep the family name to ${NATIVE_FAMILY_NAME_MAX} characters or fewer.`);
      return;
    }
    setCreateBusy(true);
    setCreateError(null);
    setFamilyActionNotice(null);
    const id = await createNativeFamily(client, familyName);
    if (!id) {
      const message = 'We could not confirm whether the family was created. Family information is refreshing; check the list before trying again.';
      setFamilyName('');
      setFamilyActionNotice(message);
      setReload((value) => value + 1);
    } else {
      setFamilyName('');
      setReload((value) => value + 1);
    }
    setCreateBusy(false);
  }

  async function makeDeclaration() {
    if (!client || !declaration || declarationBusy || !declaredCheck) return;
    setDeclarationBusy(true);
    setDeclarationMessage(null);
    setDeclarationWarning(false);
    const result = await declareNativeAdult(client, declaration.statementVersion);
    if (!result) {
      setDeclarationWarning(true);
      setDeclarationMessage('We could not confirm whether the declaration was recorded. Refresh the saved status before trying again.');
      setReload((value) => value + 1);
    } else {
      setDeclaration(result);
      setDeclaredCheck(false);
      setDeclarationMessage('Your declaration was recorded. It is not independently verified.');
    }
    setDeclarationBusy(false);
  }

  async function withdrawDeclaration() {
    if (!client || declarationBusy) return;
    setDeclarationBusy(true);
    setDeclarationMessage(null);
    setDeclarationWarning(false);
    const result = await withdrawNativeAdultDeclaration(client);
    if (!result) {
      setDeclarationWarning(true);
      setDeclarationMessage('We could not confirm whether the declaration was withdrawn. Refresh the saved status before trying again.');
      setReload((value) => value + 1);
    } else {
      setDeclaration(result);
      setDeclarationMessage('The declaration was withdrawn. Existing child profiles are not removed by withdrawing it.');
    }
    setDeclarationBusy(false);
  }

  const ownsFamily = families.some((family) => family.membershipType === 'owner');

  return (
    <AppScreen>
      <BrandHeader subtitle="Family learning" />
      <PageIntro eyebrow="Family" title="Family and child learners" detail="A child is a learner profile under your family. This screen never collects a date of birth or creates separate sign-in credentials." />

      {!configured ? <Notice title="The learning service is not configured">Connect the public Supabase URL and anon key in this build. Privileged keys are never placed in the app.</Notice> : null}
      {configured && !ready ? <StateBlock title="Restoring your secure session" detail="Family access is checked against your signed-in account." busy /> : null}
      {configured && ready && !session ? (
        <Surface style={styles.card}>
          <Notice title="Sign in to manage a family">Only the family memberships and child profiles your account can access are shown.</Notice>
          <AppButton title="Sign in" icon="log-in-outline" onPress={() => router.push({ pathname: '/sign-in', params: { next: '/family' } })} />
        </Surface>
      ) : null}
      {loading ? <StateBlock title="Loading family information" detail="The database applies family membership and learner-access rules." busy /> : null}
      {familyActionNotice ? <Notice title="Check the family list" tone="warning">{familyActionNotice}</Notice> : null}
      {loadError ? (
        <Surface style={styles.card}>
          <Notice title="Family information could not be loaded" tone="warning">A failed read is not treated as an empty family or a missing child.</Notice>
          <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} />
        </Surface>
      ) : null}

      {configured && ready && session && ownsFamily && !loading && !loadError && declaration?.required ? (
        <Surface style={styles.card}>
          <Text style={styles.sectionTitle}>Adult declaration</Text>
          {declaration.declared ? (
            <>
              <Notice title="Declaration recorded">You said this on {declaration.declaredAt ? dateLabel(declaration.declaredAt) : 'a date not available'}. The platform does not verify the statement.</Notice>
              <Text accessibilityLanguage="en" style={styles.declarationText}>{declaration.statement}</Text>
              <Text accessibilityLanguage="en" style={styles.meta}>We record that you said this and when. We do not check it — no document, no card. If it is untrue, the children on your account are the reason we ask.</Text>
              <Text style={styles.meta}>Withdrawing does not remove existing children from the family.</Text>
              <AppButton title={declarationBusy ? 'Withdrawing…' : 'Withdraw declaration'} tone="quiet" onPress={withdrawDeclaration} disabled={declarationBusy} />
            </>
          ) : (
            <>
              {declaration.withdrawn && declaration.withdrawnAt ? (
                <Text accessibilityLanguage="en" style={styles.meta}>You withdrew this declaration on {dateLabel(declaration.withdrawnAt)}. Declaring again records a new answer.</Text>
              ) : null}
              <Text accessibilityLanguage="en" style={styles.declarationText}>{declaration.statement}</Text>
              <Text accessibilityLanguage="en" style={styles.meta}>We record that you said this and when. We do not check it — no document, no card. If it is untrue, the children on your account are the reason we ask.</Text>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLanguage="en"
                accessibilityState={{ checked: declaredCheck, disabled: declarationBusy }}
                disabled={declarationBusy}
                onPress={() => setDeclaredCheck((value) => !value)}
                style={styles.checkRow}
              >
                <View style={[styles.checkbox, declaredCheck ? styles.checkboxChecked : null]}>
                  {declaredCheck ? <Text style={styles.checkmark}>✓</Text> : null}
                </View>
                <Text accessibilityLanguage="en" style={styles.body}>I confirm this statement is true for me.</Text>
              </Pressable>
              <AppButton title={declarationBusy ? 'Recording…' : 'Record adult declaration'} onPress={makeDeclaration} disabled={declarationBusy || !declaredCheck} />
            </>
          )}
          {declarationMessage ? (
            <Text accessibilityRole={declarationWarning ? 'alert' : 'status'} style={[styles.statusMessage, declarationWarning ? styles.error : null]}>
              {declarationMessage}
            </Text>
          ) : null}
        </Surface>
      ) : null}

      {configured && ready && session && ownsFamily && !loading && !loadError && declaration === null ? (
        <Surface style={styles.card}>
          <Notice title="Adult declaration status could not be read" tone="warning">Family records can still be viewed, but adding a child is paused until the declaration service can confirm whether one is required.</Notice>
          <AppButton title="Refresh family status" tone="secondary" onPress={() => setReload((value) => value + 1)} />
        </Surface>
      ) : null}

      {configured && ready && session && !loading && !loadError ? families.map((family) => (
        <Surface key={family.id} style={styles.card}>
          <Text style={styles.eyebrow}>{family.membershipType === 'owner' ? 'FAMILY OWNER' : 'FAMILY MEMBER'}</Text>
          <Text style={styles.familyTitle}>{family.name || 'Family account'}</Text>
          <Text style={styles.meta}>
            {family.membershipType === 'owner'
              ? 'You can manage this family.'
              : family.membershipType === 'billing_manager'
                ? 'This membership manages billing; learner details may not be visible.'
                : 'Learner details are shown only when your family permissions allow access.'}
          </Text>

          <AdultLearningCard
            familyId={family.id}
            state={ownLearnerState}
            client={client!}
            onProfileChanged={(profile) => setOwnLearnerState({ kind: 'ready', profile })}
            onRefresh={() => setOwnLearnerReload((value) => value + 1)}
          />

          {family.children.length ? (
            <View style={styles.childrenList}>
              {family.children.map((child) => (
                <View key={child.id} style={styles.childRow}>
                  <View style={styles.childCopy}>
                    <Text style={styles.childName}>{child.displayName}</Text>
                    <Text style={styles.meta}>{child.ageBand ? AGE_LABELS[child.ageBand] : 'Age band not recorded'} · {child.status === 'active' ? 'Active' : 'Archived'}</Text>
                    <ChildLearningSummary client={client!} childId={child.id} childName={child.displayName} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.meta}>No child learner profiles are visible in this family.</Text>
          )}

          {family.membershipType === 'owner' ? (
            declaration === null || (declaration.required && !declaration.declared) ? null : (
              <AddChildCard
                family={family}
                client={client!}
                onAdded={() => {
                  setFamilyActionNotice(null);
                  setReload((value) => value + 1);
                }}
                onUnconfirmed={() => {
                  setFamilyActionNotice('We could not confirm whether the child learner was added. Family information is refreshing; check the list before trying again.');
                  setReload((value) => value + 1);
                }}
              />
            )
          ) : null}
        </Surface>
      )) : null}

      {configured && ready && session && !loading && !loadError ? (
        <Surface style={styles.card}>
          <Text style={styles.sectionTitle}>{families.length ? 'Create another family' : 'Create your family'}</Text>
          <Text style={styles.meta}>Creating a family also makes you its owner. You can add child learner profiles after the family is created.</Text>
          <TextInput
            accessibilityLabel="Family name (optional)"
            autoCapitalize="words"
            maxLength={NATIVE_FAMILY_NAME_MAX}
            value={familyName}
            onChangeText={(value) => { setFamilyName(value); setCreateError(null); }}
            style={styles.input}
            placeholder="Family name (optional)"
            placeholderTextColor={colors.muted}
          />
          {createError ? <Text accessibilityRole="alert" style={styles.error}>{createError}</Text> : null}
          <AppButton title={createBusy ? 'Creating family…' : 'Create family'} icon="people-outline" onPress={makeFamily} disabled={createBusy} />
        </Surface>
      ) : null}
    </AppScreen>
  );
}

function adultFamilyErrorMessage(code: NativeAdultFamilyError): string {
  if (code === 'signed_out') return 'You are signed out. Sign in again before changing your family learning.';
  if (code === 'not_member') return 'Only an active family member can join as an adult learner.';
  if (code === 'no_family') return 'That family is no longer available.';
  if (code === 'other_family') return 'Your learning is already in another family. Leave that family before joining this one.';
  if (code === 'seat_held') return 'This learner holds a family-plan seat. Ask whoever manages the plan to release the seat first.';
  if (code === 'not_here') return 'Your adult learner profile is not in this family.';
  if (code === 'unconfirmed') return 'We could not confirm the change. Your learning profile is refreshing; review its current family before trying again.';
  return 'That could not be completed. No change was confirmed.';
}

function AdultLearningCard({ familyId, state, client, onProfileChanged, onRefresh }: {
  familyId: string;
  state: OwnLearnerReadState;
  client: NonNullable<ReturnType<typeof useSession>['client']>;
  onProfileChanged: (profile: NativeOwnLearner) => void;
  onRefresh: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  const [busy, setBusy] = useState<'join' | 'leave' | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageWarning, setMessageWarning] = useState(false);

  if (state.kind === 'loading') {
    return (
      <View style={styles.adultLearning}>
        <StateBlock title="Checking your own learner profile" detail="Family controls apply only to the signed-in adult’s own learning profile." busy />
      </View>
    );
  }
  if (state.kind === 'unavailable') {
    return (
      <View style={styles.adultLearning}>
        <Notice title="Your learning profile could not be checked" tone="warning">Joining or leaving as an adult learner is paused until this account’s own profile can be read.</Notice>
      </View>
    );
  }
  if (state.profile?.learnerType === 'child') return null;

  const profile = state.profile;
  const inThisFamily = profile?.familyId === familyId;
  const inAnotherFamily = Boolean(profile?.familyId && profile.familyId !== familyId);

  async function join() {
    if (busy) return;
    setBusy('join');
    setMessage(null);
    setMessageWarning(false);
    const result = await joinNativeFamilyAsAdult(client, familyId);
    if (result.ok) {
      onProfileChanged(result.learner);
      setMessage(result.created
        ? 'Your adult learner profile was created in this family.'
        : result.joined
          ? 'Your existing learner profile moved here. Its courses and progress stayed with it.'
          : 'Your adult learner profile is already in this family.');
    } else {
      setMessage(adultFamilyErrorMessage(result.code));
      setMessageWarning(true);
      if (result.code === 'unconfirmed' || result.code === 'other_family') onRefresh();
    }
    setBusy(null);
  }

  async function leave() {
    if (busy || !profile) return;
    setBusy('leave');
    setMessage(null);
    setMessageWarning(false);
    const result = await leaveNativeFamilyAsAdult(client, familyId);
    if (result.ok) {
      onProfileChanged({ ...profile, familyId: null });
      setMessage('You left this family. Your learner profile and progress were kept.');
    } else {
      setMessage(adultFamilyErrorMessage(result.code));
      setMessageWarning(true);
      if (result.code === 'unconfirmed' || result.code === 'not_here' || result.code === 'seat_held') onRefresh();
    }
    setBusy(null);
  }

  return (
    <View style={styles.adultLearning}>
      <Text style={styles.sectionTitle}>Your adult learning</Text>
      {inThisFamily ? (
        <>
          <Text style={styles.meta}>Your learner profile{profile?.displayName ? `, ${profile.displayName},` : ''} is in this family. Leaving will not delete your profile or progress.</Text>
          <Text style={styles.meta}>If this learner holds an active family-plan seat, the plan manager must release it before you can leave.</Text>
          <AppButton title={busy === 'leave' ? 'Leaving…' : 'Leave family'} tone="secondary" onPress={leave} disabled={busy !== null} />
        </>
      ) : inAnotherFamily ? (
        <Notice title="Your learning is in another family" tone="warning">Leave that family before moving your own learner profile here. Your existing courses and progress stay with that profile.</Notice>
      ) : (
        <>
          <Text style={styles.meta}>You can add your own adult learner profile alongside the child learners. If you already have an adult profile, joining moves that same profile and keeps its courses and progress.</Text>
          <AppButton title={busy === 'join' ? 'Joining…' : profile ? 'Move my learning here' : 'Join as an adult learner'} onPress={join} disabled={busy !== null} />
        </>
      )}
      {message ? (
        <Text accessibilityRole={messageWarning ? 'alert' : 'status'} style={[styles.statusMessage, messageWarning ? styles.error : null]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

function AddChildCard({ family, client, onAdded, onUnconfirmed }: {
  family: NativeFamily;
  client: NonNullable<ReturnType<typeof useSession>['client']>;
  onAdded: () => void;
  onUnconfirmed: () => void;
}) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const [displayName, setDisplayName] = useState('');
  const [selectedBand, setSelectedBand] = useState<NativeChildAgeBand | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addChild() {
    if (busy) return;
    if (!displayName.trim()) {
      setError('Enter the child’s name.');
      return;
    }
    if (displayName.trim().length > NATIVE_CHILD_NAME_MAX) {
      setError(`Keep the name to ${NATIVE_CHILD_NAME_MAX} characters or fewer.`);
      return;
    }
    if (!selectedBand) {
      setError('Choose an age band for this child.');
      return;
    }
    setBusy(true);
    setError(null);
    const childId = await addNativeChild(client, {
      familyId: family.id,
      displayName,
      ageBand: selectedBand,
    });
    if (!childId) {
      onUnconfirmed();
    } else {
      setDisplayName('');
      setSelectedBand(null);
      onAdded();
    }
    setBusy(false);
  }

  return (
    <View style={styles.addChild}>
      <Text style={styles.sectionTitle}>Add a child learner</Text>
      <Text style={styles.meta}>This creates a learner profile only. It does not create sign-in credentials, and no date of birth is collected.</Text>
      <Text style={styles.formLabel}>Child’s name</Text>
      <TextInput
        accessibilityLabel="Child’s name"
        autoCapitalize="words"
        maxLength={NATIVE_CHILD_NAME_MAX}
        value={displayName}
        onChangeText={(value) => { setDisplayName(value); setError(null); }}
        style={styles.input}
        placeholder="Name"
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.formLabel}>Age band</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Child age band" style={styles.ageOptions}>
        {NATIVE_CHILD_AGE_BANDS.map((band) => {
          const selected = selectedBand === band;
          return (
            <Pressable
              key={band}
              accessibilityRole="radio"
              accessibilityLabel={AGE_LABELS[band]}
              accessibilityState={{ selected }}
              onPress={() => { setSelectedBand(band); setError(null); }}
              style={[styles.ageOption, selected ? styles.ageOptionSelected : null]}
            >
              <Text style={[styles.ageOptionText, selected ? styles.ageOptionTextSelected : null]}>
                {selected ? '✓ ' : ''}{AGE_LABELS[band]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <AppButton title={busy ? 'Adding learner…' : 'Add child learner'} onPress={addChild} disabled={busy} />
    </View>
  );
}

function ChildLearningSummary({ client, childId, childName }: {
  client: NonNullable<ReturnType<typeof useSession>['client']>;
  childId: string;
  childName: string;
}) {
  const styles = useThemedStyles(createStyles);
  const [expanded, setExpanded] = useState(false);
  const [courses, setCourses] = useState<NativeChildCourse[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!expanded) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError(false);
    void fetchNativeChildCourses(client, childId).then((items) => {
      if (active) setCourses(items);
    }).catch(() => {
      if (active) {
        setCourses(null);
        setLoadError(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [childId, client, expanded, reload]);

  return (
    <View style={styles.learningSummary}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Hide' : 'Show'} course progress for ${childName}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={styles.learningToggle}
      >
        <Text style={styles.learningToggleText}>{expanded ? 'Hide course progress' : 'View course progress'}</Text>
      </Pressable>
      {expanded && loading ? (
        <StateBlock title="Loading course progress" detail="The database checks learner access and calculates progress." busy />
      ) : null}
      {expanded && loadError ? (
        <View style={styles.courseList}>
          <Notice title="Course progress could not be loaded" tone="warning">A failed read is not treated as an empty course list.</Notice>
          <AppButton title="Try again" tone="secondary" onPress={() => setReload((value) => value + 1)} />
        </View>
      ) : null}
      {expanded && !loading && !loadError && courses?.length === 0 ? (
        <Text style={styles.meta}>No course enrolments are visible for this learner.</Text>
      ) : null}
      {expanded && !loading && !loadError ? courses?.map((course) => (
        <View key={course.enrolmentId} style={styles.courseProgress}>
          <Text style={styles.courseTitle}>{course.title}</Text>
          <Text style={styles.meta}>{courseStatusLabel(course.status)}</Text>
          {course.lessonsDone === null || course.lessonsTotal === null || course.percentComplete === null ? (
            <Text style={styles.meta}>Progress is currently unavailable for this course.</Text>
          ) : (
            <>
              <Text style={styles.meta}>{course.lessonsDone} of {course.lessonsTotal} lessons · {Math.round(course.percentComplete)}% complete</Text>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel={`${childName} progress in ${course.title}`}
                accessibilityValue={{ min: 0, max: 100, now: Math.round(course.percentComplete) }}
                style={styles.progressTrack}
              >
                <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, course.percentComplete))}%` }]} />
              </View>
            </>
          )}
        </View>
      )) : null}
    </View>
  );
}

function courseStatusLabel(status: NativeChildCourse['status']): string {
  if (status === 'active') return 'In progress';
  if (status === 'completed') return 'Completed';
  if (status === 'suspended') return 'Paused';
  if (status === 'expired') return 'Expired';
  if (status === 'withdrawn') return 'Withdrawn';
  return 'Status unavailable';
}

function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const formatted = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date);
  return `${formatted} UTC`;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: 12, padding: 18 },
    eyebrow: { color: colors.green, fontSize: 11, fontWeight: '900', letterSpacing: 1.1 },
    sectionTitle: { color: colors.greenDark, fontSize: 18, lineHeight: 24, fontWeight: '800' },
    familyTitle: { color: colors.greenDark, fontSize: 21, lineHeight: 28, fontWeight: '900' },
    meta: { color: colors.textSoft, fontSize: 13, lineHeight: 20 },
    body: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 21 },
    declarationText: { color: colors.text, fontSize: 15, lineHeight: 23, fontWeight: '700' },
    statusMessage: { color: colors.green, fontSize: 13, lineHeight: 20 },
    error: { color: colors.danger, fontSize: 14, lineHeight: 20 },
    checkRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
    checkbox: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.green, borderRadius: 5 },
    checkboxChecked: { backgroundColor: colors.green },
    checkmark: { color: colors.buttonText, fontSize: 15, fontWeight: '900' },
    childrenList: { gap: 8 },
    childRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    childCopy: { flex: 1, gap: 2 },
    childName: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '800' },
    learningSummary: { gap: 7, paddingTop: 4 },
    learningToggle: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 6 },
    learningToggleText: { color: colors.green, fontSize: 13, lineHeight: 19, fontWeight: '800', textDecorationLine: 'underline' },
    courseList: { gap: 8 },
    courseProgress: { gap: 4, padding: 11, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, backgroundColor: colors.surface },
    adultLearning: { gap: 9, marginTop: 5, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    courseTitle: { color: colors.greenDark, fontSize: 14, lineHeight: 19, fontWeight: '800' },
    progressTrack: { height: 8, overflow: 'hidden', borderRadius: 4, backgroundColor: colors.border },
    progressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.green },
    addChild: { gap: 9, marginTop: 6, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    formLabel: { color: colors.text, fontSize: 14, fontWeight: '800' },
    input: { minHeight: 50, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, color: colors.text, backgroundColor: colors.surface, fontSize: 16 },
    ageOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    ageOption: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, backgroundColor: colors.surface },
    ageOptionSelected: { borderColor: colors.green, backgroundColor: colors.greenSoft },
    ageOptionText: { color: colors.textSoft, fontSize: 13, fontWeight: '700' },
    ageOptionTextSelected: { color: colors.greenDark, fontWeight: '900' },
  });
}
