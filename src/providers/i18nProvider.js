import polyglotI18nProvider from 'ra-i18n-polyglot';
import spanishMessages from '../i18n/es';
import englishMessages from '../i18n/en';

const i18nProvider = polyglotI18nProvider((locale) => (locale === 'es' ? spanishMessages : englishMessages),
    'es', { allowMissing: true });

export default i18nProvider;
