import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type TextStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, radii } from '@/theme';

export type AppIconName = keyof typeof Ionicons.glyphMap;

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
  icon,
}: {
  title: string;
  onPress: PressableProps['onPress'];
  disabled?: boolean;
  tone?: 'primary' | 'secondary' | 'quiet';
  accessibilityHint?: string;
  icon?: AppIconName;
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
      <View style={styles.buttonContent}>
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={tone === 'primary' ? '#ffffff' : colors.greenDark}
            accessibilityElementsHidden
          />
        ) : null}
        <Text style={[styles.buttonText, tone === 'quiet' ? styles.buttonQuietText : null]}>{title}</Text>
      </View>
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
  screenContent: { flexGrow: 1, width: '100%', maxWidth: 900, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36, gap: 20 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandIcon: { width: 38, height: 38, borderRadius: 11 },
  brandWords: { gap: 1 },
  brandName: { color: colors.greenDark, fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  brandSubtitle: { color: colors.muted, fontSize: 12 },
  intro: { gap: 6 },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { color: colors.greenDark, fontSize: 32, lineHeight: 39, fontWeight: '800', letterSpacing: -0.45 },
  lede: { color: colors.textSoft, fontSize: 16, lineHeight: 24, maxWidth: 620 },
  surface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.card,
    padding: 18,
    gap: 11,
    shadowColor: colors.greenDark,
    shadowOpacity: 0.055,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  button: {
    minHeight: 50,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonPrimary: {
    backgroundColor: colors.green,
    borderColor: colors.green,
    shadowColor: colors.greenDark,
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    shadowColor: colors.greenDark,
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  buttonQuiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
  buttonDisabled: { opacity: 0.55, shadowOpacity: 0 },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, maxWidth: '100%' },
  buttonText: { color: '#ffffff', fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  buttonQuietText: { color: colors.green, textDecorationLine: 'underline' },
  notice: { backgroundColor: colors.softGreen, borderColor: colors.border, borderWidth: 1, borderRadius: radii.control, padding: 15, gap: 5 },
  noticeWarning: { backgroundColor: colors.warningBackground, borderColor: '#e8d1a8' },
  noticeTitle: { color: colors.greenDark, fontSize: 14, fontWeight: '700' },
  noticeBody: { color: colors.text, fontSize: 14, lineHeight: 21 },
  noticeWarningText: { color: colors.warning },
  stateBlock: { alignItems: 'flex-start', paddingVertical: 21 },
  stateTitle: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  loaderDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.green, borderTopColor: 'transparent' },
});
