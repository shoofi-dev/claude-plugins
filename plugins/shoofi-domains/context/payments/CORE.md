---
domain: payments
last-verified: shoofi-server@fix/no-stored-cvv (#817) / 2026-12-11 (Known status CVV: readers map, charges not proven without CVV, payload + log findings); shoofi-server@fix/credit-card-save-ownership (#813) / 2026-12-11 (no new ZCredit card while hyp_enabled: save + validate-card refused; Who may pay with what: the save path refuses a foreign token and a client HYP card; Known status: ZCredit proof options); shoofi-server@fix/order-payment-ownership / 2026-12-11 (Who may pay with what: card / wallet-session ownership at create, repoint, twin capture and twin digital place; Known status: save-path and client-status gaps); shoofi-server@fix/free-delivery-coupon-headline / 2026-12-10 (public coupon page: labelledFreeDelivery); shoofi-server@fix/HIGH-RISK-hyp-connect-retry / 2026-11-29 (invariant 15: retry an HYP call only before the TLS handshake; Known status: DO egress IPs failing TLS to HYP); shoofi-server@fix/HIGH-RISK-percentage-coupon-store-billing / 2026-11-22 (Who a coupon applies to → stores: resolveCartStores, typed store-scoped codes now apply, twin legs); shoofi-server@fix/j5-token-hold-release / 2026-11-20 (invariant 13: a J5 hold HYP refuses to release — getToken retry on 920, hourly retry, expired after the hold window, money summary carries the held amount, HQ check hold-release-refused; Known status: plaintext CVV also sat on orders + orderFlowEvents until 2026-08-13, scripts/scrub-stored-cvv.js); shoofi-server@fix/coupon-draft-customer-area / 2026-11-17 (Who a coupon applies to: supportedCities = the store's pickup zone, supportedAreas = the customer's route); shoofi-server@feat/kopa-phase5 407a0533 / 2026-11-12 (Kopa till money: payments / refunds need an open till session, ref §6b); shoofi-server@feat/kopa-phase1 (phase 4d, uncommitted) / 2026-11-12 (Kopa till money section — bookkeeping only; ref §6b); shoofi-server@fix/invoice-retry-twin-aware / 2026-11-06 (invariant 10 — documents fixed at capture, twin-aware retry, `invoicesHeld`; ref §6 addRefund removed); shoofi-server@fix/remove-twin-mixed-vat-guard / 2026-11-02 (invariant 9 — twin mixed VAT pairs allowed, accounting only on the store doc); shoofi-server@feat/coupon-detail-link / 2026-10-30 (public coupon page); shoofi-server@fed9fee3 (feat/coupon-fixed-delivery-price) / 2026-10-26
scope: shoofi-server + shoofi-app (customer checkout)
reference: ./reference.md   # provider details, flows, data model, client payment UI
---

# Payments — CORE (always read)

**Money IN:** taking money from the customer at checkout — ZCredit/HYP charges, card
tokenization, Apple/Google Pay, customer refunds, the per-order receipt, payment-method config.

> Most of this domain is CLAUDE.md **do-not-touch**. Default mode: *investigate and propose*.
> Edit freely only in the safe zone below; everything else is a **draft PR flagged HIGH-RISK**.
> **Never print, log, or commit a secret, token, or card value.**

## ⚠️ ACTIVE MIGRATION: ZCredit → HYP
Card processing is being moved from ZCredit to HYP. In any card work: **prefer the HYP path**,
do **not** invest in expanding ZCredit-specific flows, and **never add new CVV storage** — the
plaintext CVV on stored cards goes away as ZCredit is retired (see Known status).

## Scope
**Yours:** `routes/payments.js`, `routes/payments/validate-card.js`, `routes/creditCard.js`,
`routes/hyp-pay.js` (HYP charge/tokenize), `routes/payment-methods.js`, `utils/hyp-pay.js`,
`utils/invoice-mail.js` (per-order receipt), and the payment functions inside `routes/order.js`
(`processCreditCardPayment`, `processHypTokenPayment`, `finalizeApplePayOrder`,
`updateCCPayment`). Client: the payment UI in `shoofi-app`.
**Not yours:** settlement/reports/store invoices/MASAV = **`accountant`**; order lifecycle =
`orders`. `lib/payments/calc.js` lives with accountant.

## Where you may act
- **Safe zone (normal PR):** `routes/payment-methods.js` (method resolution) and
  investigation/diagnosis anywhere.
- **Draft-PR HIGH-RISK:** any charge / token / session / customer-refund code.
- **Off-limits without sign-off:** `routes/payments.js`, `routes/creditCard.js`,
  `lib/payments/`, `routes/order.js`, `routes/hyp*.js`, `utils/hyp.js`, `utils/invoice-provider.js`.

## Invariants — never weaken
1. **Credentials are CENTRAL, not per-store.** ZCredit + HYP-Pay creds all come from
   `shoofi.store {id:1}.credentials` — one platform terminal charges for every store.
   Per-store creds exist only for **invoicing identity** (`store.hyp.*`). Never log values.
2. **Single-capture:** Apple Pay finalize is an atomic `findOneAndUpdate({status:"0"})`, so the
   verify endpoint and the ZCredit callback can't double-charge. Twin = one combined capture.
3. **Amount-mismatch backstop:** charged total vs `order.total` drift ≥ 0.01 → FRAUD_REVIEW
   (twin exempt). **Keep it.**
4. **Session terms-guard:** repointing a pending order onto a session with a different total is
   refused (the stale order is cancelled).
5. **Client-trusts-totals:** the server charges `orderDoc.total` from the client body — it does
   **NOT** recompute the cart in the charge path. The only checks are the mismatch backstop and
   the zero-total→CASH downgrade. **Never weaken this without explicit sign-off.**
   ONE coupon type is the exception at order CREATION (not in the charge path): a
   `delivery_price` coupon's discount is recomputed server-side before the charge, because it
   grows with the client-posted fee. See "Coupons between quote and charge" below.
6. **Coins/coupons settle only AFTER payment success**; failures log CRITICAL for manual
   reconciliation — never roll back an irreversible capture.
7. **Order dedup lock** (Redis `SET NX` + fallback + recent-order window) prevents double charges.
8. **There are TWO charge implementations, and a fix to one does not reach the other.**
   `routes/order.js` charges single orders; `services/twin-order/twin-payment-service.js`
   (`captureCombined`) charges twin orders. `POST /api/twin-order/pay` never enters
   `routes/order.js` — twin child orders are inserted straight into each store DB — so every
   guard in the single-order charge path is *structurally unreachable* from the twin path.
   Not theoretical: the saved-HYP-card provider routing added at `routes/order.js:2758` on
   2026-07-29 left the twin path untouched, and every twin order paid with a saved HYP card
   failed with `"תאריך תוקף לא במבנה תקין ,expirationDate"` until the same lookup was ported
   into `twin-payment-service.js`. **When you change charge routing, provider selection or a
   charge guard, apply it in both places — or say in the PR why the twin path doesn't need it.**
9. **The per-order customer document follows the STORE's VAT status.** A store that is
   עוסק פטור (`accounting.bankAccount.businessType === 'exempt'`) charges no VAT, so its
   sale may not be documented with any. The flag is read with `isVatExempt`
   (`utils/vat.js`). It lives ONLY on the per-tenant `store {id:1}` doc: the admin UI writes
   it there and the settlement reports read it there. The `shoofi.stores` registry carries no
   `accounting` at all since 2026-11-02 (stale copies on 27 registry docs were unset by hand).
   `isVatExempt` still takes several docs and the invoice paths still pass the registry doc
   too, which is harmless. **Never make an exempt lookup able to fail a charge** — it swallows
   its errors and falls back to "not exempt", which errs toward a visible, correctable VAT
   document rather than an under-declared one.
   **A twin group MAY pair an exempt store with a regular one.** With manual invoicing
   (invariant 10) each store's document follows its OWN status (`planTwinInvoices` in
   `services/payments/order-invoices.js`), so a mixed pair is documented correctly. Neither
   eligibility (`twin-eligibility.js`) nor `/place` / `/digital-place-pending` checks VAT
   status. The guard that used to (`rejectMixedVatPair`, 2026-08-10) was removed on
   2026-11-02 by decision of the owner: it read `accounting` off the registry, so it never
   fired, and 76 mixed groups (48 of them since 2026-08-10) were placed without a problem.
   ⚠️ Only the gateway fallback is still wrong for a mixed pair: when manual invoicing is
   off for the PRIMARY store (`MANUAL_INVOICES_KILL`, the global flag off, or the primary's
   `isManualInvoicesEnabled: false`), `twin-payment-service.js` prints ONE combined
   document under the PRIMARY's VAT status. Turning manual invoicing off re-opens that
   case, and nothing blocks the pairing any more.
