import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PosterGrid, PosterRow } from '../components/posters';
import { colors } from '../components/theme';
import { Status, T } from '../components/ui';
import { TMDB_KEY, getHome, getSimilar, search } from '../lib/api';
import { useApp } from '../lib/app-state';
import { keyOf, rankRecommendations } from '../lib/recommend';
import { useLoad } from '../lib/use-load';
import { useToday } from '../lib/use-today';

const tabs = [
  { id: 'home', icon: 'home' },
  { id: 'search', icon: 'search' },
  { id: 'forYou', icon: 'sparkles' },
  { id: 'favorites', icon: 'heart' },
] as const;

export default function Main() {
  const { t, row, lang, toggleLang } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('home');

  return (
    <SafeAreaView style={styles.screen}>
      <View style={[styles.header, { flexDirection: row }]}>
        <Text style={styles.logo}>{t('appName')}</Text>
        <Pressable style={styles.lang} onPress={toggleLang} accessibilityRole="button">
          <Text style={styles.langText}>{lang === 'en' ? 'العربية' : 'English'}</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        {!TMDB_KEY ? (
          <Status message={t('setup')} />
        ) : tab === 'home' ? (
          <Home />
        ) : tab === 'search' ? (
          <Search />
        ) : tab === 'forYou' ? (
          <ForYou />
        ) : (
          <Favorites />
        )}
      </View>

      <View style={[styles.tabs, { flexDirection: row }]}>
        {tabs.map(({ id, icon }) => {
          const color = tab === id ? colors.accent : colors.muted;
          return (
            <Pressable
              key={id}
              style={styles.tab}
              onPress={() => setTab(id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === id }}
            >
              <Ionicons name={tab === id ? icon : `${icon}-outline`} size={22} color={color} />
              <Text style={[styles.tabText, { color }]}>{t(id)}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function Home() {
  const { t, lang } = useApp();
  const day = useToday();
  const { data, error, retry } = useLoad(`${lang}:${day}`, () => getHome(lang));
  if (!data) return <Status error={error} retry={retry} />;
  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: 8 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={retry} tintColor={colors.accent} />}
    >
      {data.map((section) => (
        <PosterRow key={section.id} heading={t(section.id)} titles={section.titles} />
      ))}
      <T style={styles.credit}>{t('credit')}</T>
    </ScrollView>
  );
}

function Search() {
  const { t, lang, align } = useApp();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  // Wait until the user pauses typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(timer);
  }, [text]);

  const { data, error, retry } = useLoad(`${lang}:${query}`, () =>
    query ? search(query, lang) : Promise.resolve([]),
  );

  return (
    <View style={styles.body}>
      <TextInput
        style={[styles.input, { textAlign: align }]}
        value={text}
        onChangeText={setText}
        placeholder={t('searchHint')}
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        returnKeyType="search"
      />
      {!data ? (
        <Status error={error} retry={retry} />
      ) : query && !data.length ? (
        <Status message={t('noResults')} />
      ) : (
        <PosterGrid titles={data} />
      )}
    </View>
  );
}

function ForYou() {
  const { t, lang, favorites } = useApp();
  const day = useToday();
  const seeds = favorites.slice(0, 10);
  const { data, error, retry } = useLoad(`${lang}:${day}:${favorites.map(keyOf).join()}`, async () => {
    const lists = await Promise.all(seeds.map((f) => getSimilar(f, lang)));
    return rankRecommendations(lists, favorites);
  });
  if (!favorites.length) return <Status message={t('needFavorites')} />;
  if (!data) return <Status error={error} retry={retry} />;
  return data.length ? <PosterGrid titles={data} /> : <Status message={t('noResults')} />;
}

function Favorites() {
  const { t, favorites } = useApp();
  return favorites.length ? <PosterGrid titles={favorites} /> : <Status message={t('noFavorites')} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  logo: { color: colors.accent, fontSize: 24, fontWeight: '800' },
  lang: { borderWidth: 1, borderColor: colors.muted, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  langText: { color: colors.text },
  body: { flex: 1 },
  tabs: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.card, paddingTop: 8, paddingBottom: 4 },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  tabText: { fontSize: 11 },
  input: { backgroundColor: colors.card, color: colors.text, marginHorizontal: 16, borderRadius: 12, padding: 14, fontSize: 16 },
  credit: { color: colors.muted, fontSize: 11, textAlign: 'center', padding: 16 },
});
