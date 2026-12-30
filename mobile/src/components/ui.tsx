import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type TextStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { radii, type ThemeColors, useSystemTheme, useThemedStyles } from '@/theme';

export type AppIconName = keyof typeof Ionicons.glyphMap;

export function AppScreen({
  children,
  topSafeArea = true,
  contentStyle,
}: PropsWithChildren<{ topSafeArea?: boolean; contentStyle?: object }>) {
  const { colors } = useSystemTheme();
  const styles = useThemedStyles(createStyles);
  const edges: Edge[] = topSafeArea ? ['top', 'left', 'right'] : ['left', 'right', 'bottom'];
  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: colors.canvas }]}>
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
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <View style={styles.brandRow}>
      <Image source={require('../../assets/app-icon.png')} style={styles.brandIcon} accessibilityLabel="AyahSpring mark" />
      <View style={styles.brandWords}>
        <Text style={[styles.brandName, { color: colors.greenDark }]}>AyahSpring</Text>
        {subtitle ? <Text style={[styles.brandSubtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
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
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <View style={styles.intro}>
      {eyebrow ? <Text style={[styles.eyebrow, { color: colors.green }]}>{eyebrow}</Text> : null}
      <Text style={[styles.title, { color: colors.greenDark }]}>{title}</Text>
      {detail ? <Text style={[styles.lede, { color: colors.textSoft }]}>{detail}</Text> : null}
    </View>
  );
}

export function Surface({ children, style }: PropsWithChildren<{ style?: object }>) {
  const styles = useThemedStyles(createStyles);
  const { colors, mode } = useSystemTheme();
  return (
    <View
      style={[
        styles.surface,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.greenDark,
          shadowOpacity: mode === 'dark' ? 0.25 : 0.055,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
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
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        tone === 'primary'
          ? [styles.buttonPrimary, { backgroundColor: colors.green, borderColor: colors.green }]
          : tone === 'secondary'
            ? [styles.buttonSecondary, { backgroundColor: colors.surface, borderColor: colors.border }]
            : styles.buttonQuiet,
        disabled ? styles.buttonDisabled : null,
        pressed && !disabled ? styles.buttonPressed : null,
      ]}
    >
      <View style={styles.buttonContent}>
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={tone === 'primary' ? colors.buttonText : colors.greenDark}
            accessibilityElementsHidden
          />
        ) : null}
        <Text
          style={[
            styles.buttonText,
            { color: tone === 'primary' ? colors.buttonText : colors.greenDark },
            tone === 'quiet' ? styles.buttonQuietText : null,
          ]}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

export function Notice({
  title,
  children,
  tone = 'neutral',
}: PropsWithChildren<{ title?: string; tone?: 'neutral' | 'warning' }>) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <View
      style={[
        styles.notice,
        { backgroundColor: tone === 'warning' ? colors.warningBackground : colors.softGreen, borderColor: colors.border },
        tone === 'warning' ? styles.noticeWarning : null,
      ]}
      accessibilityRole="summary"
    >
      {title ? <Text style={[styles.noticeTitle, { color: tone === 'warning' ? colors.warning : colors.greenDark }]}>{title}</Text> : null}
      {typeof children === 'string' ? (
        <Text style={[styles.noticeBody, { color: tone === 'warning' ? colors.warning : colors.text }]}>{children}</Text>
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
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return (
    <Surface style={styles.stateBlock}>
      {busy ? <View style={[styles.loaderDot, { borderColor: colors.green, borderTopColor: 'transparent' }]} accessibilityLabel="Loading" /> : null}
      <Text style={[styles.stateTitle, { color: colors.text }]}>{title}</Text>
      {detail ? <Text style={[styles.body, { color: colors.text }]}>{detail}</Text> : null}
      {action}
    </Surface>
  );
}

export function BodyText({
  children,
  style,
  ...props
}: PropsWithChildren<{ style?: TextStyle } & ComponentProps<typeof Text>>) {
  const styles = useThemedStyles(createStyles);
  const { colors } = useSystemTheme();
  return <Text {...props} style={[styles.body, { color: colors.text }, style]}>{children}</Text>;
}

export function useUiStyles() {
  return useThemedStyles(createStyles);
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.canvas },
    screenContent: { flexGrow: 1, width: '100%', maxWidth: 900, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36, gap: 20 },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    brandIcon: { width: 38, height: 38, borderRadius: 11 },
    brandWords: { gap: 1 },
    brandName: { fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
    brandSubtitle: { fontSize: 12 },
    intro: { gap: 6 },
    eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
    title: { fontSize: 32, lineHeight: 39, fontWeight: '800', letterSpacing: -0.45 },
    lede: { fontSize: 16, lineHeight: 24, maxWidth: 620 },
    surface: {
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: radii.card,
      padding: 18,
      gap: 11,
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
      shadowOpacity: 0.16,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    buttonSecondary: {
      shadowOpacity: 0.04,
      shadowRadius: 5,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
    },
    buttonQuiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
    buttonDisabled: { opacity: 0.55, shadowOpacity: 0 },
    buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
    buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, maxWidth: '100%' },
    buttonText: { fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
    buttonQuietText: { textDecorationLine: 'underline' },
    notice: { borderWidth: 1, borderRadius: radii.control, padding: 15, gap: 5 },
    noticeWarning: { borderColor: colors.warning },
    noticeTitle: { fontSize: 14, fontWeight: '700' },
    noticeBody: { fontSize: 14, lineHeight: 21 },
    stateBlock: { alignItems: 'flex-start', paddingVertical: 21 },
    stateTitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
    body: { fontSize: 15, lineHeight: 23 },
    loaderDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderTopColor: 'transparent' },
  });
}
