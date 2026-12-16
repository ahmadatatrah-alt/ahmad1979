import Constants from 'expo-constants';
import { Linking, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { useApp } from '../lib/app-state';
import { colors } from './theme';
import { T } from './ui';

// YouTube requires apps to identify themselves with their app id as the Referer,
// otherwise the player shows "Error 153".
const appId = Constants.expoConfig?.android?.package ?? 'com.cinemaguide.app';
const referer = `https://${appId.toLowerCase()}`;

export function Trailer({ videoId }: { videoId: string }) {
  const { t, lang } = useApp();
  const { width } = useWindowDimensions();
  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#000;height:100%}iframe{border:0;width:100%;height:100%}</style></head><body>
<iframe src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?playsinline=1&rel=0&hl=${lang}&origin=${referer}"
 referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</body></html>`;
  return (
    <View>
      <View style={[styles.player, { height: ((width - 32) * 9) / 16 }]}>
        <WebView
          source={{ html, baseUrl: referer }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          style={styles.web}
        />
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`)}
      >
        <T style={styles.link}>{t('openYoutube')}</T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  player: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
  web: { flex: 1, backgroundColor: '#000' },
  link: { color: colors.accent, paddingVertical: 10 },
});
