import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PosterRow } from '../../../components/posters';
import { colors } from '../../../components/theme';
import { Trailer } from '../../../components/trailer';
import { Status, T } from '../../../components/ui';
import { getDetails, getOtherRatings } from '../../../lib/api';
import { useApp } from '../../../lib/app-state';
import type { Details, MediaType } from '../../../lib/types';
import { useLoad } from '../../../lib/use-load';

function formatDate(date: string, lang: string) {
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
  } catch {
    return date;
  }
}

export default function TitleScreen() {
  const params = useLocalSearchParams<{ type: MediaType; id: string }>();
  const { t, lang, flip } = useApp();
  const type: MediaType = params.type === 'tv' ? 'tv' : 'movie';
  const { data, error, retry } = useLoad(`${lang}:${type}:${params.id}`, () => getDetails(type, Number(params.id), lang));

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable
        style={[styles.back, { alignSelf: flip ? 'flex-end' : 'flex-start' }]}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        accessibilityLabel={t('back')}
      >
        <Ionicons name={lang === 'ar' ? 'arrow-forward' : 'arrow-back'} size={24} color={colors.text} />
      </Pressable>
      {data ? <Content item={data} /> : <Status error={error} retry={retry} />}
    </SafeAreaView>
  );
}

function Content({ item }: { item: Details }) {
  const { t, lang, row, flip, isFavorite, toggleFavorite } = useApp();
  const ratings = useLoad(item.imdbId ?? '', () => getOtherRatings(item.imdbId));
  const allRatings = [
    ...(item.score ? [{ source: 'TMDB', value: `${item.score.toFixed(1)}/10` }] : []),
    ...(ratings.data ?? []),
  ];
  const favorite = isFavorite(item);
  const facts: [string, string][] = [
    [t('year'), item.date.slice(0, 4)],
    [t(item.type === 'tv' ? 'firstAired' : 'releaseDate'), formatDate(item.date, lang)],
    [t(item.type === 'tv' ? 'creator' : 'director'), item.makers.join(', ')],
    [t('genres'), item.genres.join(', ')],
    [t('duration'), item.runtime ? `${item.runtime} ${t('minutes')}` : ''],
    [t('seasons'), item.seasons ? String(item.seasons) : ''],
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {item.backdrop && <Image source={{ uri: item.backdrop }} style={styles.backdrop} />}

      <View style={[styles.top, { flexDirection: row }]}>
        {item.poster && <Image source={{ uri: item.poster }} style={styles.poster} />}
        <View style={styles.flex}>
          <T style={styles.name}>{item.name}</T>
          <Pressable
            style={[styles.favorite, { flexDirection: row, alignSelf: flip ? 'flex-end' : 'flex-start' }]}
            onPress={() => toggleFavorite(item)}
            accessibilityRole="button"
          >
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={18} color={colors.bg} />
            <Text style={styles.favoriteText}>{t(favorite ? 'removeFavorite' : 'addFavorite')}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.block}>
        <T style={styles.heading}>{t('ratings')}</T>
        <View style={[styles.ratings, { flexDirection: row }]}>
          {allRatings.length ? (
            allRatings.map((r) => (
              <View key={r.source} style={styles.rating}>
                <Text style={styles.ratingValue}>{r.value}</Text>
                <Text style={styles.ratingSource}>{r.source}</Text>
              </View>
            ))
          ) : (
            <T style={styles.muted}>{t('notRated')}</T>
          )}
        </View>
      </View>

      <View style={styles.block}>
        <T style={styles.heading}>{t('trailer')}</T>
        {item.trailerKey ? <Trailer videoId={item.trailerKey} /> : <T style={styles.muted}>{t('noTrailer')}</T>}
      </View>

      <View style={styles.block}>
        {facts.filter(([, value]) => value).map(([label, value]) => (
          <View key={label} style={[styles.fact, { flexDirection: row }]}>
            <T style={styles.factLabel}>{label}</T>
            <T style={styles.flex}>{value}</T>
          </View>
        ))}
      </View>

      {!!item.overview && (
        <View style={styles.block}>
          <T style={styles.heading}>{t('story')}</T>
          <T style={styles.story}>{item.overview}</T>
        </View>
      )}

      {!!item.cast.length && (
        <View style={styles.castBlock}>
          <T style={[styles.heading, { paddingHorizontal: 16 }]}>{t('cast')}</T>
          <FlatList
            horizontal
            inverted={flip}
            data={item.cast}
            keyExtractor={(p) => String(p.id)}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.castRow}
            renderItem={({ item: person }) => (
              <View style={styles.person}>
                {person.photo ? (
                  <Image source={{ uri: person.photo }} style={styles.face} />
                ) : (
                  <View style={[styles.face, styles.noFace]}>
                    <Ionicons name="person" size={28} color={colors.muted} />
                  </View>
                )}
                <Text numberOfLines={2} style={styles.personName}>{person.name}</Text>
                <Text numberOfLines={2} style={styles.role}>{person.role}</Text>
              </View>
            )}
          />
        </View>
      )}

      <PosterRow heading={t('similar')} titles={item.similar} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: { padding: 12 },
  flex: { flex: 1 },
  backdrop: { width: '100%', aspectRatio: 16 / 9 },
  top: { padding: 16, gap: 14 },
  poster: { width: 100, height: 150, borderRadius: 10 },
  name: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  favorite: { backgroundColor: colors.accent, gap: 6, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22 },
  favoriteText: { color: colors.bg, fontWeight: '700' },
  block: { paddingHorizontal: 16, marginBottom: 22 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  muted: { color: colors.muted },
  ratings: { flexWrap: 'wrap', gap: 10 },
  rating: { backgroundColor: colors.card, borderRadius: 10, padding: 12, alignItems: 'center', minWidth: 90 },
  ratingValue: { color: colors.accent, fontSize: 18, fontWeight: '800' },
  ratingSource: { color: colors.muted, fontSize: 12 },
  fact: { gap: 12, paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.card },
  factLabel: { width: 110, color: colors.muted },
  story: { lineHeight: 23 },
  castBlock: { marginBottom: 22 },
  castRow: { paddingHorizontal: 16, gap: 12 },
  person: { width: 84, alignItems: 'center' },
  face: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.card },
  noFace: { alignItems: 'center', justifyContent: 'center' },
  personName: { color: colors.text, fontSize: 12, textAlign: 'center', marginTop: 6, fontWeight: '600' },
  role: { color: colors.muted, fontSize: 11, textAlign: 'center' },
});
