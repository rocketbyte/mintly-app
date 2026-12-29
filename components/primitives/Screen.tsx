import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRefreshControl } from '@/components/AppRefreshControl';
import { PAGE_WIDTH, space } from '@/constants/theme';
import { goBack } from '@/lib/navigation';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { IconButton } from './Button';
import { Text } from './Text';

interface PageHeaderProps {
  title: string;
  /** Where Back leads without an earlier page. Pages of the bottom bar have none. */
  parent?: Href;
  actions?: ReactNode;
}

/** The name of a page, the way back and what can be done to all of it. */
export function PageHeader({ title, parent, actions }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={[styles.header, !parent && styles.withoutBack]}>
      {parent && <IconButton icon="back" label={t('common.back')} onPress={() => goBack(parent)} />}
      <Text size="title" weight="bold" heading={1} style={styles.title}>
        {title}
      </Text>
      {actions}
    </View>
  );
}

interface ScreenProps {
  /** Replaces the page header. */
  header?: ReactNode;
  title?: string;
  parent?: Href;
  actions?: ReactNode;
  /** The content scrolls by itself, as a list does. */
  fixed?: boolean;
  /** Always in view under the content. */
  footer?: ReactNode;
  children: ReactNode;
}

/** The frame of every page: safe areas, header, width and scrolling. */
export function Screen({ header, title = '', parent, actions, fixed, footer, children }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const refreshControl = useRefreshControl();
  return (
    <KeyboardAvoidingView
      role="main"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}
    >
      <View style={styles.width}>{header ?? <PageHeader title={title} parent={parent} actions={actions} />}</View>
      {fixed ? (
        <View style={[styles.width, styles.fixed]}>{children}</View>
      ) : (
        <ScrollView refreshControl={refreshControl} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={[styles.width, styles.content, { paddingBottom: space.xxl + (parent ? insets.bottom : 0) }]}>{children}</View>
        </ScrollView>
      )}
      {footer && <View style={[styles.width, { paddingBottom: parent ? insets.bottom : 0 }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  width: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 56,
    paddingHorizontal: space.xs,
    paddingVertical: space.xs,
  },
  withoutBack: { paddingLeft: space.lg },
  title: { flex: 1, minWidth: 0 },
  fixed: { flex: 1 },
  scroll: { flexGrow: 1 },
  content: { gap: space.lg, paddingHorizontal: space.lg, paddingTop: space.xs },
});
