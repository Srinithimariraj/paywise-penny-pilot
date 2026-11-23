# Monthly category budgets
- [x] Add editable monthly category budgets with spending comparisons
- [x] Test budget calculations, monthly isolation and saved edits

# Transaction display follow-up
- [x] Review uploaded transaction details (five declined receipts)
- [x] Label transactions as Demo transfer; preserve amounts, references and declined outcomes (display-only default after skipped choice)
- [ ] Retry declined demo payments only after explicit go-ahead; no transfers authorized by the skipped choice

# Insights
- [x] Replace placeholder with sample-data monthly summaries, categories, merchants, and charts
- [x] Add rule-based insights, detail actions, loading and empty states
- [x] Test calculations and signed-in desktop/mobile interactions

# Scan & Pay
- [x] Camera and image QR decoding with lifecycle and errors
- [x] Validate UPI recipient and explicit confirmation with simulated PIN
- [x] Persist demo payments and synchronize balance/history
- [x] Test rules and complete browser flow

# Private demo accounts
- [x] Fictional phone + demo OTP login and logout
- [x] Profiles and transactions with owner/participant access and ₹10,000 initial balance
- [x] Replace mock wallet rows and connect transfers/scanned payments to account data
- [x] Verify two-account transfers, login, persistence, and privacy rules

# Safe Send Money
- [ ] Prior safe-send rebuild remains deferred; not part of the spending-assistant request
- [ ] Registered recipient validation and masked confirmation
- [ ] Verified demo PIN and pending payment OTP
- [ ] Receiver realtime acceptance/decline and atomic settlement
- [ ] Five-minute expiry, live countdown, and shared success states
- [ ] Test two-account flow, privacy, and payment rules

# Spending assistant and first-time recipients
- [x] Connect session-only Ask AI to authenticated transaction data with streaming answers
- [x] Warn before paying recipients without an earlier completed outgoing payment
- [x] Test spending calculations, recipient rules, and authenticated browser flows