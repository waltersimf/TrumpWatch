export type Language = 'uk' | 'en';

const en = {
  tabOverview: 'Overview',
  tabNews: 'News',
  tabAbout: 'About',
  countdownTitle: 'Until January 20, 2029',
  hours: 'hours',
  minutes: 'min',
  seconds: 'sec',
  termServed: 'of the term served',
  economy: 'Economy',
  UNRATE: 'Unemployment',
  CPIAUCSL: 'Consumer price index',
  GDPC1: 'Real GDP',
  DGS10: '10-year Treasury yield',
  FEDERAL_DEBT: 'National debt',
  FEDERAL_OUTLAYS: 'Federal spending this fiscal year',
  POPULATION_ESTIMATE: 'U.S. population',
  government: 'Government data',
  trillion: 'trn',
  million: 'M',
  noData: 'No data yet',
  quote: 'Quote',
  source: 'Source',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  anotherQuote: 'Another quote',
  quoteLoading: 'Loading…',
  quoteUnavailable: 'No quote is available right now.',
  quoteNoOther: 'No other quote is available right now.',
  quoteFailed: 'Could not load a quote. Check your connection.',
  latestNews: 'Latest news',
  allNews: 'All news',
  searchNews: 'Search news',
  clearSearch: 'Clear search',
  noNews: 'No news yet.',
  noMatches: 'Nothing matches your search.',
  aiSummary: 'AI summary',
  opensBrowser: 'Opens in the browser',
  reportLink: 'Report link',
  reportTitle: 'Report this link?',
  reportBody: 'We will save the report and check the link.',
  cancel: 'Cancel',
  send: 'Send',
  reportSent: 'Report sent. Thank you!',
  reportFailed: 'Could not send the report. Try again later.',
  openFailed: 'Could not open the link.',
  offline: 'No connection to the server. Showing data saved on',
  loadFailed: 'Could not load data. Check your connection and try again.',
  retry: 'Retry',
  loading: 'Loading data',
  aboutIntro:
    'TrumpWatch counts down to the end of the current U.S. presidential term and collects economic data and news in one place.',
  independentTitle: 'Independent app',
  independentBody:
    'TrumpWatch is not affiliated with, endorsed by, or acting on behalf of the U.S. government, Donald Trump, or any political organization.',
  sourcesTitle: 'Data sources',
  fredBody:
    'Economic data and population. This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis.',
  treasuryBody: 'National debt and federal spending.',
  registerBody: 'Executive orders, proclamations and other documents signed by the president.',
  newsBody: 'News and analysis. Articles belong to their publishers and open on their sites.',
  quotesBody: 'An archive of quotes. The source does not provide dates or context.',
  privacyTitle: 'Privacy',
  privacyBody: 'The app has no accounts, ads or analytics. Downloaded data stays on your device.',
  privacyLink: 'Privacy policy',
  version: 'Version',
};

export type Strings = typeof en;

const uk: Strings = {
  tabOverview: 'Огляд',
  tabNews: 'Новини',
  tabAbout: 'Інфо',
  countdownTitle: 'До 20 січня 2029 року',
  hours: 'год',
  minutes: 'хв',
  seconds: 'с',
  termServed: 'терміну минуло',
  economy: 'Економіка',
  UNRATE: 'Безробіття',
  CPIAUCSL: 'Індекс споживчих цін',
  GDPC1: 'Реальний ВВП',
  DGS10: 'Дохідність 10-річних облігацій',
  FEDERAL_DEBT: 'Державний борг',
  FEDERAL_OUTLAYS: 'Видатки з початку фінансового року',
  POPULATION_ESTIMATE: 'Населення США',
  government: 'Державні дані',
  trillion: 'трлн',
  million: 'млн',
  noData: 'Даних ще немає',
  quote: 'Цитата',
  source: 'Джерело',
  copy: 'Копіювати',
  copied: 'Скопійовано',
  copyFailed: 'Не вдалося скопіювати',
  anotherQuote: 'Інша цитата',
  quoteLoading: 'Завантаження…',
  quoteUnavailable: 'Зараз немає доступної цитати.',
  quoteNoOther: 'Іншої цитати зараз немає.',
  quoteFailed: 'Не вдалося завантажити цитату. Перевірте з’єднання.',
  latestNews: 'Останні новини',
  allNews: 'Усі новини',
  searchNews: 'Пошук новин',
  clearSearch: 'Очистити пошук',
  noNews: 'Новин ще немає.',
  noMatches: 'За вашим запитом нічого не знайдено.',
  aiSummary: 'Підсумок від ШІ',
  opensBrowser: 'Відкриється у браузері',
  reportLink: 'Поскаржитися на посилання',
  reportTitle: 'Повідомити про це посилання?',
  reportBody: 'Ми збережемо повідомлення й перевіримо посилання.',
  cancel: 'Скасувати',
  send: 'Надіслати',
  reportSent: 'Надіслано. Дякуємо!',
  reportFailed: 'Не вдалося надіслати. Спробуйте пізніше.',
  openFailed: 'Не вдалося відкрити посилання.',
  offline: 'Немає зв’язку із сервером. Показано дані, збережені',
  loadFailed: 'Не вдалося завантажити дані. Перевірте з’єднання та спробуйте ще раз.',
  retry: 'Спробувати ще раз',
  loading: 'Завантаження даних',
  aboutIntro:
    'TrumpWatch веде відлік до кінця поточного президентського терміну у США та збирає економічні показники й новини в одному місці.',
  independentTitle: 'Незалежний застосунок',
  independentBody:
    'TrumpWatch не пов’язаний з урядом США, Дональдом Трампом чи політичними організаціями, не схвалений ними й не діє від їхнього імені.',
  sourcesTitle: 'Джерела даних',
  fredBody:
    'Економічні показники й населення. Застосунок використовує FRED® API, але не схвалений і не сертифікований Федеральним резервним банком Сент-Луїса.',
  treasuryBody: 'Державний борг і федеральні видатки.',
  registerBody: 'Укази, прокламації та інші документи, підписані президентом.',
  newsBody: 'Новини й аналітика. Статті належать видавцям і відкриваються на їхніх сайтах.',
  quotesBody: 'Архів цитат. Джерело не надає їхніх дат і контексту.',
  privacyTitle: 'Приватність',
  privacyBody: 'У застосунку немає акаунтів, реклами й аналітики. Завантажені дані зберігаються на вашому пристрої.',
  privacyLink: 'Політика приватності',
  version: 'Версія',
};

export function languageFor(locale: string | undefined): Language {
  return locale?.toLowerCase().split(/[-_]/)[0] === 'uk' ? 'uk' : 'en';
}

export const language = languageFor(Intl.DateTimeFormat().resolvedOptions().locale);
export const strings: Record<Language, Strings> = { uk, en };
export const t = strings[language];

export function daysLabel(days: number, lang: Language = language): string {
  if (lang === 'en') return days === 1 ? 'day' : 'days';
  const lastTwo = days % 100;
  const last = days % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return 'днів';
  if (last === 1) return 'день';
  return last >= 2 && last <= 4 ? 'дні' : 'днів';
}
