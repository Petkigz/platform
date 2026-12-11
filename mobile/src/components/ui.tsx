import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type TextStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, radii } from '@/theme';

export function AppScreen({
  children,
  topSafeArea = true,
  contentStyle,
}: PropsWithChildren<{ topSafeArea?: boolean; contentStyle?: object }>) {
  const edges: Edge[] = topSafeArea ? ['top', 'left', 'right'] : ['left', 'right', 'bottom'];
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.screenContent, contentStyle]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function BrandHeader({ subtitle }: { subtitle?: string }) {
  return (
    <View style={styles.brandRow}>
      <Image source={require('../../assets/app-icon.png')} style={styles.brandIcon} accessibilityLabel="AyahSpring mark" />
      <View style={styles.brandWords}>
        <Text style={styles.brandName}>AyahSpring</Text>
        {subtitle ? <Text style={styles.brandSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export function PageIntro({
  eyebrow,
  title,
  detail,
}: {
  eyebrow?: string;
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.intro}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.lede}>{detail}</Text> : null}
    </View>
  );
}

export function Surface({ children, style }: PropsWithChildren<{ style?: object }>) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function AppButton({
  title,
  onPress,
  disabled = false,
  tone = 'primary',
  accessibilityHint,
}: {
  title: string;
  onPress: PressableProps['onPress'];
  disabled?: boolean;
  tone?: 'primary' | 'secondary' | 'quiet';
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        tone === 'primary' ? styles.buttonPrimary : tone === 'secondary' ? styles.buttonSecondary : styles.buttonQuiet,
        disabled ? styles.buttonDisabled : null,
        pressed && !disabled ? styles.buttonPressed : null,
      ]}
    >
      <Text style={[styles.buttonText, tone === 'quiet' ? styles.buttonQuietText : null]}>{title}</Text>
    </Pressable>
  );
}

export function Notice({
  title,
  children,
  tone = 'neutral',
}: PropsWithChildren<{ title?: string; tone?: 'neutral' | 'warning' }>) {
  return (
    <View style={[styles.notice, tone === 'warning' ? styles.noticeWarning : null]} accessibilityRole="summary">
      {title ? <Text style={[styles.noticeTitle, tone === 'warning' ? styles.noticeWarningText : null]}>{title}</Text> : null}
      {typeof children === 'string' ? (
        <Text style={[styles.noticeBody, tone === 'warning' ? styles.noticeWarningText : null]}>{children}</Text>
      ) : children}
    </View>
  );
}

export function StateBlock({
  title,
  detail,
  action,
  busy = false,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
  busy?: boolean;
}) {
  return (
    <Surface style={styles.stateBlock}>
      {busy ? <View style={styles.loaderDot} accessibilityLabel="Loading" /> : null}
      <Text style={styles.stateTitle}>{title}</Text>
      {detail ? <Text style={styles.body}>{detail}</Text> : null}
      {action}
    </Surface>
  );
}

export function BodyText({
  children,
  style,
  ...props
}: PropsWithChildren<{ style?: TextStyle } & ComponentProps<typeof Text>>) {
  return <Text {...props} style={[styles.body, style]}>{children}</Text>;
}

export const uiStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  spaced: { gap: 12 },
  grow: { flex: 1 },
  muted: { color: colors.muted },
  link: { color: colors.green, fontWeight: '700' },
  title: { color: colors.text, fontSize: 19, lineHeight: 26, fontWeight: '700' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  screenContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30, gap: 18 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandIcon: { width: 38, height: 38, borderRadius: 11 },
  brandWords: { gap: 1 },
  brandName: { color: colors.greenDark, fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  brandSubtitle: { color: colors.muted, fontSize: 12 },
  intro: { gap: 6 },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { color: colors.greenDark, fontSize: 31, lineHeight: 38, fontWeight: '700' },
  lede: { color: colors.muted, fontSize: 16, lineHeight: 24, maxWidth: 520 },
  surface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.card,
    padding: 17,
    gap: 10,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonPrimary: { backgroundColor: colors.green, borderColor: colors.green },
  buttonSecondary: { backgroundColor: colors.surface, borderColor: colors.border },
  buttonQuiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
  buttonDisabled: { opacity: 0.55 },
  buttonPressed: { opacity: 0.82 },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  buttonQuietText: { color: colors.green, textDecorationLine: 'underline' },
  notice: { backgroundColor: colors.softGreen, borderColor: colors.border, borderWidth: 1, borderRadius: radii.control, padding: 14, gap: 4 },
  noticeWarning: { backgroundColor: colors.warningBackground, borderColor: '#e8d1a8' },
  noticeTitle: { color: colors.greenDark, fontSize: 14, fontWeight: '700' },
  noticeBody: { color: colors.text, fontSize: 14, lineHeight: 21 },
  noticeWarningText: { color: colors.warning },
  stateBlock: { alignItems: 'flex-start', paddingVertical: 21 },
  stateTitle: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  loaderDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.green, borderTopColor: 'transparent' },
});
