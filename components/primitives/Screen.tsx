import type { ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRefreshControl } from '@/components/AppRefreshControl';
import { ADD_SPACE, AddAction, AddButton } from '@/components/navigation/AddButton';
import { PAGE_WIDTH, space, WIDE_PAGE_WIDTH } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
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
  /** With the button that adds something, where it stands at the top. */
  adds?: boolean;
}

/** The name of a page, the way back and what can be done to all of it. */
export function PageHeader({ title, parent, actions, adds }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      {parent && <IconButton icon="back" fill="card" label={t('common.back')} onPress={() => goBack(parent)} />}
      <Text size="page" weight="bold" heading={1} style={styles.title}>
        {title}
      </Text>
      {actions}
      {adds && <AddAction />}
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
  /** The button that adds something, and room for it under the content. */
  adds?: boolean;
  /** Two columns side by side where they fit. */
  wide?: boolean;
  /** Nothing in it can take the focus, so the page itself does: the keyboard can then scroll it. */
  readOnly?: boolean;
  /** To move to a block of the page. */
  scrollRef?: Ref<ScrollView>;
  /** Always in view under the content. */
  footer?: ReactNode;
  children: ReactNode;
}

/** The frame of every page: safe areas, header, width and scrolling. */
export function Screen({ header, title = '', parent, actions, fixed, adds, wide, readOnly, scrollRef, footer, children }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const refreshControl = useRefreshControl();
  const width = [styles.width, wide && styles.wide];
  const isRoomy = useBreakpoint().isDesktop && Platform.OS === 'web';
  return (
    <KeyboardAvoidingView
      role="main"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top + (isRoomy ? space.lg : 0) }]}
    >
      <View style={width}>{header ?? <PageHeader title={title} parent={parent} actions={actions} adds={adds} />}</View>
      <View style={styles.fixed}>
        {fixed ? (
          <View style={[width, styles.fixed]}>{children}</View>
        ) : (
          <ScrollView
            ref={scrollRef}
            refreshControl={refreshControl}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scroll}
            {...(readOnly && { tabIndex: 0 })}
          >
            <View style={[width, styles.content, isRoomy && styles.roomy, { paddingBottom: (adds ? ADD_SPACE : space.xxl) + (parent ? insets.bottom : 0) }]}>{children}</View>
          </ScrollView>
        )}
        {adds && <AddButton />}
      </View>
      {footer && <View style={[width, { paddingBottom: parent ? insets.bottom : 0 }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

/** Two columns of blocks on a desktop; elsewhere one, the wide one first. */
export function Columns({ wide, narrow }: { wide: ReactNode; narrow: ReactNode }) {
  const { isDesktop } = useBreakpoint();
  if (!isDesktop) {
    return (
      <>
        {wide}
        {narrow}
      </>
    );
  }
  return (
    <View style={styles.columns}>
      <View style={[styles.column, styles.wideColumn]}>{wide}</View>
      <View style={[styles.column, styles.narrowColumn]}>{narrow}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg },
  column: { minWidth: 0, gap: space.lg },
  wideColumn: { flex: 3 },
  narrowColumn: { flex: 2 },
  screen: { flex: 1 },
  width: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center' },
  wide: { maxWidth: WIDE_PAGE_WIDTH },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingRight: space.xs,
    paddingLeft: space.lg,
    paddingVertical: space.xs,
  },
  title: { flex: 1, minWidth: 0 },
  fixed: { flex: 1 },
  scroll: { flexGrow: 1 },
  // Room for the shadows and the focus of what is at the edges.
  roomy: { gap: space.lg },
  content: { gap: 14, paddingHorizontal: space.lg, paddingTop: space.xs },
});
