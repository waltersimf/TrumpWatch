import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { ConnectionNotice, NewsItem } from './components';
import { filterNews } from './format';
import { t } from './i18n';
import { colors, contentStyle } from './theme';
import type { Dashboard } from './useDashboard';

export function NewsScreen({ dashboard }: { dashboard: Dashboard }) {
  const [query, setQuery] = useState('');
  const { snapshot, refreshing, refresh } = dashboard;
  const visible = useMemo(() => filterNews(snapshot?.news ?? [], query), [snapshot, query]);

  return (
    <View style={styles.screen}>
      <View style={styles.searchRow}>
        <TextInput
          accessibilityLabel={t.searchNews}
          autoCorrect={false}
          onChangeText={setQuery}
          placeholder={t.searchNews}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.search}
          value={query}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t.clearSearch} onPress={() => setQuery('')} style={styles.clear}>
            <Text style={styles.clearLabel}>×</Text>
          </Pressable>
        ) : null}
      </View>
      <FlatList
        contentContainerStyle={contentStyle}
        data={visible}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(article) => article.url}
        ListHeaderComponent={<ConnectionNotice dashboard={dashboard} />}
        ListEmptyComponent={
          dashboard.settled || query ? <Text style={styles.empty}>{query ? t.noMatches : t.noNews}</Text> : null
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} colors={[colors.blue]} progressBackgroundColor={colors.surface} />
        }
        renderItem={({ item }) => <NewsItem article={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  searchRow: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  search: {
    minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface,
    color: colors.text, fontSize: 16, paddingLeft: 16, paddingRight: 52,
  },
  clear: { position: 'absolute', right: 20, top: 16, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  clearLabel: { color: colors.secondary, fontSize: 24 },
  empty: { color: colors.secondary, fontSize: 16, lineHeight: 24, paddingTop: 32 },
});
