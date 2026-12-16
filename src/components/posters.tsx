import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from '../lib/app-state';
import { keyOf } from '../lib/recommend';
import type { Title } from '../lib/types';
import { colors } from './theme';
import { T } from './ui';

export function PosterCard({ title, width }: { title: Title; width: number }) {
  const { t } = useApp();
  return (
    <Pressable
      style={{ width }}
      accessibilityRole="button"
      accessibilityLabel={title.name}
      onPress={() => router.push({ pathname: '/title/[type]/[id]', params: { type: title.type, id: String(title.id) } })}
    >
      {title.poster ? (
        <Image source={{ uri: title.poster }} style={[styles.poster, { height: width * 1.5 }]} />
      ) : (
        <View style={[styles.poster, styles.empty, { height: width * 1.5 }]}>
          <Ionicons name="film-outline" size={32} color={colors.muted} />
        </View>
      )}
      <T numberOfLines={1} style={styles.name}>{title.name}</T>
      <T style={styles.meta}>
        {[t(title.type), title.date.slice(0, 4), title.score ? `★ ${title.score.toFixed(1)}` : '']
          .filter(Boolean)
          .join(' · ')}
      </T>
    </Pressable>
  );
}

export function PosterRow({ heading, titles }: { heading: string; titles: Title[] }) {
  const { flip } = useApp();
  if (!titles.length) return null;
  return (
    <View style={styles.section}>
      <T style={styles.heading}>{heading}</T>
      {/* "inverted" makes the list start from the right for Arabic */}
      <FlatList
        horizontal
        inverted={flip}
        data={titles}
        keyExtractor={keyOf}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        renderItem={({ item }) => <PosterCard title={item} width={128} />}
      />
    </View>
  );
}

export function PosterGrid({ titles }: { titles: Title[] }) {
  const { row } = useApp();
  const { width } = useWindowDimensions();
  const columns = Math.max(3, Math.floor(width / 160));
  const card = (width - 16 * 2 - 12 * (columns - 1)) / columns;
  return (
    <FlatList
      key={columns}
      data={titles}
      numColumns={columns}
      keyExtractor={keyOf}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.grid}
      columnWrapperStyle={{ flexDirection: row, gap: 12 }}
      renderItem={({ item }) => <PosterCard title={item} width={card} />}
    />
  );
}

const styles = StyleSheet.create({
  poster: { width: '100%', borderRadius: 10, backgroundColor: colors.card },
  empty: { alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 6, fontSize: 13, fontWeight: '600' },
  meta: { fontSize: 12, color: colors.muted },
  section: { marginBottom: 22 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 10, paddingHorizontal: 16 },
  row: { paddingHorizontal: 16, gap: 12 },
  grid: { padding: 16, gap: 16 },
});
