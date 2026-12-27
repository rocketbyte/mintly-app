# Tasks — Gmail disconnect button

## 1. Service + hook
- [x] 1.1 `services/gmail.service.ts`: add `unlinkMyGmail()` → `DELETE /gmail/unlink/me`.
- [x] 1.2 New `hooks/use-unlink-gmail.ts`: mutation that invalidates `gmailKeys.all`
      on success.

## 2. UI (settings)
- [x] 2.1 In `app/(tabs)/budget.tsx`, add an Email-sync section: owner-only
      (`!isReadOnly`) and only when `gmailStatus.isActive`.
- [x] 2.2 Show connected email + help text + destructive "Disconnect" button.
- [x] 2.3 Confirm before disconnecting; show pending/error states.

## 3. i18n
- [x] 3.1 Add `plan.emailSync`, `connectedEmail`, `emailSyncHelp`, `disconnect`,
      `disconnectConfirm`, `disconnectError` to `en.ts` and `es.ts`.

## 4. Verify
- [x] 4.1 `npx tsc --noEmit` passes.
- [x] 4.2 `openspec validate add-gmail-disconnect-button` passes.
