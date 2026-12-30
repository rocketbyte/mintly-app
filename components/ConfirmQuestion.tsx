import { useState } from 'react';
import { Button, Sheet } from '@/components/primitives';
import { useAppStore } from '@/store';

/** The question that comes before something that cannot be undone. */
export function ConfirmQuestion() {
  const asked = useAppStore((s) => s.confirmation);
  const set = useAppStore((s) => s.setConfirmation);
  // What it said stays while it fades.
  const [last, setLast] = useState(asked);
  if (asked && asked !== last) setLast(asked);
  if (!last) return null;
  const close = () => set(null);
  return (
    <Sheet
      isQuestion
      visible={asked !== null}
      onClose={close}
      title={last.message}
      footer={
        <>
          <Button kind="secondary" label={last.cancelLabel} onPress={close} style={styles.cancel} />
          <Button
            kind="dangerNow"
            label={last.confirmLabel}
            onPress={() => {
              close();
              last.onConfirm();
            }}
            style={styles.confirm}
          />
        </>
      }
    >
      {null}
    </Sheet>
  );
}

const styles = { cancel: { flexGrow: 1, minHeight: 50 }, confirm: { flexGrow: 1 } } as const;
