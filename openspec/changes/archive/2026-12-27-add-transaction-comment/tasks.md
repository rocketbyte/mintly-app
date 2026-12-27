# Tasks — add-transaction-comment

## Implementation
- [ ] `components/TransactionActionsMenu.tsx`: add an `onChangeNote(id, note)` prop,
      a `'comment'` view, and an "Add comment"/"Edit comment" row (label depends on
      whether `note` is set). The comment view is a multiline `TextInput` pre-filled
      with the transaction's `note`, plus a Save action; show the back arrow for it.
- [ ] `app/(tabs)/transactions.tsx`: pass
      `onChangeNote={(id, note) => updateTx.mutate({ id, patch: { note } })}`.

## Already in place (no change needed)
- [x] Backend `note` field on the model + writable via `PATCH /transactions/:id`.
- [x] Client `Transaction.note` / `TransactionUpdate.note` types.
- [x] `useUpdateTransaction` optimistic `applyPatch` handles `note`.

## Verification
- [ ] Add a comment, reopen the menu → option reads "Edit comment" and the editor
      shows the saved text.
- [ ] Amend the comment and save → persists; clear and save → comment removed.
- [ ] Comment change is optimistic and rolls back on API failure.
