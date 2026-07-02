import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';

import en from './locales/en.json';
import fr from './locales/fr.json';
import ar from './locales/ar.json';
import es from './locales/es.json';
import de from './locales/de.json';

const STORAGE_KEY = '@fitsphere_language';

const supported = ['en', 'fr', 'ar', 'es', 'de'];

async function initLanguage() {
  let lng: string | null = null;

  try {
    lng = await AsyncStorage.getItem(STORAGE_KEY);
  } catch {}

  if (!lng || !supported.includes(lng)) {
    const deviceLang = getLocales()[0]?.languageCode || 'en';
    lng = supported.includes(deviceLang) ? deviceLang : 'en';
  }

  return lng;
}

const init = async () => {
  const lng = await initLanguage();

  await i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
      es: { translation: es },
      de: { translation: de },
    },
    lng,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
};

void init();

function updateRTL(lng: string) {
  const isRTL = lng === 'ar';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }
}

I18nManager.allowRTL(true);

export async function changeLanguage(lng: string) {
  await i18n.changeLanguage(lng);
  updateRTL(lng);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, lng);
  } catch {}
}

export default i18n;
