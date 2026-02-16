import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import es from './es.json';
import en from './en.json';

const resources = {
    es: { translation: es },
    en: { translation: en },
};

// Get device language (defaults to Spanish)
const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'es';
const supportedLanguages = ['es', 'en'];
const defaultLanguage = supportedLanguages.includes(deviceLanguage) ? deviceLanguage : 'es';

/**
 * i18next Configuration
 * 
 * Features:
 * - Spanish and English support
 * - Auto-detect device language
 * - Fallback to Spanish
 * 
 * Usage:
 * import { useTranslation } from 'react-i18next';
 * const { t } = useTranslation();
 * t('common.welcome')
 */
i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: defaultLanguage,
        fallbackLng: 'es',
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });

export default i18n;

/**
 * Change language programmatically
 */
export const changeLanguage = (lang: 'es' | 'en') => {
    i18n.changeLanguage(lang);
};
