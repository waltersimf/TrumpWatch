import Constants from 'expo-constants';

/** GitHub Pages address of the website, which also serves the app's data. */
export const SITE_URL = String(Constants.expoConfig?.extra?.siteUrl ?? 'https://waltersimf.github.io/TrumpWatch').replace(/\/+$/, '');
