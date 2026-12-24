import type { ReactNode } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { reportBrokenLink } from '../data/dashboard';
import type { NewsArticle } from '../data/transform';
import { formatDateTime } from './format';
import { t } from './i18n';
import { colors } from './theme';
import type { Dashboard } from './useDashboard';

export function openLink(url: string) {
  void Linking.openURL(url).catch(() => Alert.alert(t.openFailed));
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.sectionTitle}>{children}</Text>;
}

export function Button({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

/** Tells the reader when the numbers are saved ones, or missing altogether. */
export function ConnectionNotice({ dashboard }: { dashboard: Dashboard }) {
  const { snapshot, failed, refresh, refreshing } = dashboard;
  const offline = snapshot?.source === 'cache' && dashboard.settled;
  if (!offline && !failed) return null;
  return (
    <View accessibilityLiveRegion="polite" style={styles.notice}>
      <Text style={styles.noticeText}>
        {snapshot ? `${t.offline} ${formatDateTime(snapshot.updatedAt)}.` : t.loadFailed}
      </Text>
      <Button label={t.retry} disabled={refreshing} onPress={() => void refresh()} />
    </View>
  );
}

function confirmReport(article: NewsArticle) {
  Alert.alert(t.reportTitle, t.reportBody, [
    { text: t.cancel, style: 'cancel' },
    {
      text: t.send,
      onPress: () => {
        void reportBrokenLink(article).then(
          () => Alert.alert(t.reportSent),
          () => Alert.alert(t.reportFailed)
        );
      },
    },
  ]);
}

export function NewsItem({ article, compact = false }: { article: NewsArticle; compact?: boolean }) {
  const text = article.summary ?? article.description;
  return (
    <View style={styles.newsItem}>
      <Pressable
        accessibilityRole="link"
        accessibilityHint={t.opensBrowser}
        onPress={() => openLink(article.url)}
        style={({ pressed }) => [styles.newsLink, pressed && styles.dimmed]}
      >
        <Text style={styles.newsMeta}>
          <Text style={styles.newsSource}>{article.source}</Text>
          {article.publishedAt ? `  ${formatDateTime(article.publishedAt)}` : ''}
        </Text>
        <Text style={styles.newsTitle}>{article.title}</Text>
        {!compact && text ? (
          <Text style={styles.newsText}>
            {article.summary ? <Text style={styles.newsSummaryLabel}>{t.aiSummary}: </Text> : null}
            {text}
          </Text>
        ) : null}
      </Pressable>
      {compact ? null : (
        <Pressable
          accessibilityRole="button"
          onPress={() => confirmReport(article)}
          style={({ pressed }) => [styles.report, pressed && styles.dimmed]}
        >
          <Text style={styles.reportLabel}>{t.reportLink}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 36, marginBottom: 12 },
  button: {
    minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18,
    borderRadius: 10, borderWidth: 1, borderColor: colors.line,
  },
  buttonLabel: { color: colors.blue, fontSize: 15, fontWeight: '600' },
  dimmed: { opacity: 0.55 },
  notice: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, gap: 12, marginTop: 16 },
  noticeText: { color: colors.warning, fontSize: 15, lineHeight: 22 },
  newsItem: { borderBottomWidth: 1, borderBottomColor: colors.line },
  newsLink: { paddingVertical: 16, gap: 6 },
  newsMeta: { color: colors.muted, fontSize: 13 },
  newsSource: { color: colors.red, fontWeight: '600' },
  newsTitle: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '600' },
  newsText: { color: colors.secondary, fontSize: 15, lineHeight: 22 },
  newsSummaryLabel: { color: colors.blue, fontWeight: '600' },
  report: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  reportLabel: { color: colors.muted, fontSize: 13 },
});
