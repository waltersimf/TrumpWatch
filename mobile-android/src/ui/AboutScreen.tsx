import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PRODUCTION_BASE_URL } from '../config/production';
import { openLink, SectionTitle } from './components';
import { t } from './i18n';
import { colors, contentStyle } from './theme';

const SOURCES = [
  { name: 'FRED, Federal Reserve Bank of St. Louis', url: 'https://fred.stlouisfed.org/', body: t.fredBody },
  { name: 'U.S. Treasury Fiscal Data', url: 'https://fiscaldata.treasury.gov/', body: t.treasuryBody },
  { name: 'Federal Register', url: 'https://www.federalregister.gov/presidential-documents', body: t.registerBody },
  { name: 'The Conversation', url: 'https://theconversation.com/us', body: t.newsBody },
  { name: 'ProPublica', url: 'https://www.propublica.org/', body: t.newsBody },
  { name: 'KFF Health News', url: 'https://kffhealthnews.org/', body: t.newsBody },
  { name: 'What Does Trump Think', url: 'https://whatdoestrumpthink.com/', body: t.quotesBody },
];

const PRIVACY_POLICY_URL = `${PRODUCTION_BASE_URL}/privacy.html`;

export function AboutScreen() {
  return (
    <ScrollView contentContainerStyle={contentStyle}>
      <Text accessibilityRole="header" style={styles.title}>TrumpWatch</Text>
      <Text style={styles.body}>{t.aboutIntro}</Text>
      <SectionTitle>{t.independentTitle}</SectionTitle>
      <Text style={styles.body}>{t.independentBody}</Text>
      <SectionTitle>{t.sourcesTitle}</SectionTitle>
      {SOURCES.map((source) => (
        <View key={source.url} style={styles.source}>
          <Pressable accessibilityRole="link" accessibilityHint={t.opensBrowser} onPress={() => openLink(source.url)} style={styles.link}>
            <Text style={styles.linkLabel}>{source.name}</Text>
          </Pressable>
          <Text style={styles.body}>{source.body}</Text>
        </View>
      ))}
      <SectionTitle>{t.privacyTitle}</SectionTitle>
      <Text style={styles.body}>{t.privacyBody}</Text>
      <Pressable accessibilityRole="link" accessibilityHint={t.opensBrowser} onPress={() => openLink(PRIVACY_POLICY_URL)} style={styles.link}>
        <Text style={styles.linkLabel}>{t.privacyLink}</Text>
      </Pressable>
      <Text style={styles.version}>{t.version} {Constants.expoConfig?.version}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  body: { color: colors.secondary, fontSize: 16, lineHeight: 24 },
  source: { marginBottom: 16 },
  link: { minHeight: 48, justifyContent: 'center' },
  linkLabel: { color: colors.blue, fontSize: 16, fontWeight: '600' },
  version: { color: colors.muted, fontSize: 13, marginTop: 24 },
});
