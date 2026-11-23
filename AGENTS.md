<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Decode QR images and camera frames with jsQR; parse UPI as data only, never open payment links.
- Store account balances in authenticated profiles and transactions with owner/participant RLS; atomic database transfers keep balances and receipts consistent.
- Keep scanned recipient state in the shared demo-wallet provider; the un-nested confirmation route cannot start without a scanned recipient.
- Demo-only phone challenges use hashed, expiring, single-use codes and request-bound secrets; server-verified challenges mint managed auth sessions for fictional identities only.
- Never grant browser reads of PIN hashes or OTP columns, or direct updates of balances and transaction state; reserve mutations for validated database functions.
- Spending answers use authenticated RLS-scoped transaction reads, server-computed calendar totals in Asia/Kolkata, and gateway streaming; this prevents incoming or unsettled payments being counted as spending.
- Ask AI uses a single session-only UIMessage conversation and AI Elements primitives; complete prior turns are sent on each request and account changes clear the conversation.
- First-payment checks query completed outgoing recipient addresses through an authenticated server function before shared payment confirmation; failures block continuation rather than silently skip the warning.
- Insights uses an isolated, labeled sample ledger and pure monthly aggregation module; sample activity must never enter account balances, history, or assistant answers.
- Sample Insights budgets use account-and-month-keyed browser storage and a pure comparison module; keep them isolated from payments and allow zero and unset budgets as distinct states.
