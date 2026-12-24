import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { buildLiveCountdown, type MetricCard } from '../data/transform';
import { Button, ConnectionNotice, NewsItem, SectionTitle } from './components';
import { formatMetric, formatPercent, formatPeriod } from './format';
import { daysLabel, t } from './i18n';
import { colors, contentStyle } from './theme';
import type { Dashboard } from './useDashboard';

function Countdown() {
  const [countdown, setCountdown] = useState(() => buildLiveCountdown());

  useEffect(() => {
    const timer = setInterval(() => setCountdown(buildLiveCountdown()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { days, hours, minutes, seconds, progress } = countdown;
  const parts = [[hours, t.hours], [minutes, t.minutes], [seconds, t.seconds]] as const;

  return (
    <View style={styles.countdown}>
      <Text accessibilityRole="header" style={styles.countdownTitle}>{t.countdownTitle}</Text>
      <View accessible accessibilityLabel={`${days} ${daysLabel(days)}, ${hours} ${t.hours}, ${minutes} ${t.minutes}`}>
        <View style={styles.daysRow}>
          <Text maxFontSizeMultiplier={1.2} style={styles.days}>{days}</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.daysLabel}>{daysLabel(days)}</Text>
        </View>
        <View style={styles.timeRow}>
          {parts.map(([value, label]) => (
            <Text key={label} maxFontSizeMultiplier={1.3} style={styles.time}>
              {String(value).padStart(2, '0')}
              <Text style={styles.timeLabel}> {label}</Text>
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.caption}>{formatPercent(progress)} {t.termServed}</Text>
    </View>
  );
}

const METRIC_LABELS: Record<string, string> = {
  UNRATE: t.UNRATE, CPIAUCSL: t.CPIAUCSL, GDPC1: t.GDPC1, DGS10: t.DGS10,
  FEDERAL_DEBT: t.FEDERAL_DEBT, FEDERAL_OUTLAYS: t.FEDERAL_OUTLAYS, POPULATION_ESTIMATE: t.POPULATION_ESTIMATE,
};

function MetricRow({ metric }: { metric: MetricCard }) {
  const value = formatMetric(metric);
  return (
    <View accessible style={styles.metricRow}>
      <View style={styles.metricText}>
        <Text style={styles.metricLabel}>{METRIC_LABELS[metric.key] ?? metric.label}</Text>
        <Text style={styles.caption}>{value ? formatPeriod(metric) : t.noData}</Text>
      </View>
      <Text style={styles.metricValue}>{value ?? '—'}</Text>
    </View>
  );
}

function QuoteSection({ dashboard }: { dashboard: Dashboard }) {
  const { quote, quoteState, nextQuote } = dashboard;
  const [copyLabel, setCopyLabel] = useState(t.copy);
  const loading = quoteState === 'loading';

  useEffect(() => setCopyLabel(t.copy), [quote]);

  const copy = async () => {
    if (!quote) return;
    const copied = await Clipboard.setStringAsync(quote.quoteText).catch(() => false);
    setCopyLabel(copied ? t.copied : t.copyFailed);
  };

  return (
    <View>
      <SectionTitle>{t.quote}</SectionTitle>
      {quote ? (
        <>
          <Text style={styles.quote}>“{quote.quoteText}”</Text>
          {quote.source ? <Text style={styles.caption}>{t.source}: {quote.source}</Text> : null}
        </>
      ) : (
        <Text style={styles.body}>{t.quoteUnavailable}</Text>
      )}
      {quoteState === 'noOther' || quoteState === 'failed' ? (
        <Text accessibilityLiveRegion="polite" style={styles.quoteNotice}>
          {quoteState === 'noOther' ? t.quoteNoOther : t.quoteFailed}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {quote ? <Button label={copyLabel} onPress={() => void copy()} /> : null}
        <Button label={loading ? t.quoteLoading : t.anotherQuote} disabled={loading} onPress={() => void nextQuote()} />
      </View>
    </View>
  );
}

export function OverviewScreen({ dashboard, onShowNews }: { dashboard: Dashboard; onShowNews: () => void }) {
  const { snapshot, news, refreshing, refresh, failed } = dashboard;
  return (
    <ScrollView
      contentContainerStyle={contentStyle}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} colors={[colors.blue]} progressBackgroundColor={colors.surface} />
      }
    >
      <Countdown />
      <ConnectionNotice dashboard={dashboard} />
      {snapshot ? (
        <>
          <SectionTitle>{t.economy}</SectionTitle>
          {snapshot.metrics.map((metric) => <MetricRow key={metric.key} metric={metric} />)}
          {snapshot.governmentMetrics.length ? (
            <>
              <SectionTitle>{t.government}</SectionTitle>
              {snapshot.governmentMetrics.map((metric) => (
                <MetricRow key={metric.key} metric={{ ...metric, label: metric.name }} />
              ))}
            </>
          ) : null}
          <QuoteSection dashboard={dashboard} />
          <SectionTitle>{t.latestNews}</SectionTitle>
          {news.length ? news.slice(0, 3).map((article) => <NewsItem key={article.id} article={article} compact />) : (
            <Text style={styles.body}>{t.noNews}</Text>
          )}
          {news.length > 3 ? <View style={styles.actions}><Button label={t.allNews} onPress={onShowNews} /></View> : null}
        </>
      ) : failed ? null : (
        <ActivityIndicator accessibilityLabel={t.loading} color={colors.blue} size="large" style={styles.spinner} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  countdown: { paddingTop: 24 },
  countdownTitle: { color: colors.secondary, fontSize: 17 },
  daysRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  days: { color: colors.text, fontSize: 104, lineHeight: 120, fontWeight: '800', letterSpacing: -4, fontVariant: ['tabular-nums'] },
  daysLabel: { color: colors.red, fontSize: 28, fontWeight: '700' },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20 },
  time: { color: colors.text, fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  timeLabel: { color: colors.muted, fontSize: 15, fontWeight: '400' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.line, marginTop: 20, marginBottom: 8, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.redDeep },
  caption: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  metricRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  metricText: { flex: 1 },
  metricLabel: { color: colors.text, fontSize: 16, lineHeight: 22 },
  metricValue: { color: colors.text, fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  body: { color: colors.secondary, fontSize: 16, lineHeight: 24 },
  quote: { color: colors.text, fontSize: 20, lineHeight: 30, marginBottom: 8 },
  quoteNotice: { color: colors.warning, fontSize: 14, lineHeight: 20, marginTop: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  spinner: { marginTop: 48 },
});
