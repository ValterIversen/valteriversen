import {useLocale, useTranslations} from 'next-intl';
import {Link, routing} from '@/i18n/routing';

export default function LocaleSwitcher() {
  const t = useTranslations('LocaleSwitcher');
  const locale = useLocale();

  return routing.locales
    .filter((cur) => cur !== locale)
    .map((cur) => (
      <Link
        key={cur}
        className="idioma"
        href="/"
        hrefLang={cur}
        lang={cur}
        locale={cur}
        replace
        scroll={false}
      >
        {t('locale', {locale: cur})}
      </Link>
    ));
}
