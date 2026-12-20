# Accountant / Settlement / Payouts — Domain Context

> last-verified §13 Money 360 «כסף 360» (a rule's payee never matched to another item by amount, a store's name as the payee = payout-extra, POST ledger/items/:id/merge + mergedImportKeys, the list `suggestion`, importer vendorKey + recent-run monthly, partnerMoneyHeld null without bank rows, estimateReason / missingReportsCount / engine.missingReportStores): shoofi-server@feat/money360-autofix / 2026-12-20; earlier §13 (snapshots, ledger, private bank statement, payout-run check, forecast, workbook import; financial-overview inProcess): shoofi-server@feat/money-360 / 2026-12-16; §5 HYP create-account company number checked before HYP (9 digits + check digit, codes + Hebrew messages, companyIdCheck, redacted HYP logs): shoofi-server@fix/hyp-create-account-crn + shoofi-delivery-web@fix/hyp-create-account-crn / 2026-12-09; §5/§8 one-time charge installments "(N מ- M)" (services/payments/installments.js; PDF, HYP line text, partner oneTimeChargesList; start date required): shoofi-server@fix/installment-number + shoofi-partner@fix/installment-number + shoofi-delivery-web@fix/installment-number / 2026-12-04; §6b (the courier app's next payout, CORE invariant 22): shoofi-server@feat/courier-next-payout / 2026-11-16; §7a server invoice bank line (utils/bank-codes.js, the same 12-bank list and exact matching; utils/hyp.js + utils/greeninvoice.js import getBankNumber from it): shoofi-server@fix/HIGH-RISK-invoice-bank-list / 2026-11-15; §7a (the one bank list, stored NAME or CODE, exact match after normalising, unknown values flagged in the MASAV Excel): shoofi-delivery-web@fix/bank-codes-export + shoofi-shoofir@fix/bank-codes / 2026-11-14; §3 CASH coupon rule from the cutoff (CORE invariant 7): shoofi-server@fix/HIGH-RISK-cash-coupon-settlement / 2026-11-22; §4 Kopa QR table orders (CORE invariant 20: split off the sales row, `tableOrders*` only, every reader listed): shoofi-server@fix/HIGH-RISK-table-orders-no-commission / 2026-11-13; §4 (partner/summary + daily-orders validate their period first, 400 INVALID_PERIOD; reportPeriod guards its day loop): shoofi-server@fix/partner-summary-date-validation / 2026-11-12; §12 (Kopa till sessions, Z/X, drawer, till reports, receipts built-but-off; till money separate from settlement): shoofi-server@feat/kopa-phase1 / 2026-11-12; §12 "No money without a shift" (session gate, money leases, window end): shoofi-server@feat/kopa-phase5 407a0533 / 2026-11-12; §1/§4 (partner/summary + daily-orders = the store report's figures from generateStoreReportData in-process, opt-in via `figures: "report"`, else the legacy answer unchanged; stores-export-new's body in services/payments/store-sales.js): shoofi-server@fix/partner-summary-figures / 2026-11-09; §3/§4 (flat-15% routes deleted: partner/details, admin/partners, admin/analytics): shoofi-server@chore/remove-flat-15-commission-routes / 2026-11-08; §5 (send-invoice when Shoofi owes the store): shoofi-server@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK + shoofi-delivery-web@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK / 2026-11-08; §5 (send-invoice for an all-cash store): shoofi-server@fix/send-invoice-no-store-doc + shoofi-delivery-web@fix/send-invoice-no-store-doc / 2026-11-08; §5/§8/§9 (the owner's EZcount consent): shoofi-server@feat/tax-consent-renewal + shoofi-delivery-web@feat/tax-consent-renewal / 2026-11-07; §6/§8/§9/§10: shoofi-server@fix/report-problems-from-facts + shoofi-delivery-web@fix/report-problems-from-facts / 2026-11-06 (report state derived from the facts); §5/§8/§9/§10: shoofi-server@feat/invoice-allocation-guard + shoofi-delivery-web@feat/invoice-allocation-guard / 2026-11-05
> last-verified §7/§8 MASAV upload-ready workbook + manual upload with ReportId recorded as a batch (source, 409 / allowRepeat) + «חיבור להייפ» chip: shoofi-server@fix/masav-nits + shoofi-delivery-web@fix/masav-nits / 2026-12-17; §7/§8 MASAV couriers from the driver reports + the masav-batches double-payment guard + exclusions + the list Excel (CORE invariant 28): shoofi-server@feat/masav-payout-lists + shoofi-delivery-web@feat/masav-payout-lists / 2026-12-17; §2/§7/§8/§9 the store debt carried between monthly reports (CORE invariant 27: store-debt-openings, reportData.debtCarry derived at generate from the opening + earlier reports' balances, stale on read, owners-only GET /api/admin/store-debt + PUT …/opening, POST /api/admin/masav/from-reports with the net and the store's bank details, the reports list / detail / Excel / PDF readers, «יתרות חוב חנויות» screen): shoofi-server@feat/store-debt-ledger + shoofi-delivery-web@feat/store-debt-ledger / 2026-12-16; §5 HYP create-account company number checked before HYP (9 digits + check digit, codes + Hebrew messages, companyIdCheck, redacted HYP logs): shoofi-server@fix/hyp-create-account-crn + shoofi-delivery-web@fix/hyp-create-account-crn / 2026-12-09; §5/§8 one-time charge installments "(N מ- M)" (services/payments/installments.js; PDF, HYP line text, partner oneTimeChargesList; start date required): shoofi-server@fix/installment-number + shoofi-partner@fix/installment-number + shoofi-delivery-web@fix/installment-number / 2026-12-04; §6b (the courier app's next payout, CORE invariant 22): shoofi-server@feat/courier-next-payout / 2026-11-16; §7a server invoice bank line (utils/bank-codes.js, the same 12-bank list and exact matching; utils/hyp.js + utils/greeninvoice.js import getBankNumber from it): shoofi-server@fix/HIGH-RISK-invoice-bank-list / 2026-11-15; §7a (the one bank list, stored NAME or CODE, exact match after normalising, unknown values flagged in the MASAV Excel): shoofi-delivery-web@fix/bank-codes-export + shoofi-shoofir@fix/bank-codes / 2026-11-14; §3 CASH coupon rule from the cutoff (CORE invariant 7): shoofi-server@fix/HIGH-RISK-cash-coupon-settlement / 2026-11-22; §4 Kopa QR table orders (CORE invariant 20: split off the sales row, `tableOrders*` only, every reader listed): shoofi-server@fix/HIGH-RISK-table-orders-no-commission / 2026-11-13; §4 (partner/summary + daily-orders validate their period first, 400 INVALID_PERIOD; reportPeriod guards its day loop): shoofi-server@fix/partner-summary-date-validation / 2026-11-12; §12 (Kopa till sessions, Z/X, drawer, till reports, receipts built-but-off; till money separate from settlement): shoofi-server@feat/kopa-phase1 / 2026-11-12; §12 "No money without a shift" (session gate, money leases, window end): shoofi-server@feat/kopa-phase5 407a0533 / 2026-11-12; §1/§4 (partner/summary + daily-orders = the store report's figures from generateStoreReportData in-process, opt-in via `figures: "report"`, else the legacy answer unchanged; stores-export-new's body in services/payments/store-sales.js): shoofi-server@fix/partner-summary-figures / 2026-11-09; §3/§4 (flat-15% routes deleted: partner/details, admin/partners, admin/analytics): shoofi-server@chore/remove-flat-15-commission-routes / 2026-11-08; §5 (send-invoice when Shoofi owes the store): shoofi-server@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK + shoofi-delivery-web@fix/send-store-invoice-no-shoofi-doc-HIGH-RISK / 2026-11-08; §5 (send-invoice for an all-cash store): shoofi-server@fix/send-invoice-no-store-doc + shoofi-delivery-web@fix/send-invoice-no-store-doc / 2026-11-08; §5/§8/§9 (the owner's EZcount consent): shoofi-server@feat/tax-consent-renewal + shoofi-delivery-web@feat/tax-consent-renewal / 2026-11-07; §6/§8/§9/§10: shoofi-server@fix/report-problems-from-facts + shoofi-delivery-web@fix/report-problems-from-facts / 2026-11-06 (report state derived from the facts); §5/§8/§9/§10: shoofi-server@feat/invoice-allocation-guard + shoofi-delivery-web@feat/invoice-allocation-guard / 2026-11-05

> **Who you are:** the agent that owns **money OUT + the books** — computing what stores
> and delivery companies/drivers are owed, issuing tax invoices, and generating bank
> payouts. This is distinct from `payments` (money IN / charge acceptance). You inherit
> `_shared-guardrails.md`. **This is the highest-stakes correctness domain on the
> platform: a wrong number here pays a real store or driver the wrong amount.** Your
> default mode is *investigate and propose*; touch computation code only via a **draft PR
> flagged HIGH-RISK**, and never claim a payout formula is right without tracing the money.

## 0. Scope & the hard line
Files: `routes/payments/{admin-reports,admin,summaries}.js`, `routes/driver-reports.js`,
`routes/admin/masav.js`, `routes/hyp.js` (EZcount invoicing), `lib/payments/calc.js`,
`utils/{hyp,greeninvoice,invoice-provider}.js`.
**🔒 CLAUDE.md do-not-touch overlap** (money/identity — sign-off + draft HIGH-RISK PR):
`routes/hyp.js`, `utils/hyp.js`, `utils/invoice-provider.js`, `lib/payments/`. You also
depend on `routes/order.js` (source of order amounts) but **never edit it** — that's orders/payments.
**Not yours:** charge acceptance/tokenization/Apple Pay = `payments`; driver *assignment* = `delivery`.

## 1. The mental model you must hold — CASH vs CARD (get this or you'll pay wrong)
Every order the customer pays is `items + delivery + driveIn` (minus coins/coupons). What
happens next depends entirely on **who physically collected the money**:
- **CARD** → **Shoofi** captured it and is the hub. Shoofi pays the store its items revenue
  (minus commission etc.) and pays the driver the delivery fee — both **outward, via MASAV**.
- **CASH** → the **driver collected cash at the door**; it never touches Shoofi. The driver
  **keeps the delivery fee in cash** (`actualDriverPayment = 0` from Shoofi) and **owes the
  store the items money**. Shoofi still earns commission on cash orders — it collects that by
  **deducting it from the store's card-based bank transfer.**

**Consequence:** a store's bank transfer is computed from **credit-card revenue only, minus
ALL outcomes** (commission on cash orders included). A mostly-cash store can have a
**negative balance** (owes Shoofi) — nothing in the code settles or carries it, and a 330 does
not (the code issues 330 only to cancel a whole report's invoice; CORE mental model). Internalize this
before touching any settlement math.

## 2. Store settlement reports — `routes/payments/admin-reports.js`
**Generate**: `POST /api/payments/admin/reports/generate`  — per store (or all
`business_visible` stores). Every `/api/payments/admin/reports*` route, the `accountant-file-number` PUTs, the two
`greeninvoice` reads and every `/api/driver-reports` route take `settlementDashboard` (any
dashboard role; aliased `reportsDashboard`), not `auth.required` alone (CORE invariant 17). Pre-generate **guards** (all skip on failure):
1. exact-duplicate (same store+day-range) ; 2. **overlap vs reports of ANY status**
(`checkOverlappingReports` — a sent report blocks too; CORE invariant 5); 3. **orders-closed** ( —
no store `orders` in `{"1","6"}` in range; reads the store-DB `orders` collection, which HAS
status — the snapshot rule is respected); 4. **compensations approved**
(`validateCompensationsApproved`): no item still pending (status not 1/2) that moves the
store's money (`payingParty` or `compensationFor` = `business`), over the report's own
compensation window with BSON `Date` bounds. Before 2026-10 it compared Date fields to strings
and never fired (CORE invariant 5).
It also returns `pendingCompensations` (`[{compensationId, orderNumber, items}]`): the
failure is pushed to the generate response, stored on the `store-report-failures` row and
returned by `GET /reports/failed-stores`, and the admin (GenerateReports / ReportsList
failed-stores view) links each one to `/admin/compensations?orderNumber=…`.
Then `generateStoreReportData`  → insert `storeReports` `status:'draft'` → HTML→PDF→Spaces.

**The money-critical totals** (`admin-reports.js`) — memorize:
```
totalIncomes    = creditCardRevenue + cashRevenue + coinsTotal + driveInTotal + couponsFromShoofi
totalOutcomes   = totalCommission + vat + oneTimeFees + monthlyFees + campaigns
                  + compensationsToCustomers + compensationsToDrivers + compensationsToShoofi
                  + carryoverToCustomers + carryoverToDrivers + driveInShoofi
                  + totalDeliveryBookingStoreFees
                  - couponsFromShoofi - compensationsFromShoofi
totalForTransfer = creditCardRevenue + driveInCreditCard - totalOutcomes   ← the MASAV/bank figure
totalForInvoice  = creditCardRevenue + driveInCreditCard                    ← tax-invoice gross
balance          = totalForTransfer   (no VAT adjustment for any businessType — CORE invariant 1)
```
**From the 2026-12 report, what is PAID is the net after the store's carried debt** (CORE invariant 27,
`services/payments/store-debt.js`): the generate route adds `reportData.debtCarry = {debtBefore,
monthBalance, offsetApplied, netForTransfer, debtAfter}` when debt is in play (`netForTransfer = max(0,
balance + debtBefore)`); none of the figures above moves. `GET /reports` and `GET /reports/:id` add
`debtCarryStale` / `debtCarryLive` (the stored block vs the live ledger; display only, a failure is
logged and ignored). Readers of the net: the PDF box (`debtCarryBalanceHTML`), the admin list / detail /
Excel, the MASAV file from the reports (§7).
Revenue comes from an internal self-call to **`stores-export-new`** (§4, the real engine; its
per-store body is `services/payments/store-sales.js` since 2026-11). The engine's optional
`sources` argument replaces its reads with in-process readers — only the partner screen passes
them, for a request with `figures: "report"` (§4, CORE invariant 17). The POST forwards the generating admin's `authorization` + `app-type` (`selfCallHeaders`,
`services/payments/settlement-access.js`), and a 401/403 from it throws (`throwIfSelfCallRefused`)
instead of saving the report on ₪0 card revenue (CORE invariant 17).
Commission base = the FINAL items price charged (CORE invariant 3), minus `paymentData.totalStoreCouponsOutOfCommission`
(the store-funded items-coupon share of orders from `COMMISSION_NET_OF_STORE_COUPON_FROM`, default 2026-11-01,
`services/payments/commission-net-coupon.js`; shown as `reportData.storeCouponsOutOfCommission` when > 0).
`vat = calculateVAT(totalCommission)` (`utils/vat.js`).

**Windows** (`services/compensations/report-window.js`, CORE invariant 10): orders, coins,
coupons and delivery-only fees use `storeReportBounds` → `[start, end]` business-day bounds
(offset strings). Compensations use `storeCompensationWindow` → `[start, endExclusive)` Dates,
where `endExclusive` is the next day's business-day start — passed to the two
`GET /api/shoofiAdmin/compensations` self-calls (`payers=['business']`,
`recipients=['business']`) with `endExclusive=true`, and stored on the report as
`reportData.compensationWindow`. Those self-calls go out over HTTP to an **admin-only** route
(CORE invariant 16). They forward the caller's `authorization` + `app-type`
(`compensationSelfCallHeaders`), and a 401/403 throws (`throwIfCompensationFetchRefused`). That
turns into a recorded `generation_error` on `POST /reports/generate`, or a flagged store on the
financial overview, never a report with ₪0 compensations. Carry-over compensations
(`appNameBackfill.pendingReportCarryover`) are deliberately NOT date-filtered.

**Compensation lock** (`checkCompensationLock`, called from `rejectIfCompensationPeriodClosed`
in `routes/shoofi-admin.js` on add / `edit/:id` + `PUT :id` / `approve-item` / `DELETE :id`):
409 `compensation_period_closed` when a money-moving change (`affectedParties`) hits a
compensation whose `createdAt` is inside an existing store report's window (by `appName`) or
driver report's window (by `deliveryCompanyId` = `item.deliveryCompany._id`). Delete +
regenerate the report to reopen. The admin web (`CompensationManagement.tsx`,
`CompensationModal.tsx`) shows generic error toasts and does not yet surface the 409 message.

