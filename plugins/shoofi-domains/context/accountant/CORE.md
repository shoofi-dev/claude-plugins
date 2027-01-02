---
domain: accountant
last-verified: shoofi-server@claude/serene-faraday-qkafd6-drive-import / 2026-12-31 (not merged; invariant 29: business files, digital contracts, the Drive import); shoofi-server@claude/serene-faraday-qkafd6-exposures / 2027-01-02 (shoofi-server#1030, not merged; invariant 17 + reference §5: a business's HYP account is read by master / admin / accountant and opened, synced or cut by master / admin; valid-before legs = main before that PR, drop them once merged); shoofi-server@claude/laughing-cannon-umwgdh + shoofi-delivery-web@claude/laughing-cannon-umwgdh / 2026-12-25 (not merged; invariant 16 + reference reason fields: approving is master/admin only, the coupon is created by the approval, five new reasons, isManuallyEdited, the facts route); shoofi-server@feat/money-360 / 2026-12-16 (invariant 26 + scope + reference §13: Money 360 «כסף 360» — master-only snapshots that PICK getFinancialOverview totals run inProcess, ledger, private bank statement, payout-run check, forecast; the overview's inProcess mode); shoofi-server@fix/twin-storedata-leak / 2026-11-28 (invariant 16: a compensation's store copies go through the order-storeData allowlist on every write and every response, services/compensations/store-data.js; scope); shoofi-server@fix/masav-nits + shoofi-delivery-web@fix/masav-nits / 2026-12-17 (invariant 28: the upload-ready «הורד לאקסל» workbook, the manual upload with ReportId recorded as a batch — source, 409 / allowRepeat — and the «חיבור להייפ» chip); shoofi-server@feat/masav-payout-lists + shoofi-delivery-web@feat/masav-payout-lists / 2026-12-17 (invariant 28: masav-batches double-payment guard for the MASAV files from the reports, exclusions with a reason, the courier MASAV file from the driver reports — one row per company at the stored netTotal; Known-status «no automated report→MASAV linkage» note); shoofi-server@feat/store-debt-ledger + shoofi-delivery-web@feat/store-debt-ledger / 2026-12-16 (invariant 27: the store's debt carried between monthly reports — derived from store-debt-openings + earlier reports' balances, offset from the 2026-12 report, reportData.debtCarry, stale on read, owners-only routes, MASAV file from the reports; mental model, invariant 1 pointer, Known status MASAV line; ref §2/§7/§8/§9); shoofi-server@feat/ad-packages-billing (stacked on feat/ad-packages-run, not merged) / 2026-12-15 (mental model: a negative balance is NOT settled by a 330 — the code issues 330 only to cancel a whole report's invoice; new section "Contract one-time rows": no post-report lock except ad-package rows, the contract save keeps package rows, the HYP line shows `type` only, ≤ 0 rows dropped from the lines; ad-packages billing rows); shoofi-server@fix/driver-invoice-promo-delivery + shoofi-delivery-web@fix/driver-invoice-promo-delivery / 2026-12-06 (invariants 11 + 18: a CASH delivery deal is stored as earningsByPromotionDelivery and is its own invoice-2 line «מבצעי משלוח במזומן»; fallback earningsByCash − earningsByCoupons for older reports; Nov 2026: 9 reports refused by the reconcile guard; ref §6/§7b/§10); shoofi-server@fix/installment-number + shoofi-partner@fix/installment-number + shoofi-delivery-web@fix/installment-number / 2026-12-04 (one-time charge installment "(N מ- M)": installments.js, PDF / HYP line text / partner oneTimeChargesList, last installment shown, start date required; ref §5/§8, invariant 17); shoofi-server@feat/report-store-coupon-as-lower-income + shoofi-delivery-web@feat/report-store-coupon-as-lower-income / 2026-12-02 (invariant 23: the store-funded ITEMS part of a coupon lowers «הכנסות באשראי/במזומן» and leaves «קמפיינים» from STORE_COUPON_NET_INCOME_FROM 2026-11-01 — transfer unchanged, both tax invoices drop by the card share; invariants 1 and 7 pointers; the settlement matrix's invariant 8); shoofi-server@feat/commission-net-of-store-coupon / 2026-12-02 (invariant 3: commission net of the store-funded items-coupon share from COMMISSION_NET_OF_STORE_COUPON_FROM, services/payments/commission-net-coupon.js; invariant 11 items-deal commission line corrected to the charged price; settlement matrix commission invariant + October run; DoD wording); shoofi-server@feat/courier-next-payout / 2026-11-16 (invariant 22: the courier app's next payout = the driver report's netTotal, courierPayoutDay, the direct-payee rule; scope); shoofi-server@feat/courier-bonus-rules / 2026-11-27 (invariant 21: a revived delivery earns again on its row, a revived twin side rejoins the bonus, differs = whole day); shoofi-server@feat/courier-bonus-rules / 2026-11-26 (invariant 21: a cancelled delivery loses its bonus automatically unless its company report is settled; VAT ruling; the bonus on the order routes); shoofi-server@feat/courier-bonus-rules / 2026-11-25 (invariant 21: courier rule bonuses — off-by-default switch, sweeper-written frozen ledger, paid through drivers-bonuses → totalBonuses (report and invoices unchanged), a twin pays once; ref §6/§8); shoofi-server@feat/coupon-draft-preset-stores / 2026-11-29 (invariant 13: a draft opened with preset stores keeps exactly them - presetStoresOf, MAX_PRESET_STORES, the presetStores blocker on a template with no stores field); shoofi-server@test/settlement-matrix / 2026-11-22 (the settlement matrix section, recipe step 4, DoD: test/settlement-matrix in npm test, scripts/e2e/settlement-matrix live runner); shoofi-server@fix/HIGH-RISK-cash-coupon-settlement / 2026-11-22 (invariants 7, 13, 14 + mental model + Known status: CASH orders from CASH_COUPON_SETTLEMENT_FROM — a public order_items coupon is credited Shoofi's share and not billed the store's; full_discount bills only the store's delivery share; follow-up: a customer-specific order_items coupon is credited the whole D; both items rules gated on isItemsOnlyCoupon; services/payments/cash-coupon-settlement.js); shoofi-server@fix/HIGH-RISK-percentage-coupon-store-billing c6020ade / 2026-11-22 (invariants 7, 13: percent split billed in shekels; the legacy /stores-export and the admin coupon-orders list read a percent split via percentSplitOrderStoreShare); shoofi-server@fix/hyp-company-create-email-exists + shoofi-delivery-web@fix/hyp-company-create-error-reason / 2026-11-19 (ref §5 delivery-company create-account: accounting email wins and is shown, one EZcount user per email, 409 codes, real reason shown); shoofi-server@feat/coupon-draft-edit + shoofi-delivery-web@feat/coupon-draft-edit / 2026-11-18 (invariant 13: a created coupon is edited from its draft — reopen / cancel-edit, update-mode approval through the unchanged update route, carried-over fields, settle by comparison, past orders not re-billed); shoofi-server@fix/coupon-draft-customer-area + shoofi-delivery-web@fix/coupon-form-zone-labels / 2026-11-17 (invariant 13 targeting: supportedCities = the store's pickup zone, customer targeting = supportedAreas, the never-matches draft blocker, assistant rule 4a); shoofi-server@fix/HIGH-RISK-table-orders-no-commission / 2026-11-13 (invariant 20: Kopa QR table orders, `source: "kopa-qr"`, shown as tableOrdersCount / tableOrdersRevenue and in no settlement figure; invariant 3 + 17 pointers); shoofi-server@fix/partner-summary-date-validation / 2026-11-12 (invariant 17 partner/summary + daily-orders validate period/month/startDate/endDate/date before any read, 400 INVALID_PERIOD; shoofi-server@feat/kopa-phase5 407a0533 / 2026-11-12 (Kopa till sessions: no money without a shift, ref §12); shoofi-server@fix/invoice-retry-twin-aware / 2026-11-06 (invariant 6 — cancelled excluded from settlement, keep → Shoofi COMP credited at redemption, customer documents fixed at capture); shoofi-server@fix/partner-summary-figures / 2026-11-09 (invariant 17 partner/summary = the store report's figures from generateStoreReportData run in-process, OPT-IN via body `figures: "report"`; without it the legacy answer, main's handlers verbatim in services/payments/partner-summary-legacy.js; stores-export-new's body moved to services/payments/store-sales.js — invariant 7/13/14/15 line refs repointed; ref §4); shoofi-server@chore/remove-flat-15-commission-routes / 2026-11-08 (invariant 17 partner/details deleted with admin/partners + admin/analytics, the flat-15% routes; ref §3/§4); shoofi-server@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK + shoofi-delivery-web@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK / 2026-11-08 (invariant 19 when Shoofi owes the store, the store's invoice goes out alone; ref §5); shoofi-server@fix/send-invoice-no-store-doc + shoofi-delivery-web@fix/send-invoice-no-store-doc / 2026-11-08 (invariant 19 an all-cash store's Shoofi invoice goes out alone; ref §5); shoofi-server@feat/tax-consent-renewal + shoofi-delivery-web@feat/tax-consent-renewal / 2026-11-07 (invariant 19 the owner's EZcount consent: two grants, live check, instructions message, send log, renewal reminder off by default; ref §5/§8/§9); shoofi-server@feat/code-coupons-filter + shoofi-delivery-web@feat/code-coupons-filter / 2026-11-07 (invariant 14 code coupons out of funder buckets, kind=code, ref); shoofi-server@feat/gift-coupons-filter + shoofi-delivery-web@feat/gift-coupons-filter / 2026-11-07 (invariant 14 gift cards out of funder buckets, kind filter, gift balance, ref); shoofi-server@fix/coupons-active-hides-expired + shoofi-delivery-web@fix/coupons-active-hides-expired / 2026-11-07 (invariant 14 isActive=live/expired, ref); shoofi-server@fix/report-problems-from-facts + shoofi-delivery-web@fix/report-problems-from-facts / 2026-11-06 (invariant 19 one derivation from the facts + bounded period, ref §6/§8/§9/§10); shoofi-server@feat/company-invoice-steps + shoofi-delivery-web@feat/company-invoice-steps / 2026-11-06 (invariants 18 sending + 19 companies, ref §6/§8/§9/§10); shoofi-server@feat/reports-row-redesign + shoofi-delivery-web@feat/reports-row-redesign / 2026-11-06 (invariant 19 filter chips, ref §8/§9); shoofi-server@feat/invoice-allocation-guard + shoofi-delivery-web@feat/invoice-allocation-guard / 2026-11-05 (invariant 19, invariant 17 audit note, Known status); shoofi-server@3396b09b + shoofi-delivery-web@6449ee8 (feat/driver-reports-bulk-invoice-send) / 2026-11-05 (invariant 18 sending bullet, ref §6/§8/§9); shoofi-server@58e5406b (fix/company-invoice-negative-additions) / 2026-11-03 (invariant 18, ref §7b/§8); shoofi-server@5fee4df2 (fix/financial-overview-cash-net) / 2026-11-02 (invariant 2 name trap, ref §4/§6); shoofi-server@ca73c7d8 (fix/payments-open-auth) / 2026-10-30 (invariant 17); shoofi-server@c27add49 (fix/payments-open-auth) / 2026-10-30 (invariant 17); shoofi-server@7d8c3ebc (fix/accountant-admin-auth) / 2026-10-30 (invariant 17); shoofi-server@cba297cd (fix/compensations-auth) / 2026-10-29
scope: shoofi-server (computation) + shoofi-delivery-web (the admin cockpit)
reference: ./reference.md   # report internals, invoice types, MASAV format, data model
---

# Accountant — CORE (always read)

**Money OUT + the books:** what stores and delivery companies/drivers are owed, tax
invoices, and bank payouts. Distinct from `payments` (money IN).

> **This is the highest-stakes correctness domain on the platform.** A wrong number here
> pays a real store or driver the wrong amount. Default to *investigate and propose*;
> touch computation via a **draft PR flagged HIGH-RISK**; never claim a payout formula is
> right without tracing the money end to end.

## Scope
Server: `routes/payments/{admin-reports,admin,summaries}.js`, `routes/driver-reports.js`,
`routes/admin/masav.js`, `routes/hyp.js` (EZcount invoicing), `lib/payments/calc.js`,
`utils/{vat,greeninvoice,invoice-provider}.js`, `services/payments/store-sales.js` (`stores-export-new`'s
per-store body — every settlement sales figure), `services/payments/store-report-reads.js` +
`services/payments/partner-summary.js` (the partner screen = the report engine when the body opts in
with `figures: "report"`, invariant 17), `services/payments/partner-summary-legacy.js` (the
partner screen's answer WITHOUT the flag — main's handlers verbatim, never "fixed"),
`services/compensations/report-window.js` (which
report a compensation belongs to + the post-report lock, invariant 10), `services/compensations/access.js`
(who may call the compensation API, invariant 16), `services/compensations/store-data.js` (the store
copies a compensation holds and returns, invariant 16), `services/financial-overview/` (the live overview —
it RUNS the two report engines over any range; never re-derive money there; its `inProcess` mode runs the store
engine on the partner screen's in-process readers, for callers with no admin token), Money 360 «כסף 360» —
`routes/money-360.js` + `services/money-360/` + `utils/crons/money-360-snapshot-cron.js` (the owners' master-only money
screen: month snapshots of the engines, manual ledger, the uploaded bank statement, a forecast; invariant 26,
reference §13), and the accountant's
Hashavshevet export `services/accountant-export/` + `utils/hashavshevet-movein.js` (reference §7b —
its amounts are EZcount's per-line rounding, never `round2(totalOutcomes)`). Coupon **funding** set by the
support team's coupon drafts (`services/coupons/coupon-drafts.js`, `routes/admin/coupon-drafts.js`,
invariant 13) — the coupon itself is still written by `routes/coupon.js` (not yours). Who may call
the settlement/payout routes that had no auth until 2026-10-30: `services/payments/settlement-access.js`
and, for the partner/driver earnings reads, `services/payments/earnings-access.js` (invariant 17). The
courier's NEXT payout shown in the driver app: `services/courier-payout/courier-payout.js` +
`routes/delivery/driver-payout.js` (invariant 22 — read only, it runs the driver report engine). The store
debt carried between monthly reports and the MASAV file built from the reports (invariant 27):
`services/payments/store-debt.js`, `services/payments/masav-from-reports.js`, `services/payments/masav-banks.js`,
`routes/admin/store-debt.js`, `scripts/seed-store-debt-openings.js`. Client: the
reports/payout screens, `views/admin/financial-overview/` and `views/admin/money-360/` in `shoofi-delivery-web`.
**🔒 CLAUDE.md do-not-touch overlap:** `routes/hyp.js`, `utils/hyp.js`,
`utils/invoice-provider.js`, `lib/payments/`. You depend on `routes/order.js` for order
amounts but **never edit it**.
**Not yours:** charge acceptance/tokenization = `payments`; driver assignment = `delivery`.

## The mental model — CASH vs CARD (hold this before touching anything)
A customer pays `items + delivery + driveIn`. What happens next depends on **who physically
collected the money**:
- **CARD** → **Shoofi** captured it and is the hub: it pays the store its revenue (minus
  commission etc.) and pays the driver the delivery fee — outward, via MASAV.
- **CASH** → the **driver collected at the door**; it never touches Shoofi. The driver
  **keeps the delivery fee in cash** (`actualDriverPayment = 0` from Shoofi) and **owes the
  store the items money**. Shoofi still earns commission on cash orders — it recovers that by
  **deducting it from the store's card-based bank transfer**.
  **A coupon on a CASH order:** the courier keeps the fee minus the coupon's DELIVERY part
  (Shoofi repays him that part) and hands the store the items minus the coupon's ITEMS part.
  So the store's result is `(P − items part) − campaigns + couponsFromShoofi`, against
  `totalRevenueCreditCard − campaigns + couponsFromShoofi` on card. Orders created from
  `CASH_COUPON_SETTLEMENT_FROM` (2026-12-01) settle that way end to end; older ones do not
  (invariant 7, "CASH from the cutoff").

**Consequence:** a store's transfer is computed from **credit-card revenue only, minus ALL
outcomes** (including commission on cash orders). A mostly-cash store can have a **negative
balance** (owes Shoofi). No transfer goes out for that month and Shoofi's 305 invoice is still
issued for `totalOutcomes`. **Until the November 2026 reports nothing carried it** (verified
2026-12-15) — the owner tracked it in an Excel. **From the report whose period starts 2026-12-01
the debt is carried and offset** (invariant 27): a positive month first pays it off, and only the
rest is transferred. `balance` / `totalForTransfer` stay the month's own figure. A credit note (docType 330) does NOT settle it — the code issues
a 330 only to cancel a WHOLE report's invoice (`routes/hyp.js` `/api/hyp/admin/reports/:reportId/
cancel-invoice`, `…/cancel-store-invoice`, and the driver `…/driver-reports/:reportId/cancel-invoice`);
there is no per-line or per-balance 330. So a deduction from a negative-balance store collects
nothing (prod: 2 of the 4 package charges ever, 2026-12).

## Invariants — never weaken
1. **The transfer formula** (`generateStoreReportData` in `routes/payments/admin-reports.js`):
   `totalForTransfer = creditCardRevenue + driveInCreditCard − totalOutcomes`;
   `balance = totalForTransfer` — **no VAT adjustment, for any `businessType`**.
   `totalForInvoice = creditCardRevenue + driveInCreditCard`.
   From orders created 2026-11-01 `creditCardRevenue` is NET of the store-funded items-coupon
   share (invariant 23), so `totalForInvoice` drops by it while `totalForTransfer` does not move.
   **The carried store debt (invariant 27) never changes any of these** — from the 2026-12 report
   the amount actually paid is `reportData.debtCarry.netForTransfer` when the block exists, else
   `balance`.
   **`exempt` (עוסק פטור) does NOT mean ÷1.18.** Such a store charges no VAT, so the
   collected price has no VAT component to strip — ₪100 taken on the card is ₪100 owed.
   The store invoices Shoofi for that same undivided amount (`vatType: 'NON'`, docType
   300 receipt, `routes/hyp.js` create-store-invoice), so payment and tax document
   reconcile. **They move together or not at all** — dividing one and not the other
   leaves the store paid ~15% off what its own document says.
   (Changed 2026-08-03; both were previously ÷1.18. `routes/driver-reports.js` still
   applies the old ÷1.18 rule to exempt **delivery companies** — deliberately left
   pending a separate decision, so the two payout paths currently disagree.)
2. **`actualDriverPayment` cash-vs-card branch** (`routes/driver-reports.js`): CARD → full
   `effectiveDeliveryFee`; CASH + coupon → the coupon-covered amount; **CASH, no coupon → 0**.
   A bug here **double-pays a driver who already pocketed the cash**.
   **Name trap:** at COMPANY level the report's `earningsByCash` is this payment summed (Σ
   `actualEarningsByCash` — coupon part + store delivery deal), NOT the cash collected; per driver
   the same name is the gross. The company gross cash fee is `feesByCash` (reference §6).
3. **Commission base is the FINAL items price actually charged** — `order.orderPrice`,
   after the store's own product discounts, and — for orders from the commission cutoff — after
   the STORE-funded part of an items coupon too (below). Store commission is **tiered**
   (`calculateCommissionTiered`, from `store.accounting.contract.commissionTiers`); the flat
   15% in dashboards is **not** the authoritative settlement number.
   `stores-export-new` carries both `totalRevenueCreditCard/Cash` (= what Shoofi captured)
   and `totalProductDiscount*` (= `originalPrice − orderPrice`). **The product discount is
   reported for visibility only** — it enters neither `revenueForCommission` nor
   `totalIncomes` / `totalForTransfer` / `totalForInvoice`. A store discounting its own
   items therefore reduces Shoofi's cut proportionally, and that is intended.
   **Store-funded items coupons are out of the base (owner ruling, Sari 2026-12-02), from
   `COMMISSION_NET_OF_STORE_COUPON_FROM`** (env, default `2026-11-01T00:00:00+02:00`, compared to
   the ORDER's `created || createdAt || orderDate`; `services/payments/commission-net-coupon.js`).
   "An items coupon the store funds is just the store selling cheaper", exactly like its own product
   discount. Per order, `Si` = the store's share of the coupon's ITEMS discount, never more than
   that items discount (`storeItemsShareOutOfCommission`):
   - public `order_items` coupon with `isItemsOnlyCoupon` (type `fixed_amount`/`percentage`):
     `Si = min(storeCouponShare(...), D)` — the same share a card order is billed as `campaigns`;
   - `full_discount`: `Si` = the store's `storeItemsAmount` (couponUsages rows, else
     `getFullDiscountMatrix`), taken BEFORE the cash rule zeroes what it bills, capped at
     `D − breakdown.deliveryAmount`. Its delivery share is never in the base (the base has no fee);
   - card AND cash alike (the matrix asserts cash commission = card commission);
   - unchanged: Shoofi's share H (Shoofi pays it to the store, so it stays IN the base), delivery /
     `delivery_price` coupons, customer-specific `order_items` coupons (Shoofi's — their store share
     is never billed), a legacy `type: 'free_delivery'` snapshot filed as `order_items`, store items
     deals (already netted into `orderPrice`, invariant 11), coins, every order before the cutoff.

   `buildStoreSalesRow` (`services/payments/store-sales.js`) sums it as
   `totalStoreCouponsOutOfCommission` (key present only when > 0, so every other row is unchanged);
   `generateStoreReportData` subtracts it in `revenueForCommission` and shows it as
   `reportData.storeCouponsOutOfCommission` (details block, only when > 0, never in a total). VAT
   follows: `vatOnCommission = calculateVAT(totalCommission)` — no new VAT point. Nothing else in the
   report moves (revenue, `campaigns`, `couponsFromShoofi`, incomes, invoice); the transfer rises by
   exactly the commission + VAT saved. ⚠️ Never move the cutoff earlier than a period whose report
   has gone out; rollback = set it far in the future (`9999-01-01T00:00:00Z`) and restart.
   November 2026 sizing (read-only, the real engine with and without the rule; rollback = main on all
   99 stores): 8 stores, ₪5,400.20 out of the base, **₪540.18 commission + ₪97.23 VAT = ₪637.42**
   back to stores — all of it coupon 6BO5PF3S (20% items, store 100%).
   Known edge: a TWIN `full_discount` leg's breakdown files the whole leg discount as items (the
   primary's ₪15 fee share included, `deliveryAmount: 0`), so that store's share of the fee leaves
   the base too. Prod November had no such order with a store share.
   Still **inside** the commission base: coupon money Shoofi reimburses to the store
   (`totalCustomerSpecificCoupons`), Shoofi compensations, and drive-in — the latter read
   as `order.driveInPrice || order.driveInPricing?.price` (`routes/payments/admin.js`
   `stores-export-new`), the fallback chain older documents need. Coins are commissioned
   separately at `coinsCommissionPercent`.
   **Coins are the STORE's cost (owner ruling, Sari 2026-11-22, confirming 2026-11-11).** The
   transfer is right as it is: card revenue is the charged price minus coins, and coins never
   enter `totalForTransfer`. «מטבעות» listed under incomes in the store report (and inside
   `totalIncomes`, shown by the partner sales screen) is **for information only**: it tells the
   store where the sale's money came from (card / cash / coins). It is not money Shoofi owes.
   The commission on coins is intended. Do NOT flag this as a report/transfer mismatch.
   **Outside it: Kopa QR table orders** (`source: "kopa-qr"`), whole: they are in no revenue
   line at all (invariant 20).
   **Outside it: `shippingPrice`.** The delivery fee is the courier's money — it is
   `effectiveDeliveryFee` in `lib/payments/calc.js`, settled in `routes/driver-reports.js`,
   and carries its own commission computed from the delivery documents, not from the order.
   It appears nowhere in `stores-export-new` or `revenueForCommission`. The corollary is
   the one that keeps getting got wrong: **`order.total` is never a commission base.**
   `calculateTotal` (`utils/order-pricing.js`) builds it as
   `orderPrice + shippingPrice + driveInPrice − coupon − coins + twin combination fee`,
   so summing it is wrong in four directions at once, not just by the delivery fee. Any
   report answering "what is Shoofi's commission calculated on" sums
   `orderPrice + driveIn`; `total` answers a different question (what the customer paid).
   Measured over 2026-07 across the 160 live stores the two differ by ~9%
   (₪1,555,939 vs ₪1,416,511). The exec dashboard shipped summing `total` and was
   corrected in `services/exec-dashboard/orders-metrics.js` (`commissionBaseOf`).
   *History — do not "restore" either half:* until 2026-08-03 revenue itself used the
   pre-discount price, which overstated a discounting store's transfer and tax invoice;
   that was fixed. The pre-discount **commission** base survived that fix and was then
   dropped by owner decision on **2026-08-04** ("commission only from the final order
   items price after discount").
   **Combo deals (2026-09, `docs/combo-deals.md`) change nothing here, on purpose.** A combo
   line's share of `orderPrice` is its fixed price + catalog surcharges + nested extras — what
   was charged — and its `originalPrice` keeps the same discounted-extras asymmetry as any
   product (`originalPrice: baseOriginal ? baseOriginal + extrasPrice : undefined`,
   `utils/order-pricing.js`). The "you save ₪N" the customer sees (Σ component card prices −
   bundle price) is client display only and, by the parity-tested contract, never enters
   `originalOrderPrice` — so it is never a `productDiscount`
   (`Math.max(0, originalOrderPrice − chargedOrderPrice)`, `routes/payments/admin.js`) and
   never moves money between Shoofi and the store.
4. **VAT has ONE source of truth: `utils/vat.js`** (`VAT_RATE`, `VAT_MULTIPLIER`,
   `calculateVAT`, `withoutVAT`, `withoutVATIfExempt`, `isVatExempt`). **Never re-introduce
   a `0.18`/`1.18` literal** — divergent rounding points silently skew payouts.
   `isVatExempt(...storeDocs)` is the one way to ask whether a business is עוסק פטור: it
   reads `accounting.bankAccount.businessType` off any store doc it is given. The per-tenant
   `store {id:1}` doc is the only copy: the admin UI writes it there and the settlement
   reports read it there. The `shoofi.stores` registry carries no `accounting` since
   2026-11-02 (verified on prod that day). Do not re-inline the `businessType === 'exempt'`
   comparison.
   **Exempt is no longer a settlement-only concern:** since 2026-08-09 the per-order
   CUSTOMER document follows it too (zero VAT on both gateways) — that half belongs to the
   `payments` domain, invariant 9. A change to what `exempt` means now moves two systems.
5. **Report guards must stay on:** duplicate + **overlap across ALL statuses** (a sent report
   blocks a new overlapping one), orders-closed, and compensations-approved.
   **Delete is deliberately NOT status-gated** — a report can be sent and only then found
   wrong, and the fix is delete + regenerate. But delete **must release the carry-over
   compensations** that `/send` consumed (`appNameBackfill.pendingReportCarryover` back to
   `true`), or the regenerated report silently drops those amounts.
   **The compensations-approved guard (`validateCompensationsApproved`) must query with BSON
   `Date` bounds** — `compensations.createdAt` is a Date, and until 2026-10 the guard passed
   `moment().format()` strings, which never match a Date, so it found 0 compensations and
   **never blocked a single report** (Sep 2026: 0 by string vs 156 by Date). It now uses the
   report's own compensation window (invariant 10), the same store key as the report fetch
   (`order.storeData.appName`), and counts only pending items that move the store's money
   (`payingParty` or `compensationFor` is `business`). The driver report's guard
   (`validateDriverCompensationsApproved`) already used Dates; it counts only
   `compensationFor: 'driver'` items, not driver-PAID ones.
6. **Settlement reads the store `orders` collection** (which has status), never the
   `customers.orders[]` snapshot. Keep it that way.
   - **Cancelled → excluded from settlement.** Only statuses `2,3,10,11,12` settle (the
     `status: { $in: [...] }` order queries in `routes/payments/admin.js`); a cancelled or
     rejected order (`4,5,7,8,9`, incl. a twin leg cancelled by degrade) earns the store
     nothing and owes no commission, whatever happened to the money.
   - **`keep` cancel → Shoofi COMP, credited at redemption.** When support cancels with
     `cancelMoneyDecision: "keep"` (customer takes a coupon instead of a refund),
     `settleCancelledOrderMoney` (`routes/order.js`) keeps/captures the charge and
     `services/payments/cancel-compensation.js` files an APPROVED compensation with
     `payingParty: "shoofi"` plus a `COMP-*` customer-specific coupon (`shoofiDiscount` =
     the order total). The cancelled order's store is NOT charged (only `payingParty:
     business` reaches `compensationsToCustomers`); the store where the coupon is later
     REDEEMED is credited via `couponsFromShoofi` (invariant 7). A person may re-point the
     row to business afterwards — then it bills like any store-paid compensation.
   - **Customer documents are fixed at capture** (payments CORE invariant 10): the
     per-order store/delivery documents are planned once at capture and a retry only
     re-issues a recorded failed one at that amount. The retry cron is twin-aware
     (`retryTwinOrderInvoices`) — a twin's delivery document (shipping + combination fee)
     exists once, on the primary; an unprovable twin retry is held (`order.invoicesHeld`).
7. **A store's coupon cost (`reportData.campaigns`) is the coupon's NOMINAL
   `storeDiscount`, never the waiver the customer actually got** (a percent split is the
   exception: its share is resolved against the real discount, below), and the gate that
   decides it is **blind to `discountType`** (`buildStoreSalesRow` in
   `services/payments/store-sales.js`, feeding `totalAppliedCouponsSum` → `campaignsTotal` →
   `campaigns`): `if (storeDiscount && !isSpecificToCustomers && discountType !== 'full_discount')`,
   the amount from `storeCouponShare` (`lib/payments/calc.js`).
   **From orders created 2026-11-01 the store's share of an ITEMS discount is no longer in
   `campaigns`** (invariant 23): it lowers the income lines instead. `campaigns` keeps the store
   share of delivery coupons / `delivery_price`, store delivery deals («מבצע»), a nominal
   share's excess over the discount, `full_discount`'s DELIVERY share, and cash items shares
   before the cash cutoff. `totalAppliedCouponsSum` from `stores-export-new` is unchanged (still
   gross); `generateStoreReportData` subtracts the card share.
   Three consequences that keep getting rediscovered:
   - **No cap against the thing discounted** — for a SHEKEL split. `storeDiscount: 20` on a
     ₪10 shipping fee bills the store ₪20, even though `appliedCoupon.discountAmount` was
     capped at ₪10 when the coupon was applied. Any read-time "who paid for this" derivation
     therefore produces a small **negative** Shoofi share on such orders. That is real
     over-billing surfacing — **do not clamp it at zero**, which only hides it. (A percent
     split is bounded by its own order's `applied × storePercent`, `percentSplitStoreShare`.)
   - **A share in percentage POINTS is billed as `(storeDiscount / 100) * orderPrice`** —
     that is a `type: 'percentage'` coupon WITHOUT a percent split
     (`couponShareIsPercentPoints`) — where `orderPrice` is the **items subtotal**
     (`originalOrderPrice` — no shipping, no drive-in) — *even when the coupon's
     `discountType` is `delivery`*. So what the store report charges for such a percentage
     delivery coupon is not a delivery amount.
     **A percentage `storeDiscount` means a SHARE, not an amount** (owner ruling,
     2026-08-12): the delivery fee differs from city to city, so the same coupon must
     cost the store more where the fee is higher, which a fixed shekel value cannot
     express. `couponDeliverySplit` (`lib/payments/calc.js`) therefore takes that
     percentage off **`order.shippingPrice`** — the same base `computeDiscountCap`
     strikes a delivery coupon's own `value` against (`utils/coupon-discount.js:34-42`),
     which is the exact parallel of `couponShareAmount` using `orderPrice` for an items
     coupon. NOT off the waiver (that halves a partial discount's store share) and NOT off
     `effectiveDeliveryFee` (a coupon can never touch the twin combination fee). It
     **deliberately diverges from the store report for these points coupons**;
     `isPercentageStoreDeliveryCoupon` counts them so the divergence is measurable
     (`percentageShareCoupons` on the exec-dashboard month detail) rather than
     invisible. Fixing the report's base to match is a **live billing change** — it
     moves what stores are charged, and belongs to its own ticket.
   - **`storeDiscount` / `shoofiDiscount` carry two units and no field says which — ONE
     helper decides** (owner ruling, Sari 2026-11-22, closing the 2026-10-26 OPEN item;
     shoofi-server `fix/HIGH-RISK-percentage-coupon-store-billing`).
     `couponShareIsPercentPoints({ couponType, splitType })` in `lib/payments/calc.js` is
     true only for `type === 'percentage'` with NO percent split: those shares are
     PERCENTAGE POINTS of `orderPrice` (legacy, unchanged). **A percent split
     (`splitType: 'percentage'`) is SHEKELS whatever its `type`** — `resolveCouponSplit`
     (`utils/coupon-discount.js`) resolved `storePercent` against the discount actually
     given before the order was written — and is billed / credited as shekels, never
     `÷100 × orderPrice`. Everything else is shekels. Every reader asks it, never `type`
     alone: `storeCouponShare` (store-sales `campaigns`, and the exec/HQ mirror
     `orderCouponFunding` in `services/exec-dashboard/coupon-funding.js`),
     `couponShareAmount` (`services/payments/partner-summary-legacy.js`; the legacy
     `/stores-export` in `routes/payments/admin.js` and the admin coupon-orders list in
     `routes/order.js` for every share NOT in a percent split — a percent split's share they
     take from `percentSplitOrderStoreShare`, the store-sales reading), `couponDeliverySplit` /
     `isPercentageStoreDeliveryCoupon`, and `shoofiCouponCredit` (takes `splitType`).
     - **The split travels with the share** (`couponSplitOf`): a share read off the order's
       snapshot is in the snapshot's split; a share filled from the coupon DOCUMENT is in
       the document's split. The `coupon.value` and `coupon.discountAmount` fallbacks are
       not shares, so they carry no split and keep their old unit (a customer-specific
       percent coupon's `value` 20 still credits 20% of the items). A snapshot with no
       `splitType` predates percent splits and stays points; no extra document lookup is
       made to ask.
     - **A percent split's store share is `percentSplitStoreShare`:** the shekels the order
       carries, bounded by THIS order's own `round2(applied × storePercent / 100)` — the
       same formula as `resolveCouponSplit`, so a normal order bills its carried share
       exactly. The bound exists for twin orders: the app spreads the whole cart's shares
       onto each leg and splits only `discountAmount` (prod twin 9QJL51VS: `shoofiDiscount`
       5 on both legs, applied 2.51 + 2.49), so without it each store of a multi-store
       coupon was billed the whole cart's share. The orders domain now re-resolves per leg
       at creation (orders CORE invariant 34); the bound covers orders already written and
       any path that skips that. When the order carries NO share (the document of a percent
       split stores `storeDiscount: null`), it is derived the same way, capped at `applied`
       — in store-sales, `orderCouponFunding` and `couponDeliverySplit` alike.
       `storePercent` or `applied` unknown → the carried share as is, or ₪0.
     - **Worked example** (20% off items, cap ₪40, Shoofi 70 / store 30 — the
       `store_percentage_off` draft): ₪200 order → ₪40 off → snapshot `storeDiscount: 12` →
       store billed **₪12** (before the ruling: 12% × 200 = ₪24). ₪500 order → capped at ₪40
       → ₪12. ₪60 order → ₪12 off → ₪3.60 (before: 3.6% × 60 = ₪2.16). Twin ₪150 + ₪50 with
       the cart's ₪12 on both legs, applied 30 / 10 → ₪9 + ₪3 = ₪12 (without the bound:
       ₪12 + ₪12). `campaigns` is an outcome, so it comes off the store's card-based
       transfer — on CARD; on a CASH order created from the cutoff a public items coupon's
       share is not billed at all (next bullet).
     - **Prod, 2026-11-22 (read-only):** 4 `type: 'percentage'` coupons — P147T5LK
       (full_discount) and OTWX1AR6 (order_items), both percent split at `storePercent: 0`;
       QZABIYDH (`splitType: 'fixed'`, `storeDiscount: 80` points, no orders); one
       customer-specific with no split. 23,754 coupon orders in 184 stores (21,556 settled)
       replayed through main's code and the patched code: **0 differences** in the
       store-sales rows (per store and per order), `orderCouponFunding`, `couponDeliverySplit`
       and `isPercentageStoreDeliveryCoupon`. All 1,674 percent-split orders carry
       `splitType` + `storePercent` on `appliedCoupon.coupon` (prod orders carry only
       `coupon`, `discountAmount`, `breakdown`, `message`, `remainingBalance` at the top
       level); none lacks its store share; none carries a share above its own
       `applied × storePercent`; none is customer-specific.
     - **Still true:** nothing bounds a points share to 0-100 — `lib/schemas/newCoupon.json`
       sets only `minimum: 0`, and `routes/coupon.js` create/update bound the split only for
       `fixed_amount`. **`type: 'fixed_amount'` + `splitType: 'percentage'` stays a safe way
       to give a store a share of a coupon** (verified 2026-10-26; prod 2026-11-22 has 15 such
       docs, all delivery — 9 at `storePercent: 100`, ICF86DOX + PDWYJ8LM 80, 3P6L2U1Z 70,
       FAVHO1G7 60, YNM83RFF 50, 9JE89FN1 0 — plus 4 `delivery_price` at 80). All 333 orders
       checked on 2026-10-26 carry `storeDiscount = discountAmount × storePercent`, and the
       sent reports bill exactly that (vapego ₪20/₪28 = the actual fee; joker ₪16; snooshy
       ₪6.80 on a ₪17 fee). A **shekel** split is billed nominally instead: ₪4/₪16 on a ₪15 fee
       bills ₪16 (Shoofi −₪1), and a store-funded ₪40 ceiling bills ₪40 on a ₪20 fee. Never
       use a percent split on a `full_discount` partial-use coupon, whose breakdown treats the
       snapshot split as a running budget (`services/coupons/coupon-usage.js`,
       `remainingStoreDiscount`).
     - Pinned by shoofi-server `test/integration/percentage-coupon-settlement.js` (every prod
       shape above, the twin legs, the fallback, every reader).
   - **CASH from the cutoff — the store's coupon share is not billed twice** (owner ruling,
     Sari 2026-11-22, "only from now"; shoofi-server `fix/HIGH-RISK-cash-coupon-settlement`,
     `services/payments/cash-coupon-settlement.js`). The oracle for every coupon order, before
     commission/VAT/fees (P = items, D = discount, S/H = the store's/Shoofi's share): the store
     ends at P − S, the courier at the full fee, Shoofi at −H. CARD always did. CASH did not,
     because the store had already given the discount at the door:
     - **A PUBLIC `order_items` coupon** (any funding, percent split included): the store was
       billed S again as `campaigns`, and Shoofi's H was never credited (the credit was
       customer-specific only). ₪55 of items, 20% = ₪11, store 70%: the store ended at ₪36.30
       instead of ₪47.30.
     - **`full_discount` with a store share:** the store's ITEMS share was billed again.
       ₪40 split 28/12 on ₪55 of items: −₪1 instead of +₪27.
     - **A CUSTOMER-SPECIFIC `order_items` coupon with a partial Shoofi share** (follow-up
       ruling, Sari 2026-11-22: "cash ends where card ends"). Such a coupon is Shoofi's (a
       compensation): its store share is never billed, so its S is 0 and on CARD the store ends
       at P. On cash only `min(H, D)` was credited, out of the P − D the store collected:
       ₪10 of a ₪15 coupon left the store at P − ₪5.

     **From the cutoff, CASH only:** a public `order_items` coupon is billed `max(0, S − D)`
     (0 unless a shekel share is nominally above the discount, so cash still ends where card
     does) and credited `max(0, D − S)` as a `couponsFromShoofi` row (`itemsAmount = amount`,
     `deliveryAmount: 0`) plus a `cashCouponsPassed` entry, exactly like a customer-specific
     coupon. S is `storeCouponShare` (the card bill), D is `appliedCouponAmount`; with no D the
     order keeps today's path. A customer-specific `order_items` coupon is credited the WHOLE D
     (`cashCustomerSpecificItemsCredit`) instead of `min(H, D)`, through the same row and
     `cashCouponsPassed` entry as before, so the store ends at P as on card. On a twin each leg
     carries the whole cart's H beside its own D, and is credited its own D: the two legs add up
     to the coupon once. **Both items rules need a real items discount**
     (`cashItemsCouponRuleApplies` = `isItemsOnlyCoupon(appliedCoupon.coupon)`: `discountType:
     'order_items'` AND `type` `fixed_amount`/`percentage`). A `type: 'free_delivery'` snapshot
     computes D = the delivery fee whatever its `discountType` says, so it keeps today's path.
     Prod has them stored as `order_items` (see Known status). A `full_discount` bills only `storeDeliveryAmount` (in both the
     `couponUsages` and the `getFullDiscountMatrix` branch), because Shoofi repays the courier
     the delivery part. That includes a customer-specific `full_discount` with a store share
     (prod: cacao 1706-1681), which the `full_discount` branch bills whatever the audience.
     **Unchanged:** every CARD order; delivery coupons, `delivery_price` and store delivery deals
     (Shoofi repays the courier, so the store's delivery share is owed); a customer-specific
     `order_items` coupon whose Shoofi share already covers D (credited D before and after);
     any `type: 'free_delivery'` or type-less snapshot; Shoofi-only `full_discount` and gift
     vouchers; every order before the cutoff.
     - **The cutoff** is `CASH_COUPON_SETTLEMENT_FROM`, default `2026-12-01T00:00:00+02:00`,
       overridable by that env var (an unreadable value falls back to the default). It is
       compared with the ORDER's creation time (`created || createdAt || orderDate`, the date
       on each coupon row); an order with none keeps today's path. **Never move it earlier
       than a period whose report has gone out** — a regenerated report would differ from the
       one the store holds. Rollback without a deploy: set it far in the future and restart.
     - **Commission does not move.** The credit enters `revenueForCommission` through
       `totalCustomerSpecificCoupons` (the code's own rule: "coupon money Shoofi reimburses to
       the store" is inside the base, invariant 3) and leaves `cashRevenue` by the same amount
       (`cashCouponsPassed`), so the base stays P — as it was, and as on card. `totalIncomes`
       does not move either; `totalOutcomes` falls by D, so the transfer rises by D;
       `totalForInvoice` is unchanged.
     - **Mirrors that follow it:** the exec-dashboard / HQ money-audit split
       (`orderCouponFunding`): such an order's `shoofiItems` is the credit, its `storeItems`
       stays S (the store still funds its share, at the door). A customer-specific items coupon's
       `shoofiItems` is the whole D, the figure settlement credits. On CARD the mirror still
       reports `min(H, D)` there although Shoofi in fact bears D: a pre-existing card gap,
       unchanged. `full_discount` was already a 2×2 and does not move. The money audit's
       «במזומן החנות משלמת עליו פעמיים» finding (`checks-settlement.js`, `coupon-funding`) fires
       only where the items rule does not apply (before the cutoff, or not an items snapshot).
       `partner-summary-legacy.js` is frozen by design and does not follow; the partner app's
       `helpers/orders/order-money.ts` is the partner domain's.
     - **Prod replay 2026-11-22 (read-only, 23,771 coupon orders, 185 stores):** with the default
       cutoff, **0 differences** in any store-sales row or funding split. With the cutoff moved to
       2025-01-01: 50 orders change, all CASH; 47 are settled (45 in a sent report, 1 in an approved
       one, 1 — test-store-a — in none), stores +₪1,316.59 in total — 26 `STACKED_FULL_DISCOUNT` orders +₪906.79, 21 public items
       orders +₪409.80 (brixta OTWX1AR6 at `storePercent: 0` ₪169.80, greg UNX26RLC 6 × ₪20,
       pizza-bella-vitta 0K6GTLVC 2 × ₪20, o-studio 2 × ₪20, afndena-taibe WELCOME30 ₪30,
       test-store-a ₪30), commission base drift 0. Past reports are not changed.
       **Follow-up (customer-specific, same day, same 23,772 orders):** 0 differences at the default
       cutoff, and **0 extra orders even at 2025-01-01**. No prod customer-specific items order
       has D above its Shoofi share; the only ones with D > credit are 6 cash UNX26RLC orders
       (March 2026, `type: 'free_delivery'` stored as `order_items`, D = `shippingPrice`), which
       the items gate keeps on today's path. Without the gate they would have been credited
       +₪75 on a waived delivery fee. The branch as a whole still moves exactly the 50 orders /
       ₪1,316.59 above (2025-01-01 vs the parent).
     - Pinned by shoofi-server `test/integration/cash-coupon-settlement.js` (18 tests): 42 shapes ×
       CARD/CASH × before/after (168 orders) through `buildStoreSalesRow` and
       `generateStoreReportData`. Every order before the cutoff, and every CARD order, equals the
       parent branch's golden output (142 orders). The 26 changed ones are CASH-after. Every order
       after the cutoff meets the oracle and equals its card twin, except the two
       `free_delivery`-type shapes, which are pinned to the parent.
   - **The `appliedCouponsData` row the storeDiscount gate pushes carries no items/delivery
     split** (unlike the `full_discount` rows), so `campaignsList` is not splittable for
     `delivery`/`order_items` coupons. `full_discount` is the **only** coupon type with a
     stored 2×2 split (`getFullDiscountMatrix`); everything else must be re-derived from
     the order at read time — see `couponDeliverySplit` in `lib/payments/calc.js`.
   `campaigns` is an **outcome** feeding `totalOutcomes` → `totalForTransfer`, so this is
   live money. Do not "fix" the percentage base as a side effect of another change — it
   moves what stores are charged. **Ask.**
   *(Do not mirror the legacy `/stores-export` in `routes/payments/admin.js` either — it
   bills `storeDiscount` for every coupon including customer-specific and `full_discount`,
   and reads only top-level snapshot fields (absent on every prod order, so it reads the
   coupon document). The one exception is a percent split: there it takes the order's own
   share via `percentSplitOrderStoreShare`, as store-sales does. Every other share follows
   the unit rule (`couponShareAmount`) and nothing else. Settlement uses `/stores-export-new`.)*

   **The other direction — `couponsFromShoofi` (Shoofi credits the store) — is the APPLIED
   amount, capped by Shoofi's share** (owner decision 2026-10). For a customer-specific
   `order_items` coupon, `stores-export-new` credits
   `min(nominal, applied)` via `shoofiCouponCredit` (`lib/payments/calc.js`), where
   `nominal = couponShareAmount(shoofiDiscount)` — `(shoofiDiscount/100) * orderPrice` only
   for a `type: 'percentage'` coupon WITHOUT a percent split, the shekels otherwise — and `applied = appliedCoupon.discountAmount ?? appliedCoupon.coupon.discountAmount`
   (`appliedCouponAmount`). `applied` missing (legacy orders) → the nominal, unchanged.
   Before this, every redemption was credited the nominal value, so a **partial-use**
   coupon paid out its full value at every store it touched (IMGOJRNG: ₪200 credited for a
   ₪49 use AND ₪200 for a ₪151 use; 27 rows / ₪1,775.5 Mar-Oct 2026). The pushed
   `shoofiCouponsData` row carries `itemsAmount = credited, deliveryAmount = 0` so the PDF
   columns reconcile with `amount`. Note the asymmetry with `campaigns` above, which is
   still the nominal — that is a separate, undecided question; do not "align" them.
   **The `coupon.value` fallback is CORRECT, do not remove it:** a customer-specific coupon
   with an empty `shoofiDiscount` is treated as Shoofi-credited at `coupon.value`, even when
   it has `storeDiscount` set. That is how a **store-paid compensation** balances: the store
   is charged ONCE as `compensationsToCustomers` in the month the compensation is approved,
   and each redemption of the resulting `COMP-*` coupon is credited back via
   `couponsFromShoofi`, offsetting the food it handed over — net, the store bears the
   compensation exactly once. (With the old nominal credit, a ₪200 COMP coupon spent ₪90
   at the store refunded it ₪200: its real cost fell to ₪90.) Guarded in
   `test/integration/settlement-guards.js`.

8. **Compensation parties.** `compensationFor ∈ {customer, business, driver, shoofi}`,
   `payingParty ∈ {shoofi, business, driver}`, and **payer ≠ recipient** — enforced server-side
   on add and edit by `services/compensations/validate-parties.js`. `business → business` would
   be credited by `compensationsFromShoofi` (a recipient filter) and billed by nothing;
   `driver → driver` has one `item.driver` field for two people. The `shoofi` recipient
   (2026-09) is "the store owes Shoofi": an OUTCOME `compensationsToShoofi` inside
   `totalOutcomes`, itemised on the Shoofi→store invoice, **never a coupon and never credited
   to anyone** — the money stays with Shoofi. It replaces the old habit of filing a store's
   refund to Shoofi as a "customer" compensation with no payout path. The exec dashboard's
   `BILLING_COMPONENTS` carries it and `totalDeliveryBookingStoreFees` as terms 13 and 14;
   a term added to `totalOutcomes` and not to that list shows up as a non-zero
   `billingReconciliationDelta`, which is the point of the list.

9. **The live overview's store population is by DATA, never by today's `business_visible`.**
   `services/financial-overview/compute.js` enumerates every non-mock store
   (`getAllNonMockStores`) and keeps those whose live report is not all zeros
   (`storeHasData` in `services/financial-overview/metrics.js`). The range is usually in the
   past, and a store hidden after it traded is still owed for that period — filtering on
   visibility silently shrank the liability total (08/2026: four hidden stores, ₪4,111.92 on
   sent reports, gone from the screen). Contract charges alone keep only a LIVE store (the
   generator never bills a hidden one); derived totals never decide inclusion. Do not
   "optimise" back to `getLiveStores` — narrow the non-live PROBE instead, and only towards
   over-selection. Details: reference §4.

10. **A compensation belongs to the report whose period contains its `createdAt` — never the
    month it was approved in — and the windows tile with no overlap and no gap.**
    `services/compensations/report-window.js` is the one place this is decided; the store
    report fetch, the generate guard (invariant 5) and the post-report lock all call it.
    - **Store:** `storeCompensationWindow` = `[report start, next day's start)` — the start is
      the report's business-day start (`storeReportBounds`, extracted verbatim from
      `generateStoreReportData`: snapped openHours + the openHours transition-month rule); the
      **exclusive** end is that same function's start for the day after `endDate`, so
      September ends at the exact instant October begins. The report passes these as exact
      instants with `endExclusive=true` to `GET /api/shoofiAdmin/compensations`; without that
      flag (the admin screen's date filter) a plain `endDate` is still stretched to 23:59:59.999.
      That route is admin-only (invariant 16), so the two self-calls forward the generating
      admin's own `authorization` + `app-type` (`compensationSelfCallHeaders`), and a 401/403
      **fails** the report (`throwIfCompensationFetchRefused`). Every other fetch error is still
      swallowed as before.
      Before 2026-10 the report's end was stretched too, so everything created on the 1st of
      the next month after the store opened was billed in BOTH months (snooshy, ₪17, Oct 1
      22:36 IL). Orders keep their own `[start, end]` window — unchanged.
    - **Driver:** Israel calendar days, inclusive (`routes/driver-reports.js`) — already tiled;
      mirrored by `driverCompensationWindow` for the lock only. A compensation touching both a
      store and a driver can therefore land in different months on the two reports in the
      first hours of the 1st; each report is still exactly-once.
    - **The lock:** once a store or driver report (any status) covers a compensation's
      `createdAt`, a change that moves money on it is refused **409**
      (`code: 'compensation_period_closed'`, Hebrew message) by add / edit / approve-item /
      delete in `routes/shoofi-admin.js` (`checkCompensationLock`). "Moves money" =
      `affectedParties`: an item whose report footprint (status 1 + approvedAmount +
      parties + company/driver) changes, a NEW item (even pending — it could never be
      approved into any report), or deleting an approved item. Text edits and declining a
      never-approved item stay open. Without the lock the change reached no report at all
      (vapego-taibe, ₪2000 driver→business, edited 2026-09-19 after the August report — the
      store was never credited). **The way out is delete + regenerate** (a deleted report no
      longer locks) or a new compensation, which lands in the current period.
      New reports store their exact window in `reportData.compensationWindow`; for older
      reports the lock recomputes it from the store's CURRENT openHours.
    Not covered: `services/payments/cancel-compensation.js` inserts compensations
    automatically (createdAt = now) without the lock — it can only collide with a report
    generated for a period that has not ended. Since 2026-11-07 it also issues the ONE coupon of a
    twin keep decision (`scope: "twin"`, `twinGroupId` + `cancelDecisionKey` on the row,
    `payingParty: "shoofi"`, existing coupon shape, amount = the dropped leg's total − shipping +
    combination fee or what is left of the charge — never `orderPrice`). The money API's
    keep → refund change (`POST /api/money/change-decision`) switches the COUPON off
    (`isActive: false`) and moves its unused balance to owed in the charge ledger (orders CORE
    invariant 28) — it does NOT edit the compensation row, so this lock and every report are
    unaffected (the row keeps the full approved amount; the ledger says how much was spent).

11. **A store promotion is store-funded and needs no coupon branch** (`order.promotions`,
    shoofi-server `docs/promotions.md`). Never look for it in `appliedCoupon`.
    - **Items deal** — already netted into `orderPrice` with `originalOrderPrice` at list price,
      i.e. it IS the store product discount: revenue AND commission use the charged price (since
      2026-08-04, invariant 3 — this line said "commission the list price" until 2026-12-02, which
      the code had not done since then; the matrix's P1 pins commission = 10% of the deal price),
      the gap is reported as `productDiscounts`. Putting it in `appliedCoupon`
      too would bill the store twice (lower revenue AND `campaigns`). Two **combined** items
      deals (`promotions.items.combined`, both `combinable`) are still ONE netted amount in
      `orderPrice` — settlement needs no per-deal branch.
    - **Delivery deal** — `shippingPrice` stays the full fee (courier pay, delivery tax
      invoice). The store is billed it as a campaign (`totalAppliedCouponsSum`, row code
      `מבצע`, `buildStoreSalesRow` in `services/payments/store-sales.js` — moved out of
      `routes/payments/admin.js` by shoofi-server 72954186, 2026-11-08). Prod Nov 2026: all 15
      delivered CASH delivery-deal orders (₪230) are billed as `מבצע` on their stores' reports. On a **CASH** order the courier collected that much
      less at the door, so it is paid to them like a delivery coupon: `promotionDeliveryPortion`
      in `lib/payments/calc.js` (inside `couponDeliveryPortion` / `couponDeliverySplit`, store
      share = all of it) and the cash branches of `routes/payments/summaries.js` and
      `routes/driver-reports.js` (`promotionDeliveryPayment`, added in a SEPARATE `$addFields`
      stage). A delivery deal and a delivery coupon never both apply to one order.
      **On the courier report it is NOT a coupon:** `earningsByCoupons` never includes it. It is
      inside `totalDriverPayment` → `netTotal`, and is stored on its own as
      `reportData.earningsByPromotionDelivery` (and per driver in `driverPayments[]`, since
      2026-12). The company's invoice 2 carries it as its own line, «מבצעי משלוח במזומן»
      (invariant 18). A report generated before the field existed derives it as
      `earningsByCash − earningsByCoupons` (company level — exact, see reference §6), through
      `promotionDeliveryOf` / `PROMOTION_DELIVERY_EXPR` in `utils/driver-invoice-status.js`, the
      one place every invoice-2 mirror reads it.
    - Shoofi funds nothing: no Shoofi share exists and the admin form has no field for one.

12. **A compensation does NOT store the 8-digit order number — derive it.** An order keeps
    two forms of the same id: `originalOrderId` (`1872-733742-4868`, 14 digits in three
    segments) and `orderId` (`1872-4868`, the 8 digits every app, receipt, push notification
    and order card shows). `shoofi-delivery-web`'s `CompensationModal` deliberately stores
    the LONG one on `order.orderNumber`, because the `COMP-<orderNumber>` coupon code it
    mints has to be unique across the ~250 store DBs and the short form is only store-local —
    and `normalizeCompensationOrder` (`routes/shoofi-admin.js`) then overwrites
    `order.orderId` with the Mongo `_id` (2,381 of 2,431 production rows). So no field holds
    the number a person recognises: **`utils/order-number.js` → `shortOrderNumber()`**
    derives it, and the store report PDF (`routes/payments/admin-reports.js`), the driver
    report PDF (`routes/driver-reports.js`) and every admin screen call it. Prod, 2026-10:
    262 of 2,431 compensations stored the long form and 2,169 the short one, which is why one
    column showed two shapes for the same order while the modal that FILES a compensation
    showed the short one. Three riders:
    - **Never shorten an `_id`.** Eight hex characters read exactly like a real order number
      and are not one, so `shortOrderNumber` returns `""` there. That is why
      `${c.orderNumber || c.orderId}` is not a fallback on a driver-report row.
    - **The search has to expand.** `compensationOrderNumberQuery` (same file) keeps the
      unanchored substring match AND adds `^NNNN-\d+-NNNN$` for a typed two-segment term, so
      the number now on screen still finds a row that stored the long form.
    - **It is display only, never a key or a join.** The long form is what gets stored
      precisely because the short one is not unique platform-wide. Settlement keys on
      `createdAt` plus store/company identity; the order number appears in no invoice, credit
      note or MASAV row.

13. **Coupon drafts decide who funds a coupon — they ask, never guess** (support builds a coupon
    from one #320 template with Claude; shoofi-server `docs/coupon-drafts.md` — read it first;
    pure rules in `services/coupons/coupon-drafts.js`, endpoints in `routes/admin/coupon-drafts.js`).
    `shoofiDiscount`/`storeDiscount` don't change what the customer pays; they ARE the
    settlement (invariant 7), so the draft owns them:
    - **Funding is a question, and the answer is always a PERCENT split.** `computeDraftView`
      blocks until `funding.mode ∈ shoofi | store | split` is answered. Then the prefill
      becomes `splitType: 'percentage'` with Shoofi 100/0 (`FUNDING_SHOOFI_PERCENT.shoofi`),
      0/100 (`.store`) or `split` `{shoofiPercent: X}` → X / 100−X. `shoofiDiscount` and
      `storeDiscount` are null, and `assertTemplateInvariants` is re-run on the overridden
      prefill. This applies to `delivery_free_over_min`, `delivery_reduced_price`,
      `delivery_happy_hour`, `store_fixed_off_items`, `store_percentage_off` and
      `delivery_fixed_price` (`needsFunding`
      — a template carrying `shoofiDiscount` OR `shoofiPercent` fields). `delivery_fixed_price`
      maps its funding value to `maxDiscount` (`VALUE_FIELD`) and is built percent-split from
      the start; it never has a shekel split to fall back to (invariant 15). Why percent and not
      shekels: apply time resolves the percents against the discount actually given
      (`resolveCouponSplit` in `utils/coupon-discount.js`; `routes/coupon.js:411` typed, `:1314`
      auto-apply), so the store pays its share
      of the real fee under the ceiling. A shekel split is billed NOMINALLY
      (`services/payments/store-sales.js`, `storeCouponShare`), which over-bills whenever the fee is below the
      ceiling, and that is the usual case (fees seen: 17, 18, 20, 28, 32, 35). It is safe end
      to end; see the prod evidence at invariant 7. 100/0 is settled the same as the old
      `shoofiDiscount = value` shape (the store is billed 0 and Shoofi's delivery cost is
      `total − store`). It is stored as percentage only so there is one shape, and so the order
      shows Shoofi's real cost. If the model leaves funding open without asking, the route adds
      the question itself (`FUNDING_QUESTION`, `routes/admin/coupon-drafts.js`). The template's
      fixed defaults (₪10 + ₪10 …) are never used. Templates with no split fields (`delivery_free_personal`,
      `delivery_free_new_user`, `compensation_full_order`, `referral_reward`) keep the split
      they derive from their own amount.
    - **`SHOOFI_FUNDED_TEMPLATES` = `compensation_items_only`, `gift_voucher`**: always
      `shoofiDiscount = amount, storeDiscount = 0`, no question. Why: a customer-specific coupon's
      store share is never billed (`services/payments/store-sales.js` `!isSpecificToCustomers`), and
      an empty/0 `shoofiDiscount` there is credited to the store at `coupon.value`
      (`:188-189`). A "store-funded" customer coupon is therefore fiction that Shoofi pays —
      **a store-paid compensation is a compensations row** (`payingParty: business` →
      `compensationsToCustomers`, invariant 8), never a coupon split.
    - **`DRAFT_EXCLUDED_TEMPLATES` is EMPTY since 2026-11-22** (it held `store_percentage_off`
      until the owner ruled on invariant 7's percent-split unit; the matching settlement change
      landed with it). The mechanism stays — one entry holds a template back, by hand
      (`computeDraftView` blocker), from Claude (`applyProposal` drops it) and on the route
      (`PATCH` 400). Never lift an entry without the settlement change that makes it safe.
    - **`store_percentage_off` — "X% off items, up to ₪Y, at one store or several"** — is a
      normal FUNDING template: `type: 'percentage'`, `discountType: 'order_items'`, `value` =
      X, `maxDiscount` = the cap, percent split from the funding answer, `applicableTo.stores`
      = every store that joins (`stores` is a multi-pick), **auto-applied** (`isAutoApply: true`,
      owner default 2026-11-22: the cart applies it at the joined stores, on their items; nobody
      types a code — and, as an auto-apply coupon, it sits in a funder bucket, invariant 14). Its cap is **asked**, never the template's ₪30 default (`DRAFT_ASKED_FIELDS`:
      a blocker on `maxDiscount` until the draft's params carry one): the cap is the most one
      order can cost, and so the store's exposure. With a store share and two or more stores
      the summary adds «כל חנות מממנת את חלקה רק בהזמנות שלה» — true by settlement:
      each order bills its own resolved shekels, bounded by its own discount (invariant 7).
      **A store share with NO stores is a blocker** (field `stores`, once funding is answered and
      Shoofi's percent < 100): an empty list is every store on the platform, auto-applied, each
      billed without having joined. Shoofi alone may fund an all-stores one.
      **A store the coupon does not list is billed 0%**: at creation and per twin leg the split
      resolves with `storeAppName` (`withResolvedPercentSplit`, orders CORE invariant 34), so a
      coupon that reaches another store's order (a twin leftover, a stale quote) is Shoofi's.
      The assistant's rule 4c maps "X% off" to it, asks the cap with options, and never calls
      it excluded.
    - **A draft opened with preset stores keeps exactly those stores** (shoofi-server
      `docs/coupon-drafts.md` "Preset stores"; 2026-11-29, the «הודעות לעסקים» results button
      "create a coupon for the stores that answered"). `POST /api/admin/coupon-drafts { stores,
      origin }` keeps only appNames the stores lookup knows (unknown dropped → `presetDropped`;
      none known or more than `MAX_PRESET_STORES` = 300 → 400, never truncated) and saves
      `presetStores` / `origin` / `presetReleased: null`. While `presetReleased` is null
      (`presetStoresOf`) the template's stores field IS the preset — in `computeDraftView`
      (so the approval fields carry it), in `applyProposal` (the model's stores are overwritten)
      and on a PATCH template switch. Only a person releases it: a hand edit of `params.stores`
      that differs, or `PATCH { releasePreset: true }`, both audited. **A template with no stores
      field is a blocker** (`presetStores`) while the preset is locked. Why it is money: on a
      store-funded or split coupon every listed store is billed its share of its own orders
      (invariant 7), so a model that widened "the stores that agreed" to more stores — or to
      every store — would bill stores that never agreed.
    - **Known gaps (accountant review 2026-11-22, not fixed):**
      - **A public items coupon on a CASH order** — the store takes the discount less at the door,
        is ALSO billed its share as campaigns (`store-sales.js`), and Shoofi's share of a PUBLIC
        coupon is never credited back (only customer-specific). Pre-existing
        (found 2026-11-11); auto-apply makes every cash order at a joined
        store hit it. **RULED 2026-11-22 (Sari), fixed for orders created from
        `CASH_COUPON_SETTLEMENT_FROM` (2026-12-01) only** — invariant 7, "CASH from the cutoff".
        Orders before the cutoff keep the double charge; their reports are not regenerated.
      - Prod replay 2026-11-22 (all 10 readers incl. legacy export, partner-summary-legacy, the
        coupon-orders list and 21,122 book-delivery rows; 23,755 orders / 185 stores): 0 differences
        from main, before the reader fix below.
    - **FIXED in the same PR (accountant review 2026-11-22): the two top-level-only readers show
      a percent split's share.** Legacy `/stores-export` (`routes/payments/admin.js`,
      PaymentManagement "סך קופונים שהוחלו") and the admin coupon-orders list (`routes/order.js`,
      `AppliedCoupons` / `generate-stores-summaries`) read only the top-level
      `appliedCoupon.storeDiscount`. Percent-split orders never have it (the share is on
      `appliedCoupon.coupon`), and the document holds null, so both showed **₪0**. Both now ask
      `percentSplitOrderStoreShare(appliedCoupon, couponDoc)` (`lib/payments/calc.js`). It reads
      the share the way store-sales does: the order's own share in the snapshot's split, the
      document only when the order carries none, then `storeCouponShare` (twin-bounded, derived
      when absent). It returns `null` for any share that is not in a percent split, and the route
      then takes its old path unchanged (points for `type: 'percentage'`, the share otherwise;
      a legacy snapshot over a now-percent document still shows the document's null).
      Prod replay (23,766 orders, main vs fix):
      - **Legacy export:** 1,258 orders change. All are percent-split delivery coupons
        (`fixed_amount` + percent split and `delivery_price`, single and twin), ₪100 → ₪18,863.40.
        Every new value equals the store-sales bill for that order (1,258 / 1,258).
      - **The list:** 1,682 orders change, the same ₪100 → ₪18,863.40, plus 424 orders at
        `storePercent: 0` whose null becomes 0.
      - Every other shape: 0 differences.

      The ₪100 is ALBFSBN7: it was a 70% percent split and was later switched to a fixed
      ₪10/₪4 split. Its orders from the percent-split period carry ₪14, which is what
      store-sales bills; the old readers showed the document's current ₪10.
      Display only: settlement was already right.
    - **A created coupon can be edited from its draft** (`POST …/:id/reopen` → chat / manual edits →
      `approve` returns `mode: 'update'` fields → the admin web posts them to the unchanged
      `POST /api/admin/coupon/update` → `confirm`; `cancel-edit` restores the draft). The router still
      never writes `shoofi.coupons`. The coupon changes only at that approval, and keeps its code;
      `buildUpdateFields` carries `isActive`, `color`, `applicableTo.categories` / `.products` over
      from the live coupon (the update route `$set`s every field), everything else is the draft's —
      a field changed by hand in the coupons screen is overwritten, and named at reopen
      (`editing.changedByHand`). The type cannot change, and the start stays the coupon's. With no
      reserved code to look up, an edit is settled when the live coupon matches the approved
      fields (`couponDiffFromFields`). **Past orders are not re-billed**: settlement reads the
      order's snapshot (`order.appliedCoupon.*`); the live coupon only fills a share the snapshot
      holds as null (`services/payments/store-sales.js`), and a draft-made coupon never has one
      (percent splits resolve to shekels on the order at apply time; the Shoofi-funded templates
      store numbers). Were one ever missing on a percent split, it is derived from that ORDER's
      applied discount × the live split's `storePercent` (`percentSplitStoreShare`) — an edited
      store percent would reach such an order, no other. The same funding rules above apply to the edit — it is the same view.
    - **Approval never writes a coupon.** `approve` writes the label translations, reserves a
      code, and returns `buildCreateFields(...)` — the exact multipart fields CouponForm posts
      (targeting **top-level** JSON strings; numbers as strings so `"0"` survives the route's
      truthiness checks; `createdBy` = the approver). The admin web posts them to the
      **unchanged** `POST /api/admin/coupon/create`; `routes/coupon.js` is untouched and every
      create check applies. That route is gated (2026-10-28): create / update / delete /
      generate-code take `COUPON_WRITE_ROLES` = master | admin | manager — the same tier as
      `APPROVE_ROLES`, so an approver can always post it — and the admin reads (list, by-code,
      a customer's active coupons) take any dashboard role. Before that the whole
      `/api/admin/coupon*` surface had **no auth at all**. `settleApproval` (on every read and on `confirm`) marks an
      `approving` draft `created` once its reserved code exists in `shoofi.coupons`, so one
      draft can't create two coupons. Any edit reopens the draft.
    - **Targeting: `supportedCities` is the STORE's pickup zone, never the customer's town**
      (2026-11-17, coupon G0F8JG9Z). Checkout ANDs `stores` / `supportedCities` /
      `supportedAreas` (empty = all) and resolves cities from the order's area `cityId` = its
      PICKUP zone (payments CORE "Who a coupon applies to"). So a store-funded coupon with a
      Jaljulia store and "Kfar Bara" as its city matched **no** order — and the draft assistant
      told staff the opposite. Now: `supportedAreas` is a normal draft field (out of
      `DRAFT_MANAGED_FIELDS`, `coerceFieldValue` case `'areas'` against `areasById`, loaded in
      `loadLookups`); stores / zones / areas that share no pickup zone are a **blocker**
      «הקופון לא יחול על אף הזמנה» naming the customer area to use (`targetingConflict`; a
      store with no `supportedCities` is skipped, never guessed); unknown area ids block; the
      summary says «אזור החנות» for cities and «ללקוחות במסלולי המשלוח» for areas. The
      assistant's rule 4a and its CUSTOMER AREAS list (narrowed to the zones the draft already
      uses) carry the same rule. "Kfar Bara customers of a Jaljulia store" =
      `stores: [store]` + `supportedAreas: [«גלגוליה - כפר ברא»]`, cities empty. Why it matters
      here: a coupon that never applies bills nobody, but one aimed by "city" at the wrong
      side (the companion GRVDMCY5, Jaljulia as the city, min ₪0) applies to EVERY destination
      of that store — the store pays for towns it excluded.
    - **Central `shoofi` DB only** (`shoofiDbOf = req.app.db.shoofi`): drafts, code reservation,
      translations, settle. The create route itself still picks its DB from the `app-name`
      header with no fallback (`routes/coupon.js:1480-1481`); the admin web's interceptor
      defaults it to `shoofi`. A coupon written anywhere else is invisible to apply
      (`routes/coupon.js:178`) and to settlement (`routes/payments/admin.js:1049`).
    - **The #320 default-split trap is handled in drafts but STILL LIVE in the plain picker**
      (`POST /api/admin/coupon-templates/:id/resolve` → prefill → CouponForm). Lowering an
      amount under the fixed default split now returns **422** with the invariant
      (`err.code = 'COUPON_TEMPLATE_INVARIANT'`; it used to be a 500). **Raising** the amount
      is silent: `compensation_items_only` at ₪100 keeps `shoofiDiscount: 50`, so
      `shoofiCouponCredit` reimburses the store `min(50, applied)` and the store bears the rest
      of a "Shoofi" compensation. The fix (derive the split from the amount) belongs in
      `coupon-templates.js`, as its own change.

14. **Who funds a GLOBAL coupon is decided by the store's share alone** — the admin coupons
    list's `funder=shoofi|store|split` filter (`GET /api/admin/coupons`, plus the date-aware
    statuses: `isActive=now` = on AND within its dates; `isActive=live` = on AND not over yet,
    the list's default «פעילים» — a coupon that starts later stays, an expired one does not;
    `isActive=expired` = on but past its end, «פג תוקף»; `true`/`false` stay the bare flag) and
    each row's `funder`. Rule: `services/coupons/coupon-funder.js` (`funderOf` for one coupon,
    `funderFilter` for the same rule as Mongo buckets, `activeNowFilter`, `liveFilter`,
    `expiredFilter`). Prod 2026-11-07: 14,230 coupons switched on, 13,620 of them expired —
    the bare flag listed them all under «פעילים».
    - **Gift cards (`isPurchasedCoupon`) are outside every funder bucket** (`funderOf` → null,
      `funderFilter` excludes `isPurchasedCoupon ∈ [true,'true']`): a customer paid for them, so
      they are nobody's giveaway (owner 2026-11-07: «שופי» = coupons Shoofi made for all
      customers; prod: 26 of the 42 «שופי» rows were gift cards → 16). They have their own filter,
      **`kind=general|code|personal|gift`** (`kindFilter`, any other value → 400), which partitions
      every coupon. A gift card carries `isCustomerSpecific: false`, so the other kinds exclude
      it explicitly.
    - **Code coupons (`isAutoApply` off) are outside every funder bucket too** (`funderOf` → null;
      `funderFilter` requires `isAutoApply ∈ [true,'true']`): a code someone is handed and types
      (retention codes, influencer gifts such as IMG100), not a coupon for all customers (owner
      2026-11-07). Their own kind is **`code`**; `general` = auto-apply for everyone, the only kind
      with a funder. Prod 2026-11-07: every code coupon sat in «שופי» (none in store/split);
      «שופי» 16 → 9. Kinds `general|code|personal|gift` = 90 / 9 / 14,290 / 26 of 14,415. Each gift row also
      carries `giftCard` = `giftCardBalance`: value − SUM(`couponUsages.discountAmount`) of the
      code, and the holder (`buyer` until someone else redeems it, then `recipient`). Display
      only; the wallet's own per-user balance (`routes/coupon.js` wallet) is unchanged.
    **It is a display/filter rule, NOT a billing path.** Settlement never
    calls it. It restates what `stores-export-new` already does, so if settlement changes,
    this file follows; never the other way round.
    - **The CASH cutoff rule (invariant 7) needs no change here.** On a CASH order from
      2026-12-01 the store's share of a public items coupon is given at the door instead of
      billed, and Shoofi credits the rest, but who funds what is the same split: the store
      still bears its share, Shoofi the remainder. The bucket follows the share, not the
      payment method.
    - **Share:** `storePercent` out of 100 for `splitType: 'percentage'` (resolved per order by
      `resolveCouponSplit`, `utils/coupon-discount.js`); otherwise `storeDiscount` out of `value`. The bucket is
      `shoofi` when the share is null or 0, `store` when it covers the whole value (or 100%),
      and `split` for anything between. That is because the store is billed its share
      (`buildStoreSalesRow` in `services/payments/store-sales.js`: the snapshot share, the
      coupon-document fallback, the truthy gate), and whatever it isn't billed is Shoofi's
      (`couponDeliverySplit`, `lib/payments/calc.js`).
    - **`shoofiDiscount` is never read for a public coupon** (only for customer-specific
      `order_items`, `shoofiCouponCredit` in `store-sales.js`). So both shares null/0 means Shoofi pays, and
      shoofi + store < value with store > 0 is a split.
    - **The bucket doesn't say how much the store is billed.** A fixed store share is billed
      at its nominal amount (`storeCouponShare`): a ₪20 share on a ₪17 fee bills ₪20 and
      still counts as `store`. A `type: 'percentage'` fixed share is percent points of the
      items subtotal (`couponShareIsPercentPoints`), compared against `value` in the same units.
      A percent split is shekels of each order's real discount, whatever the `type`.
    - **Out of scope (`null`):** customer-specific coupons (never billed to a store, the gate's `!isSpecificToCustomers`)
      and value-0 tag coupons. An **`onlyForOneCustomer`** voucher is global only until its
      first use, which claims it and sets `isCustomerSpecific: true`
      (`services/coupons/coupon-usage.js:171`). From then on its store share is not billed,
      and it leaves the filter.
    - **Fixed delivery price (`type: 'delivery_price'`, invariant 15) needs no change here.**
      It is always `splitType: 'percentage'`, so `storePercent` decides, and its `value` is the
      cap (`=== maxDiscount`, > 0), so it passes the `value > 0` gate and is never mistaken for
      a value-0 tag coupon. A storePercent of 20 lands in `split`, 0 in `shoofi`, 100 in `store`
      — whatever the area fee turns out to be on each order.
    - **Dates:** `start`/`end` are strings with mixed +02:00/+03:00 offsets, so
      `activeNowFilter`, `liveFilter` and `expiredFilter` convert them with `$convert … onError:
      null` and never compare them as text (an unreadable `end` counts as not over). Prod 2026-10-26, active now and global: 29 Shoofi, 5 store, 0 split.

15. **A FIXED DELIVERY PRICE coupon needs no settlement change, and must stay a percent split**
    (`type: 'delivery_price'`, `discountType: 'delivery'`, "משלוח ב-₪10"; shoofi-server
    `feat/coupon-fixed-delivery-price`). The customer pays `deliveryPrice` (X) for delivery in
    every area. The discount D is the gap: `min(cap, max(0, fee − X))`
    (`computeDeliveryPriceDiscount`, `utils/coupon-discount.js:82-94`). A fee at or below X
    gets ₪0, and a missing price, cap or fee also gives ₪0, never a guess (`:86`).
    - **Why settlement is untouched.** Every money-out reader branches only on
      `couponShareIsPercentPoints` (a `type: 'percentage'` coupon without a percent split —
      never this type) and on `discountType`, never on `fixed_amount`. It reads the
      ORDER's `appliedCoupon.discountAmount` plus the shekel shares already resolved on the order:
      - store `campaigns`: `buildStoreSalesRow` in `services/payments/store-sales.js`
        (`storeCouponShare`, bounded by the order's own `applied × storePercent`)
      - `couponDeliveryPortion` / `couponDeliverySplit`: `lib/payments/calc.js`
      - the CASH courier repayment `actualDriverPayment` and `earningsByCoupons`:
        `routes/driver-reports.js:171-284`, `admin.js:566-600`, `summaries.js:661-676`
      - the exec `orderCouponFunding`, delivery-metrics, financial overview and unit economics

      `isPercentageStoreDeliveryCoupon` is false for this type. The delivery tax invoice and
      the courier commission base are the full `shippingPrice` (`totalFees`), which a coupon
      never reduces.
    - **Worked example** (X = 10, store 20 / Shoofi 80, no cap hit; store share =
      `round2(D × storePercent/100)`, Shoofi = D − store):

      | area fee | D | customer pays delivery | store billed (`campaigns`) | Shoofi bears | CARD: courier paid by Shoofi | CASH: courier collects / Shoofi pays him |
      |---|---|---|---|---|---|---|
      | 38 | 28 | 10 | 5.60 | 22.40 | 38 | 10 / 28 |
      | 20 | 10 | 10 | 2.00 | 8.00 | 20 | 10 / 10 |
      | 10 or 8 | 0, coupon dropped at creation | fee | 0 | 0 | fee | fee / 0 |
      | 38, cap 15 | 15 | 23 | 3.00 | 12.00 | 38 | 23 / 15 |

      On CASH the store's 5.60 comes off its card-based transfer like any outcome. It is never
      collected from the courier.
    - **`value` = the cap (`=== maxDiscount`, > 0), never X and never 0.** `value` is what every
      `value`-only reader sees, so it must be a bounded, non-zero "most this coupon takes off
      one order":
      - the funder filter's `value > 0` gate (invariant 14)
      - the drafts' value-0 tag-coupon meaning
      - the create route's truthiness check
      - the admin list

      X in `value` would read as "₪10 off". The create route mirrors `value` into
      `maxDiscount` (`deliveryPriceCouponFields`, `routes/coupon.js:58-62`), and the template
      invariant enforces it. `isCashValuedCoupon` is false for this type, because the cap is
      not a balance. The coupon has its own `type` so that it FAILS CLOSED: a reader that
      doesn't know it computes ₪0, never `min(value, fee)`, which would read the cap as
      "₪cap off".
    - **Always `splitType: 'percentage'`** (`deliveryPriceCouponError`, `routes/coupon.js:51`,
      on create `:1528` and update `:1778`; same rule in `assertTemplateInvariants`). Why: a
      fixed store share is billed NOMINALLY (`storeCouponShare`), while D swings from ₪0 to
      the cap with the area fee. Example: a ₪5 fixed share on a ₪8 fee bills the store ₪5
      for an order that got ₪0 off. A percent share is resolved against the D actually given.
      This happens three times: at the quote, at creation by `resolveCouponSplit`
      (`services/coupons/delivery-price-enforcement.js:136-138`), and again on amend
      (`routes/order-amend.js:583`). So it is always ≤ D and moves with it. Also refused:
      `allowPartialUse` (meaningless for a cap) and `isFreeDelivery` (the auto-apply scorer
      would give the full fee).
    - **Creation recomputes D server-side** (`enforceDeliveryPriceCoupon`, called at
      `routes/order.js:3994`; twin: `services/twin-order/twin-delivery-price.js`, secondary fee
      = 0). The steps:
      - The fee is `min(posted shippingPrice, area tariff)`, minus any store delivery deal
        kept on the order (`delivery-price-enforcement.js:99-115`).
      - D is `min(posted D, server D)` (`:120-121`).
      - A D of ₪0 drops the coupon, so no `couponUsages` row burns a redemption (`:124-131`).
      - The money fields come from the coupon document, never the posted copy (`:134-135`).

      Why: this is the one coupon whose discount grows with the fee. An inflated posted fee
      would otherwise turn straight into Shoofi's repayment to a CASH courier and a larger
      store bill. Before the guard, `/apply` took the fee from the client and creation
      trusted the posted coupon. Unlike other secondary checks, a failure here REMOVES the
      coupon (`check-failed`) rather than keeping the client's number.
    - **A store delivery deal on the same order.** `resolveDeliveryConflict`
      (`routes/order.js:3957`) still keeps only the larger. Fee 38, X 10 against a ₪15 deal:
      the coupon (28) wins. Fee 20 against ₪15: the deal wins.

      If both survive (the promotions block fails open), the guard computes D on the fee
      AFTER the deal. Example: fee 38, deal 15 → D = min(cap, 23 − 10) = 13, so the customer
      still pays 10. A CASH courier is repaid 13 + 15 = 28, exactly what he did not collect,
      never more than the fee. The store is billed 15 (`מבצע` row) + 2.60. Without that clamp
      it would have been D 28 + deal 15 = 43 on a 38 fee: the courier over-repaid by 5 and the
      items eaten by 5.
    - **Fallback — derived since 2026-11-22.** If an order's copy of the coupon lacks the
      store share, `stores-export-new` reads the coupon DOCUMENT, whose percent split holds
      `storeDiscount: null`. Until the 2026-11-22 ruling that billed the store **₪0** (its
      share silently Shoofi's cost); now the share is derived from that order's applied
      discount × `storePercent` (`percentSplitStoreShare`, invariant 7), in
      `couponDeliverySplit` and `orderCouponFunding` too. Prod had **0** percent-split orders
      without a share (1,674 checked 2026-11-22), so nothing billed so far moved. Since the
      creation guard and the amend re-split, every `delivery_price` order carries resolved
      shares anyway.

16. **The compensation API is gated per audience, in the route — never by role alone** (2026-10-29;
    before that all eleven `/api/shoofiAdmin/compensations*` routes had no auth at all, and `add`
    took `approvedAmount` from the body). Rules and role lists: `services/compensations/access.js`.
    Every route is `auth.required` first, so no token gets 401 and a customer token gets 403.
    - **Admin-only, `COMPENSATION_ADMIN_ROLES` = master/admin/manager**: the list and `GET :id`.
      **Deciding is `APPROVER_ROLES` = master/admin** (2026-12-25, `services/compensations/approval.js`):
      `approve-item` (approve and decline), `PUT :id`, `DELETE :id`; an approver may approve his own
      request. Callers: ניהול פיצויים, יצירת סיכומי חנויות, and the
      store report's own self-call (invariant 10). Every store report in prod was generated by an
      admin or master account.
    - **The order card, `ORDER_CARD_ROLES` = every dashboard role except accountant-only**:
      `POST edit/:id`, and the admin side of `order/:orderId` and `add`. Its "פיצוי הזמנה" action
      and badge have no role check, and support runs on `viewer`: 280 adds and 34 modal edits
      came from viewer-only accounts, 2026-03-22 to 2026-10-29. `PUT :id` shares the edit handler
      but has no caller, so it stays admin-only.
    - **One way to decide.** A dashboard `add` is always filed pending (another status → 403
      `compensation_approver_only`, or 409 `compensation_use_approve` for an approver). `edit/:id` keeps
      the stored `status` / `approvedAmount`; a non-approver cannot change a decided item's money or
      reason, nor remove an item (403). An edit over a newer version is 409 `compensation_changed`.
      Approving needs an amount > 0 and respects the stamped caps.
    - **Approving a CUSTOMER item creates its Shoofi-funded personal coupon** in the approved amount,
      once (`compensationCouponTemplate`, the shape of `cancel-compensation.js`; the store is still
      charged once through `compensationsToCustomers`, invariant 7). While that coupon is live the item
      cannot be declined, deleted or re-priced (409 `compensation_coupon_live`). Store / courier items: no coupon.
    - **`isManuallyEdited: true`** on an item = the agent changed what its reason fills in. Stamped by
      the server, shown to the approver, stripped from partner / courier responses (`withoutAdminMarks`).
      Never read it in a money figure.
    - **Shared with the apps: an admin role OR the caller's own scope.** Partner and driver JWTs
      carry no `roles`, so a role-only gate 403s every user of those apps, silently.
      `auth.required` checks the token against the collection its `app-type` names, which is
      what makes `req.auth.id` trustworthy.
      - Partner (`shoofi-partner`): `storeUsers` doc → `appName` (one token = one store). Its
        own `business/:storeId` (`storeId` = that store's `store._id`; the `app-name` header
        is replaced by the token's store), and `order/:orderId` / `add` for an order in its own
        store DB.
      - Driver (`shoofi-shoofir`): `delivery-company.customers` doc = `bookDelivery.driver._id`.
        Its own `driver/:driverId`. For `order/:orderId` / `add`, the id must be a
        `bookDelivery` `_id` or `order._id` whose `driver._id` is this driver. A
        delivery-company admin login (`role: 'admin'`) may also use its company's
        deliveries (`company._id`). The 8-digit `bookId` is never an ownership key
        (invariant 12).
    - **A partner/driver `add` is a pending request for itself** (`stampMobileCompensation`):
      `status 0`, `approvedAmount 0`, no `approvedBy/approvedAt/declineReason/couponCode`,
      `createdBy` = the store's or driver's name, and the settlement identity stamped:
      `order.appName`/`storeData.appName` = the token's store (store report), and
      `deliveryCompany._id` = the driver's company (driver report). An item for anyone else is
      403. `payingParty` is still the caller's choice, and the approving admin reviews it.
    - **A compensation's store copies are the order-storeData ALLOWLIST** (orders CORE invariant 40,
      `ORDER_STORE_DATA_FIELDS` in `utils/order-store-data.js`) — never the store document. A row
      holds two: `order.storeData` and, after an admin edit, a top-level `store`. Every client builds
      them by SPREADING an order's `storeData` (web `CompensationModal`, shoofir
      `CompensationRequestModal`), so the server picks, it does not trust the body:
      - **Write:** `normalizeCompensationOrder` (`routes/shoofi-admin.js`) runs `toOrderStoreData`
        before it sets `appName` / `storeId` / names, and every write goes through it — `add`
        (admin, partner, driver), `edit/:id`, `PUT :id`, and the automatic keep-cancel row
        (`services/payments/cancel-compensation.js`, which also picks at its own snapshot). The edit
        handler writes `store` through `toCompensationStore`.
      - **Read:** `withCompensationStoreData(List)` (`services/compensations/store-data.js`) on the
        response of `order/:orderId`, `driver/:driverId`, `business/:storeId`, `add`, `edit`, the
        list and `GET :id`. The list matters for money too: the store report's self-call saves the
        rows it reads into `store-reports.reportData.{compensationsList,shoofiCompensationsList}`.
        A read never changes the stored row; `scripts/scrub-order-store-data.js` cleaned the old rows on 2026-12-18
        (`compensations.order.storeData`, `compensations.store`, and those report lists).
      - **No money reader needs more.** Settlement keys on `order.storeData.appName` (report fetch,
        generate guard, lock, settlement-stores, financial overview); the business route and
        partner summary also query `order.storeData._id` / `storeId` and `store._id` / `storeId`.
        Bank details, `accountantFileNumber` and invoicing keys are always read from the store's own
        `store` document — never from a compensation or an order. All on the list; the screens read
        `name_he` / `name_ar` / `appName`. A new reader of a store copy = a field on
        `ORDER_STORE_DATA_FIELDS` (orders domain), never a widened spread.
    - Pinned in `test/integration/compensations-auth.js` and `test/integration/compensation-storedata.js`
      (14: the automatic row from a twin order, admin / partner add, edit with and without `store`,
      every compensation read on a seeded full-copy row, the appName-only business key).
17. **The settlement and payout routes are gated in their own route lines, by audience — and the
    store report's self-call carries the generating admin's token.** Until 2026-10-30 eight of them
    had no `auth.required`: anyone could add or delete a driver bonus (`drivers-bonuses` is summed
    straight into the courier settlement as `totalBonuses`, `routes/driver-reports.js`) and read
    every store's revenue and every driver's earnings. `services/payments/settlement-access.js`:
    - **Dashboard only, any dashboard role** (`settlementDashboard` = `auth.required` +
      `checkAdminRole(DASHBOARD_ROLES)`): the four `/api/shoofiAdmin/driver-bonuses*` routes
      (`routes/shoofi-admin.js`), `POST /api/payments/admin/stores-export-new` and
      `POST /api/payments/admin/school-students` (`routes/payments/admin.js`).
      `GET /api/coupons/admin/usage` takes `routes/coupon.js`'s own `couponReaders` (the same
      roles). The admin web is their only client caller; **shoofir calls no bonus route** — a
      driver's bonuses reach him through the courier report, which reads Mongo directly. This
      closes them to the internet and narrows no staff role; a narrower write set for bonuses
      (master/admin/manager, the sidebar's `["admin","manager"]` + master) is a recommendation,
      not shipped.
    - **`POST /api/payments/admin/drivers/summary` is the DRIVER app's route, not the
      dashboard's.** Its only caller is shoofir's payments screen
      (`screens/delivery-driver/payments.tsx`) for a delivery-company admin (`role: "admin"` on
      its `delivery-company.customers` doc). Gate `companyAdminSelf`: a `shoofi-shoofir` token,
      and the admin is **the token's own id** (`tokenUserId`) — a body `adminId` that differs is
      a 403, so the body can no longer pick whose company is read. The handler keeps its
      `role: "admin"`, `isControlledByAdmin` and same-company-driver checks. An admin-dashboard
      token is refused (it has no company). **Never a role gate here:** mobile tokens carry no
      roles, and #281 (2026-10-08) blanked every driver's payments screen that way.
    - **The store report reads `stores-export-new` over HTTP** (`generateStoreReportData`, from
      `reports/generate` and the financial overview). The POST forwards the incoming request's
      `authorization` + `app-type` (`selfCallHeaders`), and a **401/403 throws**
      (`throwIfSelfCallRefused`): a recorded `generation_error` on `reports/generate`, a flagged
      store on the overview. Before, every failed fetch left `paymentData = null` and the report
      was saved on ₪0 card revenue — the store paid nothing, silently. **Every other fetch error
      is still swallowed** (the `suspectZeroOrderReports` counter in
      `services/exec-dashboard/billing-metrics.js` still describes that path). Do not widen the
      throw without a decision; do not drop the header forwarding, or every report fails.
      **In-process readers (2026-11):** `generateStoreReportData(..., sources)` takes optional
      readers for its five reads (`storeDoc`, `storeSales`, `compensations`,
      `carryoverCompensations`, `deliveryOnlyBookings`, `quiet`). `reports/generate` and the
      financial overview pass NONE — HTTP and error handling exactly as above. With a reader given,
      a failure THROWS (never a silent ₪0). Only the partner screen passes them, and only for a
      request with `figures: "report"`
      (`inProcessReportSources`). `stores-export-new`'s per-store body is
      `services/payments/store-sales.js` (`computeStoreSalesRow` / `buildStoreSalesRow`), run by
      the route AND by the partner screen — one implementation; the carry-over and delivery-only
      queries are `store-report-reads.js`, shared by both paths. Its compensation reader is the
      list route's query for the engine's params (`storeReportCompensationsQuery`).
    - **Earnings reads — identity from the token** (`services/payments/earnings-access.js`,
      no auth at all until 2026-10-30). `partner/{summary,daily-orders}` (`partner/details`,
      flat 15% and never called, was deleted 2026-11-08) (`partnerEarningsAccess`): a dashboard role, or a `shoofi-partner` token whose own
      `storeUsers` doc's `appName` IS the `app-name` header — the handlers pick the store DB from
      that header, so the gate is what stops a partner reading another store. Caller:
      shoofi-partner `screens/admin/payments` (summary, daily-orders); nothing calls `details`.
      **The period is validated before any read, for BOTH answers** (shoofi-server
      `fix/partner-summary-date-validation`, 2026-11-12; `services/payments/partner-period.js`
      `assertPartnerPeriod` / `assertPartnerDay`). Until then neither route checked its dates, and
      an invalid one (`"garbage"`, `"2026-02-31"`) sent `reportPeriod`'s day loop over an invalid
      moment: ~13-19 s of CPU and 1.0-1.6 GB, then "Invalid array length" and a 500, from any
      partner token. Rules: `startDate`/`endDate` both absent (falsy) or both present, each a real
      `YYYY-MM-DD` or a strict ISO 8601 date-time starting with one (read as the Israel day, as
      `reportPeriod` always did), start ≤ end, at most `MAX_PERIOD_DAYS` = 366 days inclusive;
      `month` absent or a real `YYYY-MM`; `period` absent (→ `month`) or one of
      `day|yesterday|week|month|last30` (`custom` only alongside a range); daily-orders `date` = the
      same rule as one `startDate`. Anything else → **400 `{ message, code: "INVALID_PERIOD" }`**,
      before the restricted check. Valid inputs are passed on untouched, so neither answer changes.
      The partner app sends only `period` day/week/month, `month` as `YYYY-MM` (moment locale
      forced to `en`) and a `date` echoed from `dailyData`. `reportPeriod` itself also throws
      `INVALID_PERIOD` on an invalid bound or a > 366-day window, before its loop (the Kopa sales
      route validates its own ≤ 93-day `YYYY-MM-DD` range first). The driver earnings routes
      (`driver/{summary,details}`, `admin/drivers/summary`) still take dates unchecked, but they
      only build Mongo bounds (no day loop): an invalid date gives an empty answer, not a spin.
      Tests: shoofi-server `test/integration/partner-summary-date-validation.js`.
      **What `partner/summary` means (shoofi-server `fix/partner-summary-figures`, 2026-11-08/09)
      — TWO ANSWERS, chosen by the request body. The store-report figures are OPT-IN.**
      - **No `figures` field (or any value other than `"report"`) → the LEGACY answer,
        unchanged.** Every installed partner build sends no flag, and the owner ruled
        (2026-11-09, "i don't want it to effect the existing production version") that a server
        deploy must not change what it shows. `services/payments/partner-summary-legacy.js` is the
        two handlers exactly as on main before the PR (copied verbatim): card / cash = Σ
        (`orderPrice` + drive-in) per method (coins, Shoofi coupons and drive-in INSIDE — matches
        no line of the PDF), the flat-15% `totalCommission` / `partnerEarnings` / per-day
        `commission` / `earnings`, compensations by `items.approvedAt` (daily-orders keyed by the
        body `storeId`). **Never "fix" this module** — its whole job is to keep answering what it
        answered; delete it once no installed build calls without the flag. Pinned byte-for-byte
        by shoofi-server `test/integration/partner-summary-legacy.js` against a golden file
        captured by running main's own handlers on the same fixture.
        **One addition (2026-11-13, invariant 20):** Kopa QR table orders stay in its revenue and
        count fields but leave the flat-15% commission base, and `tableOrdersRevenue` /
        `tableOrdersCount` are added when the period has one. With no table order the answer is
        still main's, byte for byte (the same golden file).
      - **`figures: "report"` → THE STORE REPORT'S FIGURES, from the report's own engine** (owner:
        "show the same values as we show in the report"); a new client build opts in by sending the
        field (`REPORT_FIGURES` / `wantsReportFigures` in `partner-summary.js`). Everything below
        describes this answer. `services/payments/partner-summary.js` runs
      `generateStoreReportData` in-process with `inProcessReportSources`
      (`services/payments/store-report-reads.js`), because a partner token cannot pass the
      engine's dashboard-only self-calls. It adds, subtracts and filters NO money: it picks the
      report's lines out of the engine's result and rounds them to agorot (`reportFigures`).
      **Never re-derive a figure here** — before this the screen had its own gross split (card =
      `orderPrice` + drive-in) that matched no line of the PDF (tortilla 10/2026: card ₪27,443 on
      the tablet vs ₪26,548.73 on the report).
      - **The period** = calendar days, as the admin passes them to `reports/generate`
        (`reportPeriod`): `month` → `YYYY-MM-01`..last day, so a month IS that month's report,
        line for line (verified on prod against 8 sent reports, 09-10/2026: identical, and
        `stored.matchesLive` true). `day`/`week`/custom = the same engine over that window.
      - **Month-only lines** (`MONTH_ONLY`, `null` for any other period): commission (tiered,
        progressive — `calculateCommissionTiered` on the period's total), coins commission, VAT on
        it, contract monthly/one-time charges (billed in full for any period they overlap),
        carry-over compensations (pending NOW, undated), `totalOutcomes`, `totalForTransfer`,
        `balance`. `provisional: true` while the month has not ended or for any non-month window.
        `figures.oneTimeChargesList` (2026-12) itemises `oneTimeCharges` the way the PDF does:
        `[{label, amount, n, total}]` from `reportData.onetimePaymentsList`, `n/total` = the
        installment ("2 מ- 3", `services/payments/installments.js`, reference §8 "Contract one-time
        charges"), null when the row is not a plan. Month-only like its total (`null` otherwise;
        not in `MONTH_ONLY` because it is a list, not a rounded line), not compared in `stored`.
        The partner app shows one sub-row per item under «חיוב חד פעמי» and falls back to the
        single line when the server sends no list.
      - **Days add up.** `dailyData` = the same engine over each business day's SLICE of the
        period's data (in memory, nothing re-read). A day = `[storeReportBounds(day, day).start,
        next day's start)`; orders and bookings placed by their `created` STRING (as the engine's
        query compares it), compensations by `createdAt` (Date). Every additive line sums over the
        days to the period exactly.
      - **`partner/daily-orders`** = the engine for that one day, then the engine over each order
        alone (+ the compensations filed on it): each row carries its report lines (`figures`),
        `amount` = the order's `totalIncomes`, `compensation` = its `compensationsFromShoofi`.
        Σ rows = the day (compensations tied to no order of the day are in the day only). The
        store is the gated `app-name`; a body `storeId`/`partnerId` is ignored.
      - **With the flag, the v1 field names carry the report's lines** (a build that opts in can
        keep the v1 layout):
        `totalRevenue` = `totalIncomes` (סך הכל הכנסות ממכירות), `totalRevenueCreditCard` =
        `creditCardRevenue` (הכנסות באשראי: items − coins − Shoofi coupons on card orders),
        `totalRevenueCash` = `cashRevenue`, counts = orders per method, `totalCoinsUsed`/
        `totalShoofiCoupons`/`totalDriveIn` (+ splits) = `coins`/`couponsFromShoofi`/`driveIn`;
        the five add up to `totalRevenue`. `compensation` = `{ totalApproved:
        compensationsFromShoofi, totalPaidToCustomers/ToDrivers: + carry-over (the PDF's summary
        line), totalPaidToShoofi }`. `dailyData[]` rows: `revenue` = the day's `totalIncomes`,
        `dailyRevenueCreditCard/Cash` = the day's report lines. The full shape is
        `summary.report = { period, monthOnly, provisional, figures, stored }`, every row also
        `figures`. `stored` = the generated report for exactly that month (`store-reports`), with
        `matchesLive` + `differences` — it shows when an order/compensation/contract changed after
        the report was made.
      - **Who sees figures (BOTH answers, checked before the flag):** a dashboard role, or a store
        user with the partner `reports` role
        (`canSeeStoreTotals` → `storeUserHasRole(me, ['reports'])`, the `requireStoreRole`
        predicate; the gate leaves the token's storeUsers doc on `req.partnerStoreUser`). Anyone
        else gets **200** `{ summary: null, dailyData: [], restricted: true }` /
        daily-orders `{ date, orders: [], totalOrders: 0, restricted: true }` with nothing read —
        never a 403. A full report answer carries `restricted: false` (the legacy answer carries
        no `restricted` key, as before). The live app shows the payments tile only to
        `isAdmin && roles ∋ "reports"` (shoofi-partner `userDetailsStore.isAdmin(ROLES.reports)`), a
        subset of `storeUserHasRole` (which also passes an admin with no/empty `roles`), so nobody who
        can open the screen is restricted.
      - **No flat-15% figures in the report answer** (`totalCommission`, `partnerEarnings`, daily
        `commission`/`earnings` are absent; `calculateCommission` contradicts the tiered
        settlement). The report's commission and transfer are `figures.commission` / `.balance`,
        month only. The LEGACY answer still returns the flat-15% fields, on purpose.
        (`partner/details`, `admin/partners` and `admin/analytics` were deleted 2026-11-08.)
      - **Tie-out with «السجل»** (orders invariant 21): legacy `totalRevenue` = Σ(`orderPrice` +
        drive-in) by construction; with the flag, `totalRevenue` (`totalIncomes`) =
        Σ(`orderPrice` + drive-in) of the completed orders when every one is CARD or CASH (prod
        10/2026: 13,535 completed, 0 with another method). An order with no/another method enters
        the report only through its coins and Shoofi coupon credit.
      Tests: shoofi-server `test/integration/partner-summary-report-tieout.js` (mongodb-memory-server;
      `figures: "report"`: the report through its REAL HTTP self-calls vs the partner routes, every
      order/compensation mix, overnight store across midnight and the month edge) and
      `test/integration/partner-summary-legacy.js` (no flag = main's own output byte-for-byte; the
      same golden file pins `stores-export-new` and `generateStoreReportData` without `sources` as
      unchanged by the move to `store-sales.js`).
      `driver/{summary,details}` (`driverEarningsAccess`): a dashboard role (the admin תשלומי נהגים
      screen reads any driver); a `shoofi-shoofir` token whose id IS the body `driverId`; or that
      driver's delivery-company admin — `role: "admin"`, company `isControlledByAdmin`, same
      `companyId`, exactly the checks behind `companyAdminSelf`. Caller: shoofir
      `screens/delivery-driver/payments.tsx` (`driver/details` with the admin's picked driver).
      A missing `driverId` still falls to the handler's 400. **Never a role-only gate** (#281).
    - **Dashboard only, any dashboard role** (`settlementDashboard`; aliased `reportsDashboard`
      in `admin-reports.js` and `driver-reports.js`): `GET /api/payments/delivery-companies`,
      every `/api/payments/admin/reports*` route (14, `generate` included), **every**
      `/api/driver-reports` route (11: `generate`, `reports*`, the company
      `accountant-file-number` PUT), the store `accountant-file-number` PUT,
      `payments/admin/greeninvoice/{businesses,customers}`, and **every `/api/hyp/admin/*` route
      that is not on `utils/restricted-admin-routes.js`** (30: store and courier tax invoices —
      create, create-store/company, cancel, reset, send, invoice-pdf —, `config` and
      `config/switch` (the active invoice provider), and the per-store / per-company HYP
      `status`, `create-account`, `oauth-url`, `distributor-user`, `sync-bank-account`,
      `business-data`, `send-tax-url`, `disconnect`). Until 2026-10-30 every one of them was
      `auth.required` only, so a customer token could generate, approve, send, delete or invoice
      a settlement, switch the invoice provider or disconnect a store's HYP account. Callers: the
      admin web only — no mobile app, no server HTTP self-call, no cron. None is on the restricted
      list (no double gate); the 16 `hyp/admin` routes that ARE (bulk, `send-oauth-link`,
      `update-email`) keep its MASTER_ONLY guard. The accountant keeps his screens (`accountant`
      is a dashboard role). `routes/hyp.js` (do-not-touch) changed only in its import and route
      lines. Prod 2026-10-30: every store/driver report's `generatedBy`/`approvedBy` is an
      admin-dashboard user (live or since deleted). **A business's HYP account is
      narrower since 2027-01-02** (shoofi-server#1030; a store and a delivery company alike, gates in
      `services/catalog/store-finance-access.js`): `distributor-user` and `business-data` take
      `storeFinanceReaders` (master, admin, accountant); `create-account`, `oauth-url`,
      `sync-bank-account` and `disconnect` take `storeFinanceWriters` (master, admin). `status` stays
      open to every dashboard role, with `accountingEmail` / `accountingPhone` `null` for a role that
      may not read them. **Not narrowed, on purpose:** `config/switch`
      stays on the dashboard gate — until 2026-11 the admin audit log never
      recorded it (the audit middleware skips unmapped routes, and no `hyp` route was mapped), so
      there is no evidence which roles used it. Since 2026-11 every `/api/hyp/admin` write IS
      mapped (category `invoicing`, invariant 19), so that evidence now accumulates. Narrowing it
      to `["master","admin"]` is a recommendation that needs the requester's ruling first.
    **Rule:** a route under `/api/hyp/admin`, `/api/driver-reports` or `admin-reports.js`'s
    `/api/payments/admin` is on this gate, on a finance gate above, or on the restricted list, never login-only —
    the test walks the three routers.
    Tests: shoofi-server `test/integration/settlement-admin-auth.js` and
    `test/integration/earnings-reports-admin-auth.js`.
18. **A delivery company's invoices add up to its transfer: what is issued tiles `netTotal`**
    (`create-company-invoice`, `routes/hyp.js`, 2026-11). The company issues the documents to
    Shoofi from its own HYP account. Invoice 1 "אשראי" = `withoutVATIfExempt(earningsByCreditCard)`.
    `additionsAmount` = compensations + bonuses − driverCharges − deliveryBookingFees + coupons +
    cash delivery deals (`promotionDeliveryOf`, invariant 11) + minGuarantee. Shoofi transfers
    `reportData.netTotal`, which equals credit + additions.
    - **Cash delivery deals (fixed 2026-12):** the deal part of a CASH courier payment was in
      `netTotal` but in no invoice line, so the documents fell short by exactly that and the
      reconcile guard refused the report. Nov 2026: 9 reports, ₪10–₪50 each, none issued (e.g.
      אוואב דלברי `6b142d31…`: 11,958 + 1,514 = 13,472 vs 13,507; deals 20 + 15 on orders 9376-1501
      and 5938-3624). Oct 2026 and earlier: 0 reports affected, so no issued document is short.
      Now invoice 2 has the line «מבצעי משלוח במזומן» (VAT-inclusive, never stripped, like every
      addition), and the same term is in every mirror: `companyDocumentAmounts`
      (pre-check), `companyAdditionsLinePrices` (Hashavshevet export), `getExpectedInvoiceAmounts` /
      `ADDITIONS_AMOUNT_EXPR` (missing-invoice badge), the `invoiceAmountAbove9999` list filter in
      `routes/driver-reports.js` (which also gained `totalMinGuaranteeTopUp`), and the admin web's
      `AccountantInvoices.tsx`. Dry run over all 193 Nov 2026 reports: 0 mismatches after the fix.
    - **additions > 0** → two invoices: invoice 1 is the single credit line, and invoice 2 lists
      one row per component. Unchanged by the fix.
    - **additions < 0** → **one** invoice. Invoice 1 gets a second row, `פיצויים מהשליח` = additionsAmount
      (negative), and there is no invoice 2. The route stores the lines it sent as
      `hypCompanyInvoiceItems`. Cancel clears them and copies them into the history entry. Before
      the fix, invoice 1 went out for the full credit amount whenever additions were negative, so
      it overstated the transfer. Three issued prod documents still carry that overstatement: report
      `6a6e104a…` (July, doc 10041, +49), report `6abe840b…` (Sept, exempt, doc 90010, +18) and report
      `6abe8424…` (Sept, doc 10014: 28 invoiced on a −32 net). They were left as they are; cancelling
      and re-issuing them is a human decision.
    - **credit + additions ≤ 0** → **400** and nothing is issued: the company owes Shoofi for the period.
    - **Reconcile guard, on every report:** if the sum of the invoices about to be issued differs from
      `netTotal` by 0.01 or more, the route returns 400. It used to run only when
      `deliveryBookingFees > 0`, and it compared credit + additions even when the additions were
      skipped, so the negative case reconciled on paper. Prod 2026-11-03: 676 of 697 reports
      reconcile. Of the other 21, 19 are already issued. The remaining 2 are uninvoiced Jan–Feb 2026
      reports whose company's exempt status changed after the report was generated, and refusing
      them is correct.
    - **VAT:** `createInvoiceOnBehalf` gives every line the same `vat_type`: `INC` for a licensed
      company (305 — the prices include VAT) and `NON` for an exempt one (300). The credit row is
      VAT-stripped for exempt companies and the additions never are, which matches `netTotal`. The
      fix adds no rounding: prices are sent as `String(number)`, as invoice 1 always was.
    - **EZcount accepts negative lines** when the document total is positive. Prod has 36 additions
      invoices with a negative row, on both 305 and 300 documents.
    - **Hashavshevet export:** invoice 1 is booked from `hypCompanyInvoiceItems` when present
      (`companyCreditInvoiceLinePrices`), and from the single credit line otherwise. Never rebuild it
      from today's rule: the three legacy documents above were single-line.
    - **Flagged, not fixed:** `utils/driver-invoice-status.js` (the "missing invoice" badge) leaves
      `totalDeliveryBookingDriverFees` out of its additions expression, and it still expects a credit
      invoice when credit + additions ≤ 0. (It does carry the cash delivery deals since 2026-12.)
    - **Sending them: sent only when a WhatsApp went out** (changed 2026-11-06, invariant 19). `send-invoice`
      (`routes/hyp.js`) sends both links in one WhatsApp to `contactPhone || phone`, with `לא הופקה` for a
      missing link. It now refuses (409) a document that needs an allocation number and has none, or that
      does not open, and sets `hypCompanyInvoiceSent` only if at least one WhatsApp went out
      (`sendWhatsAppTemplate` returns undefined when it did not); otherwise 502 and step `send` = failed.
      Until then it set the flag even when every WhatsApp failed. The report send
      (`/api/driver-reports/admin/reports/:id/send`) follows the same rule for `status: 'sent'`. The admin's bulk "שלח חשבונית" (2026-11) sends one report at a time and
      counts a success only when `results[]` holds a `success: true`. It always skips reports with no
      invoice. Partial reports (`invoiceStatus.missingAny`) and already-sent ones are skipped by default, and
      the admin can opt in to each, with a warning for partial because of the flag above. Details: reference §6.
    Tests: shoofi-server `test/integration/hyp-company-invoice-negative-additions.js` (licensed and
    exempt, with HYP mocked at `axios.post`) and `test/integration/hashavshevet-movein.js`.

19. **A store → Shoofi tax document is never created for a store whose allocation cannot be
    obtained, and every step of the monthly run is recorded per report** (2026-11;
    `services/invoicing/`, shoofi-server `docs/invoice-step-tracking.md` — read it first).
    On 2026-11-05 GCP 10059 (₪80,276), burger-house 10044 and qamha 10030 were issued in the
    stores' EZcount accounts, never got a מספר הקצאה, and were sent while EZcount showed
    "מסמך לא מוכן". Rules:
    - **The pre-check returns EVERY problem in one pass** (`evaluateStoreInvoicePrecheck`, run by
      `create-store-invoice` before EZcount is called, and by `POST /api/hyp/admin/reports/invoice-precheck`,
      which creates nothing). Always blocks: HYP not connected / no api_key, **business type
      missing** (it picks 305 vs 300; 46 stores had none on 2026-11-05) and an **exempt-vs-non-exempt
      mismatch with EZcount's `u_comp_type`** (smoky-city: ours מורשה, EZcount פטור). מורשה vs חברה only
      warns (both issue a 305 with VAT). **Never resolve a mismatch automatically** — switching a store
      to exempt also zeroes VAT on its customer receipts (payments invariant 9); the admin and the
      business decide.
    - **Blocks only when the document needs an allocation number** (`requiresAllocationNumber`):
      company number missing, and the owner's Tax Authority approval not found / not approved /
      expired / **locked**. Otherwise those only warn. The approval comes from EZcount, never from
      dates we wrote: `getBusinessData` (store key: `maxConsentDate`, `isHaveAccessTokenAndValid`,
      `isTaxAuthorityUserLocked`, `u_comp_type`; 401 for OAuth stores) then the distributor list
      (`maxConsentDate`, `isHaveAccessTokenAndValid`). qamha and aldo had a valid consent and a
      LOCKED user — the old check read only the validity flag. The consent lasts ≈ 3 months
      (`maxConsentDate` sits 91–95 days after `taxUrlSentAt` on prod); the owner renews by opening
      the same `taxMinistryURL` again.
    - **Fail closed.** If the lookup cannot answer, a document that needs allocation is refused
      (`TAX_AUTH_LOOKUP_FAILED`). The old guard failed open, and under the web's `Promise.all` bulk
      run that let GCP and burger-house through. Never restore fail-open.
    - **Steps on the report:** `invoiceSteps.<generate|storeInvoice|shoofiInvoice|allocation|send>` +
      `invoiceStepHistory` (status ok / failed / blocked / pending, Hebrew `reasonHe`, provider `raw`,
      acting admin). EZcount's raw answer is kept on failure AND success
      (`hypStoreInvoiceCreateResponse`). `recordStep` never throws (tracking is secondary).
    - **send-invoice refuses** a store document that needs allocation and has none, or whose link does
      not open (HTTP 429 "not ready" / 417 "awaiting allocation" / a probe that fails), and **marks sent
      only after a WhatsApp that actually went out** — `sendWhatsAppTemplate` RETURNS undefined when it
      did not send. (The company send, invariant 18, still marks sent unconditionally — not changed.)
    - **An all-cash store sends Shoofi's invoice alone** (2026-11-08). No card sales means no store →
      Shoofi document, ever (`create-store-invoice` refuses ₪0). The store still owes Shoofi's invoice
      for the commission on its cash orders. `send-invoice` asks `storeInvoiceRequiredForSend`
      (`utils/store-report-invoice-status.js`): a numeric `creditCardRevenue` with card + drive-in card
      ≤ 0 → skip the allocation/store-link checks, still require Shoofi's link to open, and send
      `monthly_invoice` with {{2}} = `NO_STORE_INVOICE_TEMPLATE_TEXT`. The template is Arabic with 3
      plain-text body variables: month, "فاتورة المحل", "فاتورة شوفي". Only `hypInvoiceSent` is marked.
      **Fail closed:** any card amount > 0, or no numeric `creditCardRevenue`, keeps `STORE_INVOICE_MISSING`
      ("צור קודם חשבונית חנות"), and the derivation points it at `createStoreInvoice`. So every store at
      or above the allocation ceiling still needs its document AND its number. Before this, the store-link
      guard (2026-05-05) blocked every all-cash store: 52 HYP reports May–Oct 2026, none sent (verified
      against respond.io). The derivation treats an old `STORE_INVOICE_MISSING` record as stale once the
      document exists or is not needed.
    - **The mirror: when Shoofi owes the store, the store's invoice goes out alone** (2026-11-08).
      `totalOutcomes` nets `couponsFromShoofi` and `compensationsFromShoofi` against commission + VAT +
      fees (`generateStoreReportData`). When the credits are larger it is ≤ 0: Shoofi owes the store,
      `create-invoice` refuses, and Shoofi has no document, ever. The store still issued its card-sales
      document. `send-invoice` asks `shoofiInvoiceRequiredForSend` (`utils/store-report-invoice-status.js`):
      a numeric `totalOutcomes ≤ 0` → skip Shoofi's link probe, keep the store document's allocation and
      link checks, and send `monthly_invoice` with {{3}} = `NO_SHOOFI_INVOICE_TEMPLATE_TEXT`. It marks
      **both** `hypStoreInvoiceSent` and `hypInvoiceSent`: `hypInvoiceSent` means "this report's
      monthly_invoice went out", and it is the one flag every unsent reader checks (derivation, bulk
      "send only unsent", row, page). **Fail closed:** a missing/non-numeric `totalOutcomes` or any amount
      > 0 keeps `SHOOFI_INVOICE_MISSING`. With neither document the route answers 400
      `NO_INVOICES_TO_SEND` and records nothing, so the 84 no-orders months (outcomes 0, card 0) stay
      quiet. The derivation's `sendable` (Shoofi's document, or the store's when Shoofi's is not needed)
      drives the next action `sendInvoices` and the `ready` chip. Before this such a row sat under
      "מוכן לשליחה" with next action "הושלם". Prod 2026-11-08: 19 reports since 12/2025 had outcomes < 0,
      all from `couponsFromShoofi` (compensations ₪0 on every one); 15 had a store document and no Shoofi
      document, none sent (Falafel Alasil 10/2026: card 143, commission 142.2 + VAT 25.6, coupons 247,
      outcomes −79.20, transfer 222.20, store #10006). **The admin web routes by
      `invoice-steps/invoiceRouting.ts`, never by `invoiceProvider` alone**: only Shoofi's HYP
      `create-invoice` writes that field, so a store-only report has none. A report is HYP when
      `invoiceProvider === 'hyp'`, or it has `hypInvoicePdfLink`, or a `hypStoreInvoicePdfLink` and no
      `greenInvoiceId`. That last clause matters: 219 GreenInvoice-era reports carry a GreenInvoice
      Shoofi document AND a HYP store document with no provider, and they must stay on the GreenInvoice
      route.
    - **Recovering a stuck document = `recheck-allocation`**, read-only at EZcount
      (`getTaxMinistryAllocationNumber`). Never reset + re-create: `reset-invoice` does not cancel at
      the provider (Known status), so that issues a duplicate tax invoice. EZcount's ignoreApproval /
      addApprovalNumber / furtherObjection / cancel stay manual human decisions and are not exposed.
    - **The owner's consent is EZcount's 3-month OAuth grant, not the שופי שופינג permission**
      (2026-11-07, shoofi-server `services/invoicing/tax-consent.js`, `routes/tax-consent.js`, `docs/invoice-step-tracking.md`
      "The consent: status, message and send log"). Owners and accountants see a separate, year-long
      representative permission to שופי שופינג בע"מ in the Tax Authority portal and read it as "approved"
      (shawerma-alarz: "פעיל" there, EZcount's `maxConsentDate` 2026-10-05). Only EZcount's consent allows
      an allocation number. Every admin surface names it "אישור EZcount ברשות המסים — מתחדש כל 3 חודשים"
      and says it is not the other one. Only the file's owner (ID = file number), someone authorised
      for a company, or an authorised accountant can approve. The message names an individual's file
      by its last 3 digits only (`******846`, between U+200E marks so an RTL line does not show it as
      `846******`); a company number is shown in full.
    - **One send path, one log.** `send-tax-url` (store + company), both bulk sends and the renewal
      reminder go through `sendConsentMessage`; the admin's "העתק הודעה עם הוראות"
      (`POST …/tax-consent/message`) logs a `copy`. Every attempt is one `hyp.taxUrlSendLog` entry
      (last 100: who, when, channel, phone, ok from the provider's real answer, stage, template, messageId,
      period); `taxUrlSentAt` only on a real send, never on a copy. Never add a send path that bypasses it.
      The WhatsApp template is `tax-consent-settings.whatsappTemplate` (unset = the legacy two-parameter
      `tax_authority_approval`; a configured name must contain `tax_authority_approval`, which is how
      `utils/whatsapp.js` picks the partner channel and Arabic).
    - **"בדוק עכשיו מול EZcount"** (`POST …/tax-consent/check`) drops the one-minute distributor cache,
      re-reads, and stores the copy with `checkedAt`/`checkedBy`. A check that reaches no EZcount source
      keeps the last good copy (`hyp.taxAuthorityLastCheckError` instead) — it never turns "valid" into
      "unknown".
    - **The renewal reminder messages real owners, so it is OFF by default**
      (`tax-consent-settings{_id:"settings"}.remindersEnabled`, master-only PUT). Daily 10:00 Israel:
      ≤ 14 days before `maxConsentDate`, then once on expiry (within 7 days). Dedupe: one successful send
      per consent period (`maxConsentDate`) per stage. It sends nothing when the live distributor list is
      unavailable, skips exempt issuers and hidden stores, and sends one message per shared account and phone.
      Dry run: `GET /api/hyp/admin/tax-consent/reminders/preview`. Never turn it on in code or a migration —
      an owner flips it. Tests: shoofi-server `test/integration/tax-consent.js`.
    - **Delivery companies get the same (2026-11-06).** A company issues invoice 1 (אשראי) and invoice 2
      (תוספות) to Shoofi from ITS OWN EZcount account (`createInvoiceOnBehalf`, company `api_key`), so the
      allocation rule applies per document: `create-company-invoice` runs `evaluateCompanyInvoicePrecheck`
      (the store core with "החברה", plus phone warnings) with the exact documents it is about to issue,
      fails closed, claims the report, and **saves invoice 1 before requesting invoice 2** (a failure on
      invoice 2 used to drop invoice 1's fields while it existed at EZcount → a retry issued it twice).
      Steps on `driverReports`: generate · companyInvoice · companyAdditionsInvoice · allocation (worst of
      the documents) · reportSend · send. Recovery: `driver-reports/:id/recheck-allocation`; pre-check:
      `driver-reports/invoice-precheck`. A period with `netTotal <= 0` expects no invoice (the route
      refuses it) — the chips and the row say so instead of asking for one. Shoofi → company
      `driver-reports/:id/create-invoice` exists and was never used (0 documents). 129 of 184 companies
      are exempt (300 receipts, no allocation). Tests: shoofi-server `test/integration/company-invoice-steps.js`.
    - **One derivation from the FACTS decides what is wrong** (2026-11-06,
      `services/invoicing/report-facts.js`: `deriveStoreReportState` / `deriveCompanyReportState`).
      It gives the chip (problem → done → ready → open), every problem, the 5 dots, the next action
      and the history. **Every surface uses it**: the chip counts, the "עם בעיה" filter, the stepper,
      the next action, "מה צריך לטפל" and both report pages. Rows carry it as `derived`, and the
      web maps it and decides nothing.
      - **Why:** the first version read only the recorded steps. GCP's October report was created
        before step tracking and has no steps. It was sent, and its doc #10059 (₪80,276) was never
        allocated, yet it showed "הושלם" with "אין בעיות פתוחות".
      - **What it reads:** the report's invoice fields, the issuer doc (business type, company
        number, email, phones, HYP), the cached approval (distributor list + `hyp.taxAuthority`)
        and `requiresAllocationNumber`. It makes no EZcount call per report.
      - **A report with a `fail` or `block` problem is never "הושלם".** A document above the
        ceiling with no stored allocation number is a `fail`:
        - with no recorded check, it is `ALLOCATION_UNVERIFIED` "— מספר ההקצאה לא נבדק" (every
          pre-#438 report);
        - after a recheck that found none, it is "ללא מספר הקצאה".

        Sent in that state gives a `warn` dot and "נשלח לפני שנבדק" / "נשלח עם קישור שלא נפתח".
        Such a report is never "ready" either.
      - **How issuer facts weigh:** they block only while the document is still missing. Approval
        problems block only while a needed number is missing. A lookup that cannot answer is
        dropped.
      - **History for pre-tracking reports** is synthesized from their timestamps (`legacy: true`,
        "לפני מעקב השלבים").
      - **Derived on read, never written back.** No migration of legacy reports. The chips are
        computed in JS (`report-list-derive.js`), because the facts live in per-store DBs; the
        Mongo category filters are gone.
      - **Never add a second category or problem rule** in Mongo or the client.
      - "Tax Authority integration does not exists in your account" from the allocation call
        means the business has no Tax Authority connection at all. It is mapped to `blocked`
        `TAX_AUTH_NOT_CONNECTED`, with the send-link action.

      - **The lists are always bounded** (`services/invoicing/report-period.js`, both routes):
        - no period → the previous calendar month by the Israel calendar;
        - the web opens on it, and the URL keeps it;
        - more than 12 months → 400 `REPORT_RANGE_INVALID`, in Hebrew;
        - the response echoes the period as `range`.

        `dateRange` holds date labels at UTC midnight, and the business-day boundaries are not
        stored. So the filter is an overlap on dates (a custom Sep → Oct report shows under
        October). Never restore an all-time default. Never put `getStoresHypStatus` (a walk of
        every store DB) back on the list path.

      Tests: shoofi-server `test/integration/reports-step-categories.js` (GCP legacy → problem, an
      allocated legacy report stays done, the default period and the cap) and
      `test/integration/report-period.js`.
    - The admin web runs bulk create / send / "בדוק הקצאה" 3 at a time
      (`utils/run-with-concurrency.ts`) with a per-store result, and shows each report's derived
      steps, reasons and next actions (reference §9).
    Tests: shoofi-server `test/integration/hyp-invoice-steps.js`, `test/integration/hyp-store-invoice-guard.js`.

20. **Kopa QR TABLE ORDERS are shown on the store report and settled nowhere** (owner decision
    2026-11-13: shown as their own line with zero commission, not hidden; shoofi-server
    `fix/HIGH-RISK-table-orders-no-commission`). A diner orders from the store's Kopa QR page; the
    order is an ordinary store `orders` document carrying `source: "kopa-qr"` (set ONLY by the
    server route that creates it, never taken from a client body), `receipt_method: "TABLE"`,
    `payment_method: "CASH"`, `table: { id, label }`, `customerId: null`, and no coupon, coins or
    delivery. **The money:** the diner pays the store in cash at the table → the store keeps all
    of it → Shoofi is owed nothing for it and owes the store nothing for it. Shoofi takes no
    commission (the store pays a fixed monthly Kopa fee instead; how that fee is billed is not
    part of this rule).
    - **One classifier: `utils/table-orders.js`** (`TABLE_ORDER_SOURCE = "kopa-qr"`,
      `isTableOrder`, `notTableOrderFilter`, `splitTableOrders`, `tableOrdersTotals`). **Never
      classify on `receipt_method === "TABLE"`**: older data carries "TABLE" from other paths and
      those orders are settled as ordinary orders; the shoofi-server test fixture carries one.
    - **The sales row** (`buildStoreSalesRow`, `services/payments/store-sales.js`) reads them with
      the unchanged query and **splits them off first**; every figure is then computed over the
      remaining orders exactly as before. Table orders produce only `tableOrdersCount` and
      `tableOrdersRevenue` (Σ `orderPrice`), and those keys exist **only when the window holds a
      table order**, so every other row and report is byte-identical (pinned against main's own
      output, `test/fixtures/table-orders/main-5b5ba2f8.golden.json`). `generateStoreReportData`
      copies them into the details block of `reportData` (same condition). They are in none of
      `totalOrders`, `cashRevenue`, `revenueForCommission` (so they can never move the tier),
      `totalIncomes`, `totalOutcomes`, `totalForTransfer`, `totalForInvoice` or `balance`. A
      period with ONLY table orders settles to the contract charges alone.
    - **Shown:** the PDF prints «הזמנות שולחן (קופה)» under פירוט מכירות when the count is > 0;
      the admin `ReportDetail` shows it under פרטים נוספים; the `ReportsList` Excel appends two
      columns at the END of every row only when some report in the export has table orders
      (`src/views/admin/reports/tableOrders.ts`). Never inside a total.
    - **Partner summary with `figures: "report"`** (and Kopa's sales screen, which is that
      answer): `figures.tableOrdersRevenue` / `figures.tableOrdersCount` are always numbers (an
      older report has no key, and 0 is the truth for it); v1 `tableOrdersRevenue` /
      `tableOrdersCount`; the card / cash order COUNTS exclude them; a table order's daily-orders
      row carries `isTableOrder: true` and `amount` 0. So the «السجل» tie-out (invariant 17)
      becomes `totalIncomes + tableOrdersRevenue`.
    - **The legacy partner summary** (no flag): table orders stay inside its revenue and count
      fields (that screen shows gross sales) and leave the flat-15% base of `totalCommission` and
      each day's `commission`, so `partnerEarnings` / `earnings` carry their full amount;
      `tableOrdersRevenue` / `tableOrdersCount` are added only when the period has one. The legacy
      daily-orders list is untouched (it lists them, `shippingMethod: "TABLE"`).
    - **Left out entirely, at the query (`notTableOrderFilter()`), because they are not Shoofi's
      turnover:** `POST /api/payments/admin/overview` and the legacy `/stores-export`
      (PaymentManagement, flat 15%), the exec dashboard (`collectOrders`, its new-store probe,
      `collectDailyRevenueBefore`, daily-pulse `readOrders`) and instant-answers.
    - **Inherited with no change:** the live financial overview runs the engine (no line shown; a
      store with only table orders has no settlement activity, invariant 9), the exec billing
      metrics read stored reports, and courier settlement never sees them (no delivery).
      **Deliberately not changed:** store analytics and the Kopa orders / products / customers
      reports (the store's own business: a table order is a CASH order there). Not reviewed:
      `services/hq/money-audit/` (its `no-commission` check reads order totals per store).
    - **Deploy order:** the server carrying this rule must be live before the QR route writes
      its first `kopa-qr` order. An older server settles a table order as a cash order, with
      commission.
    Tests: shoofi-server `test/integration/table-orders-settlement.js` (byte-identical to main
    without table orders; with them only `tableOrders*` changes; no tier move; the PDF line; the
    HTTP readers), and the unchanged `test/integration/partner-summary-legacy.js` golden.

21. **Courier RULE bonuses are paid through the EXISTING bonuses row — off by default, frozen per
    booking in a ledger, and the switch never removes money** (owner decisions 2026-11-20 and
    2026-11-25; shoofi-server `feat/courier-bonus-rules`, `docs/courier-bonuses.md`). **The money:**
    Shoofi pays it, on top of everything else, whatever the payment method. On a CASH delivery the
    courier kept the fee at the door (invariant 2) and the bonus is still owed by Shoofi.
    - **Payment = `delivery-company.drivers-bonuses`**, the manual-bonus collection: the report pays it
      as `totalBonuses`, so `routes/driver-reports.js` is unchanged (byte-identical to main) and the
      company's additions invoice (`routes/hyp.js`, invariant 18) and its mirrors already carry it —
      invoice 1 + invoice 2 still tile `netTotal`. There is no separate report line and no invoice
      change. No VAT step for any business type (like every `totalBonuses` row) — **owner ruling
      2026-11-26: keep it so for VAT-exempt companies too** (paid exactly like manual bonuses). Not in
      the hourly minimum's `earned` base.
    - **The switch:** `shoofi.store {id:1}.courierBonusesEnabled`, only a literal `true` is on
      (`services/courier-bonuses/store.js loadSettings`). Off → nothing new is earned and the courier
      route answers `{ enabled: false }`. **Off never removes money:** manual bonuses, the rule-bonus
      rows already written, and earned-but-unwritten ledger rows (the pay step runs with it off) are
      all paid. Gate on the admin routes: `settlementDashboard` (owner ruling: keep it).
    - **Earning = the ledger** `delivery-company.drivers-rule-bonuses`, written ONLY by the background
      sweeper (`services/courier-bonuses/sweeper.js`, every 5 min, Redis lock `courier-bonuses:sweep`,
      started in the `shouldRunCrons` block) — never in the delivery completion route. One row per
      earning unit, unique `bookingId`; the amount is frozen against RULE edits (earning never rewrites
      a row; the only later writes are the `paidToBonusesAt` stamp and the cancel step below). Unique index before any insert; a run whose index build fails
      writes nothing. Only `status "4"`, non-delivery-only bookings, delivered in the last 48h, after
      the switch went on and after the rule was created.
    - **A twin pays ONCE** (owner ruling 2026-11-25, `evaluate.js buildUnits`): the sides of one twin
      group carried by the same courier are one unit, evaluated once all of them are delivered, on the
      sum of their fees (both shipping prices + the twin fee; a fixed rule pays once). One paying row
      (unique `twinKey` = `twinGroupId:driverId`) + a covered row (`amount: 0`) per other side, so a
      side never earns alone later. A twin split between two couriers earns per courier.
    - **The window is decided by the booking's CREATION time** (`book-delivery.created`, Israel wall
      clock); a window crossing midnight keeps its tail on the day it started. Pickup zone =
      `area.cityId`. At most one rule per unit, highest wins.
    - **The payable row** (`services/courier-bonuses/payout.js`): one `drivers-bonuses` row per courier,
      company and Israel CALENDAR day of the booking's creation (so it lands in the delivery's report
      month), with the add route's fields + `source: "courier-bonus-rules"`, `createdBy` the same,
      reason «בונוס שעות שיא – <rule>», `date` = that day 12:00 Israel. **Idempotent:** the amount is
      RECOMPUTED from the ledger and `$set` (never `$inc`), under a unique partial index
      `{source, driverId, deliveryCompanyId, date}` built before the first write. An admin may delete a
      generated row in the bonus screen; the ledger route then shows `payment: "missing"`.
    - **Cancelled after earning → removed AUTOMATICALLY** (owner ruling 2026-11-26,
      `services/courier-bonuses/reconcile.js`, every sweep, **switch on or off** — the report already
      drops the delivery's fee, it pays `status "4"` only). Ledger rows not voided, booked in the last
      40 days, whose booking status now starts with `-`: every side cancelled → each row VOIDED (kept:
      `amount 0`, `voidedAmount`, `voidedAt`, `voidReason "order-cancelled"`, `twinKey` unset); a twin
      with a live side → recomputed on the live sides' fees with the FROZEN rule (`ruleAmountKind`,
      `ruleValue`), the earning moved to a live side if the paying one was cancelled (`movedFrom`).
      Changed rows are unstamped, so the payable row is recomputed with `$set` and **deleted when the
      day drops to 0** (never a zero row); the day they were paid on before is recomputed too.
      **The lock:** if the company's driver report covering that day is past draft (`status` ≠ draft,
      or `invoiceSent` / `transferPerformed`), NOTHING changes — rows get `cancelHold` and the ledger
      shows `payment: "cancelled-after-report"` for a manual decision; deleting the report releases
      it. A draft report does not lock (`staleDraftReportId` on the rows: regenerate it).
      **Back from cancelled** (11-27): a cancelled booking can be reassigned and delivered after all
      (`/admin/reassign` and the courier start/complete calls do not check status). A VOIDED row does not
      block earning: the sweeper earns it again ON THE SAME ROW for whoever delivered it, history in
      `revivals[]`; a twin side revived by the courier still holding the twin's bonus rejoins it
      (`reconcile.js reviveTwinSides`, paying row recomputed on all delivered fees). Switch on only.
      The ledger's `payment: "differs"` compares the payable row with the courier's WHOLE day (also for
      the order card's one row).
    - **Readers:** the courier route's `manualBonuses` EXCLUDES the `source` rows (they are its
      `ruleBonuses`); the admin bonus list shows them as stored. Everything reading `netTotal` /
      `totalBonuses` follows: the financial overview, the courier next-payout route (#624), the
      spend dashboards. MASAV is built from an uploaded Excel (decoupled).
    - **Routes:** `/api/shoofiAdmin/courier-bonuses/{settings,rules,rules/:id,rules/:id/preview,ledger,
      by-booking/:bookingId}` behind `settlementDashboard` (audit-logged writes); `GET
      /api/delivery/driver/me/bonuses` and `.../me/bonuses/by-booking?ids=` behind `driverSelfAction`
      (own rows only). The by-booking pair is "the bonus on the order" (owner ruling 2026-11-26): the
      admin's order card and the courier's history / task. Shapes: reference §6.
    Tests: shoofi-server `test/integration/courier-bonus-{rules,sweeper,report,routes,cancel}.js` (the report
    suite runs ledger → drivers-bonuses → the real engine → `companyDocumentAmounts`).

22. **The courier app's "next monthly payout" is the driver report's `netTotal`, never a figure of
    its own** (`GET /api/delivery/driver/me/payout`, shoofi-server `feat/courier-next-payout`,
    2026-11-16; server `docs/courier-payout.md`). Read only, nothing is paid or written.
    - **The payout day** is a platform setting, `courierPayoutDay` (1–28) on the `shoofi` `store`
      document, saved whole by the admin «Shoofi Settings» screen (card «שליחים»). The server and the
      admin web both read anything that isn't an integer 1–28 as **null** = not set. Before it, no
      payout date existed anywhere: MASAV's `paymentDate` is typed per file and never saved
      (`routes/admin/masav.js`).
    - **Which month** (Israel calendar, `nextPayout`): on day T with payout day D, T ≤ D → paid on
      D this month for LAST month's report; T > D → D next month for THIS month (still accruing).
      Unset → no date, current month. This encodes practice (monthly calendar report generated in
      the first days of the next month: the 179 October reports were created Nov 1–12) plus the
      owner's "paid the following month on the payout day". It is not stored on any report.
    - **The amount** (`courierPayoutAmount`): reports already generated inside the month count at
      their STORED `netTotal` (any status: admin hour overrides live only there), and the days no
      report covers go through `generateDriverReportData` with the WHOLE company document (the
      exempt ÷VAT needs `businessType`). Cash-vs-card, coupons, bonuses, compensations, charges,
      delivery-only fees and the hourly top-up are therefore exactly invariant 2 and the report's
      `netTotal`. A report crossing the month boundary or two overlapping reports (the driver
      overlap guard skips `sent` reports) → `amount: null`. Negative is returned as is, never clamped.
      Verified 2026-11-16 on prod data (read only): the engine re-run for October reproduced the
      stored `netTotal` of 40/40 one-courier companies exactly.
    - **Only a courier who IS his company is shown an amount.** A report and its transfer belong to
      a delivery company (`accounting.bankAccount`), never a courier. `resolveDirectPayee`: the
      company has exactly one `role: "driver"` record (any status, as the report counts them), no
      `role: "admin"`, is not `isControlledByAdmin`, and every report / engine row is his. Otherwise
      `amount: null` (prod 2026-11-16: 166 company ids have one driver; 30 have 2–27).
    - Never re-derive any term of `netTotal` there. If the report's formula changes, this follows
      for free; a local formula would silently disagree with what MASAV pays.
    Tests: shoofi-server `test/integration/courier-payout.js` (date math across month/year ends and
    the UTC-evening hour, the real engine on in-memory Mongo against a fixture, stored-vs-live,
    the payee rule, the route's gate).

## Kopa till sessions & reports (phase 5)
*(shoofi-server@feat/kopa-phase1, 2026-11-12; "no money without a shift": shoofi-server@feat/kopa-phase5 407a0533, 2026-11-12. Detail: reference §12.)*
**Till money is the store's own in-store money and is SEPARATE from settlement.** The Kopa till
(`services/kopa/till-sessions.js`, `till-reports.js`, `receipts.js`) reads `kopaTillOrders`,
`kopaTillSessions` and `kopaDrawerMovements` only. It never reads or writes `orders`, and it
feeds nothing on this page: no store report, commission, `totalForTransfer`, MASAV, or Shoofi
invoice. A Z report is the store's cash-up, not a payout figure. Do not add till sales to any
settlement sum. If that is ever wanted, it is a new owner decision, not a fix.
(Kopa **QR table orders** are a different thing: they ARE `orders` documents, and invariant 20
keeps them out of settlement by their `source`.)
- **One open session per store**, enforced by a fixed-`_id` lock doc (`OPEN_LOCK_ID`) in
  `kopaCounters`. `_id` uniqueness holds without any built index.
- **Z number = `nextSeq(db, "zReport")`, gapless, taken only on close**, through ONE
  `closeSession`. The route and the auto-close cron both call it. The order is: claim
  (`{ _id, status: "open" }` → `closing`), then count, then number (recorded at once), then
  freeze. A lost race or a refused close burns no number. A counting failure re-opens the
  session. The only gap is a crash between `nextSeq` and the write that records it.
- **expected cash = openingFloat + CASH payments − CASH refunds + drawer in − drawer out**.
  CASH counts `amount`, never `tendered`. difference = countedCash − expected, or null.
  The window is `[openedAt, closingAt)` on `payments[].at` / `refunds[].at`. Tips, discounts
  and staff meals come from orders paid (`closedAt`) in the window. `gross` (all payments)
  INCLUDES tips, because `total` excludes the tip and the payments cover `amountDue`.
- **No money without a shift** (`services/kopa/till-session-gate.js`, owner decision
  2026-11-12). A new payment with a money method (CASH, EXTERNAL_CARD, TRANSFER, CHEQUE, OTHER)
  and every new refund need an OPEN session. Otherwise the answer is 409 `NO_OPEN_SESSION`
  ("Start the shift before taking money") and nothing is written. "closing" is not open.
  UNPAID, a `clientPaymentId` / `clientRefundId` replay, and every non-money action (orders,
  lines, discounts, tips, cancels, the kitchen screen) need no session. Each new entry carries
  `sessionId`, which is for TRACING: **the Z still counts by `at` in the window.** Do not
  switch the Z to `sessionId` without an owner decision.
  - **Why no money falls outside every Z, even in a race:**
    - A money write first reserves a lease on the session doc (`moneyLeases`, conditional
      on `status: "open"`) and raises `lastMoneyAt` (`$max`). The close claim is conditional
      on `open` too, so no write reserves after the claim.
    - `closeSession` then waits for the leases to clear (`waitForMoneyWrites`) before it
      counts, and ends the window at `windowEndOf` = max(claim time, lastMoneyAt + 1 ms).
      This also covers the auto-close cron's stale tick time.
    - An entry's `at` is clamped to ≥ `openedAt`, and `openSession` opens no earlier than the
      last Z's `closedAt`, so windows never overlap.

    Keep all four (the reserve's `status: "open"` condition, the wait, the window extension and
    the open clamp). Each one has a red test.
  - **Known limit:** a write that holds its lease over `LEASE_MS` (10 s) is presumed dead. The
    close records it in `ignoredMoneyLeases`. If it lands later it is in no Z, and its release
    logs `[kopa] till money landed after its Z was counted`.
- **Closed sessions are immutable.** The opening float is editable only while open (owner,
  audited). Drawer movements need a manager PIN, have no edit route, and are counted only via
  the session's `drawerMovementIds` (`$push` conditional on `status: "open"`).
- **Receipts as the store (EZcount) are BUILT BUT OFF and HIGH-RISK / BLOCKED for go-live.**
  `issueReceipt` refuses unless `kopaStoreSettings.receipts.enabled === true` (no route sets it)
  AND `store.hyp.status === "connected"` AND the payload has no blockers. It also refuses
  `createInvoiceOnBehalf` as its adapter (`ADAPTER_UNFIT`): that function always makes Shoofi the
  customer and sends `payment_type: 4`. It is the store→Shoofi settlement document and cannot
  carry a till receipt. Going live needs a dedicated adapter in `utils/hyp.js` (do-not-touch, so
  it needs owner approval), an accountant ruling on tips and negative discount lines, and an
  EZcount account per store. VAT comes from `utils/vat.js` only. Doc type 320, or 400 when
  `isVatExempt`. Note the settlement path uses 305/300 for the same distinction.
  Tests: shoofi-server `test/integration/kopa/{till-sessions,till-reports,receipts}.js`.

23. **A store-funded ITEMS coupon is the store selling cheaper: it lowers the income lines and is
    not «קמפיינים»** (owner ruling, Sari 2026-12-02: "the charged amount via card is already
    after discount, because the customer didn't pay the full price"). Orders created from
    `STORE_COUPON_NET_INCOME_FROM` (default `2026-11-01T00:00:00+02:00`, env override; a far-future
    value is the rollback) — `services/payments/store-coupon-net-income.js`.
    - **Si** = the store's share of the ITEMS discount, never above it: `min(S, D)` for a public
      `order_items` coupon (`isItemsOnlyCoupon`), the store ITEMS share of a `full_discount`.
      Delivery coupons, `delivery_price`, store delivery deals, customer-specific coupons, the
      legacy `type: 'free_delivery'` snapshot and coins: unchanged.
    - **CARD:** Si leaves `campaigns` AND `creditCardRevenue`, so `totalForTransfer` is identical
      to the agora (`(card − Si) + driveIn − (outcomes − Si)`), while **both tax invoices drop by
      Si**: the store's (`totalForInvoice`, HYP/EZcount line `creditCardRevenue + coinsCreditCard −
      coinsCreditCard`, GreenInvoice, the 330 credit note, `allocation-check` — all read
      `reportData.creditCardRevenue`) and Shoofi's (`totalOutcomes`, its «קמפיינים» line =
      `reportData.campaigns`). `routes/hyp.js` is unchanged: it reads the stored fields.
      Card income then equals what was charged for items (`total − (delivery − delivery deal) −
      driveIn`) — 61/61 November card orders checked. Shoofi's share H of a public SPLIT coupon
      stays implicit, as before (income P − C − S, above the charged P − C − D by H).
    - **CASH from the cash cutoff** (invariant 7): the share is already not billed; Si lowers
      `cashRevenue` to the cash collected for items. Display only.
    - **CASH before the cash cutoff:** untouched — the share is still billed there, and moving
      it would RAISE the transfer.
    - **ONE Si, subtracted once from each figure.** Si is `storeItemsShareOutOfCommission`
      (`services/payments/commission-net-coupon.js`) — the same helper and the same per-order cap
      the commission base uses (invariant 3, `COMMISSION_NET_OF_STORE_COUPON_FROM`). This rule never
      touches the commission: `stores-export-new`'s `totalRevenueCreditCard/Cash` and
      `totalAppliedCouponsSum` stay gross, the commission base subtracts Si once
      (`totalStoreCouponsOutOfCommission`), and the income netting happens in
      `generateStoreReportData` AFTER commission. The two cutoffs are separate env vars on purpose
      (different rules, same 2026-11-01 default): note the commission drops Si on cash BEFORE the
      cash cutoff too, where the income layout leaves the line alone. With both on, the transfer =
      both off + the commission (and its VAT) saved — pinned in
      `test/settlement-matrix/store-coupon-net-income.test.js` ("ONE Si") and the matrix.
    - **Re-render safety:** the PDF keys the new layout on `reportData.incomeLayout`
      (`'store-items-coupons-net'`), written only when the report nets something, together with
      `storeItemsCouponsCreditCard`, `storeItemsCouponsCash`, `storeItemsCouponsList` (information
      list «הנחות שהחנות נתנה בקופונים (לידיעה בלבד — כבר נוכו מההכנסות)»). A report generated
      before it re-renders (`generate-pdf-html`) exactly as sent; every other report is
      byte-identical. A card campaigns row carries `storeItemsNetAmount` inside `stores-export-new`
      only; the stored `campaignsList` keeps the remainder (a row at 0 is dropped).
    - Readers that follow automatically (stored fields): the PDF, the partner money view
      (`partner-summary.js`, plus an info figure `storeItemsCoupons`), the admin report screen /
      Excel export / financial overview, `movein.js`, exec billing metrics. The exec
      `coupon-funding.js` mirror still counts Si as `storeItems` (it is the store's money).
    - Pinned: the settlement matrix's invariant 8 (every scenario settled with the layout on and
      off) and `test/settlement-matrix/store-coupon-net-income.test.js`.

26. **Money 360 («כסף 360») reads the settlement engines, it never re-derives them — and it is
    master-only with private bank bytes** (shoofi-server `feat/money-360`, 2026-12-16; numbered 26
    because open docs PRs hold 24 and 25).
    - A month snapshot (`shoofi.money-month-snapshots`, `_id` `YYYY-MM`) is a PICK of
      `getFinancialOverview`'s totals (`services/money-360/snapshots.js` `buildSnapshot`), keeping
      the engine's field names; revenue = `commission` + `withoutVAT(...)` of the VAT-inclusive
      contract / drive-in / delivery-only parts, Shoofi-funded by PAYER (invariant 8) with VAT as
      paid. Shoofi-funded compensations to CUSTOMERS are not summed (a coupon one is counted when
      redeemed, inside `couponsFromShoofi`; a cash one has no payout path) — never add them back.
      Coins are never Shoofi spend. No snapshot = `null`, never 0; an open month is an estimate.
      Own cash is never guessed: acquirer money in transit counts only months covered by BOTH a
      snapshot with card sales and bank rows; a gap or a negative result makes it — and own cash
      and runway — null with a reason.
    - The cron and the backfill have no admin token, so the overview runs with `inProcess: true`:
      the store engine gets `inProcessReportSources` (`services/payments/store-report-reads.js`, the
      partner screen's readers, tied to the HTTP route by `partner-summary-report-tieout.js`) as
      its 6th argument. The screen's default path still calls it with five arguments
      (`test/integration/money-360-snapshot.js`). Never "fix" the cron by minting a token.
    - Closed = 15 days after the month AND no `missingReports` AND no failed store; a closed
      snapshot changes only by `POST /api/money-360/recompute/:month`.
    - Every `/api/money-360/*` route is `auth.required` + `checkAdminRole(["master"])` in the
      router; `test/integration/money-360-routes.js` 403s every route for admin, manager and
      accountant. Bank statement bytes live in `money-bank-files` in Mongo (never the public-read
      CDN), served with `Cache-Control: private, no-store`. Bank rows dedupe on
      `_id = sha1(date|amount|balance|description|details)`; a running-balance break refuses the
      upload (409 `CHAIN_BROKEN`) unless forced. VAT only through `utils/vat.js` (invariant 4).
    - The payout-run check compares the "Partner & courier payouts" rows of month X's run days
      (≥ `payoutRunMinRows` rows on a day) with snapshot[X−1] `owedStores + owedCouriers`; the
      delta is information for a person, it never moves a payout. Payroll and card-bill rows are
      matched to the month's salary / card-charge GROUP (bank net vs gross is information, never a
      required equality). Details: reference §13 and
      shoofi-server `docs/money-360.md`.

27. **A store's debt is carried between monthly reports and cleared ONLY by offset against a later
    positive month — derived, never a counter, and never on an invoice** (owner decisions, Sari
    2026-12-16; shoofi-server `services/payments/store-debt.js`, `docs/store-debt-ledger.md`).
    (Numbered 27: open claude-plugins #600 / #622 / #648 claim 24 / 25 / 26. #622 documents an
    earlier, different design — shoofi-server#825 / shoofi-delivery-web#531, a mutable
    `accounting.carriedDebt` that changes `balance` — which this replaces; do not merge both.)
    - **The rule:** `total = monthBalance + debtBefore` (debtBefore ≤ 0); `netForTransfer = max(0,
      total)`; `debtAfter = min(0, total)`; `offsetApplied = monthBalance > 0 ? monthBalance −
      netForTransfer : 0`. A negative month grows the debt and pays 0; a positive month pays off the
      WHOLE debt it can first. Worked example (cremerie-de-leclair): −11,500 + 10,318.18 → transfer 0,
      −1,181.82 carried. `round2` on every figure (the stored balance has a float tail).
    - **Where it starts:** the report whose period starts on/after `STORE_DEBT_OFFSET_FROM` (default
      `2026-12-01T00:00:00+02:00`, compared to `dateRange.startDate`; stored periods are UTC midnights,
      so December is in and November out either way). The openings are the debt AFTER the November
      2026 reports — **never move the cutoff earlier**, it would count November twice. Rollback = a
      far-future value + restart, then delete + regenerate any report that already carries a block.
    - **Opening:** `shoofi.store-debt-openings`, one doc per `appName` `{amount ≤ 0, asOfPeriodEnd:
      "2026-11-30", note, setBy, setByName, setAt, history[]}`. Seeded by
      `scripts/seed-store-debt-openings.js` (dry run by default; `--apply --env <abs path>`; refuses a
      ח.פ mismatch and never overwrites a different existing amount). Corrected only by an owner:
      `PUT /api/admin/store-debt/:appName/opening` (`checkAdminRole(["master"])` in the route line,
      audit `set_store_debt_opening`). **No "payment received" entry, on purpose.**
    - **debtBefore(report N)** = the opening walked through that store's reports with a period start
      ≥ the cutoff and before N, by each report's own stored `balance`. Derived at generate time and
      stored as `reportData.debtCarry = {debtBefore, monthBalance, offsetApplied, netForTransfer,
      debtAfter}` — only when debt is in play (debtBefore < 0 or the month < 0); otherwise absent and
      net = balance. So delete + regenerate of the SAME report gives the same block. A read failure
      fails the report (`generation_error`): a report without its debt would pay the whole month.
      Computed in the generate ROUTE, never in `generateStoreReportData` — the financial overview and
      the partner screen run the engine for arbitrary ranges, where a store-level debt means nothing.
    - **Stale, never rewritten:** deleting / regenerating an EARLIER report, or correcting the
      opening, changes the walk for later reports. Their stored block is left as is; every read
      (`annotateDebtCarry` in the reports list and detail, the debt screen) adds `debtCarryStale` +
      `debtCarryLive`. The fix is delete + regenerate of the later reports, in period order.
    - **Never in an invoice / outcome figure:** `totalOutcomes`, `totalForTransfer`, `balance`,
      `totalForInvoice`, commission, VAT and every `routes/hyp.js` line are the month's own (invariant
      1). The contract one-time types «יתרת חוב מחודשים קודמים» / «יתרה מחודש קודם» are kept as they
      are (owner, 2026-12-16) and are simply no longer used for this — a row of them would still bill.
    - **Readers of the net:** the PDF transfer box (`debtCarryBalanceHTML`: יתרה מחודשים קודמים /
      יתרה חודש נוכחי / קיזוז חוב / יתרה להעברה + «יתרת חובה לחודש הבא» in red; a report without the
      block renders byte-identically), the admin reports list / detail / Excel (three columns at the
      end), the (commented-out) send email, and the MASAV file below. NOT yet: the partner money
      screen (`partner-summary.js` shows `balance`), the financial overview, exec billing metrics and
      money-360 (shoofi-server#857 reads a negative `totalForTransfer` as `owedStoresNegative`; it
      should read the debt from `store-debt-openings` + `debtCarry.debtAfter` instead, or it counts a
      month's negative balance that a later month already offset).
    - **MASAV from the reports:** `POST /api/admin/masav/from-reports {month, format}` (master, audit
      `masav_from_reports`; `services/payments/masav-from-reports.js`): one row per report whose period
      starts in the month (Israel calendar), amount = the net, only net > 0; bank details from
      `<appName>.store` → `accounting.bankAccount` (`companyId` 9 digits, `bank` exactly one of the 12
      banks via `masav-banks.js` — a port of the web's `israeli-banks.ts`, to be replaced by
      `utils/bank-codes.js` when shoofi-server#615 merges —, `branch`, `accountNumber`). Listed and left
      out, never guessed: draft, `transferPerformed`, stale block, missing / unknown bank details. Same
      record generators as the Excel route, which is unchanged. Read-only dry run, November 2026: 108
      reports → 86 paid (₪398,364.18), 21 nothing to transfer, 1 left out (alnajah-library, bank stored
      as "מרכנתיל 17").
    - Pinned: shoofi-server `test/integration/store-debt-ledger.js` (the rule incl. the worked example,
      negative month, full offset, delete + regenerate idempotency, stale after an earlier change or an
      opening correction, the cutoff, owners-only routes, MASAV net > 0 + bank details + stale refusal +
      the 128-char records, the PDF with and without the block).

28. **A MASAV file from the reports pays each report ONCE — recorded per file in `masav-batches`, never
    by `transferPerformed`; couriers are paid per COMPANY at the stored `netTotal`** (owner, Sari
    2026-12-17; shoofi-server `services/payments/masav-batches.js`, `services/payments/masav-courier-reports.js`,
    `routes/admin/masav.js`, `docs/masav-from-reports.md`). (Numbered 28: open claude-plugins #600 / #648
    claim 24 / 26, 27 is the store debt.)
    - **Money trace (couriers):** card delivery → Shoofi collected the fee and owes it to the courier's
      company; cash delivery → the courier kept it. The driver report already nets both into
      `reportData.netTotal` (invariants 2, 18, 22). The file pays that STORED number to the delivery
      company's `accounting.bankAccount` — never recomputed, never DriverPayments.tsx's formulas, and
      **never a row per driver**: `reportData.driverPayments` is the same money split by driver.
    - **Courier selector** (`selectCourierMasavPayouts`, `POST /api/admin/masav/couriers-from-reports`,
      master in the route line, audit `masav_couriers_from_reports`): `shoofi.driver-reports` touching
      the month (Israel days). Skipped with a reason, never guessed: `duplicate_month` (ANY second
      report of the company touching the month skips ALL of them — the driver overlap guard ignores
      `sent` reports, so a sent half-month and an approved month can coexist), `not_full_month` (must
      be exactly the 1st–last Israel day), `draft` (only `approved` / `sent` pay), `no_net_total`,
      `no_company`, `missing_bank_details` (`bankDetailsOf` + `masavBankCode`, the store checks).
      `netTotal ≤ 0` → `notPaid`. Record name = the first of `nameHE`, `company_name_hyp`, the report's
      `companyName` with Hebrew/Latin letters — CP862 cannot carry Arabic (prints blank, as stores).
    - **The guard:** building a `.201` (either kind) inserts one `masav-batches` doc BEFORE the file is
      sent (no record → no file): `{kind: "stores" | "couriers", month, createdAt, createdBy,
      createdByName, rows: [{reportId (string), appName | companyId, name, amountAgorot}], excluded:
      [{reportId, …, reason}], repeated: [reportId], totalAmountAgorot, filename, serialNumber,
      paymentDate, cancelledAt?, cancelledBy?, cancelledByName?, cancelReason?}`. The preview marks a
      row already in a live batch of the same kind `alreadyInBatch` («כבר בקובץ מס״ב מ-<date>», unticked
      by default in the web); **the server holds it out of the file unless the body names it in
      `allowRepeat`** — the guard does not depend on the web's ticks. `exclude: [{reportId, reason}]`
      leaves a row out and records why. `POST /api/admin/masav/batches/:batchId/cancel` (master, audit
      `cancel_masav_batch`) clears a batch's flag only — no report or amount changes. Never set or
      read `transferPerformed` for this (no flow sets it on driver reports; the store selector still
      skips a report where a human set it).
    - **Edited amounts go through the manual upload, inside the guard** (owner 2026-12-17): «הורד לאקסל»
      sheet 1 = only the ticked rows as `Name, ID, Bank, Branch, Account, Amount` (+ `ReportId`, `Kind`,
      `Month`), sheet 2 = the full list. Uploaded to `POST /api/admin/masav/generate`, rows WITH
      `ReportId` are checked and recorded (`planManualUpload`): one kind + one month per file, a
      `ReportId` must exist in that kind's collection and appear once (else 400); a `ReportId` in a live
      batch → **409 with the rows, never silently dropped**, unless the form field `allowRepeat`
      (comma-separated ids or `all`) names it (web: «כלול בכל זאת»). The batch is recorded before the
      file is sent with `source: "manual-upload"`, `originalFilename`, `unlinkedRows` and the UPLOADED
      amounts. Rows without `ReportId` (a hand-made Excel): no batch, no check, the `.201` bytes as
      before. The edited-vs-report difference is handled outside the system; excluded payees are paid by
      reopening the month — both decided, not built. Reason chips: «חסרה חשבונית» / «הקצאה» /
      «חיבור להייפ» / «אחר».
    - Read-only dry run, November 2026 (2026-12-17): 193 company reports (all exactly 1–30 Nov) → 35
      paid ₪75,622.85, 129 with `netTotal ≤ 0`, 29 drafts skipped; no duplicate, no bank problem.
    - Pinned: shoofi-server `test/integration/masav-couriers-and-batches.js` (one row per company not
      per driver, status rule, exact month incl. Israel-midnight storage, duplicates and a straddling
      report, ≤ 0, missing netTotal, bad bank / unknown company, transferPerformed ignored, exclusion
      recorded, flag → held → `allowRepeat`, cancel 409/404, kind isolation, the store file through the
      same guard); `test/integration/masav-manual-upload-batches.js` (manual upload with ReportId: batch at
      the edited amounts, 409 + `allowRepeat`, mixed kinds/months / unknown / duplicate 400, legacy
      unchanged and byte-identical); shoofi-delivery-web `src/utils/masav-list.test.ts` (tick defaults,
      request lists, the Excel rows, the upload-ready workbook's sheet order / columns / included rows).

## Contract one-time rows — what the code does (facts, verified 2026-12-15)
`<appName>.store` → `accounting.contract.onetimePayments[]`, rows `{id, type, name, amount,
startDate, untilDate}`, amount gross (VAT included). Anyone writing or reading them must know:
- **Billed in full in EVERY report whose range the row's dates touch** (`isPaymentActiveInRange`,
  `routes/payments/admin-reports.js`) — a row over 3 months bills its amount 3 times; that is the
  instalment plan, labelled "(n מ- m)" by `services/payments/installments.js`. A single-month row
  is start = until.
- **The HYP 305 line shows the row's `type` only** (+ the instalment suffix), never its `name`
  (`routes/hyp.js` create-invoice: `details: payment.type || 'חיוב חד פעמי'`). A «קמפיין» row
  therefore reads almost like the coupon line «קמפיינים» on the same invoice.
- **Rows with amount ≤ 0 are dropped from the invoice LINES while the invoice amount
  (`totalForInvoice` = the report's outcomes) still counts them** — a negative row makes the lines
  disagree with the total. Never write a negative or zero row; a credit is a 330 by hand.
- **No post-report lock on contract rows** — the contract screen can edit or delete a row whose
  month a report already billed, and nothing re-bills it (unlike compensations, invariant 10).
  **Exception: ad-package rows** (`packageId` set) — `services/ad-packages/billing.js` never changes
  or removes a row a `storeReports` report (any status) covers.
- **The contract screen saves the WHOLE `accounting`** it loaded (shoofi-delivery-web
  `ContractDetails.tsx` → `POST /api/store/update`). Since shoofi-server feat/ad-packages-billing
  the route keeps the STORED package rows (`keepPackageRows`): rows with `packageId` in the body are
  ignored, the stored ones are written back (a row added since the screen loaded survives, a
  removed one does not come back); every other row is exactly as sent. The screen does not yet
  show package rows read-only (shoofi-delivery-web follow-up).
- **Ad-package rows** (ad-packages domain, slice E): written only for `method: "deduct"`, type
  «קמפיין», start = until = the 1st of the service month, one per instalment, amount = price +
  paid social, `id: pkg-<saleId>-<YYYY-MM>`, `packageId` = `saleId` = the `store-packages` _id.
  A closed store's future rows are silently not billed (`getSettlementStores` skips a non-live
  store with no activity) — `billing.storeClosed` moves them to package debt.

29. **A business's papers and contract live in its FILE, and only an approval or a recorded change writes
    `accounting`** (shoofi-server `routes/business-contracts.js`, `services/business-contracts/`,
    `docs/business-contracts.md`, 2026-12-31; admin web `src/views/admin/business-contracts/`; the business's
    page: shoofi-website `contract/index.html`).
    - **One file per dealer / company number** (`shoofi.business-files`), shared by all of its stores. Bytes and
      contract texts are encrypted with `BUSINESS_DOCS_KEY`. Never add a public route that takes a request / file /
      store id: the public page's request comes from its session.
    - **What an approved contract writes** to `<app>.store.accounting`: dealer type and number, bank, contact and
      commission tiers. The one-time and monthly charges are NOT written; a person adds them when they are due.
    - **An existing business:** bank and dealer type change only with a paper; a bank change also needs a recorded
      call to the phone already on file. The old value is kept in the file's history.
    - A missing or expired withholding certificate never blocks a store or a payment.
    - **Who:** documents and terms = master / admin / accountant; decisions = master / admin; a manager prepares and
      sends their own contracts without bank numbers or documents; the master contract and the switches = master.
    - Signing, the opening gate and reminders are switches, OFF by default. With signing on, a sales lead becomes
      `joined` only through an approved contract (`markSigned`); with the gate on, `assertMayOpen` must run in every
      path that writes `business_visible` / `isCoomingSoon` (a store that is open or has sold is never touched).
    - **`accounting` is read by master / admin / accountant and changed by master / admin**
      (`services/catalog/store-finance-access.js`; menu-catalog invariants 27 and 28).
    - **Google Drive import** (`services/drive-import/`, `docs/drive-import.md`): fills missing papers only. It never
      replaces one, never writes `accounting`, and its Drive scope is read-only. A stored paper carries `importItem`;
      retry and undo go by that mark.

## Known status (human-confirmed — do NOT "fix")
- **FIXED, keep it that way:** the overlap guard now covers sent reports; VAT is centralized
  in `utils/vat.js`.
- **FIXED 2026-10, keep it that way:** `couponsFromShoofi` credits the discount APPLIED on
  the order (capped by Shoofi's share), not the coupon's nominal value per redemption — see
  invariant 7. **INTENTIONAL, do NOT "fix":** the customer-specific `coupon.value` fallback
  that credits a store-paid `COMP-*` compensation coupon (it offsets the one-time
  `compensationsToCustomers` charge).
- **INTENTIONAL, do NOT "restore":** delete accepts **any** report status (2026-08-03). The
  old "only draft reports can be deleted" guard was removed on purpose so a wrong report that
  already went out to a store/driver can be regenerated. Deleting a report that carries an
  issued tax invoice only **warns** (logging `hypInvoiceDocUuid`, needed by
  `/api/hyp/admin/reports/:id/cancel-invoice` once the row is gone) — cancelling or
  credit-noting at the provider stays a separate, manual step.
- **RULED by the owner (Sari, 2026-11-22) — was OPEN since 2026-10-26:** `stores-export-new`
  read a percentage-split (`splitType: 'percentage'`) `type: 'percentage'` coupon's
  already-in-shekels `storeDiscount` as percentage points and billed
  `storeDiscount × orderPrice / 100` (₪0 in prod: the only 2 such coupons are 100% Shoofi).
  **Ruling: a percent split's shares are SHEKELS whatever the coupon's `type`; a coupon
  without a percent split keeps today's reading exactly.** Implemented once, in
  `couponShareIsPercentPoints` / `storeCouponShare` (`lib/payments/calc.js`), used by every
  reader (invariant 7), in the HIGH-RISK PR `fix/HIGH-RISK-percentage-coupon-store-billing`;
  coupon drafts now offer `store_percentage_off` (invariant 13). Two choices made with it
  that the owner should know (invariant 7): a percent split's share is bounded by its own
  order's `applied × storePercent` (twin legs), and a missing share is derived the same way
  rather than billed ₪0. Prod replay: 0 billed differences on 23,754 coupon orders.
- **RULED by the owner (Sari, 2026-11-22), "only from now":** on a CASH order the store's coupon
  share was billed although the store had already given it at the door — a public `order_items`
  coupon (and Shoofi's share never credited), and the items share of a `full_discount`. Fixed
  for orders created from `CASH_COUPON_SETTLEMENT_FROM` (default 2026-12-01T00:00:00+02:00)
  only (invariant 7, "CASH from the cutoff"; HIGH-RISK PR
  `fix/HIGH-RISK-cash-coupon-settlement`). **Do NOT move the cutoff back to correct older
  months**: every prod order before it keeps today's numbers, including the ones in sent
  reports (replay: 50 orders / ₪1,316.59 would move with a 2025-01-01 cutoff). Correcting a
  past month is a compensation, decided by a human.
  **Follow-up, RULED the same day ("cash ends where card ends"):** a customer-specific
  `order_items` coupon with a partial Shoofi share (₪10 of ₪15) left the store at P on card and
  P − ₪5 on cash. From the same cutoff, cash credits the whole D, so it ends at P too. Card
  is unchanged. Prod exposure: 0 orders (replay above).
- **OPEN — flagged, needs a decision (found 2026-11-22, not fixed):** customer-specific coupons
  whose order snapshot is `type: 'free_delivery'` with `discountType: 'order_items'` (VF94YFIN,
  UNX26RLC, FKXXFK2J, LBLTY60M; settled Feb–Aug 2026: 94 CASH orders credited ₪1,487 and 104 CARD orders; the
  UNX26RLC document itself now says `discountType: 'delivery'`). D is the delivery FEE (total =
  orderPrice), yet settlement credits it as an items coupon (`min(H, D)` via
  `couponsFromShoofi`), and `couponDeliveryPortion` returns 0 for it, so the courier side sees
  no delivery discount either. On card the store ends at P, which is correct. On cash the store
  looks over-credited and the courier under-paid. This is unverified against what the courier
  actually handed over. The cash items rule deliberately skips this shape; fixing it is a
  separate ruling.
- **OPEN — flagged, needs a decision:** `reset-invoice` only clears the *local* invoice fields;
  it does **not** cancel the document at GreenInvoice/HYP, so a following `create-invoice`
  issues a **second** invoice. Do not silently change behavior — ask.
- **Awareness — five stuck store documents (Sari, 2026-11-05: do NOT auto-cancel or re-issue; recovery
  is the owner + "בדוק הקצאה", invariant 19):** GCP 10059 and burger-house 10044 (`Refresh token has expired` — consent never
  valid), qamha 10030 and 10027 (user LOCKED at the Tax Authority), aldo 10002 (`Not Acceptable`, user
  LOCKED). All five were already sent. Cancelling or re-issuing any of them is a human decision.
- **Awareness — `cancelInvoice` is not a plain cancel.** `utils/hyp.js` calls EZcount
  `/v2/api/taxMinistry/documents/reverseTax/{uuid}`, which per EZcount's docs cancels the document AND
  issues a zero-VAT reverse-charge document. Flagged 2026-11-05, not changed.
- **Awareness:** MASAV from an uploaded Excel is **decoupled** from the reports — payout amounts are
  re-keyed into an Excel by a human. Since 2026-12 a second path builds the file straight from a
  month's reports with the net after the carried debt (invariant 27), and since 2026-12-17 a courier file
  from the driver reports plus the `masav-batches` double-payment guard (invariant 28); the Excel path
  joins that guard when its rows carry `ReportId` (the upload-ready workbook, edited amounts) and is
  unchanged for a hand-made Excel. Hardcoded GreenInvoice
  `businessId`/`itemId` constants exist.
- **Awareness — a report PDF on Spaces is published, not protected.** All **8**
  `PutObjectCommand` call sites in this repo pass `ACL: "public-read"`, with no exception:
  `routes/payments/admin-reports.js:239` (store settlement), `routes/driver-reports.js:687`
  (courier settlement), `utils/invoice-mail.js:123` (the customer invoice PDF),
  `backfill-invoices.js:193` (the bulk variant — one run republishes every historical
  invoice), `utils/images-service.js:36`, `utils/image-variants.js:127`,
  `routes/product.js:113` and `services/social-posts/render-service.js:204`. Counting by
  grep overshoots: `routes/payments.js:14`, `routes/payments/admin.js:14` and
  `routes/payments/summaries.js:14` **import** `PutObjectCommand` and never call it — dead
  imports from the `payments.js` split. The URL handed back to the admin —
  `https://shoofi-spaces.fra1.digitaloceanspaces.com/reports/<appName>/<reportId>.pdf`
  (`admin-reports.js:233`, `:247`) and `driver-reports/<companyId>/<reportId>.pdf`
  (`driver-reports.js:679`, `:691`) — carries no token, so anyone holding it reads a
  store's or a courier's whole period. Note this is the **origin** host; the invoice URLs
  in `routes/order.js` use the `.cdn.` host instead, the one place the two differ. Read
  "on Spaces" as "the code publishes it", never as "behind the admin login" — whether a
  given object is actually reachable also depends on bucket settings that code can't tell
  you, but `routes/order.js` handing these URLs to customers is the behavioural proof.
- **Awareness — report ids are enumerable *within a monthly run*.** `<appName>` is the
  public `app-name` slug (returned by unauthenticated `routes/shoofi-admin.js:766` and
  `routes/store.js:193`); `<companyId>` is a `delivery-company.store` ObjectId, not a slug.
  `<reportId>` is a Mongo ObjectId minted client-side by the driver — neither report doc
  sets `_id`, it is read off the insert (`admin-reports.js:1604`, `driver-reports.js:1158`).
  Under the pinned `mongodb@^3.3.3`/`bson@1.x` that is timestamp + **5 random per-process
  bytes** + counter, so cold guessing is infeasible. But every report in one monthly run is
  inserted in a single loop in a single process, so they share those bytes and differ only
  by a consecutive counter: **one leaked report id exposes that whole batch's ids by
  arithmetic** — i.e. every store's settlement for that month. Worst case in the repo is not
  the report key at all but `utils/invoice-mail.js:121`, `invoices/doc-<providerDocId>.pdf`,
  where the id is a short sequential provider number.
- **Awareness — you cannot un-send those links, so design around them.** This is a
  **property, not a bug to fix opportunistically**: `pdfUrl` is stored on the report doc
  (`admin-reports.js:1630`, `driver-reports.js:1168`) and has already gone out as parameter
  `{{2}}` of the WhatsApp `monthly_report` template (`admin-reports.js:2491`,
  `driver-reports.js:1575`) — not by email; that block is commented out at
  `admin-reports.js:2423-2433` and `sendEmail` is required and never called. A URL sitting
  in a third party's WhatsApp thread is less revocable than one you mailed, and WhatsApp's
  own link-preview fetch is an unauthenticated reader. Flipping the ACL breaks reports that
  have gone out. When a NEW artefact must stay internal, keep the bytes in Mongo and serve
  them from an admin-gated route — `routes/ai-tasks.js:718` (`...adminOnly`, `sendFile()` at
  `:706` with `Cache-Control: private`) and `routes/team-tasks.js:752` both do this — and cap
  one file per document well under the 16MB BSON limit, the way
  `services/ai-tasks/constants.js:180` pins `MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024`.

## The settlement matrix — the money regression gate (shoofi-server `test/settlement-matrix`)
**A change to coupon / deal / coins / gift-card / settlement code must keep `test/settlement-matrix`
green; add a scenario for any new discount shape.** shoofi-server `docs/settlement-matrix.md`.
- **What it is.** One declarative table (`test/settlement-matrix/scenarios.js`, 71 scenarios: every
  coupon type × funding, repeat use, auto-apply stacks, store deals, combo, coins, gift cards,
  customer-only delivery coupons, referral, pickup, drive-in, twin orders, legacy shapes). Each runs
  CASH and CARD, created before and after `CASH_COUPON_SETTLEMENT_FROM` (+ an October run, before
  `COMMISSION_NET_OF_STORE_COUPON_FROM`), through the real routes over
  fake Mongo. Each order is then settled ALONE through `buildStoreSalesRow` +
  `generateStoreReportData` + the courier pipeline captured from `routes/driver-reports.js`, and read
  against `lib/oracle.js`. It runs in `npm test` in ~2 s.
- **The oracle**, before commission / VAT / fees:
  - the store ends at P − S − coins (+ drive-in − Shoofi's cut);
  - the courier ends at the full fee (+ the twin combination fee base on a primary);
  - Shoofi ends at −H;
  - the three add up to what the customer paid.

  Cash before the cutoff keeps the old billing, stated per scenario as `legacyCashShort` (the
  "only from now" ruling).
- **Invariants on every order:**
  - conservation;
  - cash ends where card ends after the cutoff;
  - the commission equals the card twin's, on both sides of the cutoff;
  - the commission is 10% (the matrix contract) of P + drive-in − `Si` (the scenario's store ITEMS
    coupon share) from the commission cutoff; every scenario also runs in OCTOBER, before both
    cutoffs, where it must be 10% of P + drive-in (invariant 3);
  - no report line under the wrong coupon code;
  - the twin legs add up to one discount and to the combined charge;
  - the income layout (invariant 23): each order is also settled with `STORE_COUPON_NET_INCOME_FROM`
    switched off (`lib/settle.js` `layoutOff`) — transfer, commission and «קופונים משופי» identical;
    «קמפיינים», «הכנסות באשראי», `totalForInvoice`, `totalOutcomes` lower by exactly the card share;
    cash before the cash cutoff untouched. This holds for `pinned` shapes too.
- **Two ways a scenario is not judged by the oracle:**
  - `pinned`: a legacy shape whose right settlement is an open question. Today: a
    `type: 'free_delivery'` + `discountType: 'order_items'` coupon (UNX26RLC). These assert today's
    numbers only.
  - `knownIssue`: a defect found and not yet fixed. The scenario keeps the correct oracle;
    `known-issues.js` pins the exact problem lines, and the test turns red when they change. Today:
    none (TW6, the twin per-leg rounding, was fixed in shoofi-server#693).
- **The live runner** is `scripts/e2e/settlement-matrix` (`npm run e2e:settlement`). It plays the
  same table against a local server. It refuses anything but local Mongo, a local server, a
  non-production NODE_ENV and an `E2E_SANDBOX=1` server, and restores what it touched (checked by
  per-collection counts).
- **A red scenario** names the run, the order and the party, e.g.
  `[CASH, after cutoff] order: store got 36.3, expected 47.3 (short ₪11)`. Fix the code. Change a
  scenario's `expect` only for a new owner ruling, and say so in the PR.

## Recipe — change a payout or invoice amount
1. **Trace the money first**: who collected (cash/card) → who is owed → which formula line.
   Write that trace in the PR body. If you can't trace it, don't change it.
2. Change the **one** formula line; never introduce a new rounding or VAT point.
3. Show a **before/after worked example** for one real report period.
4. Verify: `npm run lint` (0 errors), `docs:check`, the settlement matrix
   (`TZ=UTC npx ava test/settlement-matrix/matrix.test.js`, also part of `npm test`), and a dry run
   of report generation if infra allows. Never claim an invoice/MASAV change is correct without a
   sandbox.

## Definition of done
Inherit `_shared-guardrails.md` §7, plus: preserve the transfer formula, the cash-vs-card
branch, the commission base (invariant 3: the charged items price, net of the store-funded
items-coupon share from its cutoff), and invoice idempotency guards. Keep
`test/settlement-matrix` green and add a scenario for any new discount shape. When in doubt on
real money, **stop and ask**.
