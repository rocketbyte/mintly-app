import { i18n } from './index';
import { laterEn } from './messages/later.en';
import { laterEs } from './messages/later.es';

/** Only load this with `import()`: what a later page imports by name can end up in the scripts of the first page. */
i18n.store({ en: laterEn, es: laterEs });