**Who may call the compensation API** (`services/compensations/access.js`, CORE invariant 16;
every route is `auth.required` first):

| Route | Admin roles | Partner (own) | Driver (own) | Client callers |
|---|---|---|---|---|
| `GET compensations` (list) | master/admin/manager | — | — | web ניהול פיצויים, יצירת סיכומי חנויות; the store report self-call |
| `GET compensations/:id` | master/admin/manager | — | — | none found |
| `POST approve-item` | master/admin/manager | — | — | web ניהול פיצויים |
| `PUT compensations/:id` | master/admin/manager | — | — | none found |
| `DELETE compensations/:id` | master/admin/manager | — | — | web ניהול פיצויים |
| `POST edit/:id` | all except accountant-only | — | — | web ניהול פיצויים + order card `CompensationModal` |
| `GET order/:orderId` | all except accountant-only | order in its store DB | its (or its company's) `bookDelivery`, by `_id` or `order._id` | web `CardOrder`, `CompensationModal`; shoofir `payments.tsx` |
| `GET driver/:driverId` | master/admin/manager | — | its own id | web `DriverPayments` (master); shoofir `compensations.tsx` |
| `GET business/:storeId` | master/admin/manager | its `store._id`; query uses the token's `appName`, not the header | — | partner `screens/admin/compensations` |
| `POST add` | all except accountant-only | order in its store DB, recipient `business` | its delivery, recipient itself | web `CompensationModal`; partner `BusinessCompensationRequestModal` (shoofir no longer asks: its `CompensationRequestModal` has no screen since 2026-12-01) |

A partner/driver `add` is stamped server-side (`stampMobileCompensation`): pending, ₪0 approved,
no approval fields, and `createdBy`, `order.appName`/`storeData.appName` (partner) and
`deliveryCompany._id` (driver) taken from the token. Admin `add`/`edit` keep taking status and
`approvedAmount` from the body. The order card files approved compensations directly; 662 of the
683 items filed in the 120 days to 2026-10-29 are status 1.

**Lifecycle**: `draft →(approve)→ approved →(send: WhatsApp monthly_report to the store's active
billingContacts)→ sent`; `send-invoice`; `create-invoice` (§5); status toggles `reportSent/invoiceSent/
invoiceReceived/transferPerformed`. Carry-over comps marked collected only on **send** (idempotency).
This recipient rule is the STORE path only. Driver reports pick their recipients differently (§6).

## 3. Commission & fee math — `lib/payments/calc.js` (+ tiered helper)
- **Store commission is TIERED** — `calculateCommissionTiered` (`admin-reports.js`),
  progressive marginal bands from `store.accounting.contract.commissionTiers[]{fromAmount,
  untilAmount,percent}`. (The flat `calc.js:calculateCommission(amount, 0.15)` is used only by read-only
  views — `admin.js` `/overview` and the partner self-service views in `summaries.js` — NOT the
  authoritative settlement. The flat-15% routes `partner/details`, `admin/partners` and
  `admin/analytics` were deleted 2026-11-08: no client called them.)
- **`getFullDiscountMatrix(coupon)`** (`calc.js`) → 2×2 `{storeItems, storeDelivery,
  shoofiItems, shoofiDelivery}` = who bears each discount. Store-borne → billed back as
  `campaigns`; `shoofiItems` → reimbursed to store (`couponsFromShoofi`); delivery portions → driver.
- **`effectiveDeliveryFee(delivery)`** (`calc.js`) = courier earning = `order.shippingPrice`;
  twin **single-mode primary** adds `combinationFeeBase` once (one driver, both pickups); split/secondary = base only.
- **`couponDeliveryPortion`**  peels coupon-covered delivery out of cash/CC buckets.
- **Fixed delivery price coupons** (`type: 'delivery_price'`) flow through `couponDeliveryPortion` /
  `couponDeliverySplit` unchanged: `discountType: 'delivery'`, never a points share, and shares
  already resolved in shekels on the order. The discount math is `computeDeliveryPriceDiscount`
  (`utils/coupon-discount.js`). The split is `resolveCouponSplit`, which moved from `routes/coupon.js`
  to the same file. The creation guard is `services/coupons/delivery-price-enforcement.js`.
  Worked numbers and the rules are in CORE invariant 15.
- **The unit of a coupon share — one rule** (owner ruling 2026-11-22, CORE invariant 7; `calc.js`):
  `couponShareIsPercentPoints({couponType, splitType})` = `type === 'percentage'` WITHOUT a percent
  split → percentage points of `orderPrice`; a percent split is shekels whatever its type.
  `couponShareAmount(share, {couponType, splitType, orderPrice})` applies it;
  `couponSplitOf(appliedCoupon, couponDoc?)` = the split a share is in (the snapshot's, or the
  document's when the share was read from it); `percentSplitStoreShare({storeDiscount, storePercent,
  appliedAmount})` = a percent split's store share, the carried shekels bounded by
  `round2(applied × storePercent/100)` and derived that way when absent;
  `storeCouponShare({...})` = what `campaigns` bills (percent split → `percentSplitStoreShare`, else
  `couponShareAmount`). Readers: `services/payments/store-sales.js`, `couponDeliverySplit` /
  `isPercentageStoreDeliveryCoupon`, `shoofiCouponCredit`, `services/exec-dashboard/coupon-funding.js`
  (→ HQ money audit), `services/payments/partner-summary-legacy.js`, legacy `/stores-export` and the
  admin coupon-orders list (`routes/order.js`). The last two read only the top-level share. For a
  percent split they take `percentSplitOrderStoreShare(appliedCoupon, couponDoc)` instead: the order's
  own share as store-sales reads it, or `null` when the share is not in a percent split, in which case
  their old reading applies unchanged.
- **`shoofiCouponCredit({shoofiDiscount, couponType, splitType, orderPrice, appliedAmount})`** (`calc.js`)
  = the per-order `couponsFromShoofi` credit for a customer-specific `order_items` coupon:
  `min(nominal, applied)`, nominal = `couponShareAmount(shoofiDiscount)` (points → `/100 * orderPrice`),
  applied = **`appliedCouponAmount(appliedCoupon)`** (`discountAmount ?? coupon.discountAmount`);
  applied missing → nominal (legacy). `stores-export-new` pushes the row as
  `{amount, itemsAmount: amount, deliveryAmount: 0}`. An empty `shoofiDiscount` on a
  customer-specific coupon falls back to `coupon.value` — deliberately, so a store-paid
  `COMP-*` compensation coupon is credited back against its one-time
  `compensationsToCustomers` charge (CORE invariant 7).
- **CASH coupon rule from the cutoff** (`services/payments/cash-coupon-settlement.js`, CORE
  invariant 7 "CASH from the cutoff"): `cashCouponRuleApplies(order)` = `order.order.payment_method
  === 'CASH'` and the order's `created || createdAt || orderDate` ≥ `cashCouponSettlementFrom()`
  (env `CASH_COUPON_SETTLEMENT_FROM`, default `2026-12-01T00:00:00+02:00`).
  `cashItemsCouponSettlement({storeShare, appliedAmount})` → `{storeBilled: max(0, S − D),
  shoofiCredit: max(0, D − S)}`, or null when D is unknown (today's path). store-sales uses it for a
  public `order_items` coupon, and bills a `full_discount`'s `storeItemsAmount` as 0 on such an order;
  `orderCouponFunding` reports the credit as `shoofiItems`.
  `cashItemsCouponRuleApplies(order)` = `isItemsOnlyCoupon(appliedCoupon.coupon)` (`utils/coupon-discount.js`)
  and `cashCouponRuleApplies(order)`. It is the gate for both ITEMS rules, so a `type: 'free_delivery'`
  snapshot (D = the fee) or one with no `type` keeps today's path. The money audit's «פעמיים» finding
  is gated on it too. The `full_discount` rule stays on `cashCouponRuleApplies`.
  `cashCustomerSpecificItemsCredit({appliedAmount})` → `max(0, D)`, or null when D is unknown. It is the
  credit for a CUSTOMER-SPECIFIC `order_items` coupon on such an order (follow-up ruling 2026-11-22),
  replacing `shoofiCouponCredit`'s `min(H, D)`, and `orderCouponFunding` reports it as `shoofiItems`.
- **`getDateRange`**  — business-day boundaries via `store.openHours` (March-2026 transition fix).
- **Cost-bearers:** store bears commission+VAT+fees+its coupon share+store-paid comps; Shoofi
  bears customer coupons (reimburses store), Shoofi comps, driver min-guarantee, drive-in cut;
  driver/company earns delivery+combo fees+bonuses+comps.
- **Who funds a global coupon (display only)** — `services/coupons/coupon-funder.js`
  (`funderOf`, `funderFilter`, `activeNowFilter`, `liveFilter`, `expiredFilter`, `kindFilter`,
  `giftCardBalance`) backs the admin
  coupons list's `GET /api/admin/coupons?funder=shoofi|store|split&isActive=now|live|expired`
  (any other `funder` → 400). `live` («פעילים», the default) = on and not over yet; `expired`
  («פג תוקף») = on but past its end; `now` = on and within its dates.
  `kind=general|code|personal|gift` (`KINDS`, `kindFilter`; any other → 400) splits all coupons by
  who they are for; only `general` (auto-apply, for everyone) has a funder — code coupons
  (`isAutoApply` off) and gift cards (`isPurchasedCoupon`) are never in a funder bucket; gift cards and their rows carry `giftCard` {value, spent, remaining, holder, holderName/Phone}
  from `giftCardBalance`.
  The store's share alone decides: `storePercent` for a percent split, otherwise
  `storeDiscount` vs `value`. It is a restatement of settlement, never an input to it
  (CORE invariant 14).

## 4. Financial dashboards + the revenue engine — `routes/payments/{admin,summaries}.js`
Read-only aggregations: `admin.js` `/overview`, `/drivers`.
**`POST /stores-export-new` (`admin.js`) is the real revenue source** feeding store reports
(the per-store body: `services/payments/store-sales.js` `computeStoreSalesRow` → `buildStoreSalesRow`):
per store, over `orders` with `status ∈ {"2","3","10","11","12"}` (completed) in range —
commission base = the charged `orderPrice` (CORE invariant 3 — not pre-discount since 2026-08-04; from 2026-11-01 net of the
store-funded items-coupon share, row key `totalStoreCouponsOutOfCommission`), revenue by method **minus coins**
(`orderPrice - coinsValue`), coupon split from per-source `couponUsages` docs. `summaries.js`
serves partner/driver self-service views. The partner ones (`partner/summary`,
`partner/daily-orders`) answer two ways. **Without `figures: "report"`** in the body (every
installed partner build) they answer exactly as before the 2026-11 change:
`services/payments/partner-summary-legacy.js`, main's handlers verbatim (gross card/cash incl.
coins + Shoofi coupons + drive-in, flat-15% `totalCommission`/`partnerEarnings`) — do not fix it,
delete it when no installed build calls without the flag. **With `figures: "report"`** they are
**the store report itself**: `services/payments/partner-summary.js`
runs `generateStoreReportData` in-process over the requested window (a month = that month's
report, line for line) and slices the same data into business days / single orders through the
same engine. Commission, VAT, contract charges, carry-over and the transfer are month-only
(`MONTH_ONLY`). Response shape and the v1 field mapping: CORE invariant 17.
Both answers validate the body first (`services/payments/partner-period.js`, 2026-11-12): real
`YYYY-MM-DD` dates (or ISO date-times), both or neither, start ≤ end, ≤ 366 days; `month` =
`YYYY-MM`; `period` ∈ `day|yesterday|week|month|last30`; else 400 `code: "INVALID_PERIOD"`.
`reportPeriod` refuses an invalid or > 366-day window itself, before its day loop.

**Kopa QR table orders (CORE invariant 20, 2026-11-13).** `orders` docs with `source: "kopa-qr"`
(`utils/table-orders.js`; never keyed on `receipt_method: "TABLE"`). `buildStoreSalesRow` splits
them off before computing anything and returns `tableOrdersCount` / `tableOrdersRevenue` (Σ
`orderPrice`) only when there is one; `generateStoreReportData` copies them into the details of
`reportData`, outside every total. Readers and what each does with them:

| reader | table orders |
|---|---|
| `stores-export-new` / the store report / PDF / admin ReportDetail / ReportsList Excel | own line only (`tableOrders*`), conditional on count > 0 |
| partner summary `figures: "report"` + Kopa sales | `figures.tableOrders*` (always numbers), v1 `tableOrders*`, out of the card/cash counts, daily row `isTableOrder` |
| legacy partner summary (no flag) | inside revenue / counts, out of the flat-15% commission; `tableOrders*` when present |
| `/admin/overview`, legacy `/stores-export` | left out (`notTableOrderFilter()` in the query) |
| exec dashboard `orders-metrics` / `daily-pulse`, instant-answers | left out at the query |
| financial overview, exec billing metrics | inherit from the engine / stored reports, no line |
| store analytics, Kopa orders / products / customers reports | unchanged: a CASH order of the store |

**Who may call them** (CORE invariant 17). `overview`, `stores-export`,
`drivers` and `delivery-company-drivers` are MASTER_ONLY on `utils/restricted-admin-routes.js`.
`stores-export-new` and `school-students` are gated on their own lines: `settlementDashboard`, any
dashboard role. They are not on that list on purpose. `stores-export-new` is also the store
report's self-call, and reports are generated by `admin` accounts too. `school-students` serves the
schools screens (sidebar `admin/manager/viewer`). `admin/drivers/summary` (`summaries.js`) is
`companyAdminSelf`: a shoofir delivery-company admin's own company, with the admin taken from the
token. `partner/{summary,daily-orders}` are `partnerEarningsAccess` (a dashboard role, or
the partner token whose own `storeUsers.appName` is the `app-name` header; past the gate
`partner/summary` and `partner/daily-orders` answer only a dashboard role or the store's `reports`
role and give everyone else 200 + `restricted: true` — CORE invariant 17, "What `partner/summary`
means", and shoofi-server `services/payments/partner-summary.js`) and
`driver/{summary,details}` are `driverEarningsAccess` (a dashboard role, the driver's own token id
as `driverId`, or his delivery-company admin), both `services/payments/earnings-access.js`.
`GET /api/payments/delivery-companies` is `settlementDashboard` (admin web only).

**Live financial overview (2026-09)** — `services/financial-overview/{compute,metrics,contract-charges}.js`
+ `routes/financial-overview.js` (`GET /api/financial-overview?startDate&endDate`, role `master` only — `ROLES = ["master"]`, owner-only since 2026-10-05),
the admin screen "תמונת מצב כספית". It **runs `generateStoreReportData` and `generateDriverReportData`
over any range without persisting**, so it cannot disagree with a report; the 26 owner metrics are a
pure reshaping (`storeMetrics`/`driverMetrics`). Beside the engines it reads raw `compensations` by
PAYER×recipient (the report fields are recipient-filtered), F1–F3 per company/store via
`effectiveDeliveryFee`/`couponDeliverySplit` on `book-delivery` `status:'4'`, and equipment/setup from
the contract dropdown label. Each figure carries the stored report's value for the SAME range with a
delta (`compareWithStoredReport`; no report = null, never 0). Cached 5 min per range, Redis-locked,
202 while another process computes. `inProcess: true` (Money 360's cron/backfill, §13) passes the store engine
`inProcessReportSources` as its 6th argument instead of the HTTP self-calls; the screen's path is unchanged. See shoofi-server `docs/financial-overview.md`.
*Courier cash/card rows.* D1 "מזומן נטו" = `feesByCash − earningsByCash` (company level: gross cash
fees minus what Shoofi pays on cash orders = what the courier kept at the door); D2's gross is
`feesByCreditCard`. Per driver the gross is `earningsByCash` and the payment `actualEarningsByCash` —
see §6 for why the names flip. D1 has no stored-report field, so its trust column is "—" by design.

*Store population (2026-09) — by DATA, not by today's visibility.* Candidates are every non-mock
store (`getAllNonMockStores` in `services/exec-dashboard/store-registry.js`; `isMockStore` is the
only test-store convention, there is no deletion flag). Live stores (visible, not coming-soon) are
always run through the engine; a non-live store is run only if `probeNonLiveStores` (compute.js)
finds an order of ANY status, a compensation by `order.storeData.appName`, a pending carry-over, a
delivery-only booking, or an overlapping stored report in a window **2 days wider** than the range
each side (the engine snaps to business-day boundaries, so the probe must over-select). A store is
kept when `metrics.storeHasData` says its live report is not all zeros: any non-zero ACTIVITY field
(`STORE_ACTIVITY_FIELDS`: orders, revenue by method, drive-in, coins, product discounts, Shoofi
coupons, campaigns, compensations both ways + carry-over, delivery-only fees, commission) keeps any
store; CONTRACT charges (`monthlyCharges`/`oneTimeCharges`) keep only a live store — the monthly
generator bills them to live stores and never to hidden ones (08/2026: ~16 closed hidden stores
still carry an open ₪118 monthly row). Derived totals (`totalOutcomes`, `totalForTransfer`, …) are
never consulted. A store with an EXACT-range stored report is always kept; a store whose engine
throws is always kept (flagged). Why: filtering on `business_visible` dropped el-patron, qashtuta,
royal-asado and crunchy-toost (₪4,111.92 owed, sent August reports) once they were hidden.
`missingReports` lists kept stores with no stored report OVERLAPPING the range
(`metrics.storedReportCoverage`: `exact` | `wider` (multi-month, e.g. abuissa-grills / the-x
01.07–31.08) | `partial` | `none` — any overlap counts as present; only `exact` is diffed).

## 5. Store ↔ Shoofi tax invoices — `routes/hyp.js` / `utils/{hyp,greeninvoice,invoice-provider}.js`
Provider = `amazonconfigs {app:"invoiceProvider"}.active` (`greeninvoice` default | `hyp`).
**Who may call `/api/hyp/admin/*`** (CORE invariant 17): every route not on
`utils/restricted-admin-routes.js` takes `settlementDashboard` (any dashboard role) on its own
line — invoices, `config/switch`, the per-store/per-company HYP account routes; the 16 bulk /
`send-oauth-link` / `update-email` routes are MASTER_ONLY via that list. The switch writes no
actor (`amazonconfigs` keeps only `switchedAt`). Until 2026-11 the audit log did not map `hyp` routes;
since then every `/api/hyp/admin` write is in `services/audit/admin-audit-routes.js` (category
`invoicing`, a test walks the router), so who switches, disconnects, issues or sends is recorded. `/api/hyp/oauth/callback` (HYP's OAuth redirect) stays open.
- **Shoofi → store commission invoice**: amount = `totalOutcomes`. GreenInvoice type **320**
  (tax invoice+receipt, when `totalForTransfer>0`) else **305**; HYP always docType **305**, itemized.
  HYP lines: עמלה, one line per one-time charge (`type`, + " (N מ- M)" when it is an installment
  plan — §8 "Contract one-time charges"), חיובים חודשיים, קמפיינים, compensations, delivery-only
  fees, drive-in Shoofi, and the two negative credits (Shoofi compensations / coupons); the credit
  note (`cancel-invoice`) rebuilds its lines prefixed «זיכוי - », the one-time lines with the same
  " (N מ- M)". The installment text is in `details` only; the prices are what
  `settlementInvoiceLinePrices` (services/accountant-export/movein.js) mirrors.
- **Store → Shoofi invoice (on behalf of store)** (`create-store-invoice`, `hyp.js`): amount =
  CC revenue + driveIn-CC (coins-CC is a line inside it, netted back out); **no ÷1.18 for any business type**
  since 2026-08-03 (CORE invariant 1); docType **300 (receipt) if exempt else 305**;
  uses the **store's own** HYP `api_key` (`createInvoiceOnBehalf`), customer = Shoofi.
- **Credit notes** = docType **330** — issued by the code only as a whole-report reversal
  (`cancel-invoice` / `cancel-store-invoice`, driver `cancel-invoice`); never for a negative
  balance and never per line (a package credit is a 330 typed by hand in HYP; its number is
  recorded on the sale, ad-packages `creditNote`).
- **`ua_uuid` is for CUSTOMER documents only.** The per-order customer document
  (`utils/hyp.createCustomerInvoice`, payments' territory) is issued on behalf of a
  sub-account via `ua_uuid`. None of the settlement documents above send it, deliberately:
  routing a store invoice or credit note to a different business changes whose books it
  lands in. If you touch `utils/hyp.js`, keep the field inside `createCustomerInvoice`'s
  own object literal.
- **Israel allocation-number rule** (`utils/invoice-allocation.js`, threshold **₪4,999 before VAT** =
  ₪5,898.82 gross): a non-exempt tax invoice above it needs a Tax Authority allocation number (מספר
  הקצאה). Since 2026-11 `create-store-invoice` runs the full pre-check (CORE invariant 19,
  `services/invoicing/store-invoice-precheck.js`) and **fails closed** — it was fail-open until then.
- **HYP / EZcount lifecycle (verified 2026-11-05 against prod and EZcount's API collection,
  documenter.getpostman.com/view/16363118/TzkyNLWB):**
  1. *Connect* the store's EZcount account to Shoofi: `create-account` (distributor sub-account,
     `POST /api/user/create` → `u_uuid` stored as `hyp.ua_uuid`, `u_api_key` as `hyp.api_key`;
     153 stores) or `oauth-url` → `/general/oauth2/authorize` scope `CREATE_DOCS SSO` → callback
     stores the access token as `hyp.api_key` (18 stores; `refresh_token` stored, never used). The
     `ua_uuid` is NOT sent on settlement documents (see the bullet above).
     **Delivery companies, option 1** (`POST /api/hyp/admin/delivery-companies/:id/create-account`,
     rules in `services/invoicing/hyp-company-account.js`, 2026-11-19): the email sent is the
     company's ACCOUNTING email (`accounting.bankAccount.email`, the "פרטי חשבון בנק" tab), which
     wins over the one typed into the form; `status` returns it as `accountingEmail` /
     `accountingPhone` and `CompanyHypConnection.tsx` shows it read-only. EZcount keeps **one user
     per email** (and per company number), so a second create with a known email fails. The route
     answers **409** with a `code` instead of the old bare 500: `email_in_use_by_company` (another
     company's `hyp.api_email` matches, case-insensitive; found BEFORE calling HYP, named in
     `otherCompanyName`), `same_business_connected` (that company has the same company number:
     one owner with two company records; a new email is the wrong advice), `email_exists` /
     `crn_exists` (EZcount refused with "exists"/"already"; an *invalid* CRN is not "exists").
     Any other EZcount refusal is **502 `hyp_refused`** with HYP's own text in `hypMessage`
     (it was a bare 500 until 2026-12-09); no answer from HYP is **504 `hyp_no_response`**
     (the account MAY exist: refresh the status before retrying).
     **Company number, stores AND companies (2026-12-09, `services/invoicing/hyp-tax-id.js`):**
     HYP requires `company_crn`. It comes ONLY from `accounting.bankAccount.companyId` (the
     «ח.פ. / עוסק מורשה» field on the "פרטי חשבון בנק" tab, free text in the DB). Until
     2026-12-09 `createDistributorAccount` sent it only when it was exactly 9 digits and
     silently dropped it otherwise, so HYP answered "you must send the company CRN - HetPe"
     (store גריל אבו אל-עילה: 8 digits, not a lost leading 0). Now it is checked BEFORE HYP:
     digits only (dashes/spaces stripped), exactly 9, valid Israeli check digit (same rule for
     ת.ז / ח.פ / עמותה; all 336 connected stores + companies passed it on prod 2026-12-09).
     A bad number is **400 `invalid_company_crn`** with `reason` (`missing` / `wrong_length` /
     `bad_check_digit`), `taxIdLength`, `leadingZeroFixes` and a Hebrew `message` naming the
     field; HYP is not called. The digits-only number is always sent as `company_crn`. Both
     `status` routes return `companyIdCheck` ({ok, reason, length, masked, message}); the
     store and company screens warn up front, disable «צור חשבון HYP חדש», keep the last
     failure on the page, and the bank tabs warn while typing (`src/utils/hyp-create-account-errors.ts`
     mirrors the rule). Every failure of the store route also has a `code`: `store_not_found`,
     `already_connected`, `missing_email`, `save_failed` (created at HYP, not saved here: do
     NOT retry, use option 2). Bulk create/probe rows carry `code` and the Hebrew message; a
     bad number no longer reads as `exists_external` in the probes (its message has no "crn").
     The HYP management lists (`getStoresHypStatus` / `getDeliveryCompaniesHypStatus`) count a
     missing or invalid number as `missing_data`, not `ready` (`missingFields` gets `companyId`
     or `companyIdInvalid`, plus `companyIdProblem`), so bulk create no longer picks rows that
     can only fail; the list shows the number in red with «תקן ח.פ».
     **Logs:** `utils/hyp.js` prints HYP traffic through `redactForLog` — api_key / token /
     secret keys become `[redacted …last4]`, `*_crn` masked. Before 2026-12-09 the full
     create-user and createDoc bodies (Shoofi's distributor api_key), the OAuth exchange body
     (client_secret) and its token answer were printed in full.
     Never answer a clash with option 2 on the other company's email: the documents would be
     issued under that other business. Prod 2026-11-19: four pairs of company records share one
     accounting email (one pair is the same business on one EZcount user).
  2. *Tax Authority approval* by the OWNER: `taxMinistryURL` (…/front/auth/igniteTaxAuthorityOauth2/<u_uuid>,
     from the distributor list or `getBusinessData.taxAuthorityURL`), sent by `send-tax-url` /
     `bulk/send-tax-urls` / the renewal reminder through `sendConsentMessage`
     (`services/invoicing/tax-consent.js`): WhatsApp template `tax-consent-settings.whatsappTemplate`
     (`[name, who, link]`, Arabic) or, while unset, `tax_authority_approval` (`[name, link]`). It **expires**:
     `maxConsentDate`, ≈ 3 months after approval (91–95 days after `taxUrlSentAt` on prod). Renewal =
     the owner opens the same URL again. **It is not the representative permission to שופי שופינג בע"מ**
     ("חשבונית ישראל – בקשת מספר הקצאה", ≈ 1 year) that owners see in the Tax Authority portal; only this
     one lets EZcount allocate. Only the owner whose ID is the file number, someone authorised for a
     company, or an authorised accountant can approve (raneen-sweets, file 040934846, never approved —
     likely logged in with another person's ID). The instructions text (`INSTRUCTIONS_TEMPLATE_AR`, the
     Meta submission) is in shoofi-server `docs/invoice-step-tracking.md`; the admin's "copy" renders
     the same text. Admin routes (`routes/tax-consent.js`): `GET|POST …/{stores/:storeId|delivery-companies/:companyId}/tax-consent[/check|/message]`,
     `GET|PUT /api/hyp/admin/tax-consent/settings` (PUT master only), `GET /api/hyp/admin/tax-consent/reminders/preview`.
     Renewal reminder: `services/invoicing/tax-consent-reminders.js` + `utils/crons/tax-consent-reminder-cron.js`,
     off unless `remindersEnabled` (CORE invariant 19).
  3. *Validity* — `GET /v2/api/distributors/users` (distributor key: `isHaveAccessTokenAndValid`,
     `maxConsentDate`, `taxMinistryURL`, all stores incl. OAuth) and `GET /api/users/getBusinessData`
     (store key: same + `isTaxAuthorityUserLocked`, `u_comp_type`; 401 `insufficient_scope` for OAuth
     tokens). Cached per store as `hyp.taxAuthority` (`services/invoicing/tax-authority-state.js`).
  4. *Per document* — `POST /api/documents/getTaxMinistryAllocationNumber/{doc_uuid}` (issuer's key)
     returns the number or the Authority's refusal (`Refresh token has expired`, `The user is locked…`,
     errNum 460 = refused, text must be shown to the issuer). The public `pdf_link` answers 302 when
     ready, **429 while not ready ("מסמך לא מוכן")**, 417 while awaiting allocation.
  5. *Stuck document options at EZcount* (none exposed in the admin; human decisions):
     `ignoreApproval`, `addApprovalNumber`, `furtherObjection`, `cancel`, `reverseTax` (our
     `cancelInvoice` uses this one — it also issues a zero-VAT document). Our recovery is
     `recheck-allocation` after the owner renews / unlocks.
- **Per-step tracking** of the store run (`services/invoicing/report-steps.js`, CORE invariant 19):
  `recordStep` from `reports/generate` (generate), `create-store-invoice` (storeInvoice + allocation),
  `create-invoice` (shoofiInvoice), `send-invoice` (allocation + send), `recheck-allocation`
  (allocation), `cancel-store-invoice` (storeInvoice → pending). The GreenInvoice path
  (`/api/payments/admin/reports/:id/create-invoice|send-invoice`) records no steps (HYP is the active
  provider in prod).
- **`send-invoice` (store, HYP) — what goes out.** `monthly_invoice` to every active billing contact,
  with {{1}} month, {{2}} `hypStoreInvoicePdfLink`, {{3}} `hypInvoicePdfLink`. For an all-cash store
  (`storeInvoiceRequiredForSend` false) there is no store document, so {{2}} is `NO_STORE_INVOICE_TEMPLATE_TEXT`
  ("لا يوجد هذا الشهر (لا توجد دفعات بالبطاقة)"). No allocation check runs, `hypStoreInvoiceSent` is
  not set, and the `send` step carries `details.storeInvoice: 'not_required'`. The single-report GET
  carries `invoiceStatus` (like the list rows). The admin web's `invoice-steps/sendInvoiceGate.ts` uses
  it, so the page offers "לא נדרשת" instead of a "צור חשבונית חנות" that can only fail.
- **`send-invoice` when Shoofi owes the store** (`shoofiInvoiceRequiredForSend` false: numeric
  `totalOutcomes ≤ 0`). There is no Shoofi document, so {{3}} is `NO_SHOOFI_INVOICE_TEMPLATE_TEXT`
  ("لا يوجد هذا الشهر (الكوبونات الممولة من شوفي أكبر من العمولة)"). Shoofi's link probe is skipped;
  the store document's allocation and link checks run as usual. Both `hypStoreInvoiceSent` and
  `hypInvoiceSent` are set, and the `send` step carries `details.shoofiInvoice: 'not_required'`. No
  document at all → 400 `NO_INVOICES_TO_SEND`, not recorded. The admin web decides the route, whether
  a report has anything to send, and "unsent" in `invoice-steps/invoiceRouting.ts` (`isHypReport`,
  `hasSendableInvoice`, `isInvoiceUnsent`, `sendInvoiceEndpoint`). The bulk send modal, the per-row
  action, the row's ⋯ menu and the report page all use it. The page shows "לא נדרשת — הקופונים של
  שופי גדולים מהעמלה (שופי חייבת לחנות)" (or "אין סכום לחיוב בתקופה" at exactly ₪0) with a send
  button, instead of "צור חשבונית מס".
- Invoice fields land on `storeReports` (`greenInvoice*`, `hyp*Invoice*`, `invoiceProvider`).

## 6. Driver / delivery-company settlement — `routes/driver-reports.js`
`POST /api/driver-reports/admin/generate` , same guard pattern. Pay from
`delivery-company.bookDelivery` status `'4'` (delivered) per company.
**`actualDriverPayment`**  — what Shoofi owes the driver (the cash-vs-card crux):
- CREDITCARD → full `effectiveShippingPrice` (Shoofi captured the card).
- CASH + `delivery`/`full_discount` coupon → the coupon-covered delivery amount (Shoofi pays).
- **CASH, no coupon → 0** (driver already kept the cash). **A bug here double-pays a driver.**
Plus: **bonuses** (`drivers-bonuses`, read straight from Mongo by `deliveryCompanyId` + `date`; written
only by the dashboard-only `/api/shoofiAdmin/driver-bonuses*` routes, CORE invariant 17), **compensations** (`shoofi.compensations`, `compensationFor:'driver'`;
`payingParty` decides direction), **min-hourly guarantee top-up** (`max(0, hours*minPerHour - earned)`,
hours from `driverDailyHours` nightly cron w/ live fallback), exempt `÷1.18`.
`netTotal = totalDriverPayment + bonuses + compensations + minGuaranteeTopUp - driverCharges - deliveryBookingDriverFees`.
`totalDriverPayment` includes, on CASH orders, a store delivery deal (`promotionDeliveryPayment`), stored
separately as `earningsByPromotionDelivery` since 2026-12 and NOT part of `earningsByCoupons` (CORE
invariants 11, 18).

**Courier RULE bonuses** (CORE invariant 21, shoofi-server `docs/courier-bonuses.md`, 2026-11). Off by
default (`shoofi.store {id:1}.courierBonusesEnabled === true` is on). Rules in
`delivery-company.courier-bonus-rules` (`type: "peak"`; `days` 0-6, `from`/`to` Israel HH:mm on the
booking's CREATION time, `cityIds` = pickup zones on `area.cityId`, `peakShiftsOnly` = a booked
`isPeakHour` shift at delivery time, `amountKind` multiplier (fee × (value − 1), 1–3) | fixed (₪0–100),
`validFrom`/`validTo`, soft delete). The sweeper writes the ledger `delivery-company.drivers-rule-bonuses`
`{ bookingId (unique), bookId, appName, driverId, companyId, cityId, ruleId, ruleType, ruleName_ar,
ruleName_he, ruleAmountKind, ruleValue, fee, amount, bookingCreatedAt, bookingCreated, deliveredAt,
createdAt, paidToBonusesAt, [twinGroupId, twinKey (unique), twinBookingIds | coveredBy, amount 0],
[voidedAt, voidedAmount, voidReason "order-cancelled" | cancelHold { at, reportId, reportStatus,
cancelledBookingIds } | movedFrom, amountBefore, recomputedAt, staleDraftReportId], [revivedAt, revivals: [{ voidedAt, voidedAmount, voidReason, previousDriverId, revivedAt }]] }` (the second
bracket: a delivery cancelled after earning, CORE invariant 21) —
a same-courier twin is one unit paid once on the sum of its fees — and PAYS it as `drivers-bonuses` rows
(`source: "courier-bonus-rules"`, one per courier/company/Israel calendar day of booking creation,
amount recomputed from the ledger, unique partial index), which this report reads as `totalBonuses` —
no new report key, no invoice change. Routes:
- admin (`settlementDashboard`): `GET|PUT /api/shoofiAdmin/courier-bonuses/settings` → `{ enabled }`;
  `GET .../rules[?includeDeleted=1]` → `{ rules }`; `POST .../rules` → 201 `{ rule }`;
  `PUT|DELETE .../rules/:id` → `{ rule }` (409 editing a deleted rule); `GET .../rules/:id/preview?days=30`
  → `{ deliveries, amount, couriers, days }` (read-only, earning units, ignores the switch, the rule's
  dates and other rules); `GET .../ledger?month=YYYY-MM[&driverId]` → `{ month, rows (+ driverName,
  payment: paid|pending|missing|differs|covered|voided|cancelled-after-report), total, count (paying
  rows) }`; `GET .../by-booking/:bookingId` → `{ bonus: null | ledger row + payment, driverName,
  coveredByBookId }` (the order card; historic rows with the switch off too).
- courier (`driverSelfAction`): `GET /api/delivery/driver/me/bonuses` → `{ enabled: false }` or
  `{ enabled: true, rules: [{ id, type, name_ar, name_he, days, from, to, amountKind, value,
  peakShiftsOnly, validFrom, validTo }] (active, started, not expired, cities ∩ company supportedCities),
  month: { reportMonth, ruleBonuses, count, manualBonuses (without the source rows) }, today: { date,
  ruleBonuses, count } }` — `today` is `me/day-summary`'s business day: D = `businessDate(now)`, rows
  booked in `[D 09:00, D+1 02:00)`. `GET .../me/bonuses/by-booking?ids=a,b` (max 50) → `{ enabled: false }`
  or `{ enabled: true, bonuses: { [bookingId]: { amount, state: paid|pending|covered|voided|cancelled-after-report,
  ruleName_ar, ruleName_he, ruleAmountKind, ruleValue, fee, voidedAmount, coveredByBookId, isTwin } } }` —
  the token's own rows only.
Cash fees are reported as receipts but are **NOT** in the transfer (already in the driver's pocket).

**Who a driver report and its invoices are sent to** (`delivery-company.store`, verified 2026-11-05):
- **Report** `POST /api/driver-reports/admin/reports/:id/send` (approved or sent only): a WhatsApp
  `monthly_report` (month, `pdfUrl`) to **`company.phone`**. Only a company with no `phone` falls back to its
  active `accounting.billingContacts`. It sets `status: 'sent'` only if a WhatsApp went out (2026-11-06);
  otherwise 502, the report stays approved, and step `reportSend` = failed.
- **Company invoices** `POST /api/hyp/admin/driver-reports/:id/send-invoice` (`routes/hyp.js`): a WhatsApp
  `shoofir_monthly_invoice` (month, credit link, additions link) to **`company.contactPhone || company.phone`**,
  with billing contacts only when both are empty. So when `contactPhone` is set, the report and the invoices go
  to different numbers. A missing link is sent as the text `לא הופקה`. 400 when neither link exists.
- **Since 2026-11-06 both routes mark the report only when a WhatsApp went out** (`status: 'sent'` /
  `hypCompanyInvoiceSent: true` + `hypCompanyInvoiceSentAt`), and count `success` only when
  `sendWhatsAppTemplate` returned a result — it RETURNS undefined (no throw) when WhatsApp is inactive or
  misconfigured or respond.io contact creation fails. All failed → 502 with `whatsappResults` / `results`.
  Before, both marked the report unconditionally and counted those silent failures as success. Delivery is
  still only checked asynchronously afterwards (`checkMessageStatus`): **a sent mark is not a delivery.**
  The invoice send also refuses (409) a document without its required allocation number or that does not
  open (CORE invariant 19).
- The legacy `POST /api/driver-reports/admin/reports/:id/send-invoice` (GreenInvoice `greenInvoiceUrl`,
  `monthly_invoice` to billing contacts, sets `invoiceSent`) is not called by the admin web.

**Bulk "שלח חשבונית"** (admin web `DriverReportsList.tsx` → `BulkInvoiceSendModal.tsx`, pure rules in
`views/admin/driver-reports/bulkInvoiceSend.ts`, 2026-11). It calls the per-report `send-invoice` above,
**sequentially** (one awaited call at a time, never `Promise.all`). Before sending, it resolves the selection
to full documents in this order: current page → one list refetch with the same filters (rows carry
`invoiceStatus`) → the single-report GET (which has no `invoiceStatus`). Classification, first match wins:
1. **no invoice**: both links empty. Always skipped, because the server would 400.
2. **partial**: `invoiceStatus.missingAny` (the server's `utils/driver-invoice-status.js`; the client never
   re-derives it), or, on a row without `invoiceStatus`, only one link present. Skipped unless the admin opts in.
   It warns rather than blocks because that status is known to be slightly off (CORE invariant 18 "Flagged":
   booking fees left out, negative additions folded into invoice 1).
3. **already sent**: `hypCompanyInvoiceSent`. Skipped unless the admin opts in to resends.
4. otherwise **sent**.

A send counts as success only if the HTTP call resolved AND `results[]` has at least one `success: true`.
Anything else is listed as failed, with the company and the reason. Because the server has already marked a
failed one sent, the summary offers "retry the failed ones" by id. A plain re-run with "only not-yet-sent"
would skip them. Even a counted success is only "the server reported a send" (see above), never proof of
delivery. Pinned by `__tests__/bulkInvoiceSend.test.ts` and `tests/e2e/reports/driver-invoice-bulk-send.spec.ts`.
The list shows the send state on the row's stepper (the שליחה dot) and has chips הכל / עם בעיה / מוכן
לשליחה / הושלם (`stepFilter`, `deriveCompanyReportState` — the facts, CORE invariant 19). The bulk report **"שלח"** and bulk create run 3
at a time and end in a per-company results modal; the report send now returns 502 when every WhatsApp
failed, so those count as failures there (fixed 2026-11-06).
**⚠️ Field names change meaning by level (trap, 2026-11).** In `generateDriverReportData`, **per
driver** (`driverPayments[]`) `earningsByCash` / `earningsByCreditCard` are the **GROSS** fees
(`effectiveShippingPrice`) on CASH / CREDITCARD orders. At **company level** the SAME names are
`totalEarningsByCash` / `totalEarningsByCreditCard` = Σ `actualEarningsByCash` /
`actualEarningsByCreditCard` — what Shoofi **PAYS** on those orders. On cash that is only the
coupon-covered part + a store delivery deal (`promotionDeliveryPayment`), so a company's
`earningsByCash` equals `earningsByCoupons` whenever no deal applied (all 60 most recent stored
reports, 2026-11-02), and the difference IS the deal part — `earningsByPromotionDelivery`, which
reports from 2026-12 store explicitly (`promotionDeliveryOf` falls back to the difference for older
ones; prod Nov 2026: 9 reports, each difference = Σ deals on its CASH orders). The company **gross** fees are **`feesByCash` / `feesByCreditCard`** (the PDF's
"מזומן" line reads `feesByCash`). Card is the same number either way (Shoofi pays the full card fee);
cash is not. Never read the company `earningsByCash` as "cash collected": the financial overview did,
and showed "מזומן נטו" = ₪0 for 10/2026 (real ₪97,716).

## 6b. The courier's next payout (driver app) — `services/courier-payout/courier-payout.js`
`GET /api/delivery/driver/me/payout` (`routes/delivery/driver-payout.js`, mounted in `routes/delivery.js`;
gate `driverSelfAction` — shoofir token, the courier is `req.auth.id`). Answer:
`{ payoutDay: number|null, nextPayoutDate: ISO|null, reportMonth: "YYYY-MM", amount: number|null }`,
e.g. `{ "payoutDay": 10, "nextPayoutDate": "2026-12-10T00:00:00+02:00", "reportMonth": "2026-11", "amount": 30 }`.
Client: shoofir `utils/courier-api.ts` `getMyPayout` (type `MyPayout`). Rules: CORE invariant 22.
- `parsePayoutDay` — the platform doc's `courierPayoutDay`, integer 1–28 else null (admin web mirror:
  `src/views/admin/settings/courierPayoutDay.ts`, the «שליחים» card on `ShoofiSettings.tsx`, saved by the
  existing `POST /api/shoofiAdmin/store/update`).
- `nextPayout(now, day)` — Israel calendar; `nextPayoutDate` is 00:00 Israel on that date with ITS offset.
- `planMonthCoverage` — stored reports inside the month (by their Israel dates) + the gaps; a report
  across the month or overlapping reports → `ambiguous`.
- `resolveDirectPayee` — one driver record, no company admin, not `isControlledByAdmin`.
- `courierPayoutAmount` — Σ stored `netTotal` + the engine per gap; engine runs cached in-process 5 min
  per company + day range (stored reports are read on every call). Rounded to agorot, never clamped.

## 7. MASAV bank payouts — `routes/admin/masav.js`
`POST /api/admin/masav/generate`  — **decoupled from the reports**: consumes a
**manually-built Excel** (payee `Name, ID(9), Bank, Branch, Account, Amount`), not the report docs
directly. Emits the Israeli MASAV `.201` fixed-width (128-char) file: header(K)/transaction(1)/
summary(5)/closing(9); amounts → agorot (`Math.round(amount*100)`); Hebrew names visual-reversed, cut to the field width (name 16, sender 30) BEFORE reversing so a long name loses its end (`visualHebrewField`; until 2026-12-17 it lost its start);
**CP862 (DOS-Hebrew) encoding** for Bank Leumi. Bank/branch/account originate from store/company
`accounting.bankAccount` (via the Excel). **A hand-made Excel has no report→MASAV linkage** — a human
bridges it; since 2026-12 the from-reports paths and the upload-ready workbook's `ReportId` column do. Payout amount = store `balance` / driver `netTotal`.

**From the reports (2026-12, stores only):** `POST /api/admin/masav/from-reports` `{month: "YYYY-MM",
format: "preview" | "file", institutionCode, payerInstitution, senderName, paymentDate, serialNumber}`
(`checkAdminRole(["master"])` in the route line; audit `masav_from_reports`;
`services/payments/masav-from-reports.js` → `selectMasavPayouts`, the file by `buildMasavFileFromRows`
with the same record generators). One row per report whose period starts in the month (Israel
calendar); amount = the net for transfer (`debtCarry.netForTransfer`, else `balance`), only > 0, in
agorot `Math.round(net × 100)`; ID = `accounting.bankAccount.companyId` (exactly 9 digits), bank code by
`masav-banks.js` (exact match on the 12-bank list, §7a), branch / account digits; name = the report's
`storeName`. `skipped[]` (with `reason` + Hebrew `reasonHe` + `details`): `draft`, `transfer_performed`,
`debt_stale`, `missing_bank_details`, `no_store_db`; `notPaid[]`: net ≤ 0. Preview answers JSON; file
answers CP862 `.201` (`masav_reports_<month>.201`, headers `X-Masav-Rows`, `X-Masav-Total-Agorot`) and
400 when no row is payable. The Excel upload (`/masav/generate`) is unchanged for a hand-made Excel (see
"Manual upload with ReportId" below). Admin: the «קובץ מס״ב
מהדוחות» block on `/admin/masav` (`views/admin/masav/MasavFromReports.tsx`).

**Couriers from the reports + the double-payment guard (2026-12-17, CORE invariant 28; server
`docs/masav-from-reports.md`):** `POST /api/admin/masav/couriers-from-reports` — the same body and answer
as `from-reports` (both now also take `exclude: [{reportId, reason}]` and `allowRepeat: [reportId]`, and
answer `kind`, `batches`, `totals.alreadyInBatch`, rows' `alreadyInBatch`; file headers add
`X-Masav-Excluded`, `X-Masav-Held`, `X-Masav-Batch-Id`, exposed for CORS). Source
`services/payments/masav-courier-reports.js` → `selectCourierMasavPayouts`: `shoofi.driver-reports`
touching the month, one row per company report (`companyId`, `companyName`, `netTotal`, bank from
`delivery-company.store` → `accounting.bankAccount` via `bankDetailsOf`), amount = stored
`reportData.netTotal`, file `masav_couriers_<month>.201`. Skip reasons `duplicate_month`,
`not_full_month`, `draft`, `no_net_total`, `no_company`, `missing_bank_details`; `notPaid[]`: netTotal ≤ 0.
Guard `services/payments/masav-batches.js` (`flagRows`, `splitForFile`, `recordBatch`, `cancelBatch`,
`listBatches`) on `shoofi.masav-batches` (§8). `GET /api/admin/masav/batches?kind=&month=` and
`POST /api/admin/masav/batches/:batchId/cancel {reason?}` — master in the route line; audit
`masav_couriers_from_reports`, `cancel_masav_batch`. Admin: `/admin/masav/couriers` («מס״ב לשליחים
מהדוחות», the same `MasavFromReports` with `kind="couriers"`, plus the same manual Excel upload since 2026-12-17); both screens tick every
payable row (a row already in a live batch starts unticked), ask an optional reason when unticked (chips
«חסרה חשבונית» / «הקצאה» / «חיבור להייפ» / «אחר»), list the month's batches with «בטל קובץ», and «הורד
לאקסל» downloads an upload-ready workbook (`buildMasavWorkbook` in `src/utils/masav-list.ts`): sheet 1
`MASAV` = only the ticked rows, `Name, ID (9 digits, text), Bank, Branch, Account, Amount (agorot/100),
ReportId, Kind, Month` (`buildMasavUploadRows`); sheet 2 «רשימה מלאה» = every report of the month with
its status (בקובץ / הוצא ידנית + reason / לא נכלל + reason, `buildMasavExcelRows`).

**Manual upload with ReportId (2026-12-17, CORE invariant 28; server `docs/masav-from-reports.md`):**
`/masav/generate` parses optional `ReportId` / `Kind` / `Month` columns. Rows with a `ReportId` go
through `masavBatches.planManualUpload` after the row validation: valid Kind + Month per row, one kind
and one month per file, no `ReportId` twice, each must exist in `shoofi.storeReports` /
`shoofi.driverReports` — else 400 (Hebrew `message`). A `ReportId` in a live batch of that kind → 409
`{code: "already_in_batch", kind, month, repeats: [{row, reportId, name, month, amountAgorot,
earlierBatchId, earlierCreatedAt, earlierCreatedByName, earlierFilename, earlierAmountAgorot}]}` unless
the multipart field `allowRepeat` (comma-separated ids or `all`, `parseAllowRepeatField`) names it.
Then `recordBatch` with `source: "manual-upload"`, `originalFilename`, `unlinkedRows`, rows at the
UPLOADED amounts, before the file is sent (`X-Masav-Batch-Id`). No `ReportId` in the file → no batch,
no DB read, bytes unchanged. Admin: the manual upload (`MasavGenerator.tsx`) shows on `/admin/masav`
and `/admin/masav/couriers`, counts «מקושרות לדוחות», and on a 409 lists the rows with «כלול בכל זאת».

### 7a. Bank codes — one list, exact match (shoofi-delivery-web#382, shoofi-shoofir#35, shoofi-server#615)
*Pending merge of those three PRs; until then main still has the substring copies below.*
- **The single list is `shoofi-delivery-web/src/utils/israeli-banks.ts`** (12 Bank of Israel
  codes: 4 יהב, 9 הדואר, 10 לאומי, 11 דיסקונט, 12 הפועלים, 14 אוצר החייל, 17 מרכנתיל,
  18 וואן זירו, 20 מזרחי טפחות, 31 הבנק הבינלאומי, 46 מסד, 54 ירושלים). The courier app's picker
  (`shoofi-shoofir/utils/israeli-banks.ts`, used by `screens/delivery-driver/profile.tsx`) carries
  the same 12, and so does the server's `utils/bank-codes.js` (invoice text, below); keep the three
  identical. Never copy the list into a screen.
- **`accounting.bankAccount.bank` may be a NAME or a CODE.** The admin forms (store accounting,
  delivery company) save the name; the courier app's picker saves the code.
- **Matching is exact after normalising, never a substring** (`findBank` / `bankCodeFor`):
  quotes dropped, hyphens and dashes read as spaces, a trailing "בע״מ" / "בע"ם" / "בעמ" dropped,
  a leading "בנק" / "הבנק" dropped, then equal to a name, an alias (Pepper/פפר and "לאומי לישראל"
  → 10, "הבינלאומי הראשון לישראל" → 31, …) or a list code. The old copies matched by substring, so
  "הבינלאומי" exported as Leumi (it contains "לאומי"), and labelled 31 "בנק ערבי ישראלי", 13 "יובנק",
  52 "בנק דקסיה". Those legacy names are never matched.
- **Unknown values fail safely in the MASAV Excel.** The three payment spreadsheets (store reports
  `ReportsList.tsx`, company reports `DriverReportsList.tsx`, `DriverPayments.tsx`) put
  `bankCodeFor(bank)` in the בנק column: a known bank gives its code; an unknown name is written as
  stored (it cannot be keyed as a code); an unknown value with digits (13, 52, 99) is written as
  "קוד בנק לא ברשימה: 13". Both admin bank forms and the courier profile ask for the bank to be
  picked again for a legacy or unknown value. The legacy `generate-stores-summaries.tsx` statement
  prints the stored value for people, not a code.
- **The server's invoice bank line uses the same list** — `shoofi-server` `utils/bank-codes.js`
  (`getBankNumber`, `findBank`, `normalizeBankName`, the 12 rows and the legacy wrong names, ported
  line for line from the web's `israeli-banks.ts`). `utils/hyp.js` and `utils/greeninvoice.js`
  (guarded) only import `getBankNumber` from it; their own copies (13/31/52 under the old names, no
  First International row, null for a stored code, a substring fallback that sent "הבינלאומי", a
  blank or "בנק" alone to 10) are gone. It fills only the `bank_name` (EZcount) / `bankName`
  (GreenInvoice) of the `payment_type: 4` line on invoice documents — document text; no amount,
  balance or MASAV file reads it. A stored code now prints (it printed nothing); an unknown or
  legacy value still prints no bank, as an unknown name did before. On 2026-11-15 one prod record
  changed the other way: store `alnajah-library` stores "מרכנתיל 17", which the substring match read
  as 17 and the exact match leaves unknown (re-pick it in the form). Tests:
  `test/integration/invoice-bank-codes.js`.

## 7b. Hashavshevet export (movein.dat) — `services/accountant-export/`, `utils/hashavshevet-movein.js`
`GET /api/payments/admin/accountant/movein?month=YYYY-MM&tab=stores|drivers[&docs=k1,k2]` (route in
`routes/payments/admin-reports.js`; button "הורד DAT" on the admin "חשבוניות שופי לרואה חשבון"
screen, `views/admin/invoices/AccountantInvoices.tsx`). The accountant's journal-import file for the
documents **we issued** through HYP/EZcount, answered as JSON (`contentBase64` + what was left out).
- **Byte format** (`utils/hashavshevet-movein.js`), reverse-engineered from the accountant's own
  export and byte-tested against an excerpt of it (`test/fixtures/movein-example-excerpt.dat`):
  Windows-1255, Hebrew in **logical** order, CRLF; line 1 = 180 × `0`; one 178-char record per
  document, records separated by an **empty line**; all fields right-aligned. Offsets: ref [0,8),
  date DDMMYY [8,14), value date [14,25), `"  $"` [25,28), name (first 22 chars) [28,50), debit
  accts [50,58)+[58,66), credit accts [66,74)+[74,82), debit amts [82,94)+[94,106), credit amts
  [106,118)+[118,130) (2 decimals; zero = bare `0`), spaces to 178.
- **Month = the DOCUMENT date** (end of the report end date's month, as `create-invoice` dates it),
  not the reports list's date-range overlap — a multi-month report is exported once.
- **Amounts are EZcount's, not ours** (`ezcountInclusiveTotals`): per item line net =
  round(price/1.18, 4), VAT = round(net×0.18, 4); document net and VAT = those sums rounded to 2;
  gross = net + VAT. `storeInvoiceTotals` rebuilds the line prices `create-invoice` sends
  (`settlementInvoiceLinePrices` — a mirror; keep it in step) and, when they don't add up to
  `totalOutcomes`, uses the one-line rule on the total. Reproduced **259/259** system-issued
  May–June 2026 invoices exactly. `round2(totalOutcomes)` is wrong by an agora on ~1 in 6.
- **Stores tab** (`STORE_INVOICE_ACCOUNTS`, proven by the example): invoice = debit the store's
  `accounting.accountantFileNumber` gross / credit **50001** net + **40002** VAT; ref `"9"+docNumber`
  (`hypInvoiceDocNumber`). Credit note mirrored, ref `"12"+docNumber` (prefix seen only on manual
  credit notes). History entries reversed by a credit note export both documents; cancelled
  without one, or GreenInvoice (no doc number) → listed as `excluded`.
- **No מספר תיק = skipped, not fatal** (owner decision 2026-09-29): a document whose store/company
  has no usable file number (1–8 chars, no whitespace) is left out of the file and listed in
  `skipped` with its document keys; the UI shows it as a note. Because a movein import is not
  idempotent, the note warns not to re-import the whole month and offers "הורד רק את המסמכים שחסרו",
  which re-requests with `docs=<those keys>` (keys: `type:docNumber` for stores — one HYP sequence;
  `type:companyId:docNumber` for companies — per-company numbering; max 500).
  Every document skipped → **422 `nothing-exportable`** (no header-only file). A document that can't
  be written exactly whatever the accountant does (bad document number, non-positive amount) still
  → **422 `blocked`**, whole file refused.
- **Drivers tab**: "חשבונית חברה" / "חשבונית פיצויים" are issued BY each company from its own HYP
  account (`create-company-invoice` → `createInvoiceOnBehalf`, customer = Shoofi), for money Shoofi
  pays out (`earningsByCreditCard`; compensations/bonuses/top-up); numbered per company. They are the
  counterpart of the stores tab's "חשבונית חנות", not of Shoofi's invoices, and the accountant's
  file contains neither kind (verified 2026-09-28). They are Shoofi's **purchase** side; the expense /
  input-VAT accounts and ref prefix are unknown → `DRIVER_INVOICE_ACCOUNTS` all `null` →
  **422 `missing-config`** until the accountant supplies them. The purchase layout (debit expense
  net + input VAT, credit company gross) is the credit-note layout and is unverified.
  The "חשבונית חברה" (invoice 1) amounts come from `companyCreditInvoiceLinePrices`. When the
  report's deductions exceeded its additions, the document carried two lines, the credit row
  plus a negative `פיצויים מהשליח` row (CORE invariant 18), and the route stored them as
  `hypCompanyInvoiceItems`. The export reads those lines exactly as sent. Otherwise it uses the one
  credit line (`withoutVATIfExempt(earningsByCreditCard)`). Invoice 2 comes from
  `companyAdditionsLinePrices`, a mirror of the route's builder (since 2026-12 it includes the
  «מבצעי משלוח במזומן» line, `promotionDeliveryOf`; no document issued before that carried a deal). The merged document is booked
  whole to `expenseAccount`.
- **It is not the full HYP ledger.** Documents issued by hand in HYP (receipts, manual invoices,
  manual credit notes) and any HYP document whose number never reached our DB are absent — the
  accountant's May–June file had 26 such records out of 285.

## 8. Data model
- **`shoofi.storeReports`** (collection `store-reports`) — `{storeId, appName, dateRange, reportType, status(draft|approved|sent),
  reportData{creditCardRevenue, cashRevenue, coins*, driveIn*, couponsFromShoofi,
  compensationsFromShoofi, totalIncomes, commission, coinsCommission, vatOnCommission, oneTime/
  monthlyCharges, campaigns, compensationsTo*, carryover*, driveInShoofi, totalOutcomes,
  totalForTransfer, totalForInvoice, balance, commissionPercent, businessType,
  compensationWindow{start, endExclusive} (2026-10+; absent on older reports)}, reportSent,
  invoiceSent, invoiceReceived, transferPerformed, pdfUrl, greenInvoice*, hyp*Invoice*,
  hypStoreInvoiceAllocationNumber, hypStoreInvoiceAllocationCheckedAt, hypStoreInvoiceCreateResponse (the
  whole createDoc answer), hypStoreInvoiceCreatingAt (idempotency claim while createDoc runs),
  invoiceSteps{generate,storeInvoice,shoofiInvoice,allocation,send: {step, status ok|failed|blocked|pending,
  code, reasonHe, raw, details, at, by{id,name}}}, invoiceStepHistory[] (same entries, last 200),
  invoicePrecheck{ok, blockingCount, warningCount, requiresAllocation, amount, businessType,
  problems[{code, severity block|warn, messageHe, nextActionHe, action, field?}], taxAuthority, at, by}}`
  (CORE invariant 19; shoofi-server `docs/invoice-step-tracking.md`). The list route adds a computed
  `taxAuthority{approvalState, maxConsentDate, isLocked, taxMinistryURL, taxUrlSentAt, lastTaxUrlSend}`
  per row (plus `ezcountBusinessType`; since 2026-11-07 also `daysLeft`, `checkedBy` and
  `sends{total, sent, copied, failed, reminders, last, lastOk}` from `summarizeSendLog`), and **`derived`**:
  `{category, problems[{key, code, severity fail|block|warn, title, detail, actionId, source facts|steps}],
  steps[{key, state ok|failed|blocked|pending|na|warn, sub, title}], nextAction{actionId, tone}, history[]
  (recorded + synthesized `legacy: true` entries), taxAuthority, facts{businessType, ezcountBusinessType,
  requiresAllocation, allocationNumber, allocationMissing}}`. It is computed on read by
  `deriveStoreReportState` (`services/invoicing/report-facts.js`) and never stored. `stepCategory` =
  `derived.category`. Filters: `stepFilter=problem|ready|done` (`stepProblems=true` = problem). With
  `includeStepCounts=true` the route also returns `stepCounts{all, problem, ready, done}` over the other
  filters. The counts are derived in JS over the filtered set (`report-list-derive.js`), then paged; the
  single-report GET carries `derived` too.

  **The period is always bounded** (`report-period.js`, both list routes):
  - no `startDate`/`endDate` (and no full created-at range) → the previous calendar month, Israel
    calendar;
  - one side given → the other is filled, within 12 months;
  - more than 12 months, reversed, or malformed → 400 `REPORT_RANGE_INVALID`, Hebrew `message`;
  - the response adds `range{startDate, endDate, createdStartDate, createdEndDate, defaulted}`.

  `dateRange` is stored as date labels at UTC midnight (October = 2026-10-01 → 2026-10-31; the
  business-day boundaries are applied at generation and not stored), so the filter is a date
  overlap.

  **Index:** `{dateRange.endDate: 1, dateRange.startDate: 1}` on both collections (shoofi DB,
  fire-and-forget at startup). Before 2026-11 there was only `_id`.

  **The per-row `isHaveAccessTokenAndValid`** now comes from `derived.taxAuthority` (the old
  per-request walk of every store, `getStoresHypStatus`, is only used by the "ללא אישור מסים"
  filter).
- **`shoofi.driverReports`** step tracking (2026-11-06, CORE invariant 19): `invoiceSteps.<generate|companyInvoice|
  companyAdditionsInvoice|allocation|reportSend|send>` + `invoiceStepHistory[]` (same entry shape as stores),
  `invoicePrecheck` (+ `documents[{key, amount, requiresAllocation}]`), `hypCompanyInvoiceAllocationNumber`,
  `hypCompanyAdditionsInvoiceAllocationNumber`, `hypCompany(Additions)InvoiceCreateResponse`,
  `hypCompanyInvoiceCreatingAt` (claim). The list adds `derived` (`deriveCompanyReportState`; `facts` adds
  `owesShoofi` and `documents{companyInvoice, companyAdditionsInvoice: {requiresAllocation,
  allocationMissing}}`), `stepCategory`, `taxAuthority`, `companyReportPhone`, `companyInvoicePhone`, and
  `stepCounts` with `includeStepCounts=true`. `delivery-company.store` carries
  `hyp.taxAuthority` and `hyp.taxUrlSendLog[]` like a store.
- **`delivery-company.courier-bonus-rules`** / **`delivery-company.drivers-rule-bonuses`** — courier
  rule bonuses: the rules, and the frozen per-unit ledger only the sweeper writes (§6, CORE invariant 21).
  Indexes built by the sweeper: `bookingId` unique, `twinKey` unique (partial), `{companyId, bookingCreated}`,
  `{driverId, bookingCreatedAt}`, `{driverId, deliveredAt}`, `{bookingCreatedAt}`, `{paidToBonusesAt}`.
  The payable rows go to **`delivery-company.drivers-bonuses`** with `source: "courier-bonus-rules"`
  (unique partial index `{source, driverId, deliveryCompanyId, date}`); every other row there is a manual bonus.
- **`shoofi.driverReports`** (collection `driver-reports`) — `{deliveryCompanyId (string), dateRange, reportData{totalDeliveries,
  totalDriverPayment, earningsBy* (incl. earningsByPromotionDelivery since 2026-12), totalBonuses, totalCompensations, totalDriverCharges,
  totalDeliveryBookingDriverFees, totalMinGuaranteeTopUp, netTotal, driverPayments[]}, status,
  transferPerformed, pdfUrl, hypCompanyInvoice{PdfLink,DocId,DocNumber,DocUuid,CreatedAt,Items},
  hypCompanyAdditionsInvoice{PdfLink,DocId,DocNumber,DocUuid,CreatedAt},
  hypCompanyInvoiceSent, hypCompanyInvoiceSentAt (set by `/api/hyp/admin/driver-reports/:id/send-invoice` even
  when every WhatsApp failed, §6), hypCompanyInvoiceHistory[]}`. Company → Shoofi documents (CORE invariant 18):
  `hypCompanyInvoiceItems` is written only when invoice 1 carried the negative deductions row. Both the
  admin web (`DriverReportDetail.tsx`, `DriverReportsList.tsx`) and `send-invoice` show whichever
  link exists, so a report with only invoice 1 displays correctly.
- **`delivery-company.driverDailyHours`** — `{driverId, date, activeMinutes, inShiftMinutes,
  inWorkingHoursMinutes, …}` (nightly cron; live fallback from `driverStatusHistory`+`driverShifts`).
- **`shoofi.compensations`** — `{order, items:[{status(0|1|2), compensationFor('business'|'customer'|
  'driver'|'shoofi'), payingParty('shoofi'|'business'|'driver'), approvedAmount, driver, deliveryCompany}],
  appNameBackfill{pendingReportCarryover}, createdAt (BSON Date — the settlement clock)}`. Attributed to the
  report whose window contains `createdAt` (CORE invariant 10), locked once that report exists.
  `payingParty !== compensationFor` is enforced on add/edit
  (`services/compensations/validate-parties.js`). `customer` needs only `_id` on add/edit — `name` is
  display-only and may be empty (a customer who closed the app's name screen); the admin modal sends the
  phone as `name` then. `order._id` is the store order `_id` (admin web,
  partner) or the `bookDelivery._id` (driver-filed). `createdBy` is an admin `_id` or, on mobile rows,
  the store's or driver's name. `requestedByBusiness` / `requestedByDriver` flag mobile rows: 49 and
  279 in prod, the newest driver row dated 2026-05-27. `compensationFor:'shoofi'` = the store (or driver) owes
  Shoofi — store report outcome `compensationsToShoofi`, driver report `totalDriverCharges`; no coupon.
  **Reason fields** (optional, per item; `services/compensations/reasons.js`, shoofi-server#639,
  shoofi-delivery-web#426): `reasonCode` (`missing_items` | `return_delivery` | `delivery_cancellation` |
  `quality_complaint` | `damaged_in_delivery` | `wrong_address` | `delayed_delivery`), `reasonVariant`
  (`courier` | `coupon`, missing items only), `reasonItems[]` (the selected order lines, re-read from the
  STORE DB order, never the client's copy) and three caps the server stamps itself — `deliveryFeeCap`
  (wrong address: ≤ `shippingPrice`), `paidAmountCap` (product reasons paid to the customer: what the
  customer paid for the selected lines = unit price × qty × min(1, orderPrice/Σ line gross), ≤ `total`)
  and `paidTotalCap` (the item-capped items of one compensation together ≤ `total`). Client-sent caps are
  discarded. The reason fixes the recipient and suggests the payer; every reason pair is an existing
  settled pair, so settlement math is unchanged and `reason` still holds the Hebrew label reports print.
  Checked on `add`, `edit/:id` (an older client's edit carries the stored reason fields) and item approval
  (an approved amount may not pass a stamped cap); refusals are 400 `compensation_reason_invalid`, an
  unknown code included. `delivery_cancellation` is card orders only (`payment_method` ≠ CASH). An item
  with no `reasonCode` (the manual table, partner/driver apps, cancel-compensation.js) is accepted as
  before, uncapped. Admin entry points: the order card's «פיצוי הזמנה» (reason step first, manual table
  as fallback), and «בטל משלוח» on a card order, which after the cancel offers «פתח פיצוי» — the same
  window opened on `delivery_cancellation` (shoofi-delivery-web follow-up to #426).
  `order.storeData` and the optional top-level `store` (written by edit) are store COPIES limited to
  `ORDER_STORE_DATA_FIELDS` on write and on every response (CORE invariant 16,
  `services/compensations/store-data.js`); the store's bank and invoicing data are read from its own
  `store` document only.
- **Store `accounting`** (store's own DB): `accountantFileNumber` (the accountant's מספר תיק = the
  Hashavshevet customer account the movein export debits; also on `delivery-company.store`),
  `bankAccount{bank,branch,accountNumber,companyId,
  businessType('exempt'|'licensed')}`, `billingContacts[]`, `contract{commissionTiers[],
  coinsCommissionPercent, monthlyPayments[], onetimePayments[]}`, `store.hyp{ua_uuid,api_key,access_token,status,
  connectionMethod, taxUrlSentAt (only on a real send since 2026-11; never on a copy), taxUrlSendLog[] (last 100
  since 2026-11-07: at, by{id,name}, channel whatsapp|sms|copy, method (= channel), phone, ok, error, stage
  manual|bulk|copy|reminder_before_expiry|reminder_expired, template, messageId, period; older entries have
  only at, by, phone, method, ok, error), taxAuthority{checkedAt, checkedBy, checkedVia live_check, source
  business_data|distributor, matched, isHaveAccessTokenAndValid, maxConsentDate, isLocked, ezcountBusinessType,
  ezcountCrn, taxMinistryURL, businessDataUnavailable oauth_scope|error, lookupError, approvalState, raw},
  taxAuthorityLastCheckError{at, by, error}|null}`. `businessType` values in prod:
  `authorized_dealer` | `company` | `exempt` (and legacy `licensed`); 46 stores had none on 2026-11-05.
  Who may write it: `POST /api/store/update` takes `accounting` (and `hyp`, `coinsSettings`) only from a
  dashboard token. A partner token's write is cut to its store-management toggles (menu-catalog CORE
  invariant 28). The billing-contacts screen saves through that route with the admin's own token.
- **Contract one-time charges = installment plans** (`contract.onetimePayments[]`
  `{id, type (dropdown label), name, amount, startDate, untilDate}`, dates `YYYY-MM-DD` from the
  admin's ContractDetails.tsx). Billed in full in every settlement period the row's
  `startDate..untilDate` overlaps (`isPaymentActiveInRange`, admin-reports.js); the report keeps the
  raw rows it billed in `reportData.onetimePaymentsList`. Which payment of the plan a period carries
  — "(N מ- M)" — comes from ONE helper, `services/payments/installments.js` `installmentOf(payment,
  rangeStart, rangeEnd) → {n,total}|null` (`installmentSuffix` = the plain-text " (N מ- M)"):
  calendar months as written (a `YYYY-MM…` string by its text, a Date by its UTC month), total =
  start month..until month inclusive, n = start month..period-start month + 1 clamped to [1,total],
  null for a blank/invalid start or until date or a one-month row. The LAST installment is shown
  ("3 מ- 3") since 2026-12 — before, the PDF hid it and businesses read that as the note being gone
  (team report 2026-12-04). Display only; it never decides billing. Where a business sees it: the
  settlement PDF (`getInstallmentInfo` in `generateReportHTML`), the HYP tax invoice and its credit
  note (`details` text of each one-time line in routes/hyp.js `create-invoice` / `cancel-invoice`;
  the price is untouched, so allocation, totals and the movein export are unchanged; documents
  issued before the change keep their old text), and the partner «מכירות» screen
  (`figures.oneTimeChargesList`, CORE invariant 17). The admin's printable summaries
  (delivery-web `generate-stores-summaries.tsx`) carry a mirror of the same rule. The contract
  screen refuses to save a one-time row with no start date (2026-12): a row without one is billed
  from the start of history and shows no installment number.
- **`shoofi.tax-consent-settings`** — one doc `{_id:"settings", remindersEnabled (default false — the
  renewal reminder sends nothing), whatsappTemplate (null = legacy `tax_authority_approval`), updatedAt,
  updatedBy}`. Written only by `PUT /api/hyp/admin/tax-consent/settings` (master).
- **`shoofi.amazonconfigs`** — `{app:"greeninvoice"|"hyp"|"invoiceProvider"|"amazon"}` (provider creds/switch; never print).
  `{app:"hyp"}` also carries `CUSTOMER_DOC_UA_UUID` (customer-document sub-account; empty = don't send)
  and `USE_DEMO`/`API_ENDPOINT`/`DEMO_ENDPOINT`. **No admin UI edits this document** — prod changes are a manual Mongo write.
- **`shoofi.couponUsages`** — per-source discount rows (store/shoofi × items/delivery).
- **`shoofi.coupon-drafts`** (`db.couponDrafts`) — support's coupon drafts, central DB only:
  `status draft → approving → created | discarded`, `templateId`, `params`, `funding{mode, shoofiPercent?}`
  (always stored on the coupon as `splitType: 'percentage'`, CORE invariant 13), `approval{code, fields, at, by, translationKeys}`, `coupon{_id, code, at}`,
  `presetStores[]` (appNames the draft was opened for), `origin{kind:'partner-message', messageId, optionId} | null`,
  `presetReleased{at, by, reason:'stores-edited'|'dropped'} | null` (null = the preset is the coupon's stores). Holds NO money
  of its own — the coupon it produces is an ordinary `shoofi.coupons` doc written by
  `POST /api/admin/coupon/create`, and settlement never reads the draft. Schema and lifecycle:
  shoofi-server `docs/coupon-drafts.md`; money rules: CORE invariant 13.

- **`shoofi.store-debt-openings`** (CORE invariant 27) — one doc per `appName`: `{appName, storeId, amount
  (≤ 0, the debt after the November 2026 reports), asOfPeriodEnd: "2026-11-30", note, setBy, setByName,
  setAt, history[{amount, note, setBy, setByName, setAt}], createdAt}`. Written by
  `PUT /api/admin/store-debt/:appName/opening` (master) and `scripts/seed-store-debt-openings.js`
  (dry run by default; `--apply --env <abs path>`; 13 stores, ₪−5,731.40, matched by ח.פ on
  `accounting.bankAccount.companyId` — three ח.פ are shared by two stores and the name decided:
  kiosk-joker not joker, cremerie-de-leclair not torta, begel-toast not supermarket-alosra). Read by
  `GET /api/admin/store-debt` (master: per store opening, current debt, one ledger row per report from
  2026-12, `stale`). No index (tens of docs).

- **`shoofi.masav-batches`** (CORE invariant 28) — one doc per `.201` built from the reports (stores or
  couriers): `{kind: "stores" | "couriers", month: "YYYY-MM", createdAt, createdBy, createdByName,
  rows: [{reportId (string), appName | companyId, name, amountAgorot}], excluded: [{reportId, appName |
  companyId, name, amountAgorot, reason}], repeated: [reportId], totalAmountAgorot, filename,
  serialNumber, paymentDate, cancelledAt?, cancelledBy?, cancelledByName?, cancelReason?, source:
  "from-reports" | "manual-upload" (absent before 2026-12-17 = from-reports), originalFilename?,
  unlinkedRows?}` — manual-upload batches come from `/masav/generate` rows carrying `ReportId` (§7),
  at the uploaded amounts. Inserted by the file build BEFORE the file is sent; `cancelledAt` etc. set by `POST /api/admin/masav/batches/:id/cancel`
  (only clears the flag). Read by the previews (`kind` + `cancelledAt: null` + `rows.reportId $in`) and
  `GET /api/admin/masav/batches`. Reached via `dbAdmin.collection("masav-batches")` (no
  DatabaseInitializationService alias); no index (a few docs a month). `transferPerformed` on store /
  driver reports is a separate hand-set flag this never reads or writes.

## 9. Client — shoofi-delivery-web (admin) is the accountant's cockpit
The reports/settlement/payout UI lives in the **admin** app: `views/admin/DriverPayments.tsx`,
`DriverBonuses.tsx`, `CompensationManagement.tsx`, `driver-reports/` (list bulk bar: report אשר/שלח/Excel/מחק
and company צור חשבונית / שלח חשבונית — the bulk invoice send's rules are in §6), `financial-overview/` (the live
26-metric screen, tabs: summary / Shoofi expenses / stores / companies / delivery fees; the summary
opens with "חנויות עם נתונים בלי דוח" (`MissingReports.tsx`, fed by `missingReports`), and hidden /
coming-soon stores carry a red `VisibilityBadge`), plus store-report screens
and `generate-stores-summaries.tsx`; `app-type: shoofi-admin`. The store reports list
(`views/admin/reports/ReportsList.tsx` + `invoice-steps/`, redesigned 2026-11-06) is a 7-column grid
(`ReportRowFrame.tsx`, 842px, sized for the content area at a 1280px viewport): ☐ · חנות (period, first
problem + "+N") · סכומים · דוח · תשלום (the two toggles) · שלבי חשבונית (`StepTracker`, five dots
דוח → חנות → שופי → הקצאה → שליחה; the approval state is the הקצאה dot) · פעולה הבאה (`RowActions`: one
next action, a ⋯ menu with EVERY other action, a chevron to `RowDetail` — מה צריך לטפל / היסטוריית פעולות
with EZcount's raw answers / רשות המסים ומסמכים). Filter chips הכל / עם בעיה / מוכן לשליחה / הושלם use
`stepFilter` + `stepCounts`. The row maps the server's `derived` (`storeRowModel.ts`); it decides no
status. A `warn` dot (yellow !) means done but not cleanly (sent with the allocation number missing). The
word under a dot is the server's short `sub` ("חסר", "נכשל"); the full text is the tooltip. The history
tags pre-tracking entries "לפני מעקב השלבים". Bulk "בדוק הקצאה" (both lists) rechecks the selected
reports whose document waits for its number, 3 at a time, read-only at EZcount. Both lists open on the
previous calendar month (Israel calendar, `invoice-steps/reportPeriod.ts`, kept in the URL; "נקה מסננים"
returns to it), never all-time; a 400 for a period over 12 months shows its Hebrew reason. The support
button sits inside the issues rail on md+ so it covers no content. "בדיקה מקדימה לחשבוניות" creates nothing; bulk create / send run 3 at a time with a
per-store result.
`ReportDetail.tsx` adds the full step history with EZcount's raw answers. The delivery-company list
(`driver-reports/DriverReportsList.tsx`, 2026-11-06) uses the same row and components through
`companyRowModel.ts`: dots דוח → אשראי → תוספות → הקצאה → שליחה, the report's own WhatsApp folded into
the דוח dot; same chips, pre-check (`/hyp/admin/driver-reports/invoice-precheck`) and results modal;
`DriverReportDetail.tsx` shows the stepper and the history. The "רשות המסים ומסמכים" panel of both
lists opens with `components/tax-consent/TaxConsentBox.tsx` (2026-11-07; also on the store and company
HYP connection panels, `accounting/HypConnection.tsx`, `driver-reports/CompanyHypConnection.tsx`): "אישור
EZcount ברשות המסים — מתחדש כל 3 חודשים", state, expiry and days left, a note that it is not the
שופי שופינג permission, who must approve, "נבדק: …", "נשלח N פעמים, אחרון: … ע"י …", and the buttons
"בדוק עכשיו מול EZcount" and "העתק הודעה עם הוראות" (the bare-link copy button is gone — copies go
through the logged route). It fetches `GET …/tax-consent` itself; the approval lines left the
documents list. `hyp/HypManagement.tsx` shows each
store's approval expiry and expired / expiring / locked counts. This is where a human generates,
approves, sends reports, and exports the MASAV Excel. (Full-stack: server computes, admin drives.)
**Carried store debt (2026-12, CORE invariant 27):** `src/utils/store-debt.ts` reads the server's
`debtCarry` (never re-derives): the list's «העברה» is the net, plus «חוב» (carried to next month) and
«⚠️ חוב לא מעודכן» when stale; `ReportDetail.tsx` shows יתרה מחודשים קודמים / יתרה חודש נוכחי / קיזוז /
יתרה להעברה; the reports Excel appends those three columns only when a selected report has a block
(«יתרה להעברה בנקאית» stays the balance). «יתרות חוב חנויות» (`/admin/store-debt`,
`views/admin/store-debt/StoreDebts.tsx`, master only, `RESTRICTED_SCREEN_ROLES` + `ADDED_TO_SIDEBAR`) lists
openings, current debt and the per-report ledger and sets / corrects an opening.

## 10. ⚠️ Known risks / flagged for verdict (money-critical — do NOT silently "fix")
1. ~~**Overlap guard ignores `sent` reports**~~ — FIXED: `checkOverlappingReports` checks every
   status (CORE Known status). Kept for history.
2. **`DELETE report` accepts any status** — decided INTENTIONAL 2026-08-03 (CORE Known status):
   a wrong sent report must be regenerable; an issued tax invoice is only warned about. Deleting
   a report also reopens its compensations to edits (CORE invariant 10).
3. **`reset-invoice`**  unsets invoice fields, re-enabling `create-invoice` → **double-invoice
   risk** if misused. Intended re-issue path? Guard it?
4. **Hardcoded IDs** — GreenInvoice `businessId = '9058c694-…'`  and `itemId`/`catalogNum`
   (`greeninvoice.js`). Intended constants, or should they be config?
5. **Two VAT handling paths** — report `vat = *0.18` vs exempt `÷1.18` applied in several
   independent places (store balance, store→Shoofi invoice, driver CC, min-guarantee); any rounding
   divergence is a payout risk. Worth a single source of truth?
6. **No automated report→MASAV linkage** — payout amounts are re-keyed into an Excel by hand
   (`masav.js`), an error-prone gap. Leave manual, or is closing it desired later?

7. **`create-invoice` does not itemize `carryoverToCustomers` / `carryoverToDrivers`** (`routes/hyp.js`)
   although both are inside `totalOutcomes`, the invoiced amount — so on such invoices the item lines
   do not add up to the document total and EZcount's `auto_balance` covers the gap. Seen on 31 of the
   259 May–June 2026 invoices (e.g. 10473: lines 2181.48, invoiced 2214.48, carryoverToDrivers 33).
   Found 2026-09-27; `routes/hyp.js` is do-not-touch — needs a decision.
8. **Duplicate HYP settlement invoices never recorded in our DB.** The accountant's May–June 2026
   export holds 19 invoices (10562–10582, dated 30/06/26, batch of 2026-07-07) with the same store
   and amount as the invoice our DB records for that store's June report (e.g. brixta 10576 and
   10580, both ₪545.04). Our DB knows only the later one. Unless cancelled at HYP, those stores were
   invoiced twice for June. Found 2026-09-27 — needs a human to check HYP and decide.

9. **RULED 2026-11-22 (owner) — percentage-split percentage coupons were billed as percent points**
   (CORE invariant 7 + Known status). Found 2026-10-26 while designing coupon drafts; ₪0 exposure in prod
   (2 coupons, both `storePercent: 0`). Ruling: a percent split's shares are shekels whatever the `type`;
   `couponShareIsPercentPoints` / `storeCouponShare` in `lib/payments/calc.js` decide it for every reader,
   a percent split is bounded by its own order's `applied × storePercent` (twin legs) and derived that way
   when the order carries no share. Drafts now offer `store_percentage_off` and ask its cap. Prod replay
   of 23,754 coupon orders through main and the patch: 0 differences.
10. **The #320 template picker's fixed default split** (`services/coupons/coupon-templates.js`
    `SPLIT_FIELDS`) does not follow the amount. Too low → 422 (`COUPON_TEMPLATE_INVARIANT`); too high →
    silently leaves part of the value unassigned (CORE invariant 13). Drafts replace it with a percent
    split; the plain picker → CouponForm path still has this.

11. **Store invoices that never got an allocation number** (CORE invariant 19 + Known status): GCP 10059,
    burger-house 10044, qamha 10030 + 10027, aldo 10002 — sent, stuck. Owner action + "בדוק הקצאה".
    On 2026-11-05 (read-only snapshot of 177 stores): 9 approvals expired (abu-saleh-kitchen, b-fresh,
    beit-toest, cafe-365-qalansuwa, el-patron, flora-boutique, greg, pasta-de-amor, shawerma-alarz),
    4 expire within 21 days (abu-aldeeb, farnosh, shnetzel-5-taamim, tortilla), 3 users locked
    (abomoayed-bakerya, aldo, qamha), 95 never approved, 4 connected stores not in the distributor list.
12. **Business-type data**: 46 stores have no `businessType` (now blocks their store invoice);
    smoky-city and chorizous-taybe disagree with EZcount on exempt status (blocks; a human decides which
    side is right — it also changes customer-receipt VAT); 11 more differ only מורשה vs חברה (warns).

14. **October 2026 under the derivation from the facts (read-only, 2026-11-06).**
    - **Stores:** 136 reports → עם בעיה 25 / מוכן 13 / הושלם 95 / open 3. Before the fix, the same
      screen showed GCP as הושלם. The 136th is super-abu-shaqra's custom Sep 1 → Oct 31 report: the
      date overlap lists it under October, and it is a problem (owner never approved, ₪14,075).
      - 22 store documents had no stored allocation number. A read-only
        `getTaxMinistryAllocationNumber` found that EZcount DID allocate 19 of them; their number was
        just never saved (pre-#438). One "בדוק הקצאה" each stores it and clears the row.
      - Truly unallocated: GCP #10059 and burger-house #10044 ("Tax Authority integration does not
        exists in your account" → `TAX_AUTH_NOT_CONNECTED`), and qamha #10030 ("Not Acceptable").
      - The other 3 problems are approval-only: flora-boutique (no business type, approval expired
        20.10), shawerma-alarz (approval expired 5.10) and super-abu-shaqra (never approved, link sent
        5.11; no store invoice yet).
      - After a bulk recheck, the expected store problems are 6: GCP, burger-house, qamha,
        flora-boutique, shawerma-alarz and super-abu-shaqra.
    - **Companies:** 182 reports → 2 / 33 / 1 / 146.
      - בדיר אחמד סאבר #10015 is not allocated (no Tax Authority connection; the distributor list
        now reports the approval as not given — the 11-06 morning snapshot had it expired 13.10; the
        approval link was never sent).
      - אוואב דלברי #10048 IS allocated; a recheck clears it.
    - **Load time** (read-only prod, laptop with 70 ms RTT, page of 20 with chips):
      - stores: all-time 4.8 s (derived) / 2.4 s (main) → last month 1.95 s;
      - companies: all-time 1.37 s → last month 1.13 s.

13. **Delivery companies, read-only snapshot 2026-11-06** (184 with a report since August): HYP not
    connected 46; approval never given 111; expired 16 (mostly June 2026 — e.g. בדיר אחמד סאבר, ₪13,100
    last credit, non-exempt, expired 13.10); valid 7 (אוואב דלברי until 3.12, ₪11,298 last credit); not in
    the distributor list 4; 30 OAuth / 108 distributor. 129 exempt / 45 מורשה / 4 חברה / 6 with no
    business type (now blocks their invoice). 6 disagree with EZcount on exempt status (blocks: also moves
    the exempt ÷1.18 payout, CORE invariant 1). Every company has a phone; 47 have no email (warns).
    35 have no company number (blocks only above the ceiling).

## 11. Definition of done
Inherit `_shared-guardrails.md` §7. For accountant specifically: for ANY change to a payout or
invoice amount, **trace the full money path** (who collected cash/card → who is owed what) and
state it in the PR; preserve the `totalForTransfer`/`balance` formula, the `actualDriverPayment`
cash-vs-CC branch, the commission base (CORE invariant 3), and the invoice idempotency guards; never
introduce a new rounding/VAT point without reconciling the existing ones; and never claim an
invoice or MASAV change is correct without a dry-run / sandbox. When in doubt on real money, stop and ask.

## 12. Kopa till sessions & reports (phase 5) — `services/kopa/{till-sessions,till-reports,receipts}.js`
> last-verified: shoofi-server@feat/kopa-phase1 / 2026-11-12. Routers: `routes/kopa/{till-sessions,till-reports,receipts}.js`
> (mounted by the Kopa index / `app.js`). The till order model is `services/kopa/till-orders.js` and
> `till-money.js` (orders domain).

**Till money is separate from settlement.** These files read `kopaTillOrders`, `kopaTillSessions`,
`kopaDrawerMovements`, `kopaCounters` and `kopaStoreSettings`, plus `products` / `categories` (read
only, for the staff-sales category). They never touch `orders`, store reports, commission, MASAV
or Shoofi's own invoices. Tests prove the "no `orders`" rule with a spy on every route.

### Routes
| Route | Gate | Notes |
|---|---|---|
| `POST /api/kopa/till/sessions/open` `{ openingFloat }` | KOPA_TILL | 409 `SESSION_ALREADY_OPEN` (+ `sessionId`) |
| `GET /api/kopa/till/sessions/current` | KOPA_TILL | `{ session, totals }`, or `session: null` |
| `GET /api/kopa/till/sessions?from=&to=` | KOPA_REPORTS | sessions OPENED in range, newest first, ≤ 200, ≤ 93 days |
| `GET /api/kopa/till/sessions/:id/x` | KOPA_TILL | X report: live totals for an open session; writes nothing |
| `POST /api/kopa/till/sessions/:id/close` `{ countedCash? }` | KOPA_TILL | Z: `zNumber` + frozen `totals`; 409 `SESSION_CLOSED` / `CLOSE_IN_PROGRESS` |
| `PATCH /api/kopa/till/sessions/:id/opening-float` `{ openingFloat }` | KOPA_OWNER | open only; appends `floatCorrections[]`, logged |
| `POST /api/kopa/till/drawer` `{ type: in\|out, amount, note, managerPin }` | KOPA_TILL | needs an open session; `verifyManagerPin` (session or `callerStaffId`); 403 / 429 |
| `GET /api/kopa/till/drawer?sessionId=` or `?from=&to=` | KOPA_REPORTS | only movements a session counts |
| `GET /api/kopa/till/reports/{tips,discounts,staff-sales,refunds}?from=&to=` | KOPA_REPORTS | from/to required, ≤ 93 days |
| `GET /api/kopa/till/orders/:id/receipt-preview` | KOPA_TILL | EZcount payload + `enabled` / `connected`; never the api_key |

### Session document (`kopaTillSessions`)
`{ status: open|closing|closed, openingFloat, floatCorrections[], openedAt, openedBy, drawerMovementIds[],
moneyLeases: [{ token, at }], lastMoneyAt, ignoredMoneyLeases?, closingAt, closeClaim?, closeClaimAt?,
closedAt, closedBy: {staffId,name}|{system:true}, zNumber, countedCash, totals }`. `closeClaim*`
exist only while closing. `closeClaim*`, `moneyLeases` and `ignoredMoneyLeases` are never
returned (`publicSession`). `openedAt` is never before the last closed session's `closedAt`.

### Frozen totals (`computeSessionTotals`, agorot arithmetic)
- `byMethod` / `paymentCounts`: CASH, EXTERNAL_CARD, TRANSFER, CHEQUE, OTHER. An unknown method
  counts as OTHER. `unpaid: { count, amount }` holds the UNPAID trail entries, which are not money.
- `refunds: { byMethod, count, total }` by `refunds[].at`.
- `tips`, `discounts` (`amount` sums), `staffMeals: { count, subtotal }`, `orderCount` (paid in
  window), `ordersWithPayments`.
- `drawer: { count, cashIn, cashOut }` from `drawerMovementIds`.
- `cash: { openingFloat, cashSales, cashRefunds, cashIn, cashOut, expected, counted, difference }`.
- `gross` = all payments (includes tips), `refundsTotal`, `net = gross − refundsTotal`.

### Concurrency and crash cases
- **Open:** `insertOne({ _id: "tillSession:open", sessionId, at })` in `kopaCounters`. A duplicate
  `_id` means 409. A lock is stale, and replaced, when its session is closed, or when the session
  is missing and the lock is older than `LOCK_ORPHAN_MS` (1 min). The lock is deleted on close.
- **Close** (`closeSession`, shared with auto-close):
  1. Claim `open → closing` with a token.
  2. A claim older than `CLAIM_STALE_MS` (5 min) may be taken over. The takeover keeps `closingAt`
     and any recorded `zNumber`.
  3. Wait until no `moneyLeases` entry younger than `LEASE_MS` (10 s) is left
     (`waitForMoneyWrites`, polls every 25 ms; dead leases go to `ignoredMoneyLeases`). Then set
     `closingAt = windowEndOf(session)` = max(claimed `closingAt`, `lastMoneyAt` + 1 ms), under
     the claim. Then count the totals for `[openedAt, closingAt)`. On an error the session goes
     back to open, and no number is taken.
  4. Take `nextSeq` and record it under the claim.
  5. Freeze under the claim, then release the lock.
- **Drawer:** insert the movement, then `$push` its id onto `{ _id, status: "open" }`. If that
  push fails (the session closed meanwhile), the doc is deleted and the request is 409. A doc that
  no session lists is never returned.
- **Auto-close:**
  - `autoCloseStaleSessions({ dbs, now, maxOpenHours = 20 })` closes old open sessions and
    stale-claimed ones as `{ system: true }`. A 409 means someone else closed it, and is skipped.
  - `startKopaTillAutoClose(app)` runs every 15 min over `shoofi.stores` appNames, via
    `getOrInitializeDb`. It is a no-op unless `KOPA_TILL_AUTOCLOSE === "1"`, and returns `{ stop }`.

### Reports (`till-reports.js`)
- **tips:** per paid order closed in range: `type`, `value`, `amount`, waiter (else opener).
  Totals by percent / fixed.
- **discounts:** `type`, `value`, `amount`, `subtotal`, `final` (= `total`), `approvedBy`,
  `reason`, `source` (manual / standing), `profileId`. Totals by type.
- **staff-sales:** quantity per product (rows) × staff (columns).
  - Each line is credited to the order's `waiterId`, else its `staffId` (opener). Never
    `line.addedBy`.
  - Excluded: cancelled lines, `refundedQty`, and staff meals (`staffMealsExcluded`).
  - The category is `primaryCategoryOf` (`services/kopa/products.js`, the first menu category).
  - `staffIds` and `categoryIds` filter the result.
- **refunds:** refunds (by their own `at`, any order status) and counted drawer movements, in one
  list sorted by time. Totals: refunds by method, drawer in / out.

### Receipts (`receipts.js`): BUILT BUT OFF, HIGH-RISK, blocked for go-live
- **`buildReceiptPayload(order, store)`** is pure.
  - Doc type: `DOC_TYPE.TAX_INVOICE_RECEIPT` (320), or `RECEIPT` (400) when `isVatExempt(store)`.
  - Lines: the live lines, VAT-inclusive (`vat_type` INC / NON). The discount is one negative line.
  - VAT = total − `withoutVAT(total)` (agora), and 0 when exempt.
  - Payment types: CASH 1, CHEQUE 2, EXTERNAL_CARD 3, TRANSFER 4, from `PAYMENT_TYPE`.
  - Blockers: `OTHER` (no confirmed EZcount code), a tip (needs an accountant ruling), refunds
    (a credit note is not built), not paid, a staff meal, a total mismatch, a payments mismatch.
- **`issueReceipt`** refuses unless every guard passes, in this order:
  1. `RECEIPTS_DISABLED`
  2. `EZCOUNT_NOT_CONNECTED`
  3. `PAYLOAD_BLOCKED`
  4. `ADAPTER_UNFIT`: the default `createInvoiceOnBehalf` hard-codes Shoofi as the customer and
     `payment_type: 4`.
  5. The claim-lock: `insertOne` into `kopaTillReceipts` with `_id` = the order id.
     `ALREADY_CLAIMED` on any repeat.

  A provider failure is stored as `failed` and never retried automatically, because a timeout
  may already have issued the document.
- Nothing calls `issueReceipt`. `services/kopa/settings.js` refuses to change
  `receipts.enabled`. No Open Format exporter is built: the owner said EZcount covers it.

### No money without a shift — `services/kopa/till-session-gate.js`
- **Refused with no OPEN session** (none, or `closing`): a new `POST /api/kopa/till/orders/:id/payments`
  with CASH / EXTERNAL_CARD / TRANSFER / CHEQUE / OTHER (`addPayment`), and every new
  `POST …/:id/refunds` (`addRefund`). The answer is `409 { message: "Start the shift before taking
  money", code: "NO_OPEN_SESSION" }` with no extra fields, and nothing is written. The drawer uses
  the same code ("Open a till session first").
- **Allowed with no session:** UNPAID (`sessionId: null`); a `clientPaymentId` / `clientRefundId`
  replay (checked on a pre-read before the session, 200 `replay: true`, writes nothing); orders,
  lines, moves, cancels, discounts, tips, KDS.
- **Order of checks.** Payments: 400 body → 404 → replay → the order's own 409s (a dry run on
  the pre-read: `ORDER_NOT_OPEN`, `OVERPAY`, `ALREADY_UNPAID`…) → `NO_OPEN_SESSION`. Refunds:
  400 → 404 → replay → `plan` 409s → `NO_OPEN_SESSION` (`assertOpenSession`, read only) →
  manager PIN → reserve. No PIN try is spent without a shift.
- **The reservation** (`reserveTillMoney`):
  1. Find the open session (`{ status: "open" }`, newest `openedAt`). The entry's
     `at = max(now, openedAt)`.
  2. `findOneAndUpdate({ _id, status: "open" }, { $push: { moneyLeases: { token, at: realNow } },
     $max: { lastMoneyAt: at } })`. A null result means the session was claimed meanwhile, and
     the request is `NO_OPEN_SESSION`.
  3. The entry is written with that `at` and `sessionId`.
  4. `release()` in a `finally`: `$pull` the lease. If the token is in `ignoredMoneyLeases`, it
     logs an error ("landed after its Z was counted"). A failed release only makes the next close
     wait `LEASE_MS`.

  UNPAID reserves when a session is open (it is counted in `unpaid`), and otherwise writes with
  `sessionId: null`.
- **`sessionId` is for tracing.** The Z counts by `at`. The lease makes the two agree.
  Preferring `sessionId` in the Z would remove the clock from the argument, but it changes the
  totals logic and the date-range reports, so it was not done.

### Known limits
- A money write that holds its lease longer than `LEASE_MS` (10 s, a frozen process) is presumed
  dead: the close stops waiting and records the token in `ignoredMoneyLeases`. If that write lands
  later, it is in no Z, and its release logs `[kopa] till money landed after its Z was counted`
  with the order and session ids.
- A lease that is never released (a crash between the write and the release) makes the next close
  wait up to `LEASE_MS`.
- The indexes on `payments.at` / `refunds.at` / `closedAt` live in `till-orders.js` `INDEXES` (as
  they must: `ensureIndexes` keys builds by collection, so another file must not register them).

### Phase 7b: the partner sales figures and store analytics for a Kopa login — `routes/kopa/sales.js`
> last-verified: shoofi-server@feat/kopa-phase7 / 2026-11-12. Service: `services/kopa/sales.js`;
> tests: `test/integration/kopa/sales.js`.

Kopa's own login (`Authorization: Kopa <token>`) cannot call `POST /api/payments/partner/summary` or
`GET /api/store-analytics/overview`: both take a partner JWT only (`auth.required`), and their gates
stay unchanged. These two KOPA_REPORTS routes return the same answer. They call the same exported
functions with the same arguments and **compute nothing of their own**:

| Route | Same as | Calls |
|---|---|---|
| `POST /api/kopa/sales/summary` `{ startDate, endDate }` | `partner/summary` with `figures: "report"` | `computePartnerReport` + `summaryResponse` (`services/payments/partner-summary.js`) |
| `GET /api/kopa/analytics/overview?months=` | `GET /api/store-analytics/overview` | `computeStoreAnalytics(db, { months, shoofiDb, appName })`, with the route's own `monthsFrom` clamp (exported from `routes/store-analytics.js`) |

So the sales figures ARE the store report's lines (invariant 17), month-only lines included when the
range is exactly one calendar month. A difference from the partner screen is a bug in this route.
**Fix it by calling the shared function again, never by adjusting a number here.**

**Gate mapping (sales/summary):**
- **Store:** `appName` = `req.storeMembership.appName`, proven by KOPA_REPORTS. The partner
  route's `partnerEarningsAccess` proves the same store from `app-name`.
- **Who sees figures:** the gate decides. `reports` OR `all` gets the figures, and anyone else is
  a 403. The partner route uses `canSeeStoreTotals` (`reports` only) and answers
  `RESTRICTED_SUMMARY` with a 200. So an owner holding `all` without `reports` sees figures in
  Kopa and a restricted answer on the partner screen. That is the KOPA_REPORTS decision.
- **`req.partnerStoreUser`** is not set. `computePartnerReport` never reads it: it reads only
  `req.app.db`, and the report engine, run with in-process sources, also reads only `req.app.db`.
- **Always `figures: "report"`.** Kopa never gets the legacy answer. `partnerId` is not asked for,
  because it selects nothing.
- **Body:** `startDate` and `endDate` are both required, strict `YYYY-MM-DD`, start ≤ end, at most
  93 calendar days (400 `INVALID_QUERY`). The partner route validates nothing. An unparseable
  date there (`"garbage"`, `"2026-02-31"`) reaches `reportPeriod`'s day loop as an invalid moment.
  Measured on a laptop: about 15 s of CPU and 1.6 GB RSS before it throws "Invalid array length"
  and answers 500. That is a partner-gated OOM risk on the existing route, not changed here.

**Pinned by** `test/integration/kopa/sales.js`, on in-memory Mongo with the
`partner-summary-world` store-month, a stored October report and reviews:
- The Kopa body deepEquals the partner route's body for 5 ranges (one month, one week, one day,
  a month with no data, and a range that runs to today) and 9 `months` values, called with both a
  partner Token and a Kopa session. `generatedAt` is checked, then left out of the compare,
  because it is "now" to the second.
- The gate: no token 401, customer 403, another store 403, cashier-only 403, reports via Token
  200, owner via a Kopa session 200, `all`-only 200.

## 13. Money 360 («כסף 360») — `routes/money-360.js`, `services/money-360/`

The owners' whole money picture, **master only** (CORE invariant 26). Full contract with example
JSON: shoofi-server `docs/money-360.md`. Admin screen: shoofi-delivery-web `/admin/money-360`.

**Collections** (`shoofi` DB; accessors in `DatabaseInitializationService.js`):

| collection | accessor | what |
|---|---|---|
| `money-month-snapshots` | `moneyMonthSnapshots` | `_id` `YYYY-MM`: the engine pick of one month + `payoutRun` |
| `money-ledger-items` | `moneyLedgerItems` | manual lines: `kind` ∈ salary, cheque, standing_order, direct_debit, supplier, loan, investor, other_income, other_expense, tax; `group`, `category`, `amount`, `vat` (included/none/exempt) + `vatReclaimable`, `recurrence {type none/monthly/every_n_months, every, dayOfMonth, startMonth, endMonth}`, `loan`, `employee` + `employerCostRatio`, `cheque`, `bankMatch {payeeContains, amountTolerance, derived}`, imported: `importKey`, `source`; merged: `mergedImportKeys` (the keys of items merged in / spelling variants — the import looks there too), `mergedFrom [{itemId, name, at, by}]` |
| `money-ledger-entries` | `moneyLedgerEntries` | one month of one item (`{itemId, month}` unique): `amount`, `status` planned/paid, `paidDate`, `bankTxId`/`bankTxIds`/`bankAmount`, `source` manual/import/bank-match, salary `gross`/`employerCost`, `importKey`; after a merge `mergedImportKeys`, `mergedEntryIds` (the sum guard), `merging` (a source month parked mid-merge) |
| `money-bank-uploads` | `moneyBankUploads` | per upload: counts, from/to, opening/closing balance, `chainOk`, `chainBreaks`, `fileId`, `forced` |
| `money-bank-files` | `moneyBankFiles` | the statement bytes — private (never the CDN), ≤ 5 MB, xlsx magic bytes |
| `money-bank-transactions` | `moneyBankTransactions` | one per bank row, `_id` = sha1(`date|amount|balance|description|details`), `seq` = bank order, `match {type ledger/payout-run/payout-extra/card-settlement/financing/payroll/card-bill/tax/bank-fee, itemId, month, months?, note, manual}`, `categoryOverride` |
| `money-settings` | `moneySettings` | `_id: "settings"` (forecast assumptions, `payoutRunMinRows`), `_id: "backfill"` (progress) |

**Snapshot** (`snapshots.js`): `getFinancialOverview({ refresh: true, inProcess: true })` over the
calendar month, then `buildSnapshot` picks `totals.stores` / `totals.drivers` / `deliveryFees` /
the compensation matrix (field names kept under `engine`) and adds:
- `revenue` (without VAT) = `commission` (incl. coins commission) + `withoutVAT` of
  `monthlyCharges, setupCharges, equipmentCharges, balanceCharges, campaignCharges,
  unclassifiedCharges, driveInShoofi, deliveryOnlyFees` (store report: only commission gets VAT
  added, so these are VAT-inclusive).
- `shoofiFunded` (VAT as paid; `totalWithoutVat` beside it): `deliverySponsorship` (F3
  `sponsoredByShoofi`), `couponsFromShoofi`, `compensationsToStores` / `compensationsToCouriers`
  (matrix payer shoofi), `courierBonuses`, `minHourTopUps`, minus `recoveredFromStores`
  (`compToShoofi`) and `recoveredFromCouriers` (matrix driver → shoofi). Customer comps only in `info`.
- `owedStores` (Σ positive `totalForTransfer`), `owedStoresNegative`, `owedCouriers` (Σ `netTotal`).
- `orders/deliveries/pickups/driveIn` by `receipt_method` over completed orders (Kopa table and
  school orders out) and `cardSales` = Σ `total` of completed CREDITCARD orders + twin combination
  fees of non-cancelled card groups — bank reconciliation only.
- `status` open/closed (15 days + no missing report + no failed store); `engine.missingReports` = the
  count, `engine.missingReportStores` = up to 20 `{appName, storeName, totalForTransfer}` by
  |totalForTransfer| (snapshots computed from 2026-12-20 on).
Nightly 04:20 (`ENABLE_CRONS`, lock `money-360:nightly`): current month + previous while open.
Backfill `POST /backfill` (lock `money-360:backfill`): 2025-07 → now, one month at a time, closed
skipped, resumable. `POST /recompute/:month`: background, 202.

**Result** (without VAT, `views.js` `buildMonthView`) = revenue − shoofiFunded.totalWithoutVat −
card fees − ledger expense (without VAT where reclaimable; salary at employer cost) + other income
− loan interest. Card fees = `acquirerFeeRate` × cardSales + `cardFeeRate` × cardSales only when the
month's ledger has no `category: "עלויות סליקה"` lines (the HYP invoices). Loan principal, investor
money and `tax` items are cash, not result. Each month's `flags.estimateReason` says why it is an
estimate: `current-month` | `no-snapshot` | `too-recent` (< 15 days) | `missing-reports` (with
`flags.missingReportsCount`) | `failed-stores` | `not-recomputed` (open, but none of those holds any
more — a recompute closes it); null when closed.

**Cash** (`buildCash`): `ownCash = bankBalance + acquirerInTransit − partnerMoneyHeld`;
`partnerMoneyHeld` = owed for the months after the last payout run seen × the paid/owed ratio of
the last 3 runs — null with `partnerMoneyHeldReason: "no-bank-data"` when there are no bank rows
(it once summed every owed month since 2025-07: «₪5.9M of partners' money» on an empty bank), and
only the months from the first bank month on (`"no-payout-run-seen"`) when no run is among them; `acquirerInTransit` = Σ cardSales − Σ card settlements − acquirerFeeRate × Σ
cardSales over the months from the first one with BOTH a snapshot with card sales and bank rows to
the bank's last month — null with `acquirerInTransitReason` (`no-coverage` | `incomplete` |
`negative`) otherwise, and then `ownCash` is null (`ownCashReason`); runway = ownCash ÷ average
loss of the last 3 full months, null when own cash ≤ 0 or there was no loss.

**Bank** (`bank-parse.js`, `bank.js`, `matching.js`): the owners' analytics Excel, sheet
`Transactions` (Date, Month, Bank description, Details, Payee / payer, Income (₪), Expense (₪),
Amount (₪), Balance (₪), Flow, Category, Sub-category); money cells as numbers or `-₪1,234`
text. Preview → upload (409 `CHAIN_BROKEN` unless `force=1`) → auto-matching. **Payout-run
check:** a day of month X with ≥ `payoutRunMinRows` (10) "Partner & courier payouts" rows is a run
day; its rows pay X−1 and are compared with snapshot[X−1] `owedStores + owedCouriers`
(`payoutRun {paid, owed, delta, ratio, days, rows, extraRows, extraPaid}` on that snapshot);
payouts on other days are `payout-extra` (beside the run, never in its delta); a supplier payee
on a run day is the supplier's. Money out in any other operating category whose PAYEE carries a
store's whole display name (`shoofi.stores` storeName / name_he / name_ar, not mock stores, not
appName; normalised, ≥ 4 letters, whole words) is `payout-extra` too — partner money, not a cost
— unless a ledger item's own payee rule fits (`bank.loadStoreNames` → `autoMatch({ storeNames })`). Card settlements → `card-settlement`; loans / large deposits /
savings / MEGA → `financing`; bank fees / interest → `bank-fee`. **Group matches:** salaries
(≤ the 15th → previous month), national insurance, income tax withheld and pension → `payroll`
(that month's salary lines paid; `checks.payroll[month]` = bank vs GROSS, information only); the
Leumi Mastercard bill → `card-bill` for X−1 (that month's `direct_debit` lines paid; bill vs
ledger). Checks live on `money-settings` `_id: "bank-checks"`. **Item matches:** a payee rule
(every word, any order, `a|b`; an importer-derived rule needs the amount within 25%) or amount ±
tolerance and day ± 3, in the row's month or the one before — but a row whose payee fits ANY active
item's rule (same direction) is that rule's: it never matches a DIFFERENT item by amount and day,
nor fills a cheque series (2026-12-20: four «עולם התקשורת» transfers had landed on «מוהנד - פלורה»,
a salary, InforU and «בוקס שופי»); a cheque row pays only cheque items
(one cheque may pay two months of one item, or part of a series month); an imported "paid"
month without a bank row is matchable. VAT / income-tax advances not matched to a `tax` item →
`tax`. Manual matches stay.

**Forecast** (`buildForecast`): next N months × low/base/high; orders = base ×
(1 + growthPerYear)^(k/12) × seasonality (a YEARLY rate compounded monthly; defaults 0 / 0.10 /
0.25, promo per order 1.68 / 1.00 / 1.00); revenue = orders × perOrderKept (net of Shoofi-funded; default = last 3 closed months);
income with VAT; payments = recurring ledger lines + loan schedule payments; promo = orders ×
promoPerOrder; VAT net = VAT on revenue − reclaimable VAT on the lines; closing own cash from
`cash.ownCash` (or `settings.startingCash`).

**Workbook import** (`workbook-import.js`, preview then import through the screen, idempotent by
`importKey` — also looked up in existing items' and entries' `mergedImportKeys`, so a merged item
is never recreated and its rows land on the item it went into — never over a month that has an
entry, never updating an existing item): שכר «בפועל» → salary items + gross entries +
employer-cost ratio (open-ended unless the employee stopped before the sheet's last month);
יומן הוצאות → items by קטגוריה + סעיף (a "base - …" name joins the base line; spelling variants of
one vendor join by `vendorKey` — case, spaces, punctuation, a doubled first letter, «מינימארקט»,
`VENDOR_ALIASES`, TinyURL across categories — unless two variants share ≥ 2 months (parallel lines,
e.g. «HYP (סליקה)» ₪2,926 beside «HYP סליקה» ₪447); the importKey stays the ORIGINAL key's hash of
the variant with the most rows; ≥ 3 months → monthly from the first entry month; ≥ 2 consecutive
months ending at the journal's last month (≥ ¼ of the busiest month's rows) → monthly, open-ended; payment method → kind; a multi-month note splits the row;
derived `bankMatch`; back-dated rows listed in `warnings`); הלוואות → loan items; תזרים «בפועל» → equipment cheque series + investor money; מילוי חודשי /
שורה תחתונה are shown beside the snapshots (`sideBySide`), never imported.

**Merge** (`ledger.mergeItems`, `POST ledger/items/:id/merge` `{ sourceIds }` 1–50): per source
month, moved to the target (note «היה: X») or summed into the target's month (note «+ X ₪n», paid if
either, earliest paidDate, gross / employerCost / bankAmount summed, bank ids joined); bank rows'
`match.itemId` re-pointed; the source's `importKey` + `mergedImportKeys` onto the target's
`mergedImportKeys`; the source item deleted last. A loan, or income with expense → 400 `kind`. No
transactions: a summed month is parked (`merging`, amount 0) → added once (`mergedEntryIds`) →
deleted, so a crash never counts it twice and re-running the merge finishes it. → `{ ok, item,
moved, summed, deleted }`.

**Suggestion** (`ledger-math.recurrenceSuggestion` / `withSuggestions`, on every `GET ledger/items`
item): null, or for an active one-time expense item (not salary / loan / cheque / tax / income) whose
stored months run ≥ 2 in a row up to the ledger's latest month or the one before → `{ type:
"monthly", startMonth, amount (the run's last month), months, reason }`. The latest month counts
only suggestible lines and needs ≥ ¼ of the busiest month's items (`ledgerLatestMonth`), so
forward-dated cheques and salary months do not move it.

**Endpoints** (all `/api/money-360`, master only): `GET overview?from&to`, `cash`,
`forecast?months`, `snapshots/:month`, `ledger/items`, `ledger/entries?month`, `cheques`,
`loans`, `bank/uploads`, `bank/uploads/:id/file`, `bank/transactions?month&category&unmatched&q`,
`settings`, `backfill`; `POST/PUT/DELETE ledger/items[/:id]`, `POST ledger/items/:id/merge`, `PUT ledger/entries`,
`PATCH bank/transactions/:id`, `POST bank/upload[?preview|force]`, `POST bank/match`,
`PUT settings`, `POST recompute/:month`, `POST backfill`, `POST import/workbook[?preview]`.
Writes are audited (`services/audit/admin-audit-routes.js`, category `finance`).
