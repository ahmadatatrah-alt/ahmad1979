import { ActivityIndicator, Pressable, StyleSheet, Text, View, type TextProps } from 'react-native';
import { useApp } from '../lib/app-state';
import { colors } from './theme';

/** Text that follows the current language direction. */
export function T({ style, ...props }: TextProps) {
  const { align, lang } = useApp();
  return (
    <Text {...props} style={[styles.text, { textAlign: align, writingDirection: lang === 'ar' ? 'rtl' : 'ltr' }, style]} />
  );
}

export function Status({ error, retry, message }: { error?: boolean; retry?: () => void; message?: string }) {
  const { t } = useApp();
  return (
    <View style={styles.status}>
      {error || message ? (
        <T style={styles.message}>{message ?? t('error')}</T>
      ) : (
        <ActivityIndicator size="large" color={colors.accent} />
      )}
      {error && retry && (
        <Pressable style={styles.button} onPress={retry} accessibilityRole="button">
          <Text style={styles.buttonText}>{t('retry')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.text, fontSize: 15 },
  status: { flex: 1, minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  message: { textAlign: 'center', color: colors.muted },
  button: { backgroundColor: colors.accent, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  buttonText: { color: colors.bg, fontWeight: '700' },
});
