# Add a Gmail "Disconnect" control (stop email reading)

## Why

A user who linked their Gmail has no way, from the app, to **stop** MyWallet
from reading their email. The `gmail-linking` spec already promises an "Unlink"
action, but it was never implemented: the dashboard's `LinkGmailCard` hides the
moment an account is connected, leaving no connected-state UI, and the only
disconnect endpoint is admin-key gated.

Users need a clear, self-service way to sever the connection — for privacy,
when changing accounts, or to halt processing.

## What changes

- Add a self-service disconnect action in **settings** (the Plan screen), which
  is the recommended home for account/integration controls. It appears only when
  an account is actively linked and only for the wallet **owner** (a read-only
  member must never disconnect the owner's account).
- The action shows the connected email, a short explanation of what sync does,
  and a destructive "Disconnect" button guarded by a confirmation dialog.
- Disconnect calls the new self-service endpoint `DELETE /api/gmail/unlink/me`
  (server derives the user from the token). On success the cached Gmail status
  is invalidated, so the UI returns to the unconnected state and the dashboard's
  "Connect Gmail" card reappears.

## Impact

- Affected specs: `gmail-linking` (the "Unlink" requirement is updated to the
  settings-based, self-service `/me` endpoint).
- Affected code: `services/gmail.service.ts` (`unlinkMyGmail`), new
  `hooks/use-unlink-gmail.ts`, `app/(tabs)/budget.tsx` (Email-sync section);
  i18n catalogs.
- Cross-repo: consumes `DELETE /api/gmail/unlink/me` produced by mywallet
  change `add-self-service-gmail-unlink`.
