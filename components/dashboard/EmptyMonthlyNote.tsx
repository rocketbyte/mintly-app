import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useBalance } from '@/hooks/use-balance';
import { useTranslation } from '@/lib/i18n';
import { getCurrentMonthPeriod } from '@/lib/period';

/**
 * Why there is no monthly note yet. The note is about the current month, so this
 * looks at that month's transactions whatever period the dashboard shows.
 */
export function EmptyMonthlyNote({ style }: { style: StyleProp<TextStyle> }) {
  const { t } = useTranslation();
  const { data, error } = useBalance(getCurrentMonthPeriod());

  let message: string;
  if (data) message = t(data.count > 0 ? 'dashboard.noteOvernight' : 'dashboard.noteEmpty');
  else if (error) message = t('dashboard.noteError', { error: error.message });
  else message = t('dashboard.noteLoading');

  return <Text style={style}>{message}</Text>;
}
