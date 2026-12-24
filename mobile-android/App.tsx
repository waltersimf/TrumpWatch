import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { registerDashboardBackgroundRefresh } from './src/background/task';
import { AboutScreen } from './src/ui/AboutScreen';
import { t } from './src/ui/i18n';
import { NewsScreen } from './src/ui/NewsScreen';
import { OverviewScreen } from './src/ui/OverviewScreen';
import { colors } from './src/ui/theme';
import { useDashboard } from './src/ui/useDashboard';

const TABS = [
  { key: 'overview', label: t.tabOverview },
  { key: 'news', label: t.tabNews },
  { key: 'about', label: t.tabAbout },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function App() {
  const [tab, setTab] = useState<TabKey>('overview');
  const dashboard = useDashboard();

  useEffect(() => {
    void registerDashboardBackgroundRefresh().catch((error) => {
      console.warn('[Widgets] Background refresh registration failed', error);
    });
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'overview') return false;
      setTab('overview');
      return true;
    });
    return () => subscription.remove();
  }, [tab]);

  return (
    <SafeAreaProvider style={styles.app}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.app}>
        <View style={styles.app}>
          {tab === 'overview' ? <OverviewScreen dashboard={dashboard} onShowNews={() => setTab('news')} /> : null}
          {tab === 'news' ? <NewsScreen dashboard={dashboard} /> : null}
          {tab === 'about' ? <AboutScreen /> : null}
        </View>
        <View accessibilityRole="tablist" style={styles.tabs}>
          {TABS.map(({ key, label }) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              onPress={() => setTab(key)}
              style={[styles.tab, tab === key && styles.tabSelected]}
            >
              <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={[styles.tabLabel, tab === key && styles.tabLabelSelected]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.line },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderTopWidth: 2, borderTopColor: 'transparent' },
  tabSelected: { borderTopColor: colors.red },
  tabLabel: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  tabLabelSelected: { color: colors.text },
});