10. **Invoicing is MANUAL and split per revenue owner — behind a flag.**
   Historically each gateway issued the document itself during the charge (HYP
   `SendHesh`/`EZ.*`, ZCredit `ZCreditInvoiceReceipt`), giving one document per charge for
   the whole amount. With `invoiceConfig.manualInvoicesEnabled` on
   (`services/payments/invoice-config.js`: env kill → global → per-store, all three must
   allow it), the charge carries **no** invoice parameters and
   `services/payments/order-invoices.js` issues the documents afterwards through EZcount
   `createDoc` (`utils/hyp.createCustomerInvoice`), one per revenue owner:
   | | delivery | no delivery |
   |---|---|---|
   | regular order | 2 (store + delivery) | 1 (store) |
   | twin order | 3 (store + store + delivery) | 2 (store + store) |
   Split is `total − shippingPrice` per store, `shippingPrice` for delivery, and the twin
   combination fee rides on the delivery document. **Shoofi issues every one of them** —
   `createInvoiceOnBehalf` needs a store connected to HYP and none are — so the real seller
   is named as free text. Store documents follow invariant 9; the DELIVERY document is
   Shoofi's own revenue and always carries VAT.
   ⚠️ **The documents MUST sum to the amount charged** (`reconcileToCharge`). A customer
   adding up their documents and getting a different number than their card statement is
   the failure this whole module is shaped around; the planners are total-driven for that
   reason, never item-driven.
   ⚠️ Under the OLD path both gateways read line prices as **VAT-INCLUSIVE**, so zeroing
   VAT drops the VAT line without changing the total. Do not "correct" that into adding VAT
   on top.
   ⚠️ The document is issued at **capture**, never at authorization — a J5 hold is not a
   sale — and never fails the order: failures land on `order.invoices[]` and are retried by
   `utils/crons/invoice-retry-cron.js`, which is deliberately **not** gated on the flag so
   a rollback cannot strand a customer who paid while it was on.
   ⚠️ **The documents are FIXED AT CAPTURE.** Capture plans them once and records every one
   on `order.invoices[]` (failed ones too, with their `amount`). A retry re-issues only a
   recorded, not-`issued` document at the amount capture planned — never re-plans from
   post-capture totals, never re-issues an `issued` one, never originates an unrecorded one.
   **A TWIN leg never reaches `planSingleOrderInvoices`:** `issueInvoicesForOrder` routes any
   `order.twinGroup.groupId` to `retryTwinOrderInvoices`, which loads the group + both legs,
   rebuilds the capture-time figures (`twinAtCapture`: a keep-secondary degrade's
   `degrade.shippingTransferred` is taken back off the secondary, as `undoDegrade` does; the
   charge is `computeCombinedTotal`, checked against a ZCredit `payload.TransactionSum` when
   one exists), re-plans the GROUP with `planTwinInvoices`, and issues only this leg's
   failed documents. The delivery document — shipping + combination fee — lives on the
   primary only. If anything cannot be proven (group/peer missing, a recorded amount the
   re-plan does not reproduce, a record the twin plan does not have — e.g. a delivery doc on
   the secondary — or an unrecorded doc on this leg) it issues nothing and sets
   `order.invoicesHeld {reason, detail, groupId, at}`; the cron's query skips held orders
   until a person clears the field. Before 2026-11-06 the cron used the single planner on
   twins: a primary retry dropped the fee from the delivery doc and a degraded secondary
   retry issued a second delivery doc (prod had 0 such retries pending when fixed).
   ⚠️ The customer document carries **`ua_uuid`** — Shoofi's EZcount user holds several
   businesses and this says which one issues it. `CUSTOMER_DOC_UA_UUID` in `amazonconfigs
   {app:"hyp"}` overrides the constant in `utils/hyp.js`; an **empty string there stops the
   field being sent**, which is the only rollback (there is no cancel path for per-order
   customer documents). **The settlement builders must never inherit it** — `createInvoice`
   shares the same `DISTRIBUTOR_API_KEY`, and `createInvoiceOnBehalf` issues with the
   store's own key where Shoofi's sub-account has no meaning. The three builders hand-list
   their keys and never spread `params`; keep it that way rather than adding a generic
   pass-through. Note `createInvoice` accepts a `storeUaUuid` that four call sites pass and
   it has **never sent** — a dead parameter, not evidence the field already flows.
   Reach: wallet orders always (unconditionally manual), card orders only where the flag is
   on — a gateway-issued document cannot take a `ua_uuid`, and `EZ.*` is an undocumented
   pass-through that can reject the whole charge, so do not try `EZ.ua_uuid`.
11. **Only admin-dashboard users may call the per-order invoice queue routes, and only
   owners may write to the queue.** `/api/admin/invoices/{pending,retry,process-all,webhook}`
   (`routes/admin.js`) drive the `utils/invoice-mail.js` Gmail-fetch queue. No client, cron,
   bridge or server self-call reaches them, so customer, partner and driver tokens get 403.
   - `GET pending` (a count): `auth.required` + `checkAdminRole(DASHBOARD_ROLES)`
     (`invoiceQueueAdmins`).
   - `POST retry`, `process-all`, `webhook`: `auth.required` +
     `checkAdminRole(INVOICE_QUEUE_WRITE_ROLES)`, which is `["master", "admin"]`
     (`invoiceQueueWriters`). They run Gmail searches and public-read Spaces uploads, so
     viewer, accountant and the other dashboard roles get 403. They never worked before, so
     the narrower list took nothing away from anyone.
   - The webhook also keeps its body `INVOICE_WEBHOOK_SECRET` check. No provider calls it.
   - **Only a numeric docId may reach the Gmail fetch** (`isFetchableInvoiceDocId`):
     retry and webhook answer 400 otherwise, and process-all skips (`skippedNonNumericDocId`).
     HYP orders under manual invoicing carry `docId: "EZ"` (2,894 stuck at `pending` in prod,
     2026-08-10..09-22). Their documents are in `invoices[]`, not Gmail. A fetch for `"EZ"`
     would search `subject:EZ`, publish an arbitrary customer's mail at the public key
     `invoices/doc-EZ.pdf` and mark one arbitrary order completed.
   - **"Does this order have a receipt?" is answered by `invoices[]`, never by
     `ccPaymentRefData.invoiceStatus`.** A real document is an entry with
     `status: "issued"` (`INVOICE_STATUS.ISSUED` in `services/payments/order-invoices.js`)
     and a `docNumber`/`docUuid`/`pdfLink`; a `failed` entry is a pending retry. Any reader
     that projects orders must include `invoices`. The HQ money audit's `receipt-missing`
     check (`hasIssuedDocument`, `services/hq/money-audit/checks-money-in.js`) false-flagged
     all 2,894 of those orders until it did.
   ⚠️ **Never put lib/auth `restrict` on a JSON route.** Sessions are off in `app.js`, so it
   throws inside an async middleware and the request **hangs with no response**. Until
   2026-10-30 that is what `pending`, `retry` and `process-all` did.
12. **A cancel's `cancelMoneyDecision` is `keep` | `refund` | `undecided`, and an undecided
   settled charge is FLAGGED, never refunded** (shoofi-server `fix/twin-cancel-safety`,
   2026-11-06; full rules in orders CORE invariant 27). `undecided` is stamped on a cancel that
   arrived with no decision on an order with money at stake (it used to read `refund`). For a
   single order charged outright (no `paymentAuth`), the order route writes the same flag
   fields as `refundOrderPayment` with **`paymentAuth.refundRequiredReason:
   "cancel_no_decision"`** and `refundRequiredAmount = order.total`; `order-authorization.js`
   is unchanged — a J5 hold is still released by `releaseOrderAuthorization` (a captured one
   flagged `captured_before_cancel`), and `refundOrderPayment` still runs only on an explicit
   `refund`. Twin legs get no per-order flag (`refund_twin_order_manual` stays the explicit-refund
   answer). A cancel is settled once: a second cancel records `cancelSettlementSkipped` instead.
   Readers: admin `charge-state.ts` (badge), HQ money audit (`cancelled-not-refunded`,
   `uncancel-leftovers`).
   **Since 2026-11-07 every cancel is also recorded in the charge's money ledger** (orders CORE
   invariant 28, `services/money/*`): `refunded + compensated + owed ≤ captured` is enforced on
   every write. What touches money-in code: (a) `applyCaptureSuccess` (twin) records
   `group.capturedAmount` = `computeCombinedTotal` + a ledger `capture` entry, best-effort after
   the capture; (b) **HYP twin partial refunds** (`attemptHypTwinRefund` → `utils/hyp-pay`
   `refundTransaction`, `zikoyAPI`) run only with `twinOrderConfig.hypAutoRefund` (default
   **false**): a `refund_unknown` slot is written BEFORE the call, the amount is capped by the
   ledger, one attempt per decision, never retried, and a thrown call stays in doubt for
   `POST /api/money/resolve-unknown`. HYP's sandbox (2026-11-06, test masof 0010332520) approved
   an over-refund (₪6 on ₪3) and every duplicate, so these guards are the only ones. (c) **ZCredit
   is never refunded automatically** — `degradeAutoRefund` is no longer read and
   `refundPartial` is not called; finance records portal refunds with
   `POST /api/money/record-refund`, which on a single order also clears
   `paymentAuth.refundRequired` once nothing is owed and adds `paymentAuth.refundedAmount`.
   (d) `createCancelCompensation` takes `scope: "twin"` + an explicit `amount` + `decisionKey`
   (idempotent: a compensation row with that `cancelDecisionKey` is reused) — one Shoofi-funded
   `COMP-<primary originalOrderId>[-n]` per twin decision; per-side calls still refuse twins.
   Invoices are untouched.
13. **A J5 hold HYP refuses to release is never captured, never credited — and is not
   forgotten either** (shoofi-server `fix/j5-token-hold-release`, 2026-11-20).
   - **What it is:** a cancelled order whose `CancelTrans` was refused →
     `paymentAuth.status: "release_failed"` + `refundRequired`/`refundError`. The customer was
     NOT charged; the amount stays blocked on the card until the bank drops it. **Never credit
     it in the HYP portal** — that pays out money that never came in.
   - **The pattern (prod, Aug → 2026-11-20):** every saved-card hold (`HYP_TOKEN`,
     `Token=True`) was refused with **CCode 920** (21/21), every Apple/Google Pay hold released
     (57/57), same terminal, minutes after the hold. HYP documents 920 as "can't be cancelled —
     already transmitted or doesn't exist". **Unexplained by HYP** — ask them before changing
     the call.
   - **`attemptHoldRelease`** (`services/payments/order-authorization.js`): on a 920 for a
     hold with no `walletType` it calls `getToken(transId)` (the one step the wallet path takes
     after its hold) and `CancelTrans` once more. A hypothesis, harmless either way. Every try
     is pushed to **`paymentAuth.releaseAttempts[]`** `{at, variant: cancel|getToken|
     cancel_after_getToken|retry_error, ccode, errMsg, success}` — HYP's own answer, for the
     conversation with HYP. `scripts/hyp-j5-spike.js --run --token` reproduces a token hold on
     the TEST terminal (the original spike only ever held a raw card number).
   - **`retryHoldRelease`**, run by the hourly capture sweep (`order-capture-cron.js`
     `retryRefusedReleases`, count-first per store): up to `MAX_RELEASE_RETRIES` (3) more tries
     (`paymentAuth.releaseRetries`, `lastReleaseRetryAt`, claimed before the call). Success →
     `cancelled`, `refundRequired: false`, `releasedOnRetry`, `refundRequiredResolution:
     "released_on_retry"`. Past **`expiresAt + HOLD_LAPSE_GRACE_HOURS` (48)** → **`expired`**,
     `expiredAt`, `refundRequired: false`, `refundRequiredResolution: "hold_lapsed"` — this is
     the only writer of `AUTH_STATUS.EXPIRED`. Both rewrite `moneySummary`. Every write is
     conditional on the status still being `release_failed`; nothing here captures or refunds.
   - **Admin:** `moneySummary` for `release_failed` carries `heldAmount` = the authorized
     amount (it was 0 — the chip said "₪0"); `expired` (uncaptured) reads `released`. The chip:
     «הלקוח לא חויב · ₪N עדיין תפוסים בכרטיס, הבנק משחרר תוך כמה ימים · לא לזכות ידנית».
     `scripts/resummarize-refused-holds.js` (dry-run default) rewrites old summaries.
   - **HQ money audit:** `hold-release-refused` (mismatch) lists what still stands;
     `refund-anomaly` no longer counts a CancelTrans refusal as a failed refund.

15. **An HYP call is retried ONLY when its TLS handshake never completed** (shoofi-server
   `utils/hyp-http.js` `hypRequest`, `fix/HIGH-RISK-hyp-connect-retry`, 2026-11-29). Every HTTP
   call to `pay.hyp.co.il` goes through it: charge, J5 authorize, J4 capture, cancel, refund,
   APISign, VERIFY, getToken, getInvoiceUrl. Only `hyp-test-soft` is left out.
   - **Proof:** each attempt runs through its own `HypConnectAgent`, a fresh `tls.connect` that
     records `secureConnect`. Before the handshake a TLS client cannot send application data,
     so `opened && !secured` with no HTTP response means HYP received nothing, and a retry
     cannot charge twice.
   - **Limits:** at most 2 retries (3 attempts), 5 s per handshake, jitter between attempts,
     all inside the caller's old timeout (30 s).
   - **Never retried:** anything after the handshake. A response timeout, a reset after
     connect, a 500, a CCode decline all behave as before. **Never widen this to "retry on
     timeout"**: after the handshake HYP may have charged.
   - **The error when every attempt fails:** `HYP not reached, no TLS connection (n
     attempts): …`, in the same `{error, status:"error"}` shape. This message is proof the
     customer was NOT charged on that attempt. Any other network error still may have been.
   - **Logs:** `[HYP] connect retry n/2 for <action> <orderId>: <reason>`, and `connectFailures`
     on `[HYP] <action> result`.

## Who may pay with what — payment-reference ownership
shoofi-server `services/payments/payment-ownership.js` (`fix/order-payment-ownership`,
2026-12-11). The order body names the instrument: a saved-card `paymentData.ccToken`, a ZCredit
web-checkout `order.sessionId` / `applePayIntentId`, or an HYP hosted-page `order.hypSessionId`.
Until this change the server charged or attached whatever was posted, so a customer holding
someone else's token or session id could pay with it. **The caller is `req.auth.id`**, never a
body field. An `imp` token carries the impersonated customer's own id, so support passes.
shoofi-server#804 applies the same rule to the order's `customerId`.
- **Saved card:** charged only if `shoofi.creditCards` holds `{ccToken, customerId: caller}`
  (`checkSavedCardOwnership`). This **fails closed**: nothing is charged yet, so a lookup error
  costs a retry. It does not filter on `isActive`, because a card removed in another session is
  still the caller's. A non-string token is refused, since it would be a query operator.
- **Wallet session:** refused only when the stored session names **someone else**
  (`checkWalletSessionOwnership`). No record, or a lookup error, passes as before: the app saves
  the session best-effort, and the money may already have moved. Only the customer is compared.
  Amount and store drift on the caller's own session stay with invariants 3 and 4, because
  refusing them would leave the caller's own charge without an order.
- **Where it runs:**
  - `/api/order/create`: before the dedup lock, the insert and every charge.
  - `update-apple-pay-order-session`: the new session (403 `session_not_owned`, nothing touched).
  - Twin `captureCombined` (invariant 8): owner = `group.customerId`, which both callers already
    bind to the caller. A refusal leaves the group untouched and retryable.
  - Twin `digital-place-pending`: before the group exists.
- **Refusal:** 400 `{code: "PAYMENT_METHOD_NOT_OWNED", paymentStatus: "failed"}` with no
  `paymentError`, so the app shows its own translated order-error dialog. Twin `/pay` returns
  its usual retryable 402. **Never a 401**, which opens the app's sign-out dialog.
- **Prod check (90 days to 2026-12-11):**
  - 9,773 of 9,773 single-store card orders used a token saved under the order's customer;
    602 of those cards have since been removed.
  - 306 of 306 ZCredit Apple Pay orders had their session saved under the same customer.
  - `hypPaySessions` has never held a document.
- **The rule is only as strong as the save path.** `POST /api/credit-cards`
  (shoofi-server#813, 2026-12-11) refuses a client-posted provider other than ZCREDIT (400
  `CARD_PROVIDER_NOT_ALLOWED`, HYP cards are saved only by the server tokenize flow) and a
  token already saved under ANOTHER customer, active or removed (409 `CARD_TOKEN_NOT_OWNED`, no
  write, warn log without the token). Same owner matching as `customerIdCandidates`. Re-adding
  one's own token still inserts a second row. What it does NOT prove: that a never-saved ZCredit
  token is the caller's (Known status).

## Kopa till money (phase 4d) — bookkeeping, NOT a charge
shoofi-server `services/kopa/till-money.js` + `routes/kopa/till-money.js` (branch
`feat/kopa-phase1`, 2026-11-12), and the totals in `services/kopa/till-orders.js`.
Full rules: reference §6b. Orders CORE invariant 30 owns the till order itself.
- **No money moves.** Discounts, tips, till payments and till refunds are records on a
  `kopaTillOrders` document. No card is processed, and HYP and ZCredit are never called.
  Nothing writes `orders`, `paymentAuth`, `creditCards` or any money-in collection. None of
  invariants 1–12 applies, and none of them is touched. A till refund is the store handing
  money back by its own means. It is NOT a provider refund and NOT the
  `cancelMoneyDecision` / money-ledger path.
- **Totals.** `total` = subtotal − discount.amount (0 for a staff meal). **The tip is not in
  `total`.** `amountDue` = total + tip.amount, `balance` = amountDue − paidAmount, and the order
  is `paid` when the payments reach `amountDue`. Discount and tip amounts are re-computed by
  the server on every write, half-up to the agora. A discount is capped at the subtotal.
- **Manager PIN** (`verifyManagerPin`, customers reference 5g) for a discount, removing one,
  and every refund. One exception: a discount that matches the order's customer-profile
  `standingDiscount` exactly (same type, same value) when the profile phone is the order's
  phone. It is stored as `source: "standing"` with `approvedBy: null`.
- **Idempotency.** Every write is CAS `findOneAndUpdate({ _id, status, rev })` and is never
  retried, so of two concurrent writes one wins and the other gets 409. A payment's
  `clientPaymentId` (uuid) and a refund's `clientRefundId` make a repeat answer the original
  with 200 and `replay: true`. That holds when the order is already paid, and when two
  identical requests race. The sum of refunds is at most `paidAmount`, and a refund never
  deletes or cancels a line.
- **No money without a shift** (shoofi-server@feat/kopa-phase5 407a0533, 2026-11-12). A new
  till payment with a money method (all but UNPAID) and every new till refund need an open till
  session. Otherwise 409 `NO_OPEN_SESSION` and nothing is written. A replay, UNPAID, a discount
  and a tip need none. Each new entry carries `sessionId`. Rules and the close race: accountant
  CORE "Kopa till sessions & reports", accountant reference §12.
- The Z / X sessions and till reports (`services/kopa/till-sessions.js`, `till-reports.js`)
  read `discount.amount`, `tip.amount` and `refunds[]` from the order. This doc does not
  cover them.

## Method resolution — what the picker offers (UI-only)
`GET /api/payment-methods` (`routes/payment-methods.js`) decides the list; the app only adds
icons. Filters run in this order, and each one can only remove methods:
1. Platform flags on `shoofi.store{id:1}`. Credit card, Apple Pay and Google Pay are platform-only:
   the per-store `creditcard_support` is **never read**. Cash needs both
   `<store>.store.cash_support` and the platform `cash_support`.
2. OS, and Google Pay withheld below app 1.0.23.
3. Cash restrictions: `customers.cashRestricted`, plus the area's `cashRestricted` /
   `cashRestrictedFirstOrder`.
4. **School orders** (header `school-project: true`, sent by the app's cart in school mode):
   `filterSchoolPaymentMethods` (`utils/school-payment-methods.js`) drops a method only when
   `shoofi.store{id:1}.schoolSettings.supportedPaymentMethods[supportKey] === false`.
   - **This is a deny-list.** A missing key keeps the method, so a partial object can never hide
     everything. It is one platform-wide object, applied to every school order at every school
     store.
   - Edited on the admin "School settings" screen. `POST /api/admin/school-settings` writes
     each key with a dotted `$set`, so saving the hours and saving the methods never wipe each
     other. Keys are limited to `SCHOOL_PAYMENT_METHOD_KEYS`, with boolean values; anything
     else is a 400.

⚠️ **Hiding a method is UI-only.** `/api/order/create` does not check the payment method
against any of these rules, for any order, school or not. A stale or tampered client can still
send CASH. Enforcing the rules at order creation is a `routes/order.js` change and needs sign-off.

## Coupons between quote and charge (money-in view)
The server computes every coupon discount; the app only displays `discountAmount` and posts it
back in `appliedCoupon` with a client-computed `total` (`components/total-price`). There is ONE
formula module, `utils/coupon-discount.js` (`computeCouponDiscount`), used by
`/api/coupons/apply`, the auto-apply scorer (`routes/coupon.js`), amend and shadow pricing
(`utils/order-pricing.js`). Creation re-checks ownership and partial-use balances only
(`enforceCouponEntitlement`) — **except** for the fixed-delivery-price type. It also re-resolves a
percent-split coupon's store/Shoofi SHARES on the order's own discount (`enforcePercentSplit`; a
store the coupon does not list pays 0%) and, in a twin, moves a store-scoped items coupon to its own
store's leg (`enforceTwinCouponSides`) — attribution only: no leg's `discountAmount` changes the
combined `total`, so the charge never moves (orders CORE invariant 34).
Creation does NOT notice a total lower than items + fee − coupon − deals − coins with nothing to
explain it (shadow pricing records the drift and the order is kept), so the app must send the
coupon its total took off: TotalPrice is its only writer (reference.md, "Coupons"). The
converse holds too: a coupon the total did NOT use (`couponSuppressed`: it lost to a delivery
deal, or it is a delivery coupon on a pickup / drive-in order) stays on the card as "not used" and
is not sent.

**Who a coupon applies to** — `applicableTo` (`routes/coupon.js`: `/api/coupons/apply` and
the auto-apply scorer `GET /api/coupons/auto-apply/:customerId`). Every non-empty list is ANDed;
an empty one is "all":
- `stores` — the cart's store(s), from `resolveCartStores` (`routes/coupon.js`): the keys of a
  twin cart's `storeAmounts` (a coupon of EITHER store applies, measured on that store's items
  only), else the body's `appName`, then `storeId` — never the `app-name` header (the store last
  browsed can differ from the cart's; the app sends the cart's store as `storeId`, shoofi-app#163).
  Before 2026-11-22 `/apply` read `body.appName` alone, which no app sends, so every TYPED
  store-scoped code was refused (prod: all 9,443 store-scoped uses were auto-applied). A twin
  leg whose store is not in the list carries no share of an items coupon
  (`enforceTwinCouponSides`, orders CORE invariant 34).
- `supportedCities` — **the STORE's pickup zone, never the customer's town.** It is compared
  with `resolveCityIdsFromAreaIds(areaIds)` = each area's `cityId`, and an area is a
  pickup→dropoff route whose `cityId` is the zone the store sits in (delivery CORE: `areas`).
  The `areaId` the app sends is `availableDrivers.area._id` from `findBestAreaForLocation`
  (shape holds the customer AND city holds the store). With no area, auto-apply falls back to
  the store's own `supportedCities`. The admin form labels it «אזור החנות (איסוף)».
- `supportedAreas` — the order's area id, one "store zone - customer town" route
  («גלגוליה - כפר ברא»): **the only field that targets where the customer is**
  («אזור הלקוח (מסלול משלוח)»).
- So "Kfar Bara customers of a Jaljulia store" = `stores` + `supportedAreas`, cities empty.
  Kfar Bara in `supportedCities` with a Jaljulia store matches no order (G0F8JG9Z,
  2026-11-17); Jaljulia in `supportedCities` matches that store's orders to EVERY town.
  Coupon drafts block the first shape (accountant CORE invariant 13).
- Known gaps (open, 2026-11-17): `/api/coupons/available` and `/customer/:id/available` (the
  store-page banner) skip the cities check; the app's typed-code path (`CouponInput`) sends no
  `areaIds`, so a typed code limited by zone or area is always refused.

**What is advertised** — `GET /api/coupons/active` feeds the store-page carousel AND the home
store-card tag (shoofi-app `couponsStore.activeCoupons`, label `t(storeTagName)`). It lists public,
auto-apply coupons **running at this hour** (`isWithinActiveHours`, same check as apply and
auto-apply) and **includes public `isFreeDelivery` campaigns** — only `isForNewUser`,
customer-specific and purchased coupons are left out. Both were wrong until 2026-10-27: a
12:00–18:00 coupon was shown all morning while checkout applied the 08:00–12:00 free-delivery one,
which was never shown at all. The home screen reloads the list on focus. A public coupon needs a
`storeTagName` or its card tag is an icon with no text; coupon drafts fill it from `nameForStore`.

**What a marketing coupon link shows** — `GET /api/coupons/:id/public`
(`services/coupons/public-coupon.js`, 2026-10-30) backs the customer app's coupon page, which
every marketing `coupon` link opens (customers CORE invariant 11). It is a READ: nothing is
claimed, applied or recorded, and checkout applies coupons exactly as before.
- **No auth, on purpose.** Banners, stories and popups reach guests. That is safe only because the
  reply is built field by field: `_id`, `title`/`description` (`{ar,he}` resolved from the coupon's
  `nameForStore`→`storeTagName`→`nameForCheckout` / `subNameForStore` keys in
  `shoofi.translations`; a key with no row is dropped, plain text kept), `type`, `discountType`,
  `value` (null for `free_delivery` / `delivery_price`: not an amount off), `maxDiscount`,
  `deliveryPrice`, `minOrderAmount`, `delivery` (`none|free|discount|fixed_price|included`),
  `labelledFreeDelivery`, `start`, `end`, `status` (`active|upcoming`), `activeHours`, `isForNewUser`, `redemption`
  (`{mode:'auto'}` with NO code, or `{mode:'code', code}`), `allStores`, `stores[]`
  (`_id, appName, name_ar, name_he, logoUri, coverUri, isOpen, isBusy, isComingSoon`) and
  `restrictions` (categories / products / areas as booleans only). Never spread the coupon
  document into it: no customer, usage, split, funding or admin-name field.
- **Only a promotable coupon** (`isPromotableCoupon`): not `isCustomerSpecific`,
  `isPurchasedCoupon`, `onlyForOneCustomer`, nor `claimedByUserId`. The first two are the #325
  definition the حملات row also reads, written inline in `lib/campaign-category-sync.js`
  (menu-catalog CORE invariant 18; a shared constant was tried and removed, shoofi-server
  9a07c2fb). Plus `isActive`, not expired, and started or starting within
  `UPCOMING_WINDOW_DAYS` (30). Anything else, an unknown or malformed id included, is the SAME
  404 `{code:'COUPON_NOT_AVAILABLE'}`, so a personal coupon cannot be told from a missing one.
- **Where it works = checkout's store rule**: a non-empty `applicableTo.stores` limits
  `/api/coupons/apply` and the auto-apply scorer to those stores; an empty one is every store
  (`allStores: true`). The list drops stores customers cannot see (`business_visible`); a
  store-scoped coupon none of whose stores is visible is a 404. Open status is the home's
  (`isStoreOpenNow(openHours) && !isStoreClose`, `isBusy`, `isCoomingSoon`), open stores first.
- **`delivery: 'free'`** for `free_delivery`, or `isFreeDelivery` on an AUTO-applied delivery
  coupon (the scorer gives the whole fee). A TYPED `isFreeDelivery` code is priced by
  `computeCouponDiscount` (`value` off), so the page calls it a `discount`.
- **`labelledFreeDelivery`** (2026-12-10): a `fixed_amount` delivery `discount` whose title key
  (`nameForStore` / `storeTagName` / `nameForCheckout`) is `free-delivery` or `delivery-free…`.
  Stores fund free delivery this way ON PURPOSE (VAPEGO S2AN4DKB / GYRSDMUU: ₪40 off, store pays
  100%): a fixed amount caps what the store is billed, where `isFreeDelivery` would cover any fee.
  The app heads such a page «توصيل مجاني» with «التوصيل مجاني لحد ₪X» as a condition, instead of
  «خصم ₪X على التوصيل» under a «توصيل مجاني» title. Pricing is unchanged: the flag is wording only.
- Residual exposure: a code-entered public coupon's code is readable by anyone holding its id.
  Accepted: the coupon is public by definition, and `/api/coupons/active` already returns whole
  public auto-apply documents without auth.

**Fixed delivery price** — `type: 'delivery_price'`, `discountType: 'delivery'`,
`deliveryPrice: X` (what the customer pays for delivery), `value` = `maxDiscount` = the cap
(required, > 0), always `splitType: 'percentage'`, never `allowPartialUse` / `isFreeDelivery`
(admin create/update refuse those shapes).
- Discount = `min(cap, max(0, fee − X))`, rounded to 2dp — `computeDeliveryPriceDiscount`.
  `computeCouponDiscount` dispatches on the TYPE first, before partial use or the generic cap;
  anything malformed (missing price/cap, fee ≤ 0) is ₪0.
- **It is its own type so it FAILS CLOSED:** any reader that does not know it falls to
  `default: return 0`, and `isCashValuedCoupon` is false (never a wallet cash balance).
  Do not re-model it as `fixed_amount` — every un-updated reader would then compute
  `min(cap, fee)` or show ₪cap as money.
- Auto-apply calls the shared formula for this type (the scorer's own branches are for the
  other types) and **drops a ₪0 result**, so a fee ≤ X never wins as a ₪0 "coupon applied".
- **Client-feature gate:** it is shown only to bundles sending
  `x-client-features: delivery-price-coupon` (`utils/client-features.js`; OTA-safe, unlike
  `app-version`, which is the binary). Without it the coupon is filtered from active,
  available, customer-available, wallet and auto-apply; app-type `shoofi-admin` is exempt.
  Older bundles would be CHARGED correctly (the server computes the discount) — the gate is
  about what they would show.
- `/api/coupons/apply` errors: **400 `APP_UPDATE_REQUIRED`** (bundle lacks the feature) and
  **400 `COUPON_NO_DISCOUNT`** (₪0 on this order — fee ≤ X, or takeaway). The response carries
  `deliveryPrice` on the coupon; that snapshot is what lands on `order.appliedCoupon.coupon`
  and what amend re-prices from, so never drop it from the hand-listed response.
- **Why creation recomputes it, and only it:** every other delivery coupon is bounded by its
  own value, but this discount grows with `shippingPrice`, which the client posts and nothing
  else validates (a fee BELOW the area tariff is only logged — orders CORE invariant 20). An inflated fee costs the customer nothing (they pay X either way) and the
  difference lands on Shoofi/store funding and, on cash, the courier reimbursement.
  `enforceDeliveryPriceCoupon` (`services/coupons/delivery-price-enforcement.js`, called in
  `/api/order/create` after promotions) re-reads the coupon DOCUMENT, bounds the fee by
  `resolveDeliveryTariffCeiling`, subtracts a kept store delivery deal, and keeps
  `min(posted, server)`; ₪0 drops the coupon (no `couponUsages` row). A failed check drops it
  too. Twin: `enforceTwinSideDeliveryPrice` — one ₪X on the primary's fee, none on the
  secondary.
- **Correct, never reject — the charge consequence.** The guard only ever lowers the discount,
  so it RAISES `total` by `removed` and records `deliveryPriceCouponEntitlement`.
  - Card / HYP token / HYP native wallet: charged after the guard, so the corrected total is
    what is charged. Twin card capture sums the persisted side totals (`computeCombinedTotal`),
    so it charges the corrected amount too.
  - ZCredit Apple/Google Pay (sheet amount fixed before create): `finalizeApplePayOrder`'s
    mismatch backstop sees charged < total → **FRAUD_REVIEW**. That is invariant 3 working;
    do not "fix" it by skipping the guard for wallets.
  - ⚠️ Flagged, no verdict: the HYP hosted page (`paymentProvider: 'HYP'`, paid before create)
    and twin digital placement have **no** amount backstop (twin is exempt), so a correction
    there leaves charged < `order.total` silently — only `deliveryPriceCouponEntitlement`
    records it. A legitimate current client posts the server's number, so this fires on a
    tampered or stale fee, or where the tariff ceiling disagrees with the app's area price.

## Known status (human-confirmed — do NOT "fix")
- **KNOWN, infra (2026-11-29) — some DigitalOcean egress IPs fail the TLS handshake to HYP.**
  A probe from inside each prod instance (`doctl apps console`, 20 fresh HTTPS GETs to
  `https://pay.hyp.co.il/p/`) showed:
  | Instance | Egress IP | Succeeded |
  |---|---|---|
  | server-0, before restart | **164.92.173.24** | 4/20 |
  | server-0, after restart | **165.22.28.82** | 13/20 |
  | server-1 | 138.68.72.100, then 167.71.56.84 | 20/20 both times |
  - Google and ZCredit: 10/10 from every instance. A Mac in Israel: 20/20.
  - Every failure came before `secureConnect`.
  - On the day: 46 HYP payments failed with `timeout of 30000ms exceeded` or `Client network
    socket disconnected before secure TLS connection was established` (0 on each of the five
    days before). 5 J5 captures failed the same way.
  - Invariant 15's retry softens it but does not fix it. The cause is outside the code: **a HYP
    ticket is pending**, and **a dedicated egress IP** is the permanent option. Restarting an
    instance changes its IP, which is a gamble, not a fix.
