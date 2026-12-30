import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Field, IconButton, ListRow, Loading, Notice, SkeletonRows, Text } from '@/components/primitives';
import { SwitchRow } from '@/components/primitives/Choice';
import { CARD_PADDING, space } from '@/constants/theme';
import { useTenant } from '@/hooks/use-me';
import { useUpdateTenant } from '@/hooks/use-tenant';
import { useInviteMember, useRemoveMember, useWalletMembers } from '@/hooks/use-wallets';
import { ApiError, errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { useTranslation } from '@/lib/i18n';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Who else can look at the wallet, and whether they see the budget. For its owner only. */
export function MembersCard() {
  const { t } = useTranslation();
  const members = useWalletMembers();
  const remove = useRemoveMember();
  const update = useUpdateTenant();
  const showBudget = useTenant().data?.showBudgetToMembers !== false;
  const failure = remove.error ?? update.error;

  return (
    <Card title={t('members.title')}>
      <Text size="label" tone="dim">
        {t('members.help')}
      </Text>
      <Invite />
      {failure && <Notice kind="bad" live>{errorMessage(failure, t)}</Notice>}
      {members.isError ? (
        <Notice
          kind="bad"
          title={t('members.loadError')}
          actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void members.refetch()} />}
        >
          {errorMessage(members.error, t)}
        </Notice>
      ) : !members.data ? (
        <Loading>
          <SkeletonRows count={2} />
        </Loading>
      ) : (
        <View style={styles.list}>
          {members.data.map((member, index) => {
            const name = member.displayName ?? member.email;
            return (
              <ListRow
                key={member.id}
                title={name}
                detail={member.displayName ? member.email : undefined}
                divided={index > 0}
                end={
                  <>
                    <Text size="label" tone="dim">
                      {t(`wallet.${member.role}`)}
                    </Text>
                    {member.role === 'member' && (
                      <IconButton
                        icon="trash"
                        tone="neg"
                        label={t('members.removeMember', { email: member.email })}
                        disabled={remove.isPending}
                        onPress={() =>
                          confirmDestructive(
                            `${t('members.removeTitle', { name })} ${t('members.removeDetail')}`,
                            t('members.remove'),
                            t('common.cancel'),
                            () => remove.mutate(member.id),
                          )
                        }
                      />
                    )}
                  </>
                }
              />
            );
          })}
        </View>
      )}
      {members.data?.some((member) => member.role === 'member') && (
        <SwitchRow
          title={t('members.showBudget')}
          detail={t('members.showBudgetSub')}
          value={update.isPending ? (update.variables.showBudgetToMembers ?? showBudget) : showBudget}
          onChange={(showBudgetToMembers) => update.mutate({ showBudgetToMembers })}
        />
      )}
    </Card>
  );
}

function Invite() {
  const { t } = useTranslation();
  const invite = useInviteMember();
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const submit = () => {
    const address = email.trim().toLowerCase();
    if (!EMAIL.test(address)) {
      setProblem(t('members.enterValidEmail'));
      return;
    }
    if (invite.isPending) return;
    setProblem(null);
    invite.mutate(address, {
      onSuccess: () => setEmail(''),
      onError: (error) =>
        setProblem(error instanceof ApiError && error.status === 404 ? t('members.noAccount') : errorMessage(error, t)),
    });
  };

  const invited = invite.data;
  return (
    <View style={styles.invite}>
      <Field
        label={t('members.memberEmail')}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setProblem(null);
        }}
        onSubmitEditing={submit}
        placeholder={t('members.invitePlaceholder')}
        error={problem}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button kind="secondary" icon="people" label={t('members.inviteMember')} onPress={submit} busy={invite.isPending} />
      {invited && !problem && <Notice kind="good" live>{t('members.canNowView', { name: invited.displayName ?? invited.email })}</Notice>}
    </View>
  );
}

const styles = StyleSheet.create({
  invite: { gap: space.sm },
  // The rows bring their own space at the sides.
  list: { marginHorizontal: -CARD_PADDING },
});
