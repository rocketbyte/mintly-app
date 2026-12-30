import { useEffect, useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { Tile } from '@/components/CategoryBadge';
import { Button, Card, EmptyState, ErrorState, Field, IconButton, ListRow, Loading, Notice, Screen, Sheet, SkeletonRows, Text } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { useAgentKeys, useCreateAgentKey, useRemoveAgentKey } from '@/hooks/use-agent-keys';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletSettings } from '@/hooks/use-me';
import { useOpening } from '@/hooks/use-opening';
import { useToday } from '@/hooks/use-today';
import { errorMessage, isNotOffered } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { useTranslation } from '@/lib/i18n';
import { dayIn } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { AGENT_ADDRESS } from '@/services/agent-keys.service';
import { AGENT_KEY_DAYS, type AgentKey, type AgentKeyDays } from '@/types';

/** As many as the server keeps for each user. */
const MOST_KEYS = 5;

/** The keys that let an AI agent read this wallet, and how to connect one. */
export function AgentsScreen() {
  const { t } = useTranslation();
  const query = useAgentKeys();
  const remove = useRemoveAgentKey();
  const [isCreating, setCreating] = useState(false);
  const keys = query.data;
  const active = keys?.filter(({ expiresAt }) => Date.parse(expiresAt) > Date.now()).length ?? 0;

  if (isNotOffered(query.error)) {
    return (
      <Screen title={t('nav.agents')} parent="/settings">
        <EmptyState title={t('agents.notYet')}>{t('agents.notYetBody')}</EmptyState>
      </Screen>
    );
  }
  return (
    <Screen title={t('nav.agents')} parent="/settings">
      <Card>
        <Text>
          {t('agents.intro')} <Text weight="bold">{t('agents.readsOnly')}</Text> {t('agents.changesNothing')}
        </Text>
        <Copied name={t('agents.address')} text={AGENT_ADDRESS} />
      </Card>
      <Card title={t('agents.keys')}>
        {remove.isSuccess && (
          <Notice kind="good" live>
            {t('agents.removed', { name: remove.variables.name })}
          </Notice>
        )}
        {remove.isError && (
          <Notice kind="bad" live>
            {errorMessage(remove.error, t)}
          </Notice>
        )}
        {keys ? (
          keys.length > 0 ? (
            <View style={styles.rows}>
              {keys.map((key, index) => (
                <KeyRow
                  key={key.id}
                  agentKey={key}
                  divided={index > 0}
                  isRemoving={remove.isPending}
                  onRemove={() =>
                    confirmDestructive(t('agents.removeConfirm', { name: key.name }), t('agents.remove'), t('common.cancel'), () => remove.mutate(key))
                  }
                />
              ))}
            </View>
          ) : (
            <Text tone="dim">{t('agents.none')}</Text>
          )
        ) : query.isError ? (
          <ErrorState title={t('agents.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <Loading>
            <SkeletonRows count={2} />
          </Loading>
        )}
        {keys && (
          <Button
            kind="secondary"
            icon="plus"
            label={t('agents.create')}
            disabled={active >= MOST_KEYS}
            onPress={() => {
              remove.reset();
              setCreating(true);
            }}
            style={styles.create}
          />
        )}
        {active >= MOST_KEYS && (
          <Text size="label" tone="dim">
            {t('agents.most', { count: MOST_KEYS })}
          </Text>
        )}
      </Card>
      <Text size="label" tone="dim">
        {t('agents.shownOnce')}
      </Text>
      <CreateSheet isOpen={isCreating} onClose={() => setCreating(false)} />
    </Screen>
  );
}

function KeyRow({ agentKey, divided, isRemoving, onRemove }: { agentKey: AgentKey; divided: boolean; isRemoving: boolean; onRemove: () => void }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const dayLabel = useDayLabel();
  const today = useToday();
  const { timezone } = useWalletSettings();
  const { name, lastFour, lastUsedAt, expiresAt } = agentKey;
  const used = lastUsedAt && dayIn(timezone, lastUsedAt);
  const isExpired = Date.parse(expiresAt) <= Date.now();
  const detail = [
    `•••• ${lastFour}`,
    !used ? t('agents.unused') : used === today ? t('agents.usedToday') : t('agents.used', { date: dayLabel(used) }),
    t(isExpired ? 'agents.expired' : 'agents.expires', { date: dayLabel(dayIn(timezone, expiresAt)) }),
  ];
  return (
    <ListRow
      title={name}
      detail={detail.join(' · ')}
      start={<Tile icon="key" color={theme.ai} />}
      end={<IconButton icon="trash" tone="neg" label={t('agents.removeNamed', { name })} disabled={isRemoving} onPress={onRemove} />}
      divided={divided}
    />
  );
}

function CreateSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const opening = useOpening(isOpen);
  if (opening === 0) return null;
  return <CreateKey key={opening} isOpen={isOpen} onClose={onClose} />;
}

/** A name and how long it lasts, and then the key, this time only. */
function CreateKey({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const create = useCreateAgentKey();
  const [name, setName] = useState('');
  const [days, setDays] = useState<`${AgentKeyDays}`>('90');
  const [isTried, setTried] = useState(false);
  const key = create.data?.key;
  const close = () => {
    // The key is not kept anywhere.
    create.reset();
    onClose();
  };
  const submit = () => {
    setTried(true);
    if (name.trim()) create.mutate({ name: name.trim(), expiresInDays: Number(days) as AgentKeyDays });
  };

  return (
    <Sheet
      visible={isOpen}
      onClose={close}
      title={t(key ? 'agents.yourKey' : 'agents.create')}
      isUnsaved={isOpen && !key && name !== ''}
      footer={<Button label={t(key ? 'agents.done' : 'agents.create')} busy={create.isPending} onPress={key ? close : submit} style={styles.grow} />}
    >
      {key ? (
        <NewKey value={key} />
      ) : (
        <>
          {create.isError && (
            <Notice kind="bad" live title={t('agents.createError')}>
              {errorMessage(create.error, t)}
            </Notice>
          )}
          <Notice kind="neutral">{t('agents.before')}</Notice>
          <Field
            label={t('agents.name')}
            placeholder="Claude Code"
            maxLength={60}
            autoComplete="off"
            value={name}
            onChangeText={setName}
            error={isTried && !name.trim() ? t('agents.nameError') : undefined}
          />
          <View style={styles.lasts}>
            <Text size="label" weight="semibold" tone="dim">
              {t('agents.lasts')}
            </Text>
            <Segmented
              label={t('agents.lasts')}
              options={AGENT_KEY_DAYS.map((count) => ({ value: `${count}` as const, label: t('agents.days', { count }) }))}
              value={days}
              onChange={setDays}
            />
          </View>
        </>
      )}
    </Sheet>
  );
}

function NewKey({ value }: { value: string }) {
  const { t } = useTranslation();
  const command = `claude mcp add --transport http billete ${AGENT_ADDRESS} --header "Authorization: Bearer ${value}"`;
  return (
    <>
      <Notice kind="warning" live>
        {t('agents.onlyNow')}
      </Notice>
      <Copied name={t('agents.key')} text={value} />
      <Text weight="bold" heading={3}>
        {t('agents.steps')}
      </Text>
      <Text>{t('agents.step1')}</Text>
      <Copied name={t('agents.command')} text={command} />
      <Text>{t('agents.step2')}</Text>
      <Text size="label" tone="dim">
        {t('agents.others')}
      </Text>
    </>
  );
}

const COPIED_MS = 3000;

/** A text to take somewhere else, whole and with a button that copies it. */
function Copied({ name, text }: { name: string; text: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [state, setState] = useState<'copied' | 'failed' | null>(null);
  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      // The phone offers to copy it, among other things.
      if (Platform.OS !== 'web') return void (await Share.share({ message: text }));
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <View style={styles.copied}>
      <Text size="label" weight="semibold" tone="dim">
        {name}
      </Text>
      <View style={[styles.box, { backgroundColor: theme.field }]}>
        <Text size="label" weight="semibold" selectable style={styles.text}>
          {text}
        </Text>
        <IconButton icon={state === 'copied' ? 'check' : 'copy'} label={t('agents.copy', { name })} onPress={() => void copy()} />
      </View>
      <View role="status">
        {state && (
          <Text size="caption" tone={state === 'failed' ? 'neg' : 'dim'}>
            {t(state === 'failed' ? 'agents.copyFailed' : 'agents.copied')}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // The rows bring their own space at the sides.
  rows: { marginHorizontal: -CARD_PADDING, marginVertical: -space.xs },
  create: { alignSelf: 'stretch' },
  grow: { flex: 1 },
  lasts: { gap: space.xs },
  copied: { gap: space.xs },
  box: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: 14, paddingRight: space.xs, paddingVertical: space.xs, borderRadius: radius.control },
  text: { flex: 1, minWidth: 0, overflowWrap: 'anywhere' } as object,
});