- **KNOWN, tied to the migration:** CVV is stored in plaintext on `shoofi.creditCards` today
  (6,092 legacy ZCredit cards on 2026-11-20). The app replays it on every ZCredit charge
  (`components/payment-method/index.tsx` `cvv: defaultCard.cvv`), so it resolves as ZCredit is
  retired. **Do not independently rip out saved-card CVV handling.** An HYP card is no longer
  saved with a `cvv` key at all (`routes/creditCard.js`; it was `''`).
  Correction 2026-12-11: that `delete` sat on the `POST /api/credit-cards` HYP branch, which no
  client used. Every real HYP card is written by the tokenize flow in `routes/hyp-pay.js`, with
  `cvv: ''` (an empty key, never a value). shoofi-server#813 refuses HYP on `POST /api/credit-cards`.
  **Checked 2026-12-11 (shoofi-server#817), the verdict above stands: the stored CVV is NOT
  provably removable.**
  - The server never reads `creditCards.cvv`. The app reads it from `GET /api/credit-cards`
    and posts it as `paymentData.cvv`. That becomes `CVV` in ZCredit `CommitFullTransaction`,
    from `processCreditCardPayment` (single orders) and from `buildChargePayload` /
    `captureCombined` (twin). Amend recharge is HYP-only.
  - Prod, 180 days: 13,506 of 13,506 successful ZCredit card charges sent a CVV. The only 4
    without one were HYP tokens sent to ZCredit (416 expirationDate). So there is no evidence
    the terminal takes a token charge without a CVV.
  - Therefore hiding `cvv` from GET, dropping it from saves, or deleting it needs ZCredit's
    answer or a sandbox test first. The options are in #817.
  - Flagged, no verdict: `ccPaymentRefData.payload` on every ZCredit card order stores the
    `CVV` **and the terminal `Password`** (13,636 orders in 180 days). `redactPaymentSecrets`
    does not reach it, and no order route was found to strip it.
  - Flagged, no verdict: `processCreditCardPayment`'s catch logs the whole axios error,
    request body included.
  - #817 fixed the same leak in `validate-card`, which logged the full card number and the
    terminal password.
- **FOUND 2026-11-20 — orders and flow events (not a migration dependency):** before
  `redactPaymentSecrets` (`routes/order.js`, ~2026-08-13) the order kept the request's
  `paymentData.cvv`: **33,990 orders in 176 stores** (`<store>.orders.paymentData.cvv`, 3
  digits, Jul 2025 → 13 Aug 2026) and **53,254 `shoofi.orderFlowEvents`**
  (`metadata.paymentData.cvv`). Nothing reads them back. `scripts/scrub-stored-cvv.js`
  (dry-run default, `--apply` needs Sari) replaces them with `<redacted>`; saved cards are only
  counted. Newer orders show `paymentData.cvv: "<redacted>"` (10 chars) — the placeholder, not a CVV.
- **CONFIRMED — remove (backlog):** `hyp-test-soft` debug endpoint in `routes/hyp-pay.js`
  (charges 1 NIS with a saved token) should not exist in prod. Money file → draft HIGH-RISK PR,
  confirm nothing calls it.
- **CONFIRMED — remove (backlog):** legacy client-side ZCredit charge/refund in `shoofi-app`
  (`components/credit-card/api/payment.ts`, `refund.ts`) — terminal number + password in client
  state. Verify zero live references first, then delete.
  **Refund half done (HQ #1a2f9e, 2026-11-03):** `refund.ts`, the `refund-confirm` dialog, the
  admin "ارجع المبلغ" button and the store's `addOrderRefund` were removed from **all three**
  apps (shoofi-app, shoofi-shoofir, shoofi-partner — not only shoofi-app). It never worked: it
  read `credentials_terminal_number`/`credentials_password`, which `/api/shoofiAdmin/store/z-cr`
  never returns (only `zcredit_api_key`), and recorded the result before checking `HasError`.
  0 `orders.refundData` rows existed in any store DB. `payment.ts` (all 3) and `validate-card.ts`
  (partner, shoofir) remain and read the same missing fields. Refunds are server-side only.
- **Flagged, needs verdict:** `updateCCPayment` references an undefined `orderId` in its
  background block; `refundPartial`'s ZCredit field shape is unverified across terminals
  (sandbox first).
- **Flagged 2026-12-11, needs verdict — gaps found while adding payment-reference ownership.**
  None of these is fixed by it:
  - `POST /api/credit-cards` (`routes/creditCard.js`) saves any posted `ccToken` under the
    caller, including `provider: "HYP"`. No client posts an HYP card there, because HYP cards
    are written server-side by the tokenize flows. So a customer who knows another customer's
    token can save it, then charge it. Options:
    - refuse a client-posted `provider: "HYP"`;
    - refuse a token already saved under another customer (prod holds 0 such tokens).

    **Both built in shoofi-server#813 (draft, 2026-12-11).** Still open, needs a product call:
    a ZCredit token reaches the route from the client, and nothing proves the caller tokenized
    it. `POST /api/payments/validate-card` is unauthenticated, the app calls it with bare axios,
    and it records nothing. Options listed in #813: (1) validate-card records the issued token
    per caller, (2) it returns a signed proof the save requires, (3) the server saves inside an
    authenticated validate-card, or (4) refuse new ZCredit saves altogether. Options 1-3 break
    old bundles. On option 4: `hyp_enabled` is true, and the last ZCredit card was saved
    2026-10-14.

    **Option 4 approved by the owner and built in #813 (2026-12-11).** While `hyp_enabled` is on,
    `POST /api/credit-cards` refuses a ZCredit save (400 `ZCREDIT_CARD_SAVE_DISABLED`, no
    write). `POST /api/payments/validate-card` also refuses, with the same code and before
    ZCredit is called, so an anonymous caller can no longer test cards on the platform
    terminal. It is refused outright rather than put behind `auth.required`: any signed-in
    customer could still test cards behind auth, and no screen reaches it while HYP is on. The
    app calls it with bare axios, outside the 401 interceptor. With HYP off, both routes work
    as before, still with the ownership refusals and still unauthenticated. The proof question
    therefore applies only while HYP is off.
  - The create route takes `status` from the client for `APPLEPAY` and `HYP` orders. An
    `HYP` order with no session, or an `APPLEPAY` order posted at `"6"`, is inserted as
    paid with nothing verified.
  - `POST /api/order/hyp-verify` and `verify-apple-pay-payment` look the session or order up
    by id alone, with no customer check. They are read and finalize only, and move no money
    to the caller.
- **RESOLVED by manual invoicing:** the exempt document's TITLE used to be unfixable —
  neither gateway publishes a per-transaction document-type parameter, so `EZ.type` and
  ZCredit's `Type` were guesses that could reject a live charge. Issuing the document
  ourselves makes it a documented `createDoc` field: 320 (חשבונית מס/קבלה) normally, 400
  (קבלה) when exempt — `customerDocType` in `order-invoices.js`. The old gateway path still
  cannot set it, which is one more reason the flag is the direction of travel.
- **UNVERIFIED against a real document:** the local HYP test masof (`0010332520`) has the
  EZcount **invoicing module disabled** — charges return no `Hesh` field and every
  `PrintHesh` link answers "קובץ PDF חתום עדיין לא הופק במערכת". Live local runs therefore
  prove the request payloads and nothing about the rendered document. Before trusting
  either path in production, confirm on a masof with invoicing enabled that: the exempt
  document is titled קבלה with no VAT line, and the document total equals the amount
  charged.
- **`hyp_enabled` is a PLATFORM tokenization switch, NOT a chargeability gate.** It lives on the
  `app-name: "shoofi"` config document and is served through `SHOOFI_CONFIG_PUBLIC_FIELDS`
  (`routes/store.js`), alongside rollout flags like `isTwinEnabledForAll`. It has **zero**
  server-side readers — no charge path consults it. Its only live consumer is
  `openNewCreditCardDialog` in `shoofi-app/components/payment-method/index.tsx`, which uses it
  to pick the HYP hosted tokenization flow over the legacy ZCredit add-card form. Because
  credentials are central (invariant 1), **a saved HYP card is chargeable for any store**, and
  `routes/order.js:2758` correctly routes such cards without checking this flag.
  ⚠️ A per-store `storeData` never carries `hyp_enabled`, so any per-store check against it
  evaluates falsy for every store. `shoofi-app/helpers/hyp-card.ts` `isCardUsable(card,
  storeData)` is written that way and has **zero call sites** — wiring it up as typed would
  block every HYP card at every store. It was reconstructed from a deployed OTA bundle, so its
  semantics are a reconstruction, not recovered intent. **Do not wire it up; deletion or a
  corrected signature is a human decision.**
  **Update 2026-12-11 (shoofi-server#813), the entry above still holds for charges:**
  `hyp_enabled` now has two server-side readers, and both are card-SAVE gates, never charge
  gates. `POST /api/credit-cards` and `POST /api/payments/validate-card` refuse to create a
  ZCredit card while it is truthy. They read the same document the app reads (`shoofi.store
  {id:1}`, the only document there) with the same truthiness as `isHypEnabled`. In shoofi-app
  origin/main the ZCredit form opens only when the flag is falsy:
  - checkout → `PaymentMethodCMP openNewCreditCardDialog`;
  - `screens/credit-cards handleAddCard`.
  The `add-credit-card` route has no navigator to it, `dialogs/new-credit-card.tsx` is never
  rendered, and `new-address-based-event.tsx` only imports the form.

## Recipe — touching a charge path
1. Identify which of the three paths you're in (CC / HYP token / digital-wallet) and say so in
   the PR. Prefer HYP (migration direction).
2. Keep the diff minimal; preserve the idempotency guard for that path (invariants 2–4).
3. Add a "what could break" section + rollback note. Never test against live provider
   credentials — sandbox only.

## Definition of done
Inherit `_shared-guardrails.md` §7, plus: state exactly which money flow the change affects and
how idempotency is preserved; never claim a provider call was tested without a sandbox; never
weaken client-trusts-totals, single-capture, or the mismatch backstop without sign-off.
