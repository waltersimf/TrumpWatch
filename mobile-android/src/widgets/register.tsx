import { Platform } from 'react-native';
import {
  registerWidgetTaskHandler,
  requestWidgetUpdate,
} from 'react-native-android-widget';
import {
  readCache,
  type DashboardSnapshot,
} from '../data/dashboard';
import { CountdownWidgetView, EconomyWidgetView } from './views';
import type { WidgetInfo } from 'react-native-android-widget';

async function renderWidgetByName(
  name: string,
  snapshot: DashboardSnapshot | null,
  widgetInfo?: WidgetInfo
) {
  if (name === 'EconomyWidget') {
    return <EconomyWidgetView snapshot={snapshot} widgetInfo={widgetInfo} />;
  }
  return <CountdownWidgetView widgetInfo={widgetInfo} />;
}

registerWidgetTaskHandler(async ({ widgetInfo, renderWidget }) => {
  const snapshot = await readCache();
  renderWidget(await renderWidgetByName(widgetInfo.widgetName, snapshot, widgetInfo));
});

export async function refreshHomeWidgets(snapshot: DashboardSnapshot) {
  if (Platform.OS !== 'android') return;

  await Promise.all([
    requestWidgetUpdate({
      widgetName: 'CountdownWidget',
      renderWidget: async (widgetInfo) => (
        <CountdownWidgetView widgetInfo={widgetInfo} />
      ),
    }),
    requestWidgetUpdate({
      widgetName: 'EconomyWidget',
      renderWidget: async (widgetInfo) => (
        <EconomyWidgetView snapshot={snapshot} widgetInfo={widgetInfo} />
      ),
    }),
  ]);
}
