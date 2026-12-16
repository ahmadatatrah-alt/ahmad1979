import { createElement } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useApp } from '../lib/app-state';
import { colors } from './theme';
import { T } from './ui';

export function Trailer({ videoId }: { videoId: string }) {
  const { t, lang } = useApp();
  const id = encodeURIComponent(videoId);
  return (
    <View>
      {createElement('iframe', {
        src: `https://www.youtube.com/embed/${id}?playsinline=1&rel=0&hl=${lang}`,
        title: t('trailer'),
        allow: 'encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { border: 0, width: '100%', aspectRatio: '16 / 9', borderRadius: 12 },
      })}
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${id}`)}>
        <T style={styles.link}>{t('openYoutube')}</T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({ link: { color: colors.accent, paddingVertical: 10 } });
