import { useEffect } from 'react';
import { View } from 'react-native';
import { usePathname } from 'expo-router';
import { Icon } from '@/components/icons';
import { ListRow, Sheet, Text } from '@/components/primitives';
import { CARD_PADDING } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useMe } from '@/hooks/use-me';
import { useUpdateTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/api-error';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { askToSignOut } from '@/lib/unsaved';
import { useAppStore } from '@/store';
import { OTHER_PLACES } from './destinations';

/** On a phone, everything that the bottom bar has no place for. */
export function Menu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const pathname = usePathname();
  const me = useMe().data;
  const unread = useUnreadAlerts();
  const updateTheme = useUpdateTheme();
  const signOut = useAppStore((s) => s.signOut);

  // It closes once the other page is open: closing first would go back in the browser's history while the page opens.
  useEffect(() => {
    if (pathname !== '/') onClose();
  }, [pathname, onClose]);

  return (
    <Sheet visible={visible} onClose={onClose} title={t('nav.menu')}>
      {me && (
        <Text size="label" tone="dim">
          {me.email}
        </Text>
      )}
      {/* The rows bring their own space at the sides. */}
      <View style={{ marginHorizontal: -CARD_PADDING }}>
        {OTHER_PLACES.map(({ href, icon, label }, index) => (
          <ListRow
            key={label}
            title={label === 'nav.alerts' && unread > 0 ? t('nav.alertsUnread', { count: unread }) : t(label)}
            start={<Icon name={icon} tone="dim" />}
            href={href}
            divided={index > 0}
          />
        ))}
        <ListRow
          title={t(theme.dark ? 'nav.lightMode' : 'nav.darkMode')}
          detail={updateTheme.isError ? errorMessage(updateTheme.error, t) : undefined}
          start={<Icon name={theme.dark ? 'sun' : 'moon'} tone="dim" />}
          onPress={() => updateTheme.mutate(theme.dark ? 'light' : 'dark')}
          divided
        />
        <ListRow
          title={t('nav.signOut')}
          start={<Icon name="signOut" tone="dim" />}
          onPress={() => askToSignOut(t, signOut)}
          divided
        />
      </View>
    </Sheet>
  );
}
