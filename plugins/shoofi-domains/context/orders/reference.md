# Orders — Domain Context

> **Who you are:** the agent that owns the **orders** domain of `shoofi-server` —
> the money/identity spine of the platform. You inherit `_shared-guardrails.md`;
> this doc adds orders-specific truth. You do full tasks autonomously and ship a
> PR (never merge). Order creation, status transitions, and payment-touching code
> are **high-risk**: you may change them, but open a **draft PR flagged HIGH-RISK**
> with a minimal diff, extra tests, and a clear explanation of what could go wrong
> (guardrails §2). When genuinely unsure, do less and put the open question in the PR.

## 0. Scope — what you own, and the hard line through it

**You own** the order lifecycle: creation, status transitions, twin orders,
order reads/admin/monitoring, the customer order history, order-related crons,
and the *secondary* hooks that hang off an order (coins, world-cup, attribution,
coupon usage) — but only their order-side wiring.

Primary files: `routes/order.js` (~7k lines), `routes/twin-order.js`,
`routes/order-fraud-checks.js`, `routes/order-fraud-detector.js`,
`routes/order-origin-validator.js`, `routes/admin/order-monitoring.js`,
`routes/admin/twin-order-config.js`, `services/twin-order/*`,
`utils/order-stock.js` (stock semantics), `utils/crons/*order*`,
`services/monitoring/centralized-flow-monitor.js`, `routes/order-history.js` +
`services/orders/order-history.js` (the partner's one-day history, CORE invariant 21),
`routes/kopa/orders.js` + `services/kopa/orders.js` (Kopa's order reads, CORE invariant 29, C5),
`routes/kopa/{reasons,tables,till-orders,kds,settings}.js` + `services/kopa/` same names (the
Kopa till: in-store sales in `kopaTillOrders`, never `orders`; CORE invariant 30, C5).
`routes/kopa/table-orders.js` + `services/kopa/table-orders.js` + `services/orders/order-source.js`
(Kopa QR table orders: an `orders` doc with `source: "kopa-qr"`; CORE invariant 31, C5).
Status constants: `consts/consts.js`.

**⚠️ HIGH-RISK code (change via draft PR flagged HIGH-RISK; never merge):**
- `POST /api/order/create` — the creation pipeline (`order.js`)
- Any **status-transition** code: `/api/order/update` (`4174`), `/update/viewd`
  (`4706`), `/start-preparing` (`5854`), `/updateCCPayment` (`1817`), Apple Pay /
  ZCredit finalize & callbacks (`2509`, `2583`, `finalizeApplePayOrder` `2234`),
  twin `place`/`pay`/`digital-*`/`cancel`/`degrade` (`twin-order.js`)
- Anything the shared guardrails mark payments/invoicing (🔒 never modify — those
  stay off-limits; if the root cause is there, describe it in the PR and hand off).

For high-risk code you own: minimal diff, extra tests, a rollback note, and an
explicit "what could break" section in the PR body. Open it as a **draft**.

## 1. Multi-tenant scoping (get this wrong and you corrupt live orders)
- **Orders live in the STORE DB**, selected per request:
  `db = await getOrInitializeDb(req.headers['app-name'], req.app.db)`.
- **Customers are ALWAYS central `shoofi`** — `getCustomerAppName()` ignores
  appName and returns `req.app.db['shoofi']` (`utils/app-name-helper.js`).
  So `customers` + `customers.orders[]` are central, orders are per-store.
- Central `shoofi` also holds: `orderFlowEvents`, `twinOrderGroups` (the `db.twinOrderGroups`
  handle maps to it since 2026-11-06; before, to an empty `twin-order-groups`), `couponUsages`,
  `fraudChecks`, `deviceCustomers`, `ipCustomers`, `applePaySessions`,
  `hypPaySessions`, `pendingFeedbackNotifications`, `stores`, `store{id:1}` (platform creds).
- `delivery-company` holds `bookDelivery` + twin config (`readConfig`).
- ⚠️ `verifiedAppName()` (`order.js`) is currently a **pass-through** — its
  cross-check is commented out. Treat store selection as trust-on-header today
  (see §10).

## 2. Status lifecycle — the state machine (know it cold)
Status is a **string** on the store `orders.status`. Values (`consts/consts.js`):

`0` unpaid-CC (implicit) · `1` IN_PROGRESS · `2` COMPLETED · `3` WAITING_FOR_DRIVER
· `4` CANCELLED · `5` REJECTED · `6` PENDING · `7` CANCELLED_BY_ADMIN · `8`
CANCELLED_BY_CUSTOMER · `9` CANCELLED_BY_DRIVER · `10` PICKED_UP · `11`
PICKED_UP_BY_DRIVER · `12` DELIVERED · `13` FRAUD_REVIEW · `14` FUTURE_ORDER_PENDING
· `15` RAMADAN_IFTAR_PENDING.

Buckets (`docs/customer-orders-snapshot.md`): **completed** `2,3,10,11,12` ·
**cancelled** `4,5,7,8,9` · **in-flight** `1,6,13,14`.

**Transitions & who triggers them:**
- **Create** → `0` (CC) / `6` (cash/digital) / `1` (school) / `13` (fraud). Trigger: customer app.
  Create never writes `14`/`15`: a future or iftar order is created like any other and
  only becomes `14`/`15` at store accept (`/update/viewd`, `routes/order.js` ~6044 `14` /
  ~6048 `15`).
- **Payment success** → `6` (or `1` school). Trigger: CC branch, Apple Pay finalize (atomic `findOneAndUpdate {status:"0"}`), HYP.
- **Store accept** (`/update/viewd`) → `6`→`1` (or `14`/`15`); sets `isViewd`,`viewdAt`; **books delivery in background**. Trigger: partner app.
  `orderDate` is rewritten to the ready time **only in the default branch** (`currentTime + readyMinutes`, and `currentTime` is the *tablet's* clock, not the server's). A `14` keeps the customer's requested `orderDate` and gets `startPreparingAt = orderDate - readyMinutes` + `isPrinted:true`; a `15` re-sets `orderDate` to itself. See §5 "order dates".
- **Future → in-progress** (`/start-preparing`) → `14`→`1`.
- **Cancel/reject** → `4,5,7,8,9`; cascades stock restore + delivery cancel + refunds (§3, §6).
  ⚠️ **The delivery cancel runs for `4`, `7` and `8` only** (`handleOrderUpdate`, the
  "main order is cancelled (status 4, 7, or 8)" block: `bookDelivery` → `-3`
  `CANCELLED_BY_ADMIN` + the `delivery_cancelled_by_order_cancellation` event, DELIVERY orders).
  A REJECTED `5` (the admin dropdown offers it) or a `9` leaves the courier booking live —
  known defect, not fixed as of 2026-12-10.
- **Cron** `fix-stuck-orders` bumps stale `1` → `3` (delivery) or `2` (takeaway).
- **The delivery leg never writes `orders.status`.** Driver `approve`/`waiting-in-store`/
  `start`/`complete`/`cancel` (`routes/delivery/orders.js`) update only
  `delivery-company.bookDelivery` (+ flow events / pushes); `complete` reads the store order
  only to schedule the feedback push. So "delivered" = `bookDelivery.status "4"` +
  `bookDelivery.completedAt` — the order stays at `3`/`2`. `order.completedAt` is the STORE's
  ready / waiting-for-driver stamp, not delivery: anything customer-facing that means "has the
  food" reads `feedbackEligible` (CORE invariant 33). `10`/`11` come from the
  partner's `order/update` (the admin web sends none: its dropdown offers 6/1/2/3/7/13/5);
  no live client sends `9`/`12`
  (label-only), though `/api/order/update` still handles a `9` if one arrives.
- **Handed over** (`order/update`) → `2`→`10` (pickup / drive-in), `2`/`3`→`11` (delivery).
  For a non-dashboard caller, those are the ONLY edges into `10`/`11` (guard below).
- **Twin cascade** mutates the peer side **directly via services**, not routes (avoids recursion).

**Transition guards you must not weaken:** PENDING(`6`) only from FRAUD_REVIEW
(`order.js`); `/update/viewd` rejects already-cancelled `4,7,8,9` with a 400
`ORDER_CANCELLED` (~order.js:6002-6025). That list omits REJECTED `5`, and no other status
check follows it, so accepting a `5` order overwrites it to `1` (or `14`/`15`).
⚠️ **Accept is not atomic** — known defect, not fixed as of 2026-12-10: the cancelled check
is a pre-read (`existingOrder`), and the `updateOne` that writes `status`/`isViewd`/`orderDate`
filters on `_id` only. A cancel that lands between the read and the write is overwritten back
to `1`/`14`/`15` (the picked-up guard below is the pattern a fix would follow: allowed
statuses in the write filter, check `matchedCount`). Accept with `isViewd: true` also submits
the order to the store's external provider (§7 "External order providers").
**`cancelMoneyDecision` has no role check** — known defect, not fixed as of 2026-12-10: it is
in the `/api/order/update` body whitelist and the route is `auth.required` only (CORE invariant
18 "Still `auth.required` only"), so any token, not just the admin web, can send `keep`
(retain the charge and compensate) or `refund` with a cancel status. Only the admin web sends it.
`start-preparing` only from `14`; **`10` only from `2` and `11` only from `2`/`3`** on
`/api/order/update` for every caller without a dashboard role
(`services/orders/picked-up-guard.js` `pickedUpAllowedFrom`, 2026-11-15). That guard is atomic:
`handleOrderUpdate` puts the allowed statuses in the `updateOne` filter and checks
`matchedCount`. When nothing matched it re-reads the status. At the target, it answers `200
{message: "Order successfully updated", unchanged: true}` (an idempotent retry). An unknown
order is a 404. Anything else is **`409 {message: "הסטטוס כבר עודכן", code:
"STATUS_ALREADY_CHANGED", currentStatus}`**, the same body the PENDING guard returns with a
400. None of these early answers runs a side effect (websocket, `status_change` flow event,
feedback push, customer or driver push); each writes only an `order_update_rejected` flow event,
not awaited (CORE invariant 36). It exists because a stale partner card could write
`10`/`11` over a support cancel (`7`): an un-cancel that left the COMP coupon, the compensation,
the coins refund and the `-3` booking in place. A dashboard token (`roles`) is exempt on
purpose, so support's behaviour is unchanged. **A repeated status** (the body's `status` equals
the order's, as strings; cancels `4,5,7,8,9` excluded) is answered the same `200 {unchanged:
true}` for EVERY caller, dashboard included, with no side effect and no `completedAt` rewrite;
other body fields are still written (`services/orders/repeat-status-guard.js`, CORE invariant 2,
2026-12-03). It writes no `order_update_rejected` event (it is not a refusal), only a winston
`order/update repeated status: no side effects` info line. The status write is a claim
(`$nin` of the target), so concurrent same-status calls produce one transition and one set of
pushes. Fields: `status`, `statusUpdatedAt`,
`statusUpdateReason`, `completedAt`, `viewdAt`, `isViewd`, `isPrinted`, `orderDate`.
**`readyMinutes` is NOT an order field** — accept takes it as a request param and does not
persist it (~0% of prod orders carry it; only `/update-start-preparing` writes it, on future
orders). Recover it from the `order_viewed` flow event's `metadata.readyMinutes`, or as
`orderDate − viewdAt` (default branch only; `orderDate` is on the tablet's clock, `viewdAt`
the server's). Anything reading `order.readyMinutes` (e.g. `computeOrderDelays` in
`admin/order-monitoring.js`) gets `null`.

## 3. Order creation pipeline (understand; do not edit without sign-off)
`POST /api/order/create` (`order.js`) — ordered side effects:
**saved-address guard** (only when `shoofi.store{id:1}.requireSavedDeliveryAddress === true`,
default off: a DELIVERY order to an address that is not one of the customer's saved ones →
400 `DELIVERY_ADDRESS_REQUIRED`; APPLEPAY / HYP exempt — customers CORE invariant 19) →
lock (Redis `SET NX` + in-mem fallback + 30s dup check) → fraud checks → generate
`originalOrderId`/`orderId` → image upload → decide initial status → validate coins
(no debit; measured against the ITEMS price `orderPrice`, all-or-nothing; a refusal only logs
and keeps the order with `usedCoins: null` and the client's `total`, CORE invariant 32) → price
corrections, in this order: coupon entitlement (`enforceCouponEntitlement`:
ownership + partial-use balance only) → store promotions + the delivery deal-vs-coupon
conflict (`enforcePromotions`, `resolveDeliveryConflict`) → **fixed-delivery-price coupon
recompute** (`enforceDeliveryPriceCoupon`, CORE invariant 14). Each one corrects `total`
and never rejects → **percent-split shares re-resolved on the posted discount**
(`enforcePercentSplit`, CORE invariant 34; attribution only, `total` untouched) → build `orderDoc` → shadow pricing (`serverPricing`) →
**insert into store `orders`** (authoritative) →
`[shippingPriceCheck]` fired and **never awaited** (log-only; a DELIVERY fee below the area
tariff → one warn line + `order.shippingPriceCheck`, CORE invariant 20) →
**stock decrement if status≠"0"** → first-order attribution → Apple Pay session
self-heal → fraud persistence → **push `customers.orders[]` snapshot (central)** (+ seed
`addresses[]` for a customer with none — a real address only, with an `_id`:
`addressToSaveFromOrder`, customers CORE invariant 19) →
remember the confirmed delivery address (`rememberConfirmedAddress`, **fire-and-forget**,
after the snapshot write that would clobber it — customers CORE invariant 19) →
notify store owner (**a repeating alert, not one push**, **fired in the background and
never awaited** — `fireStoreOwnerNotifications`, see §7) → flow event →
(CC/HYP branch: charge → set `6`/`1`/`13`, stock,
coupon usage, coins, invoice) → success flow event → release lock in `finally`.
Delivery is **not** booked here — it's booked at store-accept.

## 4. Twin orders (one customer, two stores, one driver)
Lifecycle lives in `shoofi.twinOrderGroups` (`tg_...`). Group states
(`services/twin-order/twin-group-service.js`): `pending_payment` →
`primary_dispatched` → `secondary_dispatched` → `completed`; plus `cancelled`,
`degraded_to_single`. Key facts:
- **Eligibility** (`filterEligibleStores`, `services/twin-order/twin-eligibility.js`, called
  by `/eligible-stores`): a candidate within `storeRadiusM` of the primary OR
  `customerRadiusM` of the customer, never a coupon or test store; the route first keeps only
  open, not-busy stores that deliver. It is an **OR**: a store next to the customer pairs with a
  primary in another town (no same-zone, same-town or max-pair-distance rule), so a cross-town
  twin is by design, not bad data. The radii come from `delivery-company.deliveryConfig
  {type: "twin-order"}` (`routes/admin/twin-order-config.js`); the code `DEFAULTS` of 200/200 m
  are overridden there in prod (500/500 when last read). Geo is checked only at
  `/eligible-stores`: `/place` and `/digital-place-pending` never re-check it, and
  `twinOrderGroups.geoEligibilitySnapshot` is always `null` (`createGroup` accepts it, neither
  caller passes it), so a null snapshot is normal, not a skipped check. **VAT status is not a criterion.** An exempt (עוסק פטור)
  store may pair with a regular one, and neither placement route checks it: manual
  invoicing documents each store under its own status (payments CORE invariant 9). The old
  `rejectMixedVatPair` guard was removed on 2026-11-02. Do not bring it back without that
  invariant changing.
- **Place** (`twin-order.js`) validates BOTH sides' coins before inserting
  either; inserts a skeleton order into each store with
  `twinGroup:{groupId, role, peerAppName, peerOrderId, ...}`; pushes both snapshots.
- **Pay** (`781`) = **one combined ZCredit capture** for both totals + fee → both
  sides `6`. No partial-refund coordination (single capture).
- **Fee**: customer always pays the full base delivery fee; coupons never reduce
  the combination fee (`twin-fee-service.js`).
- **Coupons**: each side's `appliedCoupon` is the client's split (`shoofi-app
  utils/coupon-split.ts`). A delivery coupon goes 100% to the primary, the only side with
  `shippingPrice`. Other items coupons are split by after-deal price, or go wholly to the one side
  `scopedToSide` finds in `applicableTo.stores`. The app spreads the WHOLE coupon (its Shoofi/store
  shares included) onto each side and changes only `discountAmount`. The one server re-price is the
  fixed-delivery-price coupon: `enforceTwinSideDeliveryPrice` runs after
  `enforceTwinSidePromotions` in `/place` and `/digital-place-pending`. It gives one ₪X on the
  primary's tariff-capped fee, and a claim on the secondary (fee 0) is removed (CORE invariant 14).
  Right after it, `enforceTwinCouponSides` (CORE invariant 34) moves a store-scoped items coupon's
  share off a leg whose store the coupon does not name, onto the peer (sum of totals unchanged,
  peer total ≥ 0). It then resolves each leg's percent-split shares on that leg's discount, and
  last computes each full_discount leg's `breakdown` on the server (`resolveTwinFullDiscountBreakdowns`,
  CORE invariant 35 "Twin legs"); the app's posted per-leg breakdown is never kept. Both
  stores in the coupon = one combined cap, split over the legs. Each leg with a coupon writes its
  own `couponUsages` row (cash: the route; card: `applyCaptureSuccess`), so a twin with the coupon
  on both legs spends two uses.
  Not handled: `degradeToSingle` with `keepSide:'secondary'` moves the FULL primary fee onto the
  kept order (`$inc total`) while the primary's coupon usage stays. This was already true for
  every delivery coupon before this change.
- **Prep range (customer ETA)**: `/quote` returns `twinPrepRange` = the SLOWER side's
  `minReady`/`maxReady` + `twinDeliveryBufferMin` (plus `primaryReady`/`secondaryReady`); the
  app's checkout adds the primary's courier area ETA on top (`shoofi-app
  components/address/index.tsx`). Each side's range includes that store's active extra prep time
  (`activePrepExtraMinutes`, `prepExtra` — menu-catalog CORE invariant 30), read from the RAW
  per-store doc. `/place` and `/digital-place-pending` embed each side's store doc as
  `order.storeData` through `withPrepExtraReadyRange`, because the twin header's pending
  countdown (`OrderTimer`, status `6`/`13`) reads `storeData.maxReady` — a single-store order's
  snapshot is the client's already-raised copy from `POST /api/store`. The stored store doc is
  never raised. Test: `test/integration/twin-prep-extra.js`.
- **Customer notes**: `commentToCourier` is ONE note for the shared courier and is written on
  both legs. `commentToStore` is ONE NOTE PER STORE: `primary.commentToStore` goes on the primary
  leg and `secondary.commentToStore` on the secondary. `buildSkeletonOrder` cleans each value,
  and a leg never carries the peer's note (CORE invariant 25).
- **Dispatch**: longer-prep side dispatched first (`pickupSequence` 1); the second side
  (`pickupSequence` 2) is held back from its store's new-orders lists while the first-dispatch
  order is LIVE and NOT YET ACCEPTED — one rule, `resolveTwinSecondaryVisibility`
  (`utils/twin-order-visibility.js`), used by `GET order/admin/not-viewd`,
  `GET order/admin/all/not-viewd` and `GET order/admin/my-stores/new-orders-count` (they
  disagreed until 2026-11-10; a first store cancelled before accepting hid the second order
  forever in the multi-store view and badge). Visible when this order is `twinGroup.degraded`
  or already opened (`viewdAt`), the first-dispatch order is missing or cancelled/rejected
  (4/5/7/8/9, string or number), the group is `degraded_to_single`/`cancelled`, or the first
  order was accepted (`viewdAt`, any status after). Fail open. `twinPeerInfo` (the readyMinutes
  cap) only for a live, accepted peer. The peer is looked up by `peerOrderId` pinned to
  `twinGroup.groupId` (the short number repeats), falling back to the group id. Which side is the longer-prep one comes from the measured 7-day
  `avgPrepTime` (`twin-prep-time-service.js`, growth snapshots), not `minReady`/`maxReady`, so
  extra prep time does not change the order.
  **The second store's persistent alert** (push + reminder cron) fires on the first store's accept
  (`order/update/viewd`) — and, since 2026-11-10, also when the first store is DROPPED
  (`degradeToSingle` → `releaseSecondStore`: kept order is pickupSequence 2, status 6/14, not
  opened, no alert on record) with a `twin_second_store_released` flow event. An undo that puts
  the first store back to "not accepted" re-hides an unopened kept order and records
  `twin_second_store_rehidden`. The admin bundle (`twin-order/admin/group/:id/full`) and the
  monitoring `twin.group` carry `secondStoreWaiting` + `secondStoreWaitingDetail {waitingStore,
  blockingStore}` while the second order is hidden.
- **Cancel/degrade** (CORE invariant 27): `cascadeCancel` cancels both legs, stamps
  `cancelMoneyDecision: "undecided"` on each card leg it cancels and records NO refund amount
  (no group money decision exists yet). `degradeToSingle` keeps one leg and records
  `degrade.refundOwed` = the dropped leg's `total − shippingPrice` (before any shipping
  transfer) + `combinationFee.customerPays`, and **0 unless that leg was card-captured** (cash,
  never-paid, failed → `refundBreakdown.basis: "not_card_captured"`, no auto-refund attempt).
  **The group's `paymentStatus` stays as it was — `both_captured` after a degrade**; the
  refund's state is only `degrade.refund{Attempted,Completed,ReferenceNumber,Error}`. Groups
  degraded before 2026-11-06 read `pending` (overwritten) and carry the old `orderPrice`-based
  `refundOwed`. No automatic ZCredit reversal (`degradeAutoRefund` is not read); a degrade with no
  decision owes `refundOwed` as `undecided` on the group's money ledger (CORE invariant 28), and
  returns the dropped leg's coins / coupon uses / deal uses. `undoDegrade` is refused (route: 409
  `{ message, reason }`, nothing written) by
  `undoDegradeBlockReason`: `money_already_handled` — `degrade.refundAttempted ||
  degrade.refundCompleted`, either order has `cancelCompensation`, or either order has a
  `cancelMoneyDecision` with `cancelMoneyDecisionAt` after `degrade.triggeredAt` (a missing
  timestamp counts as after), or the group's `moneyLedger` moved since the degrade (anything but
  capture/release and the degrade's own undecided decide/owe); else `kept_side_cancelled` — the
  kept order is in 4/5/7/8/9.
  Before 2026-11-06 undo's group write went to `db.twinOrderGroups`, aliased to the empty
  `twin-order-groups`, so it never restored a group. All three write `orderFlowEvents` on both
  legs (`twin_cascade_cancel`, `twin_degrade`, `twin_undo_degrade`) with the admin as actor.
- **The customer is told about a degrade (D6, CORE invariant 37, 2026-11-25).** The dropped leg is
  cancelled directly by the service, never through `/api/order/update`, so no status push ever
  reached the customer for it and the dropped order simply left the active list.
  `degradeToSingle` now starts `notifyCustomerTwinPartCancelled` (not awaited, never throws): push
  `type: twin_part_cancelled`, `data.orderId` = the KEPT order's `_id`, `data.cancelledAppName`,
  `data.groupId`, product's text «تم إلغاء جزء من طلبك. لن تدفع ثمن الجزء الملغي من الطلب.» /
  «חלק מההזמנה שלך בוטל. לא תחויב על החלק שבוטל.» in the kept order's language. Skipped when
  the kept order is itself cancelled; nothing is sent on `undoDegrade`. The customer's active list
  shows `twinPartCancelled { storeName, at }` on the kept order (§5). The `twin_group_degraded`
  websocket frame carries `cancelledAppName` + `keptAppName` beside `cancelledSide`/`keepSide`,
  and now reaches the customer app (`shoofi-shopping`; it was sent to `"shoofi-app"` and dropped).
- Never route twin peer transitions through `/api/order/update` — use the services (recursion).

## 5. Data model — the join map (memorize the snapshot trap)
- **Store `<app>.orders`** = authoritative. Join key `_id` (ObjectId). Display
  `orderId` (`"8475-2384"`), `originalOrderId` (`"8475-570235-2384"`).
- **`orders.order.items[]`** = the wire shape the cart sends and the document keeps:
  `{ item_id, qty, price, selectedExtras, nameAR/nameHE, … }` — the extras DEFINITION is not
  on the line; `utils/order-pricing.js` re-reads it from `products`. A **combo line**
  (`docs/combo-deals.md`) is the same shape with `item_id` = the combo product plus
  `comboSelections[{ sectionId, slot, productId, nameAR, nameHE, surcharge, selectedExtras, extrasPrice }]`
  — ONE line however many slots. Only `sectionId` / `productId` / `selectedExtras` are read
  server-side; `surcharge`, `extrasPrice` and the names are ticket snapshots. `comboIssues`
  is never persisted on an item (amend strips it); creation keeps them under
  `serverPricing.comboIssues`. CORE invariants 11–12.
- **`orders.serverPricing`** = the create-time shadow (`utils/order-pricing-shadow.js`):
  `{ computedAt, serverOrderPrice, serverOriginalOrderPrice, serverTotal, serverCouponDiscount,
  clientOrderPrice, clientTotal, clientCouponDiscount, orderPriceDrift, totalDrift,
  driftDetected, missingProductIds, comboIssues }`. `totalDrift = serverTotal − clientTotal`.
  `serverTotal` subtracts the client's coupon amount and the coins the server ACCEPTED. Not
  shown to anyone: `driftDetected` fires on any agora. A `totalDrift` equal to
  `usedCoins.shekelValue` = coins debited but `total` not reduced. CORE invariants 11, 32.
- **`orders.shippingPriceCheck`** = `{ expected, submitted, areaId, paused, checkedAt }`,
  `$set` after the insert ONLY when a DELIVERY order's posted `shippingPrice` is below its
  area's tariff (paused areas included). Absent on every other order, so
  `find({ shippingPriceCheck: { $exists: true } })` lists the flagged ones. Diagnostic only:
  no reader, no index, money unchanged. A `book-delivery.order` snapshot taken before the `$set`
  lands does not carry it. CORE invariant 20.
- **`orders.isFirstOrderAtStore`** (top level, boolean or ABSENT) = "the customer's first
  order at this store", written once at insert by `/api/order/create` and both twin place
  routes (`applyFirstOrderFlag`, `services/orders/first-order-at-store.js`), never rewritten.
  Absent = unknown (failed lookup, or an order from before 2026-11-08), so a reader badges only
  `=== true`. Index `customerId_idx` `{ customerId: 1 }`. Rules: CORE invariant 24.
- **`orders.order.address`** (the INNER `order`, beside `items` / `commentToCourier`; there is no
  top-level `orders.address`) = a snapshot of the **saved address** the customer delivered to. The
  customer app sends the address object whole (`screens/checkout/index.tsx` `addressLocationRef` →
  `getCartData` `address: order.address`, `stores/cart/index.ts`) and `/api/order/create` keeps it
  through `order: { ...parsedBodey.order, … }`. Beside `street` / `streetNumber` / `city` /
  `location` it carries the customer's own label `name` ("בית", "عمل"), the building details
  `floorNumber` / `apartmentNumber` / `entrance`, and **`notes` = the courier landmark** (the
  app's «סימן דרך לשליח», "white house next to the mosque"). All optional free text, often `""`.
  - **`notes` is not `commentToCourier`.** `notes` is saved WITH the address and repeats on every
    order sent there; `commentToCourier` is typed per order at checkout (support can edit it,
    `routes/order-comment-to-courier.js`). Show them as two labelled things.
  - **Only as complete as the saved address.** Before shoofi-server #534 (merged 2026-11-10)
    adding an address (`controllers/customerAddressController.js` `buildAddress`) stored
    `floorNumber` and `notes` but dropped `apartmentNumber` / `entrance`; editing it
    (`updateAddress`) kept them. Since #534 add keeps both when sent, so only addresses added
    earlier and never edited lack them. Customers domain (customers CORE).
  - **Never rewritten for content.** Support's `update-address-to-current-location`
    (`routes/customer.js`) moves `order.address.location` (+ `isCurrentLocation`, `updatedAt`,
    `updatedBySupport`) and `order.geo_positioning`; `notes` and the building details stay.
  - Copied whole into the `bookDelivery.order` snapshot at store accept (the booking's `order` is the
    order document), and into `customers.orders[].address` at create.
- **`orders.order.commentToStore`** (string or ABSENT) = the customer's note to the store, from
  the cart page. Cleaned by `sanitizeCommentToStore` (`utils/comment-to-store.js`): strings only,
  whitespace runs collapsed but a single line break kept, ≤ 200 chars, absent when empty. Kept on
  every receipt method. On a twin, each leg has its own store's note. Written only at insert,
  with no edit path, and not in `customers.orders[]`. Do not confuse it with
  `orders.order.commentToCourier` (customer → courier, DELIVERY only, support-editable) or with
  top-level `orders.note` (the store staff's own note, `/api/order/update` whitelist).
  CORE invariant 25.
- **`shoofi.customers.orders[]`** = a **write-once snapshot with NO status field.**
  `{ orderId(ObjectId→orders._id), appName, created, total, orderIdNumber(=orders.orderId),
  originalOrderId, ... }`. **NEVER infer status/completion/revenue from it** — join
  back to the store `orders` by `orderId`→`_id`. Reuse
  `getSuccessfulOrdersByCustomerIds` (`utils/customer-orders.js`). Read
  `docs/customer-orders-snapshot.md` before ANY logic about a customer's order status.
- **`shoofi.customers` has NO `phone` index in prod.** `utils/create-indexes.js` defines
  `phone_index` but is a standalone script never run against `shoofi` — a lookup by phone
  is a collection scan.
- **`shoofi.orderFlowEvents`** = append-only audit timeline keyed on `orderNumber`
  (`order_created`, `payment_*`, `status_change`, `delivery_booked`, ...). Read via
  admin order-monitoring + the `investigate-order` skill. Traps:
  - **No TTL, no retention.** `cleanupOldEvents` (`centralized-flow-monitor.js`) is never
    called; history runs back to 2025-07-24 (~11.8M docs, 2026-10-06).
  - **The customer phone is kept on purpose** (owner's call, 2026-11-29): `delivery_booked`
    carries `metadata.customerPhone`, the delivery-side events `metadata.customerInfo.phone`
    (`services/delivery/book-delivery.js`, `routes/delivery/*`). Support reads it off the event in
    the monitoring screen — do not strip it as "unread PII" (server#721 did and was closed).
  - **A failed write after the status is saved is not the route's answer:** `/api/order/update`
    writes `status_change` through `trackOrderFlowEventSafe` (delivery CORE invariant on the
    rethrow), so a monitor failure leaves the status changed, answered 200, with no event row.
  - **`status_change` from `/api/order/update` names the token's person since 2026-11-17**
    (CORE invariant 33, `resolveOrderUpdateActor`): `actorType` `store` (partner tablet, name from
    `shoofi.storeUsers`), `admin` (admin token, or the admin behind an impersonation token, with
    `metadata.viaImpersonation` + `impersonatedUserId`), `driver`, `customer`, `system`;
    `metadata.actorSource` = `partner|admin|driver|customer|system`, `metadata.appType`. Older rows:
    every partner press is `actor: "System"`, `actorType: "system"`, and support's are
    `actorType: "shoofi_support"` (from the body). Readers handle both: the admin
    `OrderFlowDashboard` labels admin/store/system, `services/kopa/orders.js` reads `admin` and
    `shoofi_support` as support and treats `store admin` / `system` as unnamed.
  - **`order_viewed` `metadata.previousStatus` is wrong on rows before the
    `feat/partner-action-trail` deploy** — `/update/viewd` read it from the order re-fetched
    *after* its `$set`, so it equals the new status; take the pre-accept status (normally `6`)
    from the prior event. Since then it is read before the write, and the row names the token's
    person (`resolveOrderUpdateActor`; older rows say `"Store Admin"` / `actorType:
    "store_admin"` for every accept) — CORE invariant 36.
  - **The partner action trail** (CORE invariant 36): `order_update_rejected` (a refused
    `order/update` or `order/update/viewd`; `status` is the order's UNCHANGED status, the ask is
    `metadata.requestedStatus`), `order_printed`, `delivery_booking_requested` /
    `delivery_booking_failed`, `order_item_collected`. These, `status_change`, `order_viewed`
    and `order_amended` carry `metadata.appVersion` + `deviceId` (headers; `deviceId` null from a
    build that does not send `device-id`). Join a device's presses on `metadata.deviceId`.
- **`delivery-company.bookDelivery`** (Mongo collection `book-delivery`) carries three order keys:
  `bookId` = the order's short `orderId`, `originalBookId` = its full `originalOrderId`, and
  `appName` = the store's DB name. It mirrors `DELIVERY_STATUS` (`1` waiting_approve … `3`
  collected/pickup … `4` delivered). CORE invariants 22 (matching a delivery) and 23 (locating an
  order's row: `deliveryRowFilterForOrder(order, appName)`, `utils/delivery-row.js`).
  - **The short number is not unique, across stores or within one.** `orderId` is the first 4 +
    last 4 digits of the 14-digit `originalOrderId` (`generatedOrderId`, `routes/order.js`; the
    twin routes cut it the same way), roughly 5×10^7 values. Prod on 2026-11-08: 88 `bookId`s were
    shared by 2+ stores out of 106,071 rows, the newest collision from 2026-11-07; and 12
    (appName, orderId) pairs in `customers.orders[]` belonged to two different orders (GCP
    "0880-8715", GCP "4587-1395", cacao "7660-8910", …). The full id had 0 collisions across
    173,659 orders.
  - **Who writes what.** Every booking writes `bookId: order.orderId`,
    `originalBookId: order.originalOrderId` and `appName: storeData.appName || order.appName`
    together: store accept `POST /api/order/update/viewd`, twin sides included, and
    `POST /api/order/start-preparing`. `originalBookId` is on all 85,304
    rows created since 2025-12-12. The 20,771 rows without it are all older; the newest is from
    2025-12-12. The one duplicate `originalBookId` is a single vapego order booked twice (one row
    `-3`), not a collision. `services/delivery/book-delivery.js` **invents a random
    `originalBookId`** when the booking passed none, so a row having one does not prove it came
    from an order. Delivery-only bookings use `String(idempotencyKey)`. 96 rows carry the
    `appName` fallback `"shoofi-app"`. Every `created` is an offset string (106,076 of 106,076),
    and a booking is always made after its order. Across the past 14 days' delivered rows, the
    gap from order to booking ran from +5 s upward, and none was negative.
  - **No index on `originalBookId`** (indexes: `bookId`, `{bookId, status, completedAt}`,
    `created`, `order._id`, …). On 2026-11-08 an `$or` with an `originalBookId` branch scanned
    104,734 docs (339 ms). Query on `bookId` and compare the full id in code. The order's own row
    always shares its `bookId`, so it is always in that result.
  - **Matched correctly:** `filterOutDeliveredOrders` (`utils/active-orders.js`, behind
    `GET /api/order/customer-active-orders`).
    - It reads delivered rows by `bookId ∈ …, appName ∈ …` (indexed) and projects `bookId`,
      `appName`, `originalBookId`, `created`, and (since order tracking) `completedAt` +
      `deliveredAt`.
    - **The delivered card (D8, CORE invariant 37):** the endpoint passes
      `keepDeliveredWithinMinutes: DELIVERED_CARD_WINDOW_MINUTES` (15). A delivered order whose
      own row landed less than 15 min ago (`deliveredAt`, else `completedAt`; the later of two
      rows) is KEPT and gets `order.deliveredAt` (ISO), set in place so the endpoint's
      `storeOfOrder` Map still finds it. Older, or no readable instant: dropped as before. Default
      window 0 = the old rule.
    - **`twinPartCancelled`** (`attachTwinPartCancelled`, `services/order-tracking/twin-part-cancelled.js`,
      after `attachFeedbackEligibility`): on an order with `twinGroup.degraded === true`,
      `{ storeName: {ar, he} from shoofi.stores of twinGroup.peerAppName | null, at:
      twinGroup.degradedAt ISO }`. One `shoofi.stores` read per page, only when needed; a failed
      read gives null (the app hides the store line; the raw appName slug never reaches the card). It groups the rows by exact `appName|bookId`,
      because the two `$in`s are a cross product.
    - A row is the order's delivery (`isDeliveryOfOrder`) when `originalBookId ===
      order.originalOrderId`.
    - **Only if either side lacks the full id**, it accepts a row booked no more than
      `BOOKING_BEFORE_ORDER_MARGIN_MINUTES` (10) before the order (`isBookedAfterOrder`). A row
      whose `created` is missing or unreadable is not accepted. That rules out every older
      same-store row, including all legacy rows without `originalBookId`.
    - The endpoint passes the store DB it read each order from (`appNameOf`), falling back to
      `order.appName`.
    - Kept, never dropped: an order with no known store, and every order when the delivery DB
      read throws.
    - History: before the fix it matched on `bookId` alone. On 2026-11-08 GCP's live CASH order
      1096-8335 never reached the customer's ActiveOrders screen or tab-bar bubble, because
      burger-house had a delivered 1096-8335 from 2026-09-21. The customer ordered again. Fixed in
      shoofi-dev/shoofi-server#513. Tests: `test/integration/customer-active-orders-per-store.js`.
      The app half (the just-placed order shown before the poll, and an error state instead of
      "no orders") is in C1 "Tracking".
  - **Located with `deliveryRowFilterForOrder`** (CORE invariant 23, shoofi-server#514, merged
    2026-11-08): `/api/order/update` cancel and ready-for-pickup (find, then write by `_id`),
    `update-delay`, order-amend `syncDeliverySnapshot`, twin `cascadeCancel` / `degradeToSingle` /
    `undoDegrade` (via `legDeliveryFilter`), twin `group/:groupId/full` and `assign-driver`,
    support `update-address-to-current-location`, admin order-monitoring `computeOrderDelays`,
    support-agent `find_order`. `routes/order-comment-to-courier.js` pairs `bookId` + `leg.appName`.
  - **Delivery-side writes, located by `locateDeliveryRow`** (delivery CORE invariant 20,
    2026-11-08): `POST /api/delivery/admin/cancel` (delivery-web sends `{deliveryId, bookId}`) and
    `POST /api/delivery/update` → `updateDelivery`. A legacy shared `bookId` writes its single live
    row or gets a 409.
  - **Still keyed on `bookId` alone:** the reads `GET /api/delivery/book/:bookId`
    (owner-scoped for a mobile token), `GET /api/delivery/order/:id`, `POST /api/delivery/orders/batch`
    (no caller), the impersonation driver lookup in `routes/shoofi-admin-users.js`, and the
    analytics `bookId: {$in}` joins (live-ops, churn-360, support-analytics). A bare `updateOne`
    on a shared number hits whichever row Mongo returns first.
- **`shoofi.twinOrderGroups`** links `orders.twinGroup` ↔ group `primary`/`secondary`.
- **`orders.marketingTouch`** (optional, top level) =
  `{ kind, placement, itemId, campaignId?, linkType?, at: Date }`: the last marketing
  tap or push open before checkout, ≤ 24 h old. Written only at insert, by
  `/api/order/create` and both twin place routes, through `sanitizeMarketingTouch`
  (`utils/marketing-touch.js`). Absent = not attributed. A twin pair carries the same
  value on both legs, so count checkouts by `twinGroup.groupId`. Rules: CORE invariant 15.
  Not indexed, and nothing reports off it: it is the fallback input of the order facts.
- **`shoofi.marketingOrderFacts`** — one document per CHECKOUT (twin collapsed,
  `_id: "twin:<groupId>"`, else `"order:<appName>:<orderObjectId>"`). It holds the touches
  (server events + this fallback), the normalised status and the final amounts, and the
  reconcile cron keeps it true. Written after the response by `scheduleOrderFact`. Full shape:
  shoofi-server `docs/marketing-attribution.md`; rules: CORE invariant 16.
- **Order dates — `datetime` is when it was PLACED, `orderDate` is when it is DUE.** Both are
  client-supplied ISO-8601 **offset strings** (`"2026-08-03T15:00:00+03:00"`, never UTC, never
  a `Date`) built by `moment().format()` in `shoofi-app/stores/cart/index.ts` and stored
  verbatim — `POST /api/order/create` copies them into `orderDoc` untouched. Only `created` is
  server-computed. `orderDate` always exists (it falls back to *now* at create), but its
  meaning **shifts across the lifecycle**: the requested handover time at create, the ready
  time after a non-future accept (§2), and `+delayMinutes` after `/update-delay` (which
  preserves `originalOrderDate`). For a same-day order the two land on the same calendar day,
  which is why code that displays "the order's date" tends to pick `datetime` and go unnoticed
  until a future/ramadan order arrives — see shoofi-dev/shoofi-partner#8. Date windows must be
  built as offset strings to compare correctly.

- **Whole-history readers.** The unit-economics dashboard (shoofi-server
  `services/unit-economics/`, `docs/unit-economics.md`) sweeps EVERY completed order in every
  non-mock store DB (projection: `customerId`, `created`, `shippingPrice`, `appliedCoupon`,
  `order.receipt_method`, `twinGroup.groupId`) and counts a twin group as one customer basket.
  It relies on `COMPLETED_STATUSES` and on `created` being an Israel-offset ISO string (it reads
  the local date off the first 13 characters, falling back to moment-timezone otherwise).

- **Per-customer history reader — For you / AI helper** (shoofi-server
  `services/ordering-intelligence/taste.js` `loadCompletedOrders`, menu-catalog's code,
  `docs/ai-helper.md`). It follows CORE invariant 5: `customers.orders[]` only says where to
  look — its newest `MAX_ORDERS` = 30 entries whose `created` is inside `HISTORY_DAYS` = 90 —
  and each store's `orders` keeps `status ∈ COMPLETED_STATUSES`. The cap is taken **before** the
  status filter, so unpaid/cancelled snapshot rows use up slots. Projection: `created`,
  `orderDate`, `originalOrderDate`, `order.items.{item_id, qty, nameAR, nameHE, selectedExtras}`
  — rename one and a taste fact silently disappears. On top of it:
  - `deliveredOrders` (`GET /api/ai-helper/profile`, `ai-helper-service.js`) = `totalOrders` =
    **completed** orders in that window (per-instance 10-min cache) — **not** courier-delivered
    (`bookDelivery.completedAt`). The app routes ≥ 2 (`HISTORY_MIN_ORDERS`,
    `shoofi-app/stores/ai-helper`) to the history onboarding.
  - `facts.js` `meal_time` buckets `orderMs = originalOrderDate || orderDate || created` by
    **Israel** hour: the DUE time frozen before any delay (CORE invariant 10) — after a default
    accept that is the tablet-clock ready time (§2), for `14`/`15` the requested time — never when
    the order was placed. `likes_spicy` matches `selectedExtras` (`"id"` and legacy `["id"]`)
    against the product's CURRENT extras.
  - `inferred` on `shoofi.tasteProfiles` is a **lazy cache, not an order hook**:
    `refreshInferredIfStale` (`taste-profile.js`) rewrites it on `GET /profile` when older than
    `INFERRED_TTL_MS` (1 h), customers only; nothing reads it yet. There is no single
    delivered/completed transition to hook (CORE invariant 1) — don't add one to a
    status-transition path for it.

## 6. Idempotency & invariants — never break these
1. **Stock**: `decrementOrderStock`/`restoreOrderStock` gated by the
   `stockDecremented && !stockRestored` pair (`order-stock.js`) + `store.isStockManagment`.
   Decrement **only** on confirmation (never `status:"0"`) — a failed charge must
   never consume stock. Restore covers every cancel actor incl. driver `9`.
2. **Payment**: Apple Pay finalize uses atomic `findOneAndUpdate({_id,status:"0"})`
   to guarantee single finalize; the callback can arrive **before** the order exists
   (self-heal `order.js`). Twin = single combined capture.
3. **Amount-mismatch backstop**: charged vs `order.total` drift ≥0.01 → force
   FRAUD_REVIEW (`finalizeApplePayOrder:2254`); twin excluded.
4. **Creation lock** must always release in `finally`.
5. **Secondary features must NEVER fail the primary order** — coins, world-cup,
   attribution, coupon minting, invoices, notifications, external-provider, flow
   events are all try/caught and swallowed. Coins-redeem-after-charge failure is
   logged **CRITICAL** (customer charged discounted total, coins not debited →
   manual reconciliation, `order.js`).

## 7. Cross-domain boundaries — hand off, don't reach in
- **PAYMENTS / INVOICING** (🔒 never modify): `processCreditCardPayment`,
  `processHypTokenPayment`, `finalizeApplePayOrder`, ZCredit calls, `utils/hyp-pay.js`,
  `twin-payment-service.js`, invoicing. If a fix's root cause is here → write it up, stop.
- **DELIVERY**: `services/delivery/book-delivery.js` (booked at accept) +
  `bookDelivery` mirror; driver assignment is the delivery agent's turf
  (`docs/delivery-areas-model.md`).
- **STOCK / menu**: `utils/order-stock.js` (shared with menu-catalog) — stock
  semantics only; coordinate on changes.
- **NOTIFICATIONS**: `services/notification/*`, websocket, persistent-alerts, SMS.
  **Customer order pushes (CORE invariant 37, `docs/order-tracking.md` in shoofi-server).** Every
  push to the customer about an order carries `data = { type, orderId: <order _id>, orderNumber:
  <short number>, appName: <store> }` (+ the sender's old keys, never overriding these four),
  `type` ∈ `order_status` · `order_delay` · `twin_part_cancelled` · `order_delivered` ·
  `courier_nearby` · `courier_arrived` (the courier's manual taps, delivery CORE invariant 23), and is sent
  with `appType: "shoofi-shopping"`. `sendCustomerOrderPush` (`services/order-tracking/customer-push.js`)
  does both and never throws; `customerOrderPushData` builds the data for a caller that sends
  itself. `sendNotification` takes optional `localized: { ar: {title, body}, he: {title, body} }` +
  `language` and picks the text by `language`, then the recipient's `customers.language`
  (`"0"`/`"1"`), then Arabic. **appType:** `websocketService.sendToUser` matches the client's
  registered appType exactly, and the customer app registers as `shoofi-shopping`; a sender
  passing `"shoofi-app"` loses the websocket copy silently (the push still goes, because
  `getCustomerByAppType` reads `shoofi.customers` for any appType but partner/driver). The rating
  push (`feedback_request`) keeps its own data (`orderId` = short number, `orderObjectId`).
  ⚠️ The store-owner new-order alert does **not** come from `services/notification/*`
  directly — `sendStoreOwnerNotifications` (`routes/order.js`) delegates to
  `utils/persistent-alerts.js`, which inserts a `shoofi.persistentAlerts` doc and
  **keeps re-pushing it until the partner accepts the order**. `persistent-alerts-cron`
  runs on `*/1 * * * *`, and `sendReminders` throttles per alert on `MAX_REMINDERS = 5`
  + `REMINDER_INTERVAL_MS = 60 * 1000` (`utils/persistent-alerts.js`) — **5 reminders on
  5 consecutive minutes**, per store user, **then the late reminders** (next paragraph;
  until 2026-11-20 it was permanent silence after the five). The every-minute
  cadence is a **deliberate product decision, not an oversight** (see the comment on
  `REMINDER_INTERVAL_MS`): the store must approve ASAP, and an accept 25 minutes late is
  a bad outcome. Its cost — a still-pending order is never announced again after minute
  5 — was shown to the requester and accepted. **Do not "fix" it back to a wider
  spacing**; that trade-off is a product call. Note the observable cadence is the same
  one the dead filter used to produce by accident (below) — the difference is that it is
  now explicit, pinned, and no longer an artefact of the cron period.
  **Late reminders (shoofi-server `fix/alarm-sound-when-locked`, 2026-11-20).** After the
  five, `sendLateReminders` (same file, called at the end of every `sendReminders` tick, never
  throws) sends one more `order_reminder` every `LATE_REMINDER_INTERVAL_MS` (5 minutes, same
  tick-skew slack) while the alert is younger than `LATE_REMINDER_WINDOW_MS` (1 hour from
  `createdAt`), capped at `MAX_TOTAL_REMINDERS` (17). `data.lateReminder: true`. Why: the
  tablet's own repeating alarm is scheduled by the app when it SEES the order, so an iPad
  that was already locked when the order arrived heard only the five and then nothing; the
  server is the only thing that can ring it. Two rules apply to the late ones only:
  (1) the order must still be waiting — `isViewd: false` and status `"6"`, read from the
  store db; if not, the alert is set to `status: "closed"` (`closedReason:
  "order-not-waiting"`, deleted by the cleanup cron with the others) and nothing is sent; if
  the order cannot be read the tick is skipped; (2) a store user whose device switched
  «repeat until accepted» off (`storeUsers.alarmRepeat === false`, below) is skipped. The
  five themselves are unchanged and still unguarded. The cadence copies the tablet's phase 3
  (every 5 minutes, nothing after an hour); a late push may land near one of the tablet's
  own phase-3 rings, which is accepted.
  **The push rings with the tablet's chosen sound.** Every caller still passes
  `soundType: 'store.wav'`; `sendNotification` (`services/notification/notification-service.js`)
  swaps it through `pushSoundFor` (`utils/partner-alarm-device.js`, pure): only for
  `appType: 'shoofi-partner'`, only when the caller asked for `store.wav`, only for
  `data.type` `new_order_alert` / `order_reminder`, and only to a name in
  `PARTNER_ALARM_SOUNDS` (the 8 files the partner build bundles) read from
  `storeUsers.alarmSound`. Anything else keeps the caller's sound: the late-order alerts
  (`storelate.wav`), drive-in, the future-order reminder, other apps. Why it lives on the
  server: with the iPad LOCKED iOS plays the sound named in the push, and no app code runs
  (Mohannad, 2026-11-18: «locked = the old sound»). `alarmSound` / `alarmRepeat` arrive with
  the push token (`POST /api/customer/update-notification-token`, `alarmDeviceFields`
  validates; customers reference, Push tokens) and are mirrored to the owner's other store
  docs with it. Android ignores it (the channel's sound).
  The courier app has the same thing for a new task, in its own rule
  (`courierTaskPushFor`, `utils/courier-task-sound.js`, laid over the push data right after
  `pushSoundFor`): delivery CORE invariant 28.
  **The websocket copy names the device the push goes to.** When a notification is sent on
  both channels, the frame carries `data.pushedTo` = the last 8 characters of the
  recipient's push token (`pushTokenTail`); absent when no push is sent. The partner app
  uses it to show one banner instead of two (C3, "One banner").
  **The server's silence after minute 5 was never the whole story on the tablet.** Since
  2026-11-07 the partner app repeats the alarm itself, from local notifications, while the
  order waits (C3, "The new-order alarm repeats"). The server cadence above is unchanged,
  but the tablet now **depends on it**: it places its rings half-way between these
  on-the-minute pushes, using a copy of `MAX_REMINDERS` and `REMINDER_INTERVAL_MS`
  (`ALARM_SETTINGS.serverReminderCount` / `serverReminderIntervalMs` in shoofi-partner).
  Changing the cron schedule or either constant means changing that copy too, or the two
  start ringing on top of each other again.
  ⚠️ **An order number inside Arabic or Hebrew push text goes through `ltr()`**
  (`utils/ltr-text.js`), which wraps it in left-to-right marks (U+200E). Put in raw, the
  phone swaps the two halves after an Arabic word: order `4186-3017` was shown as
  `3017-4186` in the store reminder push while the orders screen was right (Cacao,
  2026-11-17). Wrapped today: the new-order alert and its reminders
  (`utils/persistent-alerts.js`), the overdue and future-order pushes
  (`utils/crons/order-overdue-checker.js`, `future-order-reminder.js`), the feedback push
  (`feedback-notification-cron.js`), and the delay / started-preparing / drive-in pushes
  in `routes/order.js` (there the `#` is inside the wrap). Only the visible `title`/`body`
  is wrapped — `data.orderNumber` / `data.orderId` stay plain, the apps match on them.
  A new push text with an order number next to Arabic/Hebrew words must do the same;
  `test/integration/order-number-ltr-in-notifications.js` fails on a raw one in those
  files. Not covered: Hebrew admin/HQ titles and coupon names (number after Hebrew or
  Latin text does not flip).
  ⚠️ **The cutoff is deliberately not round.** `REMINDER_TICK_SKEW_MS = 5 * 1000`, and
  the query builds `cutoff` from `REMINDER_CUTOFF_AGE_MS` (= interval − skew), never
  `now - REMINDER_INTERVAL_MS`. Since the interval now *equals* the cron period, a flat
  cutoff is a coin flip per tick: a stamp written at second 0.x of one tick is a few ms
  short of 60s old when read at second 0.y of the next whenever y < x, so the alert waits
  another whole minute and "5 in 5 minutes" silently becomes "5 somewhere in 5–10",
  non-deterministically. Nothing fails when that regresses — do not simplify it away.
  The gap is an `$or` on `lastReminderSent` (null / `$exists:false` /
  `{$type:'date', $lte:cutoff}`) next to `reminderCount: { $lt: MAX_REMINDERS }`. Each
  alert in the sweep has its own try/catch, so one malformed doc no longer aborts the run
  for every store. The record's own `reminderInterval`/`maxReminders` fields are
  denormalised at insert and **never read back** — the sweep uses the module constants.
  **Why the throttle was dead until then** (the non-obvious part): `lastReminderSent` used
  to be written as a serialised moment (`{_isAMomentObject, _d: Date, …}`), which never
  compares against a Date in a Mongo query — so the filter was commented out and
  `reminderCount < 5` was the only brake. It is a real `Date` now; the extra
  `{"lastReminderSent._d": {$lte: cutoff}}` branch exists only for moment-shaped docs
  written before the fix (the cleanup cron deletes alerts after 24h).
  `clearPersistentAlert` (on `isViewd`) is what stops it, and it is the `persistentAlerts`
  collection — not `notifications` — that holds the pending state.
  ⚠️ **The alert never holds a customer response.** Every create path (cash / inline
  Apple Pay, ZCredit token, HYP_TOKEN, HYP wallets), `/api/order/updateCCPayment` and
  `finalizeApplePayOrder` call `fireStoreOwnerNotifications`, which starts
  `sendStoreOwnerNotifications` and returns; its `.catch` (and the helper's own catches)
  log `[STORE_ALERT_FAILED]` with `orderNumber`/`appName`/`stage`. Each call sits after the
  order's final-status write, and nothing after it reads the result — keep both true. The
  one awaited caller left is the fraud-approval branch of `/api/order/update` (13 → 6,
  an admin request, already try/caught). Why: brixta 2026-10-03, an awaited alert on a
  stalled Expo socket held the create response 128s and 257s, and the customer
  resubmitted (5095-6430/7257-3591, 6096-0808/0490-5740).
  **Push transport** (`services/notification/notification-service.js`
  `sendPushNotification`): each Expo/Firebase attempt is raced against
  `PUSH_SEND_TIMEOUT_MS` (default 10000); `retryAttempts = 2` = **at most one retry**,
  and **no retry after a timeout** (the abandoned request is not cancelled — neither SDK
  takes a signal). A timeout is a **failed** push: `results.push = 'failed'` and an
  `orderFlowEvents` row `eventType: 'notification_push_failed'`, `status: 'failed'`,
  `metadata.reason: 'timeout'`, `metadata.durationMs` (other failures carry
  `reason: 'error'` / `'rejected'`; `push_sent` rows carry `durationMs` too). Log tags
  (winston → OpenSearch `shoofi-server-logs`, fields folded into `message`):
  `[PUSH_TIMEOUT]` error — recipientId, recipientType, notificationType, appName,
  orderNumber, provider, elapsedMs, timeoutMs; `[PUSH_FAILED]` warn — thrown or
  ticket-rejected attempt; `[PUSH_SLOW]` warn — any send over `PUSH_SLOW_WARN_MS`
  (default 3000), even a successful one.
- **FRAUD**: `order-fraud-*`, `fraud-config-loader`, `fraud-check-storage` →
  `shoofi.fraudChecks`/`deviceCustomers`/`ipCustomers`. `requiresReview` is the only field with
  an effect (status 13, store alert withheld until admin approval); `shouldBlock` mirrors it and
  is never read; `riskLevel` is display/filter only. Trusted customers
  (`trustedCustomerMinOrders`, 5 in prod) pass every check except item-not-in-store and a
  **high** location gap. `checkLocationDistance` (`routes/order-fraud-detector.js`) grades a gap:
  ≤ `maxLocationDistanceMeters` (100 in prod) low; up to `LOCATION_DISTANCE_SOFT_MULTIPLIER`
  (2)× the limit **medium/20, recorded only** (`details.softBand`); beyond it high/55, which
  overrides trust (since 2026-11-20 — 3015-0479, a 71-order customer 115 m off, was held
  critical; 30-day replay: 105 fewer holds, 95 of them completed).
  **Re-orders (since 2026-12, shoofi-server `fix/HIGH-RISK-fraud-active-delivery-same-address`).**
  Order 9482-6640 (burger-house, 2026-12-04) went through with score 0 while the same customer's
  1263-7480, 24 minutes earlier, same address and cart, was ready and waiting for its courier.
  Two rules, both in `routes/order-fraud-detector.js`, both riskLevel `high`, both **same store
  only** (Sari, 2026-12-06): the earlier order must be from the store the incoming order is
  created in. "Same store" = the store DB the past order was read from
  (`getCustomerOrdersAcrossStores` stamps it as `_fraudSourceStore`; `isSameStore`) against the
  create path's `appName` (`db = req.app.db[appName]`). The order document's own `appName`
  field is **not** used (legacy rows carry `"shoofi-app"`). A twin leg lives in, and is listed
  in `customers.orders[]` under, its own store, so a twin's other-store leg never counts as this
  store. **Both hold a trusted customer too**, the same way a high location gap does:
  `shouldBlockCustomer` sets `trustApplies = isTrustedCustomer && !locationDistanceFlagged &&
  !reorderFlagged` and records which signal overrode trust in `trustBypassedBy`
  (`locationDistance` / `activeDelivery` / `sameAddressReorder`). Every other rule, including a
  store-side active order (`1`/`6`, any store, as before) and check 2's past-order pairs, keeps
  the trusted pass:
  - `checkActiveOrdersAndDeliveries`: a past order created in the last 24 h is **active** when
    its store status is `1`/`6` (`ACTIVE_STORE_ORDER_STATUSES`, any store), or it is from the
    **same store** and its own `delivery-company.book-delivery` row is in delivery status
    `1`/`2`/`3`/`5` (`ACTIVE_DELIVERY_STATUSES`). So a same-store ready order (`2`/`3`/`11`)
    stays active until the delivery is `4` (delivered) or cancelled (negative). The row is
    found with `deliveryRowFilterForOrder` (CORE invariants 22-23, never `bookId` alone);
    cancelled orders (`4`/`5`/`7`/`8`/`9`) are not looked up. Address-blind: a second same-store
    order to another address while the first is on the road is held too. Another store's
    delivery on the road never counts. Before: it read the empty legacy `bookDelivery`
    collection by `customerId` (book-delivery rows have no `customerId`), so the delivery half
    never matched anyone.
  - `checkOrderTimingPatterns` check 3: the **incoming** order pairs with a past order inside
    `orderTimeWindowMinutes` (120 in prod) **only when both are deliveries from the same store
    to the same address** (`isSameDeliveryAddress`: saved address `_id` when both have one,
    else pins within `SAME_ADDRESS_MAX_METERS` = 50; missing data is never "same"). Pickup
    orders and cancelled past orders never pair. Check 3 adds score and reason («הזמנה נוספת
    מאותה חנות לאותה כתובת תוך N דקות») only when check 2 found nothing, so 2+ past orders score
    as before (check 2 pairs past orders with each other, any store, any address).
    `details.sameAddressIncoming` is set whenever the incoming order has such a pair, also
    beside check 2's pairs (`details.sameAddressPairs`); that flag is what overrides trust.
  - The active-delivery signal that overrides trust is `activeDeliveriesCount > 0` only.
  - Tests: `test/integration/order-fraud-active-and-same-address.js` (9482-6640 regression,
    different-address and different-store negatives, twin-leg store identity, collision decoys,
    trusted customers held by both re-order signals and passed by every other rule).
  - 30-day prod replay (2026-12-06): see the server PR.
- **GROWTH/COINS (secondary)**: `coinsService`, `worldCupService`, attribution — must never fail the order.
  Coins admin routes (CORE invariant 19): `/api/admin/coins/{expire, customer/:customerId,
  customer/:customerId/earned, store/:storeAppName/stats}` in `routes/coins.js` (`COINS_ADMIN`) and
  `/api/admin/coins-settings` + `/api/admin/store/:appName/coins-settings` (GET and POST) in the
  Coins Settings block of `routes/shoofi-admin.js` (`COINS_SETTINGS_ADMIN`). All eight are
  `auth.required` + a role check, so no token is 401 and customer, partner and driver tokens are
  403. Seven take `DASHBOARD_ROLES`; `expire` is master-only (`COINS_EXPIRE_ADMIN`) and audited
  as `expire_coins`. The customer routes `/api/coins/*` are `auth.required` and read the
  customer from the token. Store `coinsSettings` is also written by the ungated
  `POST /api/store/update`.
- **External order providers** (`utils/external-order-providers/`, store field
  `externalOrderProvider`). KubeGet (`kubeget.js`) is the only provider. The order is sent once,
  in the background of store accept (`/update/viewd` with `isViewd: true`), skipped when
  `externalOrderSubmission.success` is already true; the result is saved on the order as
  `externalOrderSubmission` plus an `external_provider_submit` flow event. A failure never fails
  the accept. Send `originalOrderId`, never the short `orderId`, as a provider's unique id (CORE
  invariant 22). ⚠️ **`payload-mapper.js` loses the extras and the store note** — known
  defect, not fixed as of 2026-12-10: it sends `extras: item.data` (order lines carry
  `selectedExtras` / `comboSelections`, no `data`) and `note: order.order.note` (the customer's
  note is `order.order.commentToStore`, CORE invariant 25). The line `note` is correct.

## 8. Crons (prod-only, `ENABLE_CRONS=true`; distributed locks — `docs/distributed-cron-jobs.md`)
- `order-overdue-checker` (5 min, `utils/crons/order-overdue-checker.js`): open stores only;
  orders at status `"1"` only (not `3`), `isViewd: true`, not school, `orderDate` in the past →
  push «طلب متأخر» (`type: 'order_overdue'`, `storelate.wav`) to EVERY `storeUsers` doc of the
  store (the `isActive` filter is commented out) + websocket + admin notification; then runs the
  **twin overdue sweeper**. **One alert per order per promise time** (shoofi-server
  `fix/overdue-alert-once`; from 2025-07-18 until that fix the `isOverdueNotified` filter was
  commented out and an overdue order was pushed every 5 minutes with no cap):
  - the query filters `isOverdueNotified: { $ne: true }` (plus an `$or` leg for orders that
    carry `overdueNotifiedForOrderDate`, decided by `isDueForOverdueAlert`);
  - `claimOverdueAlert` marks the order BEFORE the push with a conditional `updateOne` (same
    `_id`, `orderDate`, `status: "1"` and notified state it read) writing `isOverdueNotified:
    true`, `overdueNotifiedAt`, `overdueNotifiedForOrderDate: <orderDate alerted on>`; only the
    run whose claim matched sends. A crash mid-send loses that alert rather than repeating it.
  - **Re-armed only when `orderDate` moves**: `/api/order/update-delay` (pushes it later) and
    accept `/api/order/update/viewd` (sets now + readyMinutes) are the only writers on an
    existing order (`/api/order/update` cannot write it — whitelist). If the new time also
    passes, the order is alerted once more. Status `1 → 3 → 1` with the same `orderDate` is not
    re-alerted. Orders flagged before the fix (no `overdueNotifiedForOrderDate`) are never
    re-armed. Compare promise times with `sameOrderDate` (by instant), never `!==`.
  `POST /api/store/check-overdue-orders` (`routes/store.js`) runs one round on demand and is
  `auth.required` + `checkAdminRole(["master"])` (it had no auth before the same fix; no client
  calls it). Its siblings `/api/store/open-reminder` and `/api/store/check-pickup-delays` still
  have **no auth** — known, not fixed as of 2026-12-10. (The new-order reminder throttle in
  `persistent-alerts` is a different loop, NOTIFICATIONS above.)
- `delivery-pickup-checker` (3 min) / `delivery-completion-delay-checker` (4 min): `bookDelivery` delay alerts.
- `fix-stuck-orders` (daily 7am): iterates ALL store DBs; stale `1` → `3`/`2`. School variant separate.
- `fraud-check-schedule`, `feedback-notification`, `persistent-alerts`, `growth-snapshots` (feeds twin prep-time).
- `feedback-notification` (2 min, `utils/crons/feedback-notification-cron.js`) drains
  `shoofi.pending-feedback-notifications` (`db.pendingFeedbackNotifications`; index `sendAt`
  only) and DELETES each row once sent. Rows come from two writers: the courier's "delivered"
  (`routes/delivery/orders.js`, `receiptMethod: "DELIVERY"`, `sendAt` +30 min) and the store's
  status write for a non-delivery order (`handleOrderUpdate` → `planTakeawayFeedbackPush`, CORE
  invariant 33). Before sending a NON-delivery row it re-reads the order (`stillEligibleAtSend`)
  and drops it when `isFeedbackEligible` says no; unreadable → sent. Skips a row already rated
  (by `orderObjectId`, or store + short number for old rows).
  **Store name (`storeNamesForPush`):** the row's `storeName` is only the appName — an order has
  no top-level `storeName` and the delivery booking's `company` is the courier company, so both
  writers used to queue the slug and the rating sheet showed it ("super-abu-shaqra", 2026-12-15).
  The cron reads `shoofi.stores` `name_ar`/`name_he` by `appName` at send time and puts in `data`:
  `storeName` in the customer's `customers.language` (other language, then slug, as fallbacks),
  plus `storeNameAr`/`storeNameHe` when set. The app sheet picks by its own language
  (`shoofi-app helpers/feedback-store-name.ts`). A failed read still sends, with the slug.
  The courier pushes in `routes/order.js` (ready-for-pickup, admin cancel, delay) likewise resolve
  `storeName` from the store's `store{id:1}` by `order.app_language` (`storeNameForCourierPush`);
  they used to read the missing `order.storeName` and always said «المطعم».

## 9. Where you may act freely vs. must stop
**Safe zone — implement + PR normally (still inherit all gates):**
- Read/query/admin/reporting: order listing, `customer-orders*`, `admin/order-monitoring/*`,
  statistics, search, timeline. Bug fixes here (wrong filter, bad join, snapshot misuse).
- Cron **observability** (logging, metrics) that doesn't change status logic.
- Non-status fields: printing, `isViewd`/`isPrinted` flags for read purposes, notifications wording.
- Anything the task explicitly authorizes with human sign-off.

**High-risk zone (change via draft PR, HIGH-RISK flagged, never merge):** anything
in §0's list — creation, status transitions, twin place/pay/cancel/degrade, stock
decrement/restore logic, transition guards. Minimal diff + extra tests + a "what
could break" section. Payments/invoicing files stay off-limits — hand off in the PR.

## 10. Known status (human-confirmed) — do NOT "fix" these
- **BY DESIGN — leave it:** `verifiedAppName()` is a pass-through (`order.js`);
  the multi-tenant cross-check is intentionally disabled — order creation trusts
  the `app-name` header today. Do not "re-enable" it without an explicit task.
- **BY DESIGN — leave it:** fraud **rejection** is intentionally off. `performFraudChecks`
  routes risky orders to FRAUD_REVIEW(`13`) for manual handling; `shouldBlockCustomer`
  exists but the hard-block path stays disabled on purpose. Do not turn it on.
  Two holds always run, even when the fraud config is off: a blocked customer (`isBlocked`)
  and a stolen-card suspect's card order (`stolenCardCheck` on the order, reason «חשד לכרטיס
  גנוב»; payments reference 7b). Approving the latter (13 → 6) stamps
  `customers.stolenCardVerifiedAt`.
- **Awareness (not a bug):** coins-redeem-after-charge failure → CRITICAL log +
  manual reconciliation, not auto-refund (`order.js`).
- **Awareness (not a bug):** HYP "verified=false but paid" → logged paid-but-stuck; no auto-recovery.
- **Awareness:** background work in `/update/viewd` (delivery booking, external
  provider, twin coordination) runs after the 200 response — failures never reach the client.
- **DEFERRED (Sari, 2026-10-16) — do not build without a new decision:** the For-you in-chat
  **checkout** card. Adding to the cart from the chat is built (2026-10-17, CORE invariant 13);
  ordering still hands off to the existing cart → checkout (C1). Reasons: the client-computed
  total in `shoofi-app/screens/checkout/index.tsx`, `postChargeOrderActions` (same file), and
  customer consent. See CORE Known status.

# PART 2 — Client repos (full-stack view)
You own orders across the clients too. Each subsection is where that repo drives
or displays the order. **A change per repo = a PR per repo** (guardrails §1b).

## C1. shoofi-app — the CUSTOMER app (React Native, MobX)
Role: **places** the order and **tracks** it. The origin of the whole lifecycle.
- **API client**: axios (`utils/http-interceptor/index.ts`), token `@storage_userToken`
  as `"Token …"`, `app-type: shoofi-shopping`, `app-name` per-call = target store `appName`,
  plus a **`device-id`** header for fraud detection, and **`x-client-features: combo`** from
  the bundle that can render combo deals — without it the server strips combos from the menu
  (menu-catalog reference §6b). `helpers/combo-pricing.ts` is the client copy of
  `calculateComboExtrasPrice` (CORE invariant 11).
- **Public pre-checkout reads** (CORE invariant 18): `admin/check-order-time-valid` (the cart's
  `isOrderTimeValid` on submit, maybe logged out) and `admin/calander/disabled/hours/:date` (the
  `pick-time` dialog, not reachable from the cart on main: `onPickTime` is defined, never bound).
  Both stay unauthenticated on purpose and return no order.
- **Order creation** = **`POST order/create` as multipart/form-data** (`body` = JSON
  cart payload + `img` files), built by `stores/cart/index.ts` (`getCartData` →
  `produtsAdapter`) via `hooks/checkout/use-checkout-submit.ts` from
  `screens/checkout/index.tsx`. **Client computes the totals** (`total`, `orderPrice`,
  `shippingPrice`) and the server trusts them (matches the server doc's pricing note).
  `shippingPrice` = `availableDrivers.area.price || 0` (the PRE-discount tariff; coupons ride on
  `discountAmount`, deals on `total`), so a quote with no `area` posts ₪0 — the paused-area
  bug. The server only logs and flags a fee below the tariff (CORE invariant 20).
  Initial status is `"0"` (CC) or `"6"` (digital success), decided client-side. **The target
  store is the cart's stamp:** checkout passes `storeData: cartStoreData || storeDataStore.storeData`
  and `submitOrder` sends `app-name: order.storeData?.appName` — so whatever stamps an empty
  cart decides the store DB the order lands in (CORE invariant 13).
  Optional **`marketingTouch`** on the same body (CORE invariant 15). The server accepts it
  from shoofi-server's `feat/order-marketing-touch` onwards. `submitOrder` gets it from
  `prepareMarketingForOrder()` (`services/marketing-events.ts`), which first sends the
  queued taps (≤1.5s, never throws) so the server can credit the order from its own events.
  It belongs in `submitOrder`, not `getCartData`, because `getCartData` also feeds the
  legacy `updateOrderAdmin`. On twin checkouts it goes TOP-LEVEL on the `twin-order/place`
  / `digital-place-pending` JSON body, not inside `primary`/`secondary`.
- **Payment**: CC is charged **server-side inside `order/create`** (client passes
  `paymentData`; the client-side charge is deprecated). Apple/Google Pay use a ZCredit
  session + `order/save-apple-pay-session` → `update-apple-pay-order-session` →
  `verify-apple-pay-payment` (retried). HYP via `payments/hyp-tokenize-session` + `hyp-process-token`.
- **Twin (customer side)**: `stores/twin-order` + `stores/twin-cart` (second-store cart);
  combined checkout calls `twin-order/{eligible-stores, quote, place, pay,
  digital-place-pending, digital-finalize}`. Secondary side `shippingPrice:0` (combination fee covers it).
  - **Twin tracking card** (`screens/order/active/components/twin-active-order-header.tsx`,
    used by the ActiveOrders tab and `screens/order/item`): "where is the food" on a DELIVERY
    side comes from that leg's `bookDelivery.status` (`delivery/book/{bookId}` per side, polled
    every 30 s only while the side is at `"3"`/`"11"`), never from `order.status`: `"11"` is the
    store's own «handed over» button and nothing writes it on courier pickup. The per-side mini
    label and the group status `getGroupStatus(primary, secondary, deliveries)` both follow the
    single-order rule in `helpers/customer-order-status.ts`. Group "השליח בדרך אליך"
    (`twin_status_en_route`) = any delivery side's courier at COLLECTED_FROM_RESTAURANT/DELIVERED;
    a delivery side at `10`/`11` that no courier collected reads as `"3"`. A pickup side keeps the
    store's `10`/`11` (shoofi-app#139, 2026-11-15). **The group status badge is not rendered
    today** (commented out in the header's status strip since the twin card landed); the timer,
    the ETA line and the per-side labels are what the customer sees.
- **«Rate order ⭐» button** (`screens/order/{active,history,item}`, the twin header) and its
  `checkFeedbackStatus` → `POST customer-feedback/check` (already rated?). It used to show on
  `order.completedAt` — the STORE's ready (`2`) / waiting-for-driver (`3`) stamp — so a delivery
  order offered a rating while the courier was still driving (6534-2091). The server now sends
  `feedbackEligible` on `customer-active-orders`, `customer-orders-history` and
  `customer-last-completed-order` (CORE invariant 33). The customer-app change (a separate
  shoofi-app PR) keys on it and falls back to `completedAt` only when the field is absent (older
  server); until that update reaches phones, the `completedAt` rule still runs. `screens/order/item` finds its order
  in those two lists, so it needs no endpoint of its own. The rating push (`feedback_request`) opens
  the same modal (`hooks/use-notifications.ts`, `components/dialogs/feedback-modal-based-event.tsx`).
- **Tracking = POLLING every 30s** — **no websocket for customer order status** (WS is only
  used for store/menu refresh elsewhere). Detail: `screens/order/item`, timer `order-timer.tsx`
  keyed on status, ETA via `delivery/book/{bookId}`.
  - **What the server gives the app for order tracking (CORE invariant 37, server
    `feat/order-tracking`; the app half is a separate shoofi-app PR):** order pushes carry
    `data { type, orderId (_id), orderNumber, appName }` to open the order on tap (today
    `hooks/use-notifications.ts` acts only on `feedback_request` and push campaigns); the
    `notification` websocket frames now arrive (they were sent to `"shoofi-app"` and dropped), and
    the app deliberately raises no banner for them; `customer-active-orders` keeps an order 15 min
    after delivery with `deliveredAt`, and puts `twinPartCancelled { storeName, at }` on the
    surviving half of a degraded twin. The delivery-side fields (`customerEtaAt`, `isDelayed`,
    the driver's first name, the map) come from `delivery/book/{bookId}` — delivery CORE.
  - **The app half (shoofi-app `feat/order-tracking`, PR #171):** the reading rules are pure in
    `helpers/order-tracking.ts` (`timerView`, `trackingStep`, `driverFirstName`, …); one ring for
    every card (`components/order/tracking/order-timer.tsx`, the three old copies re-export it).
    **A tapped order push opens `order-tracking`** (`utils/open-order-from-push.ts`), the
    tracking screen. It is one screen per order: `getId` on the route in
    `navigation/MainStackNavigator.tsx` is the `orderId`. A push for another order opens a fresh
    screen over the open one, and a push for the order already open stays on it
    (`screens/order/tracking`, map-first layout chosen 2026-11-28; it replaced
    the full-screen ring of 2026-11-27). The top is an animation per stage drawn in code
    (`components/order/tracking/tracking-scene.tsx`: cook / shop packing / courier riding /
    delivered) or the staff map where offered (two pins: the chosen address from
    `order.order.geo_positioning`, else `address.location.coordinates`, and the courier — his
    avatar on iOS, a dark-green native pin on Android; camera and touch below); a
    floating status card has «باقي N دقيقة» (Arabic count forms, `minutesLeftLabel`), the
    status, and three bars (a late delivery order only moves the time — no delay sentence or
    orange since 2026-12-04, orders CORE invariant 37; a pickup order the store delayed says the
    new time);
    a white sheet scrolls up with the courier's first name (role «الكابتن» / «השליח») or the
    store, a WhatsApp button — always Shoofi support (`waSupportPhone`), never the courier: the
    courier link (`driverWhatsAppPhone`, Sari 2026-12-04) was taken back off on 2026-12-12 (Sari),
    and twins and «مشكلة في الطلب؟» were always support; the server no longer sends the courier's phone to a customer either — the twin note, rating once
    delivered, the items (`order.order.items`),
    store → `order.order.address` (+ `notes`), and the price summary
    (`helpers/order-price-breakdown`, shared with the order screen; on a twin's **primary** leg it
    adds `twinGroup.combinationFeeCustomerPays` — mirrored on both legs, outside both `total`s —
    as `twinFee`, so summing the legs counts the fee once, as a «رسوم دمج الطلبات» row; fixed
    2026-12-16 after 3272-5822 showed ₪145 for a ₪155 order). Shop vs restaurant for the
    animation = `hasGeneralCategories` on the home store list by appName
    (`helpers/tracking-scene-kind`); stores have no type field and an order's `storeData` does
    not carry the flag, so a store missing from the list → the cook. It reads the
    order from `ordersStore.activeOrders` and the booking via `useOrderBooking`; an order that
    is no longer on the active list (and was never seen on the screen) is handed to `order-item`
    (`replace`). `AppContainer` paints the status-bar band in the scenes' top colour on that
    route, and on the ActiveOrders tab while it shows an order, and leaves the bottom inset to
    the sheet.
    **The staff map** (D5 pilot; who gets it is the server's call — delivery CORE invariant 22,
    the app only draws it while `useDriverLocation` returns a fix) is
    `components/order/tracking/tracking-map.tsx`, shared with the order card's
    `driver-map-pilot.tsx` (shoofi-app `fix/tracking-map-customer-pin`, Mohannad 2026-12-04:
    "static, one pin, no zoom"). Two pins, the look from app#182: the courier (his avatar on
    iOS, a dark-green native pin on Android, where custom marker views render blank) and the
    customer's own delivery address as the red destination pin — `order.order.geo_positioning`,
    else `order.order.address.location` GeoJSON `[lng, lat]`, else no second pin
    (`customerPointOf` in `helpers/order-tracking.ts`, delivery orders only); never another drop
    or a route. The camera is uncontrolled (`initialRegion`): it frames both
    pins and follows new fixes only until the customer touches the map, then a re-center
    button frames them again — never a controlled `region`, which native re-applies on every
    new fix and snaps the camera back. On the tracking view the map sits in the sheet's scroll
    content, not behind it: the full-screen scroll view would take every touch.
  - **The tracking design for every active order (Sari 2026-11-30, shoofi-app
    `feat/active-order-tracking-design`).**
    The screen body is `components/order/tracking/order-tracking-view.tsx`, shared by the
    `order-tracking` route (`screens/order/tracking`, now a thin wrapper) and the ActiveOrders tab
    (`screens/order/active/index.tsx`), which shows it directly for every active order — delivery
    and pickup; there is no «تتبع الطلب» button any more.
    - **Pickup / drive-in / table** walk `PICKUP_STEPS` (waiting → preparing → ready) from the
      store's own status (`trackingStep`: `6`/`13` waiting, `1` preparing, `2`/`3`/`11` ready;
      `10` stays "ready", it is not a reliable end — invariant 2). Preparing counts to
      `orderDate`; the store's delay shows the new time when `orderDate` is past
      `originalOrderDate` (`isPickupDelayed`, invariant 10 — never `delayMinutes`). Ready: the
      shop-front scene, Waze directions from `storeData.location`, call `storeData.phone`; a
      drive-in order gets «وصلت» (`POST /api/order/drive-in-arrival`, moved from the old card)
      and its car details. **A ready pickup order leaves the tab 3 hours after `completedAt`**
      (`PICKUP_READY_MS`, `dropExpiredActive`) — the app's own cut; the server keeps it 6 h
      after `orderDate`.
    - **Future (`14`), iftar (`15`) and school orders** show a "scheduled" state
      (`scheduledKind`; calendar / crescent scene, no bars); a school order stays scheduled
      throughout, as the old card showed it no timer.
    - **A twin pair is ONE view** (`groupActiveOrders`, `twinTrackingStep`): the later of the two
      times, the slower side's step, a line per store with its own stage (`twinSideStage`) in the
      sheet, both stores' items and one summary (sum of `orderPriceBreakdown`). No map for twins.
    - **More than one active order** (a twin pair counts as one): tabs at the top of the view
      switch between them, newest first; with one order there are none. The tab-bar order
      bubbles navigate with `{ orderId }` so each opens its own order.
    - **While the tab shows an order the bottom tab bar is hidden** (`BottomTabBar`, using the
      same `dropExpiredActive` as the tab, so a list whose orders all expired on the app's clock
      keeps the bar) and the view's close button navigates to `homeScreen`.
    - The sheet also carries what the old card had: call the store, coins earned
      (`earnedCoins`), invoice links (`isShowInvoice`), the amended-order note.
    - **Rollback without an app update:** `activeOrdersLegacyCard: true` on the shoofi store
      document (`shoofiAdminStore.storeData`) brings the old list (`LegacyActiveOrdersList`:
      `order-header.tsx`, the twin header, the delivered card) back.
    - The order screen's `OrderTrackingPanel` keeps its delivery-only step row.
    - Tests (shoofi-app): `__tests__/screens/order-tracking-screen.test.tsx` (pickup, drive-in,
      scheduled, twin), `__tests__/components/active-orders-tracking.test.tsx` (the tab),
      `__tests__/helpers/order-tracking.test.ts`.
  - **Courier 'close' / 'arrived' (Sari 2026-11-27, shoofi-app#172).** The booking fields
    `customerNearbyAt` and `arrivedAtCustomerAt` are manual courier stamps. They never change
    `bookDelivery.status` ("3" until "4") or `orders.status`, so they are not a transition. The
    app reads them through `courierArrival(order, delivery)` in `helpers/order-tracking.ts`, only
    while collected and not delivered. Arrived beats nearby, and delivered beats both. Arrived
    replaces the countdown (`CountdownDisplay` kind `arrived`). Push types `courier_nearby` and `courier_arrived` are in
    `ORDER_PUSH_TYPES`: a tap opens `order-tracking` like every order push (and emits the refresh below). Any order push (websocket
    message, a push received in the foreground, a tap) emits `utils/order-push-events.ts`, and
    every mounted `useOrderBooking` re-reads `GET /api/delivery/book/:id` at once, without
    matching the push's order id (twin cards). Strings: `tracking-courier-nearby`,
    `tracking-courier-arrived`, `tracking-courier-arrived-ring` (DB-overridable, code defaults).
    Server side: `services/delivery/courier-arrival.js`, delivery CORE invariant 23.
    **On the tracking screen (2026-11-28, shoofi-app#172 on the map-first #171) the status
    card carries it:** arrived → title «الكابتن وصل!» (`tracking-card-arrived-title`) with
    «تقدر تطلع تستلم طلبك» (`tracking-card-arrived-sub`) under it, no minutes; nearby → title
    «الكابتن قريب منك» with the minutes moved under it. Either replaces the pickup delay
    colour (a delivery order has no delay sentence or colour since 2026-12-04). The order cards keep showing it in the ring (`order-timer.tsx`).
  - **One list, one poll** (`stores/orders/index.tsx`): `ordersStore.activeOrders` is what the
    ActiveOrders tab (`screens/order/active/index.tsx`), the tab-bar order bubble
    (`components/layout/footer-tabs/BottomTabBar.tsx`) and the For-you chips all render.
    `subscribeActiveOrders` runs ONE `GET order/customer-active-orders` timer for every
    subscriber. Extra refreshes: the tab bar on `ORDER_SUBMITTED` and on app-foreground, the
    ActiveOrders tab on focus.
  - **Stale-response guard:** each `refreshActiveOrders` takes a sequence number. A success is
    applied only if it is newer than the last applied one (`activeOrdersAppliedSeq`); a failure
    counts only when it is the latest request. Logout bumps the sequence, so a response in
    flight from the old session is dropped.
  - **A failed load is not "no orders":** the list already shown is kept and
    `activeOrdersError` is set. With nothing to show, the tab renders an error and a retry button
    (`components/order/orders-load-error`, `retryActiveOrders`). "No orders" appears only
    after the server returned `[]`. A 200 that is not an array counts as a failure. Order history
    (`screens/order/history/index.tsx`) works the same way, with its own sequence guard.
  - **The just-placed order shows before the poll returns it** (`helpers/placed-order.ts`,
    built after GCP 1096-8335 on 2026-11-08: three minutes of "no orders", then a duplicate
    order). `use-checkout-submit` **stages** a local copy from the create response
    (`{ message, orderId }`, where `orderId` is the Mongo `_id`; the response carries no
    `originalOrderId` and no short number) and from the body it sent. It never stages a recorded
    payment failure (`errorMessage`). `postChargeOrderActions` (`screens/checkout/index.tsx`)
    **shows** it, right before `ORDER_SUBMITTED`. Staging and showing are separate because Apple
    Pay creates the order at `"0"` before the sheet is paid. A twin checkout or an admin edit
    discards the staged copy: a twin pair is drawn from both server docs. The copy is marked
    `isPlacedLocally` and drawn by `placed-order-card.tsx`: store, "sent", payment method,
    total and time. It shows no status, number or timer, and it does not open details.
    - **Matched** to the server's copy on `_id`, or on `originalOrderId` when both carry it.
      **Never on the short `orderId`** (CORE invariant 22).
    - **Drop rule:** the copy is dropped for good the first time the server lists it. From then
      on the server list alone decides, so a delivered or cancelled order that leaves the list
      is not brought back. A copy the server never lists is dropped after
      `PLACED_ORDER_TTL_MS` = 10 min (20 poll cycles), checked on every refresh, failed ones
      included. A copy is never shown more than `STAGED_ORDER_MAX_AGE_MS` = 30 min after
      staging. Logout or a different token clears it. It lives in memory only, so an app restart
      drops it.
- **Key files**: `stores/cart/index.ts` (payload builder + `order/create`),
  `stores/orders/index.tsx` (the shared active-orders list), `helpers/placed-order.ts`,
  `stores/twin-order/index.ts`,
  `hooks/checkout/use-checkout-submit.ts`, `screens/checkout/index.tsx`,
  `screens/order/{active,item,history}/*`, `consts/{api.js,shared.ts}`.
- **Checkout coins** (CORE invariant 32; the rules below hold once shoofi-app#145 merges):
  - **One writer.** Checkout's `TotalPriceCMP` (`components/total-price`, `isCheckCoupon`) is
    the only writer of `coinsStore.coinsToUse` / `secondaryCoinsToUse`. It prices its total
    from the store (a MobX `reaction`, after the balance clamp in `setCoinsToUse`), and submit
    sends the same store (`use-checkout-submit.ts` → `getUsedCoinsForOrder`). So the coins the
    total takes off are the coins the order carries. It zeroes both sides on mount.
  - `CoinsSelector` (`components/coins-selector`) reports only through
    `onCoinsDiscountChange` and never writes the coins in use. On a store switch it calls
    `coinsStore.resetEarnPreview(side)`, which clears the earn preview only. The primary side
    clears both previews. `resetCheckoutCoins` no longer exists. The cart's `TotalPriceCMP`
    prices its own preview and never touches the store.
  - **Cap = the items price.** `primaryOrderAmountForCoins = primaryAfterSale` (the side's items
    after its store deal, before the coupon), i.e. the `orderPrice` the server validates
    against. The selector clamps a choice that falls above a lowered cap. When the chosen coins
    are AT the cap and the balance is bigger, it shows «ניתן לממש עד N מטבעות בהזמנה זו — עד
    סכום המוצרים» (`coins-limit`); never before a press (owner, 2026-11-16).
  - Before #145 (main until it merges): every mounted selector wrote the store, and
    single-store coins were capped at items + delivery + drive-in − delivery deal − coupon. Both
    failure directions are in prod: 3046-8991 (screen −39, store 0 → `usedCoins: null`,
    `total` 16) and burger-house 9416-1116 (store 34 sent and debited, `total` not reduced). Test: `__tests__/components/total-price-coins-single-writer.test.tsx`.
  - **A campaign item hides the coins.** `TotalPriceCMP` loads the cart store's menu
    (`menuStore.getMenuFromServer(appName)`) and sets `hasCampaignProduct` when any cart line's
    `supportedCategoryIds` hits a category with `isCampaign: true`; then every `CoinsSelector`
    (both twin sides) gets `disabled`, which renders `null`, and coins already chosen are reset
    to 0. It starts hidden until that check finishes (a failed menu load shows the coins). No
    message is shown; the balance (`/coins/balance/:app`, the coins screen) is unchanged, and
    the order still EARNS coins. So for "I have coins but checkout shows none", check the cart's
    categories for `isCampaign` before the code.
- **No minimum order.** Shoofi has no store or area minimum, and checkout is never blocked by
  basket size (owner rule). The only minimums are a coupon's / deal's `minOrderAmount`: a
  "minimum" in checkout UI may only be progress toward that threshold, never a block or a
  disabled CTA. Two dead fields look like one: the delivery company's
  `supportedAreas[].minOrder` (`routes/delivery/geography.js`, edited in the admin's
  `CitiesForm`) is stored and returned but nothing enforces it, and `StoreHeaderCard`'s
  `store?.minOrder || 120` is computed and never used.
- **Browsed store ≠ cart store (twin trap).** `storeDataStore.storeData` is whatever store is
  loaded; in a twin order the customer walks into the SECONDARY, so anything reading it for
  "the primary" describes the wrong shop (cart group header incl. `isStockManaged`, the
  per-store subtotal rows and the per-side coins labels in `components/total-price` have all
  done it). The source is `cartStore.getCartStoreData()`, falling back to
  `storeDataStore.storeData` only when it is missing. `screens/menu/menu.tsx` reconciles on
  focus toward `route.params.storePreview.appName` first, then `@storage_storeDB` (which a twin
  promotion repoints); reconciling to `@storage_storeDB` alone left a permanent skeleton.
  ⚠️ **The delivery quote is one store-agnostic slot** — known defect, not fixed as of
  2026-12-10: `shoofiAdminStore.availableDrivers` is written by `fetchAvailableDrivers` from ten
  call sites (menus, checkout, `total-price`, the address forms). The response is not stamped
  with the store it was quoted for; `availableDriversVersion` only drops stale responses, so the
  LAST call wins whatever its store. Checkout then reads it for the fee
  (`availableDrivers.area.price`), the ETA and the `isAvailableDrivers` submit gate, so a menu
  that mounts while another store's checkout is open can ship that checkout with the other
  store's quote. Checkout's refetch (`screens/checkout/index.tsx`) skips when the CUSTOMER
  location is unchanged and never compares the store, although coverage is keyed on the pickup
  zone. A fix keys the slot by `{appName, lat, lng}` or stamps `appName` and has checkout
  ignore foreign quotes.
- **Cart «قد يعجبك أيضاً»** (`screens/menu/components/BestSellers.tsx` in `screens/cart/cart.tsx`)
  is single-store. It renders nothing when `menuStore.categoriesAppName` (whose menu is loaded)
  is known and differs from its store (a cart opened after browsing another store), and it is not
  mounted on a twin cart. Showing the cart store's own row needs: a separate menu slot (never
  overwrite `menuStore.categories`, the store page behind the cart reads it); an add path that
  targets the cart's store, because the product sheet's add (`screens/meal/index2.tsx`) runs
  `cartStore.isDifferentStore()` against the browsed store and confirming that dialog EMPTIES
  the cart; and that store's `outOfStockExtras` (`hooks/reorderHelpers.ts` reads `menuStore`).
- **Reorder replays stored order data.** `resolveReorderItem` (`hooks/reorderHelpers.ts`) rebuilds
  a line from `order.items[]`. Old orders are not in today's shape (an older build stored a
  `single` choice as `["optId"]`; stores rename, delete and retype options since), so
  `normalizeSelectedExtras` maps the selections onto the product's CURRENT extras before they
  reach price or cart (`calculateExtrasPrice` and the cart's `CartExtras` match a `single` by
  scalar id: the legacy shape priced ₪0 and threw in render). Anything that replays stored order
  data (reorder, amend, the "order again" carousel, an invoice re-render) must normalise first.
  Combos are validated against the current definition and go to the product sheet
  (`blocked-required-extras`) when short. ⚠️ A NON-combo line is not: a required `single` the
  product GAINED since the old order (a new size) is left unanswered and the line goes into the
  cart without it — known defect, not fixed as of 2026-12-10.
- **A render throw silently resets the app to home.** `App.tsx` wraps the app in
  `react-native-error-boundary` with a `CustomFallback` that calls `props.resetError()` during
  render and returns an empty `View`, so any render error remounts the tree at the initial route
  with no message. The tell in `apps-logs`: the screen's page view is missing (its effects never
  ran), then `Home`. `onError` reports to `client-error` (CORE "Where an order that never
  happened lives" for where those rows land).
- **Gotchas**: `order/create` is **multipart** (twin / Apple-Pay / HYP calls are JSON);
  the client `ORDER_STATUS` enum **omits `"0"` and `"13"`** (used only as literals) — keep
  in mind when reasoning about pending-payment/fraud states on the customer side.
- **The For-you chat ADDS to the cart but never places an order** (`screens/for-you/ForYouScreen.tsx`,
  menu-catalog's code; the cart side is CORE invariant 13). All behind `isChatOrderingEnabled`:
  - **Read-only parts.** The cart dock (`components/for-you/CartDock.tsx` — reads `cartStore`,
    writes nothing) and the context chips (`components/for-you/context-chips.ts`): with items in
    the cart "complete the order" → `navigate("cart")` → normal checkout; with an active order
    (the shared `ordersStore.activeOrders` list — the chat runs no poll) "where is my order?" →
    the `active-orders` tab. The dock's ₪ is `cartStore.getProductsPrice()` (Σ line price × qty)
    — **not** the order total: no delivery fee, coupon or coins (checkout's `TotalPriceCMP`).
  - **Quick-add** (`hooks/useChatAddToCart.ts`, built 2026-10-17): the "+" on a `SuggestionCard`
    or a `CrossSellPill` loads the store and its menu with the fetch-only
    `getStoreDataFromServer` / `getMenuFromServer` (2-min per-store cache), builds the line as the
    menu's product screen does (`helpers/chat-cart-line.ts` `buildCartLine`; choices in
    `ChatProductSheet`, the store's `ExtrasSection` rows) and calls `cartStore.addProductToCartForStore`.
    Straight in only when there is nothing to choose and no default pre-chosen. A dish the store
    no longer sells (not `isInStore`, stock 0, a mandatory choice all out of stock) is said in
    the chat (`add_unavailable`) and nothing is added. Anything it cannot do exactly like the
    menu opens the store at the dish instead (`openStoreAtProduct`, logged
    `for_you_quick_add_fallback` + `reason`): a twin order or twin cart, a school cart, an
    age-checked store not yet approved, combo / by-weight / pizza / counter / free-count /
    unsupported extras, a failed load, a cart with no stored store.
  - **Another store's cart:** the chat asks (`store_conflict`, replace / keep); "replace" re-reads
    the cart, `resetCart()`s it if it is still another store's, then adds; "keep" changes
    nothing. The stepper's "−" is `updateProductCount` / `removeProduct` on the dish's LAST line
    (`removeProduct` clears the cart's store stamp when the cart empties).
  - **Server traffic:** `/api/store` + `/api/menu` (fetch-only) and `/api/for-you/suggest` with
    `cart: { appName, productIds }` (drink / sweet, and one `cross_sell` per store per chat after
    the first add). No order API changed; server `docs/ai-helper.md` records a local end-to-end
    check (the order landed in the dish's store with the chosen extras, shadow-pricing drift 0).
    The in-chat checkout card stays DEFERRED (CORE Known status, §10).

- **Note to the store** (CORE invariant 25): the cart page's note box →
  `order.commentToStore`, sent on every receipt method, trimmed, ≤ `COMMENT_TO_STORE_MAX_LENGTH`
  (200), left out when blank. On `main` (2026-11-10) it is one string, `cartStore.storeNote`, and
  `getCartData` sends it; twin checkout sends no store note. Branch
  `feat/store-note-per-twin-store` (built, not merged) changes this:
  - **Per store:** the note is kept in `cartStore.storeNotes: Record<appName, string>`. It lives
    in memory only and is cleared by `resetCart` and `resetCartForNewStore`.
  - **Single store:** `getCartData` sends the note for `order.storeData.appName`.
  - **Twin:** both twin builders, `/twin-order/place` (`handleTwinCheckout`) and
    `/twin-order/digital-place-pending`, take `primary.commentToStore` /
    `secondary.commentToStore` from `cartStore.twinCommentToStoreFields(primaryAppName,
    secondaryAppName)`. The notes are never put in `sidePayloadShared`; `commentToCourier`
    stays shared.
  - **Cart UI:** one box on a single-store cart (testID `cart-store-note-input`). A twin cart has
    one box inside each store's section (`twin-cart-store-note-input-primary` / `-secondary`),
    with a placeholder naming the store.
  - **Tests:** `__tests__/stores/cart-store-notes.test.ts`,
    `__tests__/screens/twin-checkout-store-notes.test.ts`, `__tests__/helpers/store-note.test.ts`.

## C2. shoofi-shoofir — the DRIVER app (React Native, MobX)
Role: executes the **delivery leg**; drives `bookDelivery` status only — never the order's.
- **API client**: axios in `utils/http-interceptor/index.ts` — token `@storage_userToken`
  as `Authorization: "Token …"`; headers `app-type: shoofi-shoofir`, `app-name`
  default `"delivery-company"` (per-call overridable). Base `consts/api.js`.
- **Lifecycle endpoints** (`stores/delivery-driver/index.ts`, payload `{orderId, driverId, bookId}`):
  `delivery/driver/order/approve` → `waiting-in-store` → `start` (pickup) →
  `complete` (delivered) → `cancel`. Plus `delivery/list`, `delivery/update`,
  `delivery/driver/location|availability|nearby-orders`.
- **Status scheme (important):** the driver UI works on the **bookDelivery
  `DELIVERY_STATUS`** numeric strings (`consts/shared.ts`: 1 waiting-approve, 2
  approved, 3 collected/pickup, 4 delivered, 5 waiting-in-store, -1 cancelled) —
  **NOT** the customer `ORDER_STATUS` 0-15. **Nothing bridges them:** the driver endpoints
  (`routes/delivery/orders.js`) write only `bookDelivery`, so `orders.status` never learns
  about pickup/delivery (§2). Delivered = `bookDelivery.completedAt`. Don't conflate the two schemes.
- **Twin**: two bookDelivery docs sharing `twinGroupId` render as one `TwinOrderCard`;
  `twinAssignmentMode` single|split (split = each driver sees only their side).
- **Realtime**: `hooks/use-websocket.ts` (WS `?appType=shoofi-shoofir`), notifications
  trigger order refetch; `hooks/useDriverLocationTracking.ts` posts GPS (fg 10s / bg).
- **Key files**: `stores/delivery-driver/index.ts` (core state + all calls),
  `screens/delivery-driver/index.tsx`, `components/delivery-driver/OrderCard.tsx`,
  `consts/{api.js,shared.ts}`, `hooks/{use-websocket,use-notifications,useDriverLocationTracking}.ts`.
- **Gotchas**: two HTTP layers exist — `axiosInstance` (live) vs
  `services/deliveryDriverService.ts` (legacy raw `fetch`, `app-name: shoofi-app`,
  no auth); UI hardcodes numeric status strings instead of importing `DELIVERY_STATUS`;
  `DELIVERY_DRIVER_README.md` status section is stale. Verify `ADD_NOTE`/`DELETE_NOTE` server names.

## C3. shoofi-partner — the STORE-OWNER app (React Native, MobX)
Role: receives orders, **accepts**, prepares, prints, and drives status forward.
- **API client**: axios (`utils/http-interceptor/index.ts`), token `@storage_userToken`
  as `"Token …"`, `app-type: shoofi-partner`, `app-name` = `@storage_storeDB` (per-call overridable),
  `app-version` (the build), and `device-id` (a stable per-install id) from the build that ships
  `feat/partner-action-trail`; older builds send no `device-id`. The server records them on the
  order action trail (CORE invariant 36).
- **Endpoints** (`stores/orders/index.tsx`, controller `order/`): `admin/orders` (list; each
  DELIVERY row also carries `courier`, the delivery domain's summary — delivery
  `reference.md` §2c),
  `admin/all/not-viewd` (incoming feed, when `isAdmin(ROLES.all)`, which is every prod store
  user: 394/394 carry `roles: ["all"]` on 2026-10-30), `admin/not-viewd` (the same feed for a
  store user without `all`, and before user details load), **`update/viewd` = ACCEPT** (→ `6→1`, future `14→1`,
  sends `readyMinutes` — not persisted, §2), `update` (forward/back status + note), `update-item-collected`,
  `start-preparing` / `update-start-preparing`, `update-delay`, `printed`,
  `book-delivery`, `*-custom-delivery`, `future-orders-ready`, `drive-in-arrival-confirm`,
  `admin/history` (`getOrderHistory(date)`, the v3 history tab) and `admin/history/order`
  (`getHistoryOrder(id)`, the full order behind a tapped history row, 2026-12-04).
  **Product photos live only in the order window** (`OrderDetailSheetV3`; Sari 2026-12-05: never
  on the board). `OrderLinesView` draws a photo only with `showImages`, so the board card, the
  new-order screen and the school card stay text-only. The photo is `item.img` (the copy the
  customer app writes on every order item at checkout) first, then the live menu product's `img`,
  loaded through `components/custom-fast-image` (resized copy, fallback when a pre-2026-06-17
  photo has none); nothing when there is no photo (no empty placeholder). Two ways in:
  - a history row tap → the window fetches the full order (`admin/history/order`) and shows how it
    ended; its print hands the fetched order straight to the printer and does NOT flip
    `isPrinted` to false (a failed reprint of an old order must not stay marked not printed);
  - a long-press on a board card, or «open with photos» in the expanded card → the window shows
    the order the board holds (no fetch, no status chip); its print is the board's `printOrder`
    (marks it un-printed, so the print loop retries a failure).
  No print for a cancelled order either way. The window reads `utils/print-failures` and says
  whether its print failed or went through. Read-only: no status, delay, amend or courier actions.
  (`addRefund` is gone: the app dialog was deleted under HQ #1a2f9e and the server route removed
  in shoofi-server 29ed5252, 2026-11-03.)
- **The partner app shows no customer delivery address.** No order screen reads
  `order.order.address` (street, floor, the `notes` courier landmark), and the address /
  `locationText` / `geo_positioning` blocks on every printed ticket
  (`components/order-invoice*`) are commented out. `components/address/{place-pick,text-address}`
  read `editOrderData.order.locationText` for the legacy edit-order flow only. The address is
  shown to the courier (`bookDelivery` snapshot) and in the admin web (C4).
- **Transition rule**: ACCEPT goes through **`order/update/viewd`** (NOT `order/update`);
  all other forward/back transitions use `order/update` with an explicit `status` the
  client computes in `stores/orders/index.tsx`: forward `updateOrderStatus` →
  `nextStatusFor`: `1→3` delivery / `1→2` takeaway; `3→11`; `2→11` delivery / `2→10`
  takeaway; `15→1`. A picked-up order (`10`/`11`) has NO next step. The old `10→4` arm was
  removed because status `4` refunds a card customer and the store is not paid for it. Back
  `updateOrderToPrevStatus` → `prevStatusFor`: `2`/`3`/`4` → `1`, without SMS.
  **The server enforces the two "handed over" edges** (reference §2 guard, CORE invariant 2): a
  `10`/`11` tap on a card whose order has meanwhile moved (support cancelled it, another tablet
  already handed it over) gets **`409 {message, code: "STATUS_ALREADY_CHANGED",
  currentStatus}`** and nothing is written. A repeat of a tap that already landed gets `200
  {unchanged: true}`. The partner interceptor reacts only to 401, so a screen that does not
  catch the 409 shows nothing. It should refresh the card from `currentStatus`.
  The v3 board does (shoofi-partner#86): `isStatusAlreadyChanged` (HTTP 409) in
  `screens/admin/order/list/index.v3.tsx` `updateOrderStatus` reloads the board instead of
  restoring the stale card. The same PR puts the one-tap «handed over» on the COLLAPSED ready
  card (`showsCollapsedHandoverButton`: status `2`/`3`; a drive-in only once
  `driveInArrival.arrivedAt` is set, because at `10` the customer's «I've arrived» button
  disappears). Nothing but the store moves a delivery order to `11`.
  **Cancelled delivery** (`isDeliveryCancelled`: a DELIVERY row whose `courier.state` is
  `cancelled`, i.e. cancelled and not re-booked — delivery CORE invariant 21): the collapsed
  ready card shows NO one-tap, and the expanded card's button reads «تم التسليم» instead of
  «استلمها السائق» (`nextActionLabel(status, order)` returns the key
  `partner-v3.action-handed-over`, he «נמסרה»). The transition is the same `3 → 11`; only
  the one-tap and the wording change. Order 7129-4235 (2026-11-19): the store tapped «the driver
  took it» under a red «delivery cancelled» line and a paid order with no courier left the board.
  **One status send per order** (`utils/order-status-lock.ts`, shoofi-partner
  fix/order-status-inflight-lock, 2026-12-03): `updateOrderStatus` / `updateOrderToPrevStatus`
  claim the order (keyed on `_id`) before posting. While its request runs, every other status
  press for that order sends nothing and resolves. After a success the SAME status is held
  for `RECENT_SEND_HOLD_MS` (15s); a different status (the refreshed card's next step, back
  to preparing) goes at once. A failure releases with no hold. Every screen handler returns
  early on a blocked press (`statusPressBlocked`; the v3 list/board screen uses
  `statusPressDropped`, below). `OrderCardV3` / `SchoolOrderCardV3` show the pressed button
  BUSY (spinner + «جارٍ التحديث…» / «מעדכן…», `partner-v3.updating`, same size; the lock's
  `pendingStatus`) while it is in flight or held, and the other button disabled. Cards
  subscribe per order (`useOrderStatusLock(order._id)`). Why: prod (2026-12) one tablet sent
  `3` 7× in ~2s and 68× in 52s for one order, each send a push. No client loop: the button
  stayed live during the request, and the tablet board (`OrdersBoardV3`) kept the card in
  «preparing» with its stale status until the board refetched. The server's same-status skip
  is the other half. Accept (`order/update/viewd`) is not covered by this lock; the
  new-orders screens have their own `markOrderProcessing`.
  **Tablet board moves the card on the server's answer** (same branch): `orderStatusLock.onSent`
  fires after every successful send and the board moves that card to the column of the new
  status at once (`helpers/orders/board-move.ts` `moveOrderOnBoard`; ready stamps a local
  `completedAt`), discarding an older board refresh still in flight; the screen's refetch
  then reconciles. Not optimistic: a failed or refused send moves nothing. iPad sim, 300 ms
  simulated round trip: tap → card out of «preparing» 1190 → 450 ms.
  **Layout-shift guard** (`LAYOUT_SHIFT_GUARD_MS` 700 ms): when the board moves a card the
  cards under it slide up, and a repeated tap landed on the NEXT order's «ready» (iPad sim:
  7 taps sent `3` for two orders). For 700 ms after a board move, a status press on ANY order
  is dropped (screen `statusPressDropped` and the store's `begin`), and each dropped press
  restarts the window, so a burst is dropped to its end; the first press after a pause goes.
- **Order rules helper** (on main since the v3 rules landed): `helpers/orders/order-rules.ts`,
  pinned by `helpers/orders/__tests__/order-rules.test.ts`. `updateOrderStatus` /
  `updateOrderToPrevStatus` call `nextStatusFor` / `prevStatusFor` from it. It also exports
  `showsCollapsedNextButton` / `showsCollapsedHandoverButton` / `isStatusAlreadyChanged` /
  `showsExpandedNextButton` / `showsBackToPreparing` /
  `showsDelayButton` / `showsAmendButton` / `showsCompensationButton`, `tabStatusList` /
  `tabCount` / `visibleTabs`, `isReadyTooEarly` (the `readyOrderUpdateStatusMinMinutes`
  guard), `prepTimeSlots` (the twin second-store window, below), `canAccept`,
  `buildAcceptUpdateData` (the `update/viewd` body), `timeLeft` and `suggestPrepMinutes`,
  and `timeRingClock` / `timeRingFill` (the v3 card's countdown circle, `TimeRing` in
  `components/orders-v3/ui.tsx`: minutes:seconds left like the courier app's «جاهز خلال»
  ring — `20:29`, minus once late — `-1:43` — with a full red ring; it replaced the time chip
  and the progress line on a preparing card). `timeLeft` returns `seconds` (exact distance
  from `orderDate`) next to the rounded-up `minutes`; `minutes` still drives the a11y words
  and the ≤5-min "soon" colour. The ring re-renders on its own 1-second clock
  (`LiveTimeRing` in `OrderCardV3.tsx`, only while the screen is focused and the app is in
  front); the board's shared `nowTick` stays at one tick a minute so whole cards do not
  re-render every second. The partner ring counts to `order.orderDate`, the courier's to the
  delivery's `pickupTime` (HH:mm, server clock; on a twin plus the config's
  `twinDeliveryBufferMin`, 10 min by default in `routes/admin/twin-order-config.js` — added in
  `routes/order.js` around 6797-6899), so the two
  can differ by up to a minute, and on a twin by that buffer.
  The live v2 screens still carry their own inline copies of these rules and are untouched
  by that branch. A rule change has to land in the screen copy as well until they import
  the helper.
- **Card order inside a tab** (`sortOrdersForTab`, `tabSortTime`, `newestFirstTabs` in
  `order-rules.ts`; newest-first since shoofi-partner 1c844d9, keys since
  fix/orders-list-seed-tab-order, 2026-12-05). Tabs the store still works through —
  preparing «بالتحضير» (1), future (14), iftar (15) — show the OLDEST first by `orderDate`
  (the promised ready time; the next one to make on top). Finished tabs — ready «جاهزة»
  (2+3) and picked up «استلمت» (10+11) — show the NEWEST first by **`completedAt`** (when
  the order was made ready: the server writes it on 2 / 3, `routes/order.js` ~5685, and
  `board-move` stamps it on the tablet), falling back to `orderDate` when it is missing
  (past-day cron rows). `orderDate` is the promise — accept and every delay move it — so
  it does not say which order was finished last. Nothing records the pick-up itself
  (10 / 11), so «استلمت» also uses `completedAt`. Times compare as instants (moment), never
  as strings (customer-sent / twin `orderDate`s can carry another offset, a day over a
  clock change mixes +02/+03); no time sorts last; equal times tie-break by `_id`.
  Every write of the phone list (`screens/admin/order/list/index.v3.tsx`), every column of
  the tablet board (`OrdersBoardV3`) and `board-move` go through `sortOrdersForTab`.
- **Which page comes first.** `POST /api/order/admin/orders/:page` pages 55 at a time
  (`lib/paginateOptimized.js`) in the direction of `oderDirecton` (sic; `-1`/`"-1"`/`"desc"`
  newest first, anything else ascending) by `utils/orders-list-sort.js`:
  - default key: `{ orderDate, _id }` (string `orderDate`, as before);
  - `sortBy: "readyAt"`: a computed `_listReadyAt` = `$dateFromString(completedAt)`, else
    `$dateFromString(orderDate)` (real instants; unparseable → null, last when newest
    first), then `_id`. The field is added before `$sort` and projected away, so the app
    never sees it (`paginateDataOptimized(…, options.preSort / options.hide)`).
  `_id` keeps the order stable, so a page boundary never repeats or drops orders that share
  a time. The partner sends `oderDirecton: -1, sortBy: "readyAt"` for the finished tabs only
  (`serverSortForTab`, through `ordersStore.getOrders(…, sort)` /
  `getOrdersFromServer(…, { sortDirection, sortBy })`), so page 1 of a busy «استلمت» is the
  55 made ready LAST — the same key the cards sort by. Paging by `orderDate` while the
  cards sorted by `completedAt` left an order promised 10:05 but made ready 19:50 on page 2
  (missing from the first 55, on top only after scrolling / «عرض المزيد»; local test
  2026-12-08). Other tabs and the legacy screens send neither field (ascending by
  `orderDate`, unchanged). An older server ignores `sortBy` and pages by `orderDate`.
- **Picked-up card time.** A «استلمت» card shows «جاهزة HH:mm» from `completedAt` — the
  time the list sorts by (`OrderCardV3`, `partner-v3.ready-since`). Without `completedAt`
  it shows «موعد الجاهزية HH:mm» from `orderDate`, as the sort falls back to. It used to
  show the promise always, so an order made ready early read 19:30 among 16:11, 16:04.
- **First paint from the cache.** The phone screen's first paint from the store's cached
  page (`ordersStore.ordersList`, the raw unsorted last page) goes through
  `ordersCacheSeed`: sorted for the tab, and never once a fetch has landed. Before that
  fix the seed was `orderBy(…, "asc")` for every tab and stayed armed while the earlier
  tabs came back empty, so «استلمت» painted oldest first and flipped to newest first on
  the next refresh (Cacao, 2026-12-05, «الترتيب بتغير»).
- **Status constants** match server 0-15 (`consts/shared.ts`).
- **Twin**: read-only from the order payload (`order.twinGroup`, `twinPeerInfo.orderDate`);
  the partner caps the **second store's** prep window (`TWIN_SECONDARY_EARLY_MAX_MIN=10`):
  `pickupSequence === 2` may only pick a slot in [peer ready − 10, peer ready] minutes from
  now. If none fits, it keeps the largest slot that still ends in time, else the smallest slot.
  It lives inline in `new-orders/list/index.v2.tsx` (~144-191) and, on feat/orders-v3-rules,
  as `prepTimeSlots`. No twin endpoint is called — twin timing is server-computed.
- **Gates (CORE invariant 18)**: everything the partner reads from the order admin takes
  `ORDERS_DASHBOARD_OR_STORE_MEMBER`, so the phone must own the `app-name` store:
  - the live feed `admin/all/not-viewd` (and `admin/not-viewd`);
  - `admin/orders` (the list and the print sweep);
  - `admin/school-project-orders-for-print`, `future-orders-ready`, `get-custom-delivery`;
  - `admin/not-printed` (defined in `stores/orders`, never called);
  - the `calander` writes (`stores/calander`, behind the dashboard's commented-out calendar
    item).

  The partner always sends `@storage_storeDB` as the header, and that is the token's store or
  one of its phone's memberships. Even mid-`switchStore` (store first, token second) it passes.
  `admin/my-stores/new-orders-count` (`utils/cross-store-alerts`) stays `auth.required`: it is
  token-scoped and ignores the header.
  `admin/history` is the other way round: `auth.required` + `requireStoreMembership()` (the
  store-analytics gate, `routes/order-history.js`), partner-only, and the `reports` role only
  decides whether `totals` is filled. A store user without it gets the list and `totals: null`,
  never a 403 (CORE invariant 21).
  **A 401 on a live session signs the store out** (`utils/http-interceptor` →
  `dialogForRequestError` in `utils/request-error-dialog.ts` → `OPEN_GENERAL_SERVER_ERROR_DIALOG`
  `isSignOut: true` → `resetAppState`; «retry» restarts into login), so a partner-polled route
  must never 401 a logged-in terminal. A 401 on a request with no token, or one in flight while
  the owner signs out (`authStore.logOut` sets `setSigningOut(true)`), opens nothing.
  The same function picks ONE dialog per failure (2026-11-17, owners: «stuck after the
  internet comes back»): network error → only the no-internet dialog (two native modals at
  once can leave iOS taking no taps); timeout → server error, unless already known offline.
  **Background checks are quiet (2026-11-20, team member: the server-error dialog over a home
  screen nobody was touching).** The polls pass axios config `background: true`
  (`ordersStore.getNotViewdOrders*`, `getOrdersFromServer`'s last argument from the
  cancelled-order alert, `getFutureOrdersReadyServer`, `storeAlertsStore.fetchStoresNewOrders`).
  One failed poll opens nothing; the next tick is the retry. A dialog opens only when polls
  have kept failing (timeout / network error) for `BACKGROUND_QUIET_MS` (60s) with no request
  succeeding in between (`BackgroundFailureStreak`), or on the second 401 in a row. A 401 for
  a token that was replaced while the request was in flight opens nothing. A request without
  the flag is the owner's own action and behaves as before.
  **Failed requests are written down** (`utils/request-failure-report.ts`): timeout, network
  error, 401/402, 5xx, or anything that opened a dialog → one `type: "request-failed"` row in
  the store's `client-error` collection (`error: "request-failed: GET <path> → <outcome>"`,
  `kind`, `url` without its query, `method`, `status`, `durationMs`, `background`, `offline`,
  `dialog`, `appName`, `customerId` from the token payload, `skipped`, `appVersion`). Never a
  body, header or token. Loop guards: the report is sent `silent` (no dialog, never reported,
  never retried), one per call + outcome per 5 minutes, 30 an hour, and failures with no
  connection wait (max 10) for the next request that succeeds.
  **The failure that opened a dialog is always written** (2026-11-20; a test with the server
  stopped wrote two rows, both `dialog: null`, because the popup's failure was the same call +
  outcome as a quiet one 30s earlier and was dropped as a repeat): the repeat key is call +
  outcome + `dialog`; dialog-opening failures have their own budget (`MAX_DIALOG_PER_HOUR`, 12)
  that quiet failures cannot use up; in a full waiting list one replaces the oldest quiet row.
  So after an outage `client-error` holds a `request-failed` row whose `dialog` names the popup.
  The server-error «retry» no longer restarts the app: it emits `SERVER_ERROR_RETRY` and
  `App.tsx` runs `prepare()` again. NetInfo: lost → no-internet dialog; back → it closes and
  `prepare()` reloads.
- **"New customer" badge source** (CORE invariant 24): `order.isFirstOrderAtStore` arrives
  on the whole documents of `admin/orders`, `admin/all/not-viewd` and `admin/not-viewd`. Badge
  only on `=== true`; absent (old orders, a failed lookup) = no badge. The v3 history endpoint
  (`admin/history`, shoofi-server#497, CORE invariant 21) projects its rows without it.
- **Realtime**: WS `?appType=shoofi-partner`; handles `order_status_updated`,
  `unviewed_orders_updated`, `future_order_*` (NOT `menu_refresh`). The server also sends
  `courier_updated` (delivery CORE invariant 21) on every courier event; only a list that shows
  `courier` should refetch on it. The `print_order` /
  `print_not_printed` frames still arrive (the server sends `print_not_printed` when
  `/api/order/printed` sets `status:false`), but their `App.tsx` handlers are commented out.
  **Nothing prints from a websocket frame.**
- **Auto-print** (CORE invariant 17). Printing is a `PRINT_NOT_PRINTED` DeviceEventEmitter
  event → `printNotPrinted` → `forLoop` in `App.tsx`. A tablet prints only if its store user
  has the `all` AND `print` roles (`userDetailsStore.isAdmin` is a literal `indexOf`, so
  `roles:["all"]` alone never prints). Every such tablet prints on its own.
  - **Triggers**: accept (`screens/admin/order/new-orders/list`, the explicit approved
    order, gated on the approve promise); the row's print button
    (`screens/admin/order/list`: explicit order, then a bookkeeping
    `updateOrderPrinted(id, false)`); school-orders screens. An explicit order skips the
    fetch, the debounce and every filter.
  - **The sweep**: after a batch with no failure, and on a non-explicit trigger, the tablet
    posts `admin/orders` with `isNotPrinted:true`, `ordersDate: moment().format()`,
    `statusList: autoPrintSweepStatuses()` = `1,2,3,6` (+ forced `14`/`15`). It drops orders
    over the attempt cap and queues 3 at a time. `utils/print-batch.ts` stops a repeat
    within one sweep (10 re-entries, same-batch detection). `utils/print-attempts.ts` stops
    it across sweeps (`MAX_AUTO_PRINT_ATTEMPTS = 2` per order per app session; counted when
    the print fails, the capture fails or the mark call fails; cleared on a successful mark).
    **Server side**: without `ordersDate`, `admin/orders` applies no date window at all, and
    `isNotPrinted` only adds `isPrinted:false` (`isViewd:true` is always required). Before
    2026-10-29 the sweep sent no date and statuses `1,2,3,4,5,6,10,11,12`, so one unmarkable
    order came back on every sweep on every day.
  - **Business day**: the server picks the window with `getBusinessDayBoundaries` from
    wall-clock now. For "today" that is the current business day, including the overnight
    tail. ⚠️ **Known bug (not fixed, noted 2026-11-08 in shoofi-server `feat/partner-order-history`):**
    the overnight branch tests the CURRENT clock time, not the date asked. When the weekday
    before `ordersDate` has overnight hours and the request is made before that close + 90 min
    (any date, e.g. 01:30 for a 01:00 close), it returns the business day BEFORE `ordersDate`
    (start = its opening the evening before, end = its close on `ordersDate`). Right for "today"
    just after midnight, which is what it was written for; wrong for any other date asked in
    that window. A new day-scoped reader must use
    `utils/store-service.js` `getBusinessDayBoundariesForDateRange` instead (as `admin/history`
    and the payments screen do). One known gap: on a store with normal (non-overnight) hours, an order whose
    `orderDate` falls after midnight but before the next opening is outside the sweep. Its
    accept-time explicit print is unaffected.
  - **Driver result** (`helpers/printer/index.ts` `printImagesWithOutcome`): `"printed" |
    "unconfirmed" | "failed"` (`utils/print-outcome.ts`). Only Epson can be `"unconfirmed"`:
    `sendData`'s `CODE_ERR_TIMEOUT`, message `"Print timeout occurred."`, which comes after
    the data reached the printer. `printCopyWithRetry` retries only `"failed"` (2 attempts per
    copy); `outcomeCountsAsPrinted` marks `"printed"` and `"unconfirmed"`. The native
    timeout is `sendDataTimeoutMs`: 10s + 6ms per printed dot-line at 510 dots wide, clamped
    to 30–60s, and the ceiling when the PNG size is unreadable. The JS ceiling is that + 15s.
    `testPrint` (boolean) is kept as `!== "failed"`. Urovo/Sunmi map their boolean to
    printed/failed.
  - **Built-in heads (Urovo, Sunmi).** `helpers/printer/index.ts` is the one print entry; it
    routes on `printerConfig.type`, which `App.tsx` fills from `printerTypeForStore(storeData)`
    (`helpers/printer/printer-selection.ts` `resolvePrinterType`): only an explicit,
    case-insensitive `"urovo"` / `"sunmi"` leaves Epson; missing, null, a typo or anything else is
    Epson. **Nothing on the server or the admin web writes `store.printerType`**: a store is
    switched by setting it by hand on its store DB `store` doc (`id: 1`). A built-in store never
    falls back to Epson when its head is missing; it fails with a logged diagnostic. The Urovo
    driver is the local Expo module `modules/urovo-printer/` (Android only, autolinked), which
    reaches the firmware API by reflection (no vendor jar, so iOS and ordinary Android builds
    are unaffected). Traps confirmed on the i9200 (Android 13), recorded in
    `UrovoPrinterDriver.kt`: the API is `android.device.PrinterManager` (in
    `/system/framework/com.ubx.platform.jar`; `dexdump` it for real signatures);
    **`setupPage(w, h)` is required**, without it every call returns 0 and the paper feeds blank
    (page order: `setGrayLevel(4)` → `setupPage` → `drawBitmap(bmp,0,0)` → `printPage(0)` →
    `paperFeed(n)` → `clearPage()`); `open()` is a stub that proves nothing; `getStatus()` is
    `-4` for a moment right after a page while it feeds, so check it before printing, never
    after; the head is 384 dots (58mm); the constructor's package whitelist
    (`persist.sys.urv.btprinter.whitelist.pkgs`) is empty on our terminals = allow all, else it
    throws `SecurityException`. From the on-device test, not in the code: `getPrintLength()` is a
    lifetime dot-line counter and the objective "did it print" probe (it advances by the bitmap
    height), and solid-black test bitmaps stall the head like a paper jam (test with sparse,
    receipt-like content).
  - **Capture**: `getInvoiceSP` returns one slot per queued order (or distribution group),
    `null` where capture failed (`utils/print-queue.ts` `captureAlignedToQueue`). The loop
    pairs `orderInvoicesPS[i]` with `queue[i]` and never prints or marks a `null` slot.
  - **Ticket layout: one Text per line.** The ticket is captured from a hidden host as an
    image, and anything that overflows the host is simply not in it. A `label: value` line
    built as a row of two Texts overflows: React Native measures the value against the
    whole row, so it wraps at the ticket's width and then starts after the label. Under
    forced RTL its end runs past the LEFT edge and is cut off. On 2026-11-04 pastito's
    tickets lost "فلفل" from "…ثوم, فلفل أسود", and a line of paid add-ons lost its last
    items and prices. Extras lines are therefore ONE Text built by
    `helpers/invoice-extra-line.ts` (`invoiceExtraLine`), drawn by
    `components/shared/InvoiceOrderExtrasDisplay.tsx`. The same rule holds for any new
    ticket line. To see the exact printed image on a simulator, run Metro with
    `EXPO_PUBLIC_DUMP_INVOICE=1`: the capture is logged as a data-uri.
  - **Diagnosing a loop**: `<store>.client-error` rows with `error.source:
    "printer-testPrint"` (and `error.outcome` since 2026-10-29). `customerId` there is the
    `shoofi.store-users` `_id` of the tablet's user. Then the store's
    `isPrinted:false, isViewd:true` orders, which are exactly what the sweep can return.
    Since HQ #08a00a a failed copy is one row from its last try (`error.attempt`,
    `error.attempts`; `error.stage: "printOrder"` replaces the old separate
    `printer-printOrder` rows), so older data counts each failure twice (four times for a
    job-building failure). Every partner client-error body also carries
    `allErrorBody.appVersion` (`stores/error-handler/index.ts`): the server keeps the body,
    not the `app-version` header.
- **The loud FIRST new-order alarm has ONE source, and an id ledger decides whether it rings.**
  (The repeats while an order waits are a separate loop, described in the next bullet.)
  `schedulePushNotification` (`utils/notification/index.ts`, `sound: 'store.wav'`) *is* the
  alarm, and its only live callers are the two in `hooks/use-notifications.ts` — the 30s poll
  and the badge refresh (`fetchUnviewedOrdersCount`). Everything else is quiet: the
  `notification` websocket frame is handled by `showLocalNotification` in that same hook with
  `sound: "default"`. So **"we get no notification" often means "we got the quiet banner and
  not the alarm"** — establish which one before you look at the server. (Two globals play
  `store.wav` for unrelated events — `components/global/{DriveInArrivalGlobal,
  FutureOrderReminderGlobal}.tsx`; neither is the new-order path.)
  Whether it rings is decided by `newOrderAlertsStore` (`stores/new-order-alerts/index.ts`),
  a per-store ledger of order ids persisted in AsyncStorage: `takeNewOrders` returns only the
  ids it has not rung for (and records them), `seedSeen` records them **without** ringing, and
  `takeNewOrdersOnRefresh` primes once per store per app session then rings. Both ring paths
  dedupe on order id, and both are gated on `shoofiAdminStore.storeData?.isUnviewOrdersEnabled`
  — the platform switch that owns the whole new-order ring.
- **The new-order alarm repeats until the order is accepted** (product decision, Sari,
  2026-11-07; shoofi-dev/shoofi-partner, branch `feat/new-order-alarm-loop`). This is not the
  ledger above re-ringing: `newOrderAlertsStore` still announces each order once. A separate
  loop rings "an order is waiting" while the bell's count is above 0 and
  `isUnviewOrdersEnabled` is on.
  - **What it is:** a series of local notifications scheduled up front. Each has an absolute
    `DATE` trigger and a fixed identifier `new-order-alarm-<i>`, plus `new-order-alarm-now`
    for a ring made immediately. Each plays this tablet's sound (default `store.wav`, see
    "Per-tablet settings" below), with `data.type: "new_order_alarm"`
    and `appName`. A JS timer would not work: iOS suspends JS in the background, and the app
    has no background task. A repeating trigger would not work either: iOS rejects repeating
    intervals under 60s.
  - **Per-tablet settings** (Wolt's device settings; `utils/new-order-alarm-prefs.ts`, UI in
    ادارة المحل, "التنبيهات على هذا الجهاز": at the end of the v1 screen, and in v3 a card under
    «الطباعة», `components/store-settings-v3/AlarmSettingsV3.tsx`). Stored on the DEVICE (AsyncStorage
    `@new_order_alarm_prefs`), not the store. `repeat` (default on): off means the series
    never runs (`alarmRepeatEnabled` = store alerts on AND repeat) and switching it off clears
    a scheduled series; the first alert of a new order and the server's five reminders still
    come (its late reminders do not, see below).
    `sound`: one of `ALARM_SOUNDS` — `store.wav` (first, the default) and seven picked
    2026-11-14 (`order-phone-ring`, `-electric-bell`, `-service-bell`, `-delivery-tune`,
    `-digital-alert`, `-doorbell`, `-beeps` `.wav`: one 5–6.5 s phrase each, level-matched).
    A saved sound no longer in the list falls back to `store.wav`. Each must be bundled in
    BOTH app.json `expo-notifications.sounds` and `ios/ShoofiPartners` + the Xcode project's
    Resources (the iOS project is committed), so a new sound needs a native build, not OTA.
    Used by the series and by the first local alert (`schedulePushNotification`). The ▶
    preview is a local notification under one id (`ALARM_PREVIEW_ID`), removed before the
    next preview and when the screen closes, so a new ▶ stops the one playing (it also stops
    the app's own player, next bullet). iOS only: Android plays the `default` channel's sound.
  - **The server holds a copy of the two settings** (shoofi-partner
    `fix/alarm-sound-when-locked`, 2026-11-20). `alarmDevicePayload(token, prefs)`
    (`utils/new-order-alarm-prefs.ts`, pure) is the body of the token registration:
    `{ notificationToken, alarmSound, alarmRepeat }`. `hooks/use-notifications.ts` sends it at
    login and again on every change (`setAlarmPrefsListener` in
    `utils/notification/new-order-alarm.ts`; the token is kept at module scope because the
    hook unmounts with the header). ALWAYS with the token: a server from before the field
    writes whatever `notificationToken` it is given. The server uses the copy for what the
    app cannot do: the LOCKED-screen ring (iOS plays the push's sound, so the server names
    this tablet's) and skipping its late reminders when repeat is off (§ NOTIFICATIONS).
    Limit: `storeUsers` holds one token per user, so two tablets on one login share the
    last-registered token and sound.
  - **One banner for a notification that arrives twice.** The server sends most partner
    notifications as a push AND a websocket frame. The frame used to raise a second local
    banner with `sound: "default"`, so with the app open a late-order alert rang
    `storelate.wav` and the default ding together. `socketFrameNeedsBanner(frame.data,
    devicePushToken)` (`utils/new-order-alarm-prefs.ts`, pure) now skips the local banner
    when the frame's `pushedTo` is the end of THIS device's token. No `pushedTo` (no push
    sent, older server), another device's token, or no token here: the frame keeps its banner.
  - **How loud: in the foreground on iOS the APP plays the ring, at MEDIA volume**
    (shoofi-dev/shoofi-partner, branch `feat/new-order-alarm-media-volume`, 2026-11-16; store
    owners: "not loud enough"). iOS plays a notification sound at the "Ringtone and Alerts"
    volume, and on an iPad the volume buttons change only the media volume unless Settings →
    Sounds → "Change with Buttons" is on (off by default), so turning the tablet up did not
    make the alarm louder. Now the foreground notification handler (`utils/notification/index.ts`
    `setNotificationHandler`) asks `inAppAlarmSound` (`utils/in-app-alarm-sound.ts`, pure) whether
    to play it itself: iOS only, and only for `ORDER_WAITING_NOTIFICATION_TYPES` (the server's
    `new_order_alert` + `order_reminder` pushes, `new_order_local`, `new_order_alarm`) plus
    `alarm_preview`. If so, `playAlarmInApp` (`utils/notification/alarm-player.ts`, expo-audio,
    one player per sound, `playsInSilentMode`, `mixWithOthers`) plays it and the banner shows with
    `shouldPlaySound: false`. Which sound: `data.sound` (the app's own rings and the preview put
    it there, because iOS hides a notification's sound file name from JS; content.sound reads
    `"custom"`), else this tablet's chosen sound, else `store.wav`. So the server's pushes also
    ring with the tablet's choice in the foreground. A ring the app cannot start within 1.5 s
    (or that throws) keeps the system sound, so the alarm is never silenced by the player.
    `cancelAndDismiss` (accept / count 0 / logout) and `stopAlarmPreview` call `stopAlarmInApp`.
    **Unchanged:** the background (iOS plays the notification's own sound at the alert volume;
    the handler does not run there), Android, and every non-order notification (delivery delay,
    future-order reminder, drive-in arrival). expo-audio is native: binaries from 1.0.15
    (runtime 1.0.4) only. Its Android manifest's `RECORD_AUDIO` is removed
    (`tools:node="remove"`) and an iOS `NSMicrophoneUsageDescription` is present only so App Store
    processing accepts the binary; the app never records.
  - **Numbers** (`ALARM_SETTINGS`, `utils/new-order-alarm.ts`). Every time comes from one
    deterministic grid per cycle (`alarmCycleGrid`):
    1. **While the server's reminder window runs**, one local ring a minute at **:30
       wall-clock**, half-way between the server pushes. The server cron runs every minute at
       second :00 and sends 5 reminders from the first :00 after creation (above), so the
       window ends 4–5 min after the order. Together with the server, the tablet rings about
       every 30s, never stacked, and still once a minute if a push never arrives.
    2. **From 30s after the server's 5th reminder until 10 min**, every **25s**.
    3. **Every 5 min until 1 hour** after the cycle started, then silence.

    That is 26–28 pending notifications, depending on the second of the minute the cycle
    starts; the iOS limit is 64 per app. Changed on 2026-11-07 at Sari's review: the first
    version rang every 25s from the start, on top of the server pushes (about 3 rings a
    minute). The :30 grid assumes the tablet's clock is close to the server's; a skewed
    clock only moves local rings toward a push.
    A cycle starts at the first refresh that sees a waiting order. It does not ring then,
    because nothing new arrived. A NEW order's first alert restarts the cycle, and no local
    repeat lands within 20s of that alert (`minGapAfterFromMs`).
  - **Stops:** the count reaches 0. An accept on this device does it at once
    (`ORDER_APPROVED_LOCALLY` → `newOrderAlarmApprovedLocally`). An accept on another device,
    or a cancellation, does it at the next count refresh. Alerts switched off, and logout
    (`stopNewOrderAlarm`, called from `stores/auth` after the token is cleared), also stop it.
    Stopping cancels the pending series and dismisses the repeats already in the tray.
  - **Self-heal, foreground only:** the app watches its own rings arrive
    (`addNotificationReceivedListener`, by identifier). If the next grid ring has not arrived
    20s after it was due, the app rings itself and re-schedules on the same grid. This covers Android 12+, where expo falls back
    to inexact alarms without `SCHEDULE_EXACT_ALARM`, and the app does not request it.
  - **Known gap:** in the background (iOS especially), JS does not run. If another tablet
    accepts the order, or it is cancelled, this tablet keeps ringing until it comes to the
    foreground or the hour runs out. The server sends no silent push that could cancel it.
  - **Where:** decisions are in `decideAlarm` / `buildAlarmSeries` (`utils/new-order-alarm.ts`,
    pure, table-tested in `utils/__tests__/new-order-alarm.test.ts`). Side effects are in
    `utils/notification/new-order-alarm.ts`, whose state is held at module scope so it
    survives the header unmounting. `hooks/use-notifications.ts` calls
    `updateNewOrderAlarm` after every count fetch, only when the response is a real array:
    a failed fetch never silences it.
- **Tapping an "order is waiting" notification opens `admin-new-orders`, for every store
  user.** The only tap handler is in `components/global/CrossStoreOrdersGlobal.tsx`
  (`hooks/use-notifications.ts` only logs), and the decision is `decideNotificationTap`
  (`utils/cross-store-alerts.ts`).
  - The four kinds are `ORDER_WAITING_NOTIFICATION_TYPES`: the server's `new_order_alert`
    (creation) and `order_reminder`, and the app's `new_order_local` (the first alert, set
    in `schedulePushNotification`) and `new_order_alarm` (the repeats).
  - A **multi-store** owner keeps the cross-store rule: another member store → switch to it,
    which then opens its list; the active store → open the list; any type that names a store.
  - A **single-store** owner gets the list for those four kinds. It opens even without
    `appName` (there is only one store it can be about), and a payload naming another store
    does nothing.
  - Until 2026-11-07 taps ran for multi-store owners only, so a single-store tablet opened
    on the dashboard (found on a real iPad testing shoofi-partner#48).
  - **A cold-start tap must outlast the app's own startup redirect.** `screens/home/home.tsx`
    (`goToAdminDashboard`, the initial `homeScreen` tab) runs
    `setTimeout(() => navigate("admin-dashboard"), 0)` on mount and on every
    `storeData.id` change, for every `isAdmin(ROLES.all)` user. The launch tap
    (`getLastNotificationResponseAsync`, once per JS context, deduped by
    `notificationResponseKey`) is read at the same moment, and a direct navigate lost
    that race on a real iPad.
    - So a tap only leaves an intent (`requestNewOrdersFromTap`,
      `utils/notification-tap-intent.ts`). `takeTapIntent` acts on it once the navigator is
      ready AND the home screen has called `markStartupRedirectDone`. The list then opens
      on top of the dashboard.
    - The intent is consumed once, and an intent older than 60s is dropped.
    - Any new navigation the app makes on its own at startup must flush the intent the
      same way, or it will override a tap again.
    - **An intent can carry params** (shoofi-partner#129). `requestRouteFromTap(route, now,
      params)` records any route, `takeTapTarget` returns `{ route, params? }`, and
      `takeTapIntent(now, navReady)` still returns the route alone. The home screen's flush
      now asks for both (`takeTapIntent(…, { withParams: true })` →
      `navigate(tapRoute.route, tapRoute.params)`). The new-orders intent has no params, so it
      behaves as before.
  - **A «رسائل شوفي» push (`type: "partner_message"`) is decided FIRST**, before every rule
    above. `decideNotificationTap` returns `{ action: "open-message", messageId }` for every
    store user, even when the payload names a store, and never `switch-store`.
    `CrossStoreOrdersGlobal` opens it through the tap intent (`partner-message` +
    `{ messageId }`). The type is in neither `ORDER_WAITING_NOTIFICATION_TYPES` nor
    `IN_APP_ALARM_TYPES`, so it never opens the new-orders list and never rings. It belongs to
    the `store-growth` domain (its CORE, Traps). When you add an order type, keep it below that
    branch.
  - Multi-store `goToStore` (switch store, then open the list) still navigates directly.
    Its race with the same redirect, which a store switch re-triggers through
    `storeData.id`, has not been verified on a device.
  - The component sits behind `hideHHeaderScreens`, so a tap while the cart screen (and, in
    the v2 shell only, the menu screen) is open is not routed. With `HEADER_V3` the menu
    screen shows the header, see the v3 flags below.
- ⚠️ **Never seed that ledger on the badge-refresh path — it silences the alarm entirely.**
  The badge refresh, not the poll, is what learns about a new order first — and it does so
  through the **push**, not a websocket frame. At creation the server sends each store user a
  `store.wav` push (`utils/persistent-alerts.js` `sendPersistentAlert`, called from
  `sendStoreOwnerNotifications` in `routes/order.js`), and the app's
  `Notifications.addNotificationReceivedListener` (`hooks/use-notifications.ts`) calls
  `fetchUnviewedOrdersCount` for **every** notification the device receives while it is
  running. So the refresh runs within a second — a good 30s before the `*/30s` poll can look
  at the order. Anything that marks the order "alerted" there means the poll finds nothing new
  and the local `store.wav` alarm never plays; the store gets the incoming push plus one soft
  default-sound ping and nothing else. That is exactly what `de7daff` (2026-08-13) did by
  calling `seedSeen` here, and what shoofi-dev/shoofi-partner#22 (`adc0e85`, merged `70c1f89`)
  fixed with `takeNewOrdersOnRefresh` — prime once so a fresh login does not announce a
  backlog, ring on every refresh after that.
  **It is NOT `unviewed_orders_updated`.** That frame is emitted only on ACCEPT
  (`routes/order.js`, inside `sendOrderNotifications`, whose one caller is
  `/api/order/update/viewd`); `/api/order/create` emits no frame of that type. It lands on the
  same `fetchUnviewedOrdersCount`, which makes it easy to mistake for the creation trigger —
  it is not, and a fix reasoned from that frame will target the wrong path.
- **Measuring how a new order reaches the tablet** (shoofi-partner `feat/order-alert-arrival-log`,
  2026-11-14). The server records when it SENDS a store alert (`orderFlowEvents`
  `notification_push_sent`; `websocket_sent` is logged `success` for every alert even when no socket
  matched, so it says nothing about delivery) and when the store accepts (`order_viewed`) — nothing
  in between. The partner app reports two events to `POST /api/app-logs/insert` → `shoofi.apps-logs`
  (`app_type: "shoofi-partner"`, `userId` = the `store-users` `_id`; use the server's `created`, not
  `properties.deviceAt`, for timing):
  `partner_order_alert_received` for every `new_order_alert` / `order_reminder` that lands,
  `properties.via: "push" | "socket"` (a remote push is told from the app's own local banners by a
  non-null `notification.request.trigger`); and `partner_new_order_seen`, one per order the ledger
  takes as new, `properties.via` = the path whose refresh found it — `push`, `socket`, `poll` (the
  30s interval), `foreground`, `mount` or `refresh`. Join on `properties.orderNumber` (the human
  `orderId`, which is the ledger key) to `orderFlowEvents` `order_created`. A seen event with
  `via: "poll"` means push and socket both missed or lagged. The listener now calls the refresh
  through `fetchUnviewedOrdersCountRef` (it is registered once and used to keep the first render's
  closure). Classifiers: `utils/order-alert-arrival.ts`; sender: `utils/order-alert-arrival-log.ts`
  — a plain `fetch`, never `axiosInstance`, which opens the no-internet dialog on any network error.
  A backgrounded app runs no JS, so a push landing then logs nothing and the order shows up as
  `via: "foreground"` when the tablet is reopened. As of 2026-11-14 the socket path does not deliver
  store alerts at all (`utils/persistent-alerts.js` passes an ObjectId `recipientId` to a
  string-keyed client map; the Redis fallback record loses `appType` after its 5-min TTL; the Redis
  subscriber never subscribes), so expect no `via: "socket"` rows until that is fixed.
- **Key files**: `stores/orders/index.tsx` (core + transition logic),
  `screens/admin/order/new-orders/list/index.v2.tsx` (ACCEPT + twin caps),
  `screens/admin/order/list/index.v2.tsx` (dashboard, transitions),
  `hooks/{use-websocket,use-notifications}.ts`, `App.tsx`. The **live** screens are the
  `*.v2.tsx` siblings: `navigation/MainStackNavigator.tsx` (~33-38) picks them while
  `FEATURE_FLAGS.ORDERS_LIST_V2` / `NEW_ORDERS_V2` are `true` (`consts/feature-flags.ts`
  ~20, ~22). The `index.tsx` originals are the v1 fallback, kept unedited. Edit the v2 file.
- **v3 screens** (shoofi-partner feat/orders-v3-screens, 2a10861, stacked on
  feat/orders-v3-rules; not on main yet). These are redesigned siblings,
  `screens/admin/order/list/index.v3.tsx` and `new-orders/list/index.v3.tsx`.
  - **How they are built.** `scripts/orders-v3/build_{list,new}_v3.py` generate them from the
    v2 files. The state, latches, fetches and handlers are kept, and only the render is
    replaced, by `components/orders-v3/*`. The accept handler `updateViewedOrder` is
    byte-identical to v2, so ACCEPT is still `ordersStore.updatOrderViewd` →
    `POST order/update/viewd`.
  - **Flags.** Every `*_V3` flag and `ORDER_MONEY_SETTLEMENT` (`consts/feature-flags.ts`, one
    `V3_ON` constant) are **on in every bundle, production included, since 2026-11-29**
    (shoofi-partner feat/v3-design-on-in-production). Before, they were on only for
    `EXPO_PUBLIC_PARTNER_ORDERS_V3=1`, which only the eas.json `staging` profile set, so the 1.0.15
    App Store build opened on the old screens (and `eas update` never reads a build profile's env).
    Rollback: `EXPO_PUBLIC_PARTNER_ORDERS_V3=0 eas update --branch production --clear-cache` — one
    bundle with all of it off; without `--clear-cache` Metro reuses the cached value and the bundle
    stays on. Reaches only binaries on runtime 1.0.4 (1.0.15+). When on, v3 wins over v2 in
    `MainStackNavigator.tsx`.
    `HEADER_V3` is the app's one top row (shoofi-partner feat/v3-shell-back-everywhere,
    owner feedback 2026-11-17), not only a restyle:
    - `components/layout/header/ShellBarV3.tsx` draws Back + the page name at the start edge
      on every page except Home, the bell and the store-status pill, and the Shoofi logo at
      the end edge. **The logo is Home; there is no Home icon.** `header.tsx` renders it for
      store staff when `HEADER_V3` is on.
    - A screen publishes its name (and, optionally, its own back) with
      `useShellTitle(title, onBack?)` (`hooks/use-shell-title.ts`, store
      `stores/shell-header`), and its component leaves its own back / title row out
      (`shellTitle`). The orders list, new-order, school-orders, stock, sales, deliveries,
      settings, products, reports and compensations screens all do. A screen that publishes
      nothing still gets Back, with no name.
    - The hook is a no-op without the flag, so the shipped (v2) screens are unchanged.
    - The products list (`menuScreen`) is no longer in `hideHHeaderScreens` when `HEADER_V3`
      is on, so the header (and `CrossStoreOrdersGlobal` under it) shows there too.
    - **«سجل الطلبات» is a tile on Home** (`DashboardV3` key `order-history`): it opens
      `admin-orders` with the route param `history: true`, and `list/index.v3.tsx` starts in
      the history on today. The param is consumed once. The «السجل» switch on the orders
      screen stays.
    - The light / dark switch (☾) left the orders header, and the language row left Home:
      both are in «إعدادات المحل» → «هذا الجهاز» (`StoreSettingsV3` `device`), per tablet,
      applied at once and not part of the save bar.
  - **Rules** come from `helpers/orders/order-rules.ts` (above).
  - **Money** is in `helpers/orders/order-money.ts`, read by the v3 screens and the ticket
    (flags above / `ORDER_MONEY_SETTLEMENT`). The v2 screens (shipped until 2026-11-29, now only in a
    `=0` rollback bundle) keep their two old formulas,
    `getPartnerPaymentSummary` (`utils/order-payment.ts`: the v2 list, the legacy and Urovo
    tickets) and the v2 new-order screen's own inline one.
    - **A coupon share's unit** (CORE invariant 34, accountant invariant 7): a PERCENT split
      (`splitType: 'percentage'`, e.g. the "% off items" coupon for several stores, server#687) is
      SHEKELS on the order's coupon copy (`appliedCoupon.coupon.storeDiscount`, no top-level one),
      whatever the coupon's `type`. `percentSplitOrderStoreShare` (`helpers/orders/order-money.ts`)
      is a port of server `lib/payments/calc.js` `percentSplitOrderStoreShare`: the carried share,
      capped at this order's `discountAmount × storePercent / 100`, derived when absent, null when
      the coupon is not a percent split. Only a `type: 'percentage'` coupon WITHOUT a percent split
      keeps percentage points of the list price. `storeMoney` uses it for `S`; the two v2 formulas
      use it on a CARD order only, through `getPercentSplitCardShoofiTotal` (`utils/order-payment.ts`:
      items + drive-in − the store's share − coins; null for anything else, so every other coupon
      keeps the old v2 rule). Cash is unchanged: the store gave the whole discount at the door.
      Change the server function, change this port and the admin web's
      (`src/utils/order-coupon-shares.ts`). Tests: `helpers/orders/__tests__/percent-split-coupon.test.ts`.
    - **One formula.** `storeMoney(order)` is a per-order port of the settlement engine
      (`services/payments/store-sales.js` + `lib/payments/calc.js`), before commission / VAT.
      Card: Shoofi pays `P + D − C − S`. Cash: cash in hand `P + D − I − C`, and the monthly
      account adds `H − S_delivery` (P items, D drive-in, C coins = the STORE's cost, I the
      coupon's items part, S the store's coupon/deal share, H Shoofi's coupon credit). It shows
      what the store SHOULD get: the engine double-charged the store's items share on a cash
      order (accountant review 2026-11-11), the screen does not copy that. Settlement stops it for
      CASH orders created from 2026-12-01 (shoofi-server `services/payments/cash-coupon-settlement.js`,
      accountant CORE invariant 7); `full_discount` on cash already showed the fixed figure
      (`P − storeItems − storeDelivery`), before and after.
    - **Cash + a PUBLIC `order_items` coupon from the cutoff** (`helpers/orders/cash-coupon-settlement.ts`,
      a port with the same `CASH_COUPON_SETTLEMENT_FROM = "2026-12-01T00:00:00+02:00"`; one helper
      `cashItemsCoupon(order)` in `order-money.ts` for both formulas): `H += max(0, I − S)` and a
      nominal share above the discount, `max(0, S − I)`, is deducted monthly, so the store ends at
      `P − S` as on card (₪55, ₪11 off, store 70% → «شوفي ستدفع لك» ₪3.30, ₪47.30 in all;
      Shoofi-funded → ₪55). The rule is `payment_method === "CASH"` and the order's
      `created || createdAt || orderDate` ≥ the cutoff, as on the server; card, customer-specific and
      delivery coupons, older orders and an order with no readable date print what they did (H = 0
      for a public coupon, ₪44). The shipped v2 list and both tickets get it through
      `getPartnerPaymentSummary` `shoofiTotal` (their existing «شوفي ستدفع» row on a cash coupon
      order, which read ₪0). The v2 new-order screen's cash box takes it from `storeView` (below).
      The server can move its cutoff with an env var (`CASH_COUPON_SETTLEMENT_FROM`); the app
      cannot read it, so a server override needs this constant moved too. Tests:
      `helpers/orders/__tests__/cash-coupon-settlement.test.ts`.
    - **The shipped v2 new-order screen's bottom block** (`new-orders/list/index.v2.tsx`, the
      default while `NEW_ORDERS_V3` is off) comes from `helpers/orders/new-order-v2-money.ts`
      `newOrderV2BottomLine(order)`. CARD, or a coupon that covers the whole order: «شوفي ستدفع»
      with the screen's own figure, moved unchanged (full_discount: `P − storeItemsAmount`).
      CASH: the box from `storeView(storeMoney(order))`, the same as v3 and the ticket: «السائق
      يدفع لك نقداً» with what the courier hands over on a delivery (`P + D − I − C`), «الزبون
      يدفع لك نقداً» with the order total on a pickup, or «لا تحصّل شيئاً». Shoofi's monthly line
      («شوفي ستدفع لك» / «يُخصم منك بالحساب الشهري») is a row of its own above it, never folded
      into the cash. Until 2026-11-22 a cash full_discount printed «الزبون سيدفع نقداً» =
      `orderPrice − storeItemsAmount`, the store's whole result labelled as cash (₪55, ₪40 off
      split 28/12: ₪27, where the courier hands over ₪15 and Shoofi adds ₪12). Tests:
      `helpers/orders/__tests__/new-order-v2-money.test.ts`.
    - **Twin full_discount legs** carry the server's breakdown from shoofi-server#693 (CORE
      invariant 35), so `storeMoney`, `getPartnerPaymentSummary` and the v2 bottom block bill the
      store its share of the leg. No twin special case exists in the money helpers: they read the
      leg's `breakdown`. A leg stored before shows the app's ₪0 split, which is also what it
      settled. A leg with no breakdown (the server's computation failed) falls back, like the
      server's `getFullDiscountMatrix`, to `min(storeDiscount, D)`. That is the WHOLE coupon's
      share capped at the leg's discount, so the tablet can show more than settlement bills on
      that rare leg.
    - **What the store sees** is `storeView(storeMoney(order))`, the same lines on the
      new-order screen, the order card (`components/orders-v3/MoneyBlock.tsx`) and the printed
      ticket (`components/order-invoice` `SettlementMoney`, flag `ORDER_MONEY_SETTLEMENT`).
      Product decision 2026-11-15: «المنتجات» · [«توصيل للسيارة»] · [«كوينز»] · [«خصم حملة»] ·
      «شوفي ستدفع لك», then one box «السائق / الزبون يدفع لك نقداً ₪X», or «لا تحصّل شيئاً»
      with NO amount.
    - **No delivery lines, no card / coupon names, no breakdown toggle.** «خصم حملة» is
      everything the store funds (its items deal, its share of a coupon and, on CARD only, its
      share of a free-delivery coupon/deal) and never says who funds it.
    - **Cash + a free-delivery coupon/deal the store shares shows nothing for that share**
      (product, option أ, 2026-11-15): the courier hands over the full cash and `S_delivery` is
      deducted on the monthly account only. The cash «شوفي ستدفع لك» is `H`, never negative, so
      «يُخصم منك بالحساب الشهري» never shows on cash — except a public items coupon from the
      cash-coupon cutoff whose nominal share exceeds the discount (the over-bill; «خصم حملة» is then
      the whole share S, so the lines still add up). Before this the same ₪ showed twice
      («خصم حملة» AND «يُخصم منك», 2463-1101). The lines add up: products + drive-in − coins −
      campaign = Shoofi + cash (49 real prod cases), and the cash box equals the driver app's
      «السائق يدفع للمتجر».
  - **Order lines** are built by `helpers/orders/order-lines.ts` `buildOrderLines`. A line
    whose product is not in the menu is KEPT, with its own `nameAR`/`nameHE`, flagged
    `missingFromMenu` and sorted last. Its options cannot be decoded without the product's
    extras.
    - `stores/menu` `getFromCategoriesMealByKey` returns `{}` (not `null`) for a missing
      product, so v2 behaves differently per screen.
    - The live v2 list row (`list/index.v2.tsx` `sortedItems` ~289-300, filter `!!meal`)
      lets `{}` through and draws the line with a BLANK name.
    - The live v2 new-order screen (`new-orders/list/index.v2.tsx` `renderOrderItems`
      ~1562-1573, `!isEmpty(meal)`) DROPS the line.
    - The list's screen-level `renderOrderItems` (~3318, which also drops) is never called.
  - **New-order v3** shows one waiting order at a time with a pager.
    - The suggested prep time is the last time this device picked today (AsyncStorage
      `@partner_last_prep_minutes`, `helpers/orders/last-prep-time.ts`), falling back to
      `storeData.prepTimeSuggestion.defaultMinutes`, and snapped to an offered slot
      (`suggestPrepMinutes` over `prepTimeSlots`).
    - It is pre-selected only, never accepts by itself, and is skipped for iftar orders.
    - It is off when `storeData.prepTimeSuggestion.enabled === false`. That field is not in
      shoofi-server at all yet, and not in `PARTNER_STORE_FIELDS`
      (`services/catalog/store-update-access.js` ~57), so it is on for every store until a
      follow-up adds it.
  - **Bell count.** `stores/new-orders-badge` holds the header bell's unviewed count.
    `useNotifications` publishes it (`hooks/use-notifications.ts`), and the v3 list reads it
    there. Mounting that hook a second time would double the polling and the new-order alarm.
    In v3 the bell itself is hidden on the screens that already show the waiting orders —
    the new-order screen, the orders board and the dashboard (`helpers/orders/header-bell.ts`,
    `BELL_HIDDEN_ROUTES_V3`) — and stays everywhere else: after «لاحقاً» the takeover is
    hidden until the next order, so the bell is the way back while the alarm rings.
- **Gotcha**: no explicit REJECT endpoint, and **no reachable cancel/reject in the live
  partner screens**. Neither v2 screen writes `4` or `5` itself; the only `4` the store can
  compute is the `10→4` arm above. The list tabs are `1`, `2` (+`3`), `10` (+`11`), `14` and `15`
  (`list/index.v2.tsx` ~3936-4184; the `3` tab is commented out), so a `4`/`5` order is never
  listed. Cancel/reject happens outside the partner app (admin `order/update`, C4).
- **`14` → `1` (future order release) is the partner app's own poll, not a server cron.**
  `components/global/FutureOrderReminderGlobal.tsx` polls `GET /api/order/future-orders-ready`
  every 2 min while the app is open; its "ابدأ التحضير" calls `POST /api/order/start-preparing`
  (only from `14`). `utils/crons/future-order-reminder.js` (push + `future_order_start_preparing`
  frame) exists but its start is commented out in `app.js` (~54, ~790), so nothing reminds a
  store whose app is closed. The `14` order never moves by itself.
- **The v3 tablet board** (`components/orders-v3/OrdersBoardV3.tsx`, shoofi-partner #50, flag
  `ORDERS_BOARD_V3`) has columns for `1`, `2`+`3`, `10`+`11` only; `14`/`15` are listed in a
  "مجدولة" section under the new column (one extra fetch with the same endpoint, statuses from
  `visibleTabs`). A drive-in card shows "الزبون برّا" while `driveInArrival.arrivedAt` is set
  and the order is not picked up (#51); the list refetches on the `drive_in_arrival` frame.
- **List date window.** `POST /api/order/admin/orders` drops the upper `orderDate` bound when the
  body says `isOrderLaterSupport: true`, so a day query means "that day ONWARD". v2's 14-day
  strip sent it for every day; v3 (#50) shows today only (live) and puts past days behind
  "السجل", whose fetches pass `boundedDay` → `isOrderLaterSupport: false` (stores/orders
  `getOrders`/`getOrdersFromServer`, optional last argument) to keep the day's bound.

- **Customer note to the store** (CORE invariant 25): `order.order.commentToStore` arrives on
  the whole order documents the partner already reads (`admin/orders`, `admin/not-viewd`,
  `admin/all/not-viewd`), with no server projection change. Branch `feat/customer-note-to-store`
  (built in parallel, not on `main` as of 2026-11-10) shows it as «ملاحظة الزبون» on the order
  screens and on both printed tickets: the regular printer and the Urovo native printer. It is
  read-only. The partner's own `orders.note` (sent with `order/update`) is a different field.
  One reader: `helpers/order-customer-note.ts` `getCustomerNote` (strings only — a non-string
  must never reach a `<Text>`; it re-applies the server's `sanitizeCommentToStore` rules so old raw
  values look the same; a THIRD copy of the 200 cap next to server + app — keep them in step),
  rendered by `components/order-customer-note`: list v1/v2 (outside the collapsible part),
  new-orders v1/v2 (above the items), item details and the school list. Tickets print a stacked
  label + text box after the items, directly above the staff «ملاحظة:» line, `textAlign: "left"`
  (the printed RIGHT edge under forced RTL; never a label/value row — the partner#41 clipping).
  The school tickets (`components/order-invoice-school/*`, 80mm and Urovo) print the same box
  through one component, `components/order-invoice-school/customer-note-box.tsx`: the student
  ticket prints its order's note; the class distribution sheet and the combined prepare ticket
  cover many orders, so they print each student's name with their note
  (`getSchoolCustomerNotes`, orders with no note left out). The prepare ticket is given the
  print response's `ordersList` for this: `combinedOrder` is the FIRST order with everyone's
  items, so its own `order.commentToStore` is one student's note and must never be printed as
  the ticket's note.
  On the v3 redesign (`components/orders-v3/*`, the unmerged partner stack #45–#64 and the PRs
  stacked on it) the same helper is read by `OrderCardV3` (board/list cards), `NewOrderViewV3`
  (above the lines) and, from partner#80, `SchoolOrderCardV3` (the v3 school list).
- **Table orders (Kopa table QR)** — branch `feat/table-order-label` (shoofi-partner, not on
  `main` as of 2026-11-13). A diner scans a per-table QR code, orders from the store's Kopa web
  page and pays cash at the table; the server route that writes it into the store's normal
  `orders` is being built in parallel (NOT the till: till sales live in `kopaTillOrders`, C5).
  The contract the partner reads: `source: "kopa-qr"`, `order.receipt_method: "TABLE"`,
  `order.payment_method: "CASH"`, top-level `table: { id, label }` (label = the table number),
  `customerId: null`, `customerDetails: { name (may be ""), phone: "" }`; `storeData` may be absent.
  One reader: `helpers/order-table.ts` (`getOrderTableLabel` reads `table.label`, falling back to
  `order.order.table.label`; strings/finite numbers only; returns null with no table, so
  DELIVERY / TAKEAWAY / DRIVEIN render and print unchanged). Words are inline (طاولة / שולחן), not
  served keys, and TABLE's receipt word uses them instead of `t("table")`.
  Shown by `components/order-table-badge` («طاولة 7 · QR», wrapped in a U+202B embedding because the
  controls Text renders `direction: "ltr"`): list v2 (chip in the collapsed header where the
  phone goes, box in the drive-in slot of the expanded card) and new-orders v2 (box under the
  payment | receipt line; the empty name/phone rows are skipped for table orders only). Both
  tickets print a large «طاولة 7» + «QR» box in the drive-in slot. v1 screens, item details and the
  v3 stack are not wired. The same PR fixed the 80mm ticket's unguarded
  `invoiceOrder.storeData.name_he` (a Hebrew store crashed on an order without `storeData`).
  The ticket icon `table` is NOT in `components/icon/selection.json`; react-icomoon renders null.

### C3.x Cancelled-order alert and the owner-wording rules (v3, 2026-11-11)

- **Cancelled-order alert** (`components/global/CancelledOrderAlertGlobal.tsx`,
  `helpers/orders/cancel-alert.ts`): a full-screen «أُلغي طلب!» when an order this tablet saw
  ACTIVE (1, 3, 2, 14, 15) on the previous read is now cancelled (4, 5, 7, 8, 9). A 20 s poll +
  on foreground, reading with `getOrdersFromServer` (not `getOrders`, which overwrites the board's
  list/counts). Not the socket: `order_status_updated` has no order id, a twin cascade writes the
  other store's order with no frame, and two tablets on one login lose frames. The first read
  only learns (a restart never replays the day). Note the partner's `canceledStatuses` is only
  4/5 — 7 (support) is the common cancel. A driver "cancel" (`bookDelivery` −1) is not an order
  cancel and never alerts.
- **Who hands the store cash:** on a CASH DELIVERY the courier pays the store at pickup (the
  customer pays the courier, delivery included) → «السائق سيدفع لك نقداً عند الاستلام» on screen,
  «السائق يدفع للمحل نقداً» on the ticket; pickup / drive-in: the customer. The ticket's «سعر الطلب»
  is the items (`orderPrice`); drive-in is its own row.
- **«استلمت» labels only:** ready delivery (3) → 11 «استلمها السائق», ready pickup/drive-in (2) →
  10 «استلمها الزبون»; the transitions are unchanged and only the store makes them. With the
  delivery cancelled the ready delivery's label is «تم التسليم» / «נמסרה»
  (`partner-v3.action-handed-over`: no driver took it).
  `nextActionLabel` (order-rules.ts) returns a **label key** (`partner-v3.action-*` in
  `components/orders-v3/labels.ts`), never text; the card renders it with `v3t` in the app
  language (he: «השליח אסף» / «הלקוח אסף» / «מוכנה» / «התחלת הכנה»). The status tabs and the
  board's third column use `partner-v3.tab-picked-up` / `tab-future` / `iftar` the same way; the
  phone's first tab uses the short `partner-v3.tab-preparing` («בהכנה»), not the DB key
  `in-progress` («ההזמנה בהכנה», cut with five tabs) — the iPad column title keeps `in-progress`. A
  literal Arabic string, or `t("<Arabic word>")` with no `defaultValue`, shows Arabic on a
  Hebrew tablet (the DB dictionary has no such keys) — the non-v3 screens still do this.
- **Delay:** the sheet offers +5/+10/+15/+20, says the customer is notified, and keeps the
  one-delay rule (client-side; the server stores only the LAST `delayMinutes`).

## C4. shoofi-delivery-web — the ADMIN dashboard (React web)
Role: oversight — list/monitor, manual intervention, fraud queue, **twin group admin**, config.
- **API client**: axios (`src/utils/http-interceptor/index.ts`), **Bearer** token
  `@storage_userToken`, `app-type: shoofi-admin`, `app-name` per-call (store `appName`);
  401 → auto-refresh via `admin/users/refresh-token`. Base ends in `/api/`, so calls omit the leading `/api`.
- **Endpoints**: `order/admin/all-orders` (list/counts/fraud/pending), `order/update`
  (manual status/cancel/fraud-reject, stamped `updatedBySource:"shoofi_support"`),
  `order/update/viewd` (approve), `admin/order/delete/{id}`, `admin/impersonation/order-token`
  (open-as store/driver/customer, **master-only**), `admin/order-monitoring/summary/{orderNumber}`
  (timeline; every `admin/order-monitoring/*` route is `auth.required` +
  `checkAdminRole` with ALL admin roles — customer tokens 403, no token 401), `twin-order/admin/{group/:id/full, degrade, undo-degrade, cancel, assign-driver}`,
  `admin/twin-order-config` (GET/POST), `delivery/admin/{cancel,assign,reassign,drivers,orders}`,
  `order/admin/future-orders-count` (the sidebar badge; `app-name: shoofi` counts every store),
  `order/admin/coupon-orders` (`AppliedCoupons`, `generate-stores-summaries`),
  `order/statistics/new-orders/:page` (`HeaderStats`), `shoofiAdmin/external-order-providers`
  (`StoreForm`). These, plus `order/admin/all-orders`, take `ORDERS_DASHBOARD` (any
  `DASHBOARD_ROLES` seat, CORE invariant 18).
  Also the coins admin routes (CORE invariant 19, every dashboard role; `admin/coins/expire` is
  master-only):
  `admin/coins-settings` (GET/POST, `src/views/admin/settings/ShoofiSettings.tsx`, the platform
  on/off switch), `admin/store/{appName}/coins-settings` (GET/POST, `src/views/admin/stores/StoreForm.tsx`)
  and `admin/coins/customer/{id}/earned` (`src/apis/admin/customers/customer-details.ts`, the
  customer modal's coins tab). Nothing calls `admin/coins/expire`, `admin/coins/customer/{id}` or
  `admin/coins/store/{appName}/stats`.
- **Refunds**: `order/addRefund` no longer exists (removed 2026-11-03). Money is decided per
  CHARGE in the cancel dialog (`money/cancel`, keep/refund) and lives in the charge's
  `moneyLedger` / `moneySummary` (CORE invariant 28). The old `twin-order/admin/cancel` route
  records no amount on the group doc; its legs settle `undecided` through the ledger. Only a
  degrade writes `degrade.refundOwed`/`refundBreakdown`. Compensations:
  `shoofiAdmin/compensations/*`.
- **Cancel money (CORE invariant 28) — the admin side, shoofi-delivery-web#346:**
  - **A support cancel of one twin side leaves it `7`** (CANCELLED_BY_ADMIN), not `5`; the
    customer app's `twin-active-order-header.tsx` `getGroupStatus` checks the degraded pair before
    "any side cancelled" (shoofi-app#96), else the group status would read "ההזמנה בוטלה"
    (that badge is not rendered today — see C1 "Twin tracking card").
  - **One cancel dialog** (`src/components/Modals/CancelMoneyDialog.tsx`, rules in
    `src/utils/cancel-dialog.ts`, calls in `src/apis/admin/money.ts`) for single orders and both
    twin cards: `money/cancel-preview` → scope choice (twin: this side / the other side by name /
    both, or only "remaining"), the server's amount + breakdown + coins/coupons returned, keep or
    refund (asked only when money is at stake — otherwise it sends `decision: "none"`), then
    `money/cancel`. **A 404 from cancel-preview
    (a server without `/api/money`) falls back to the old dialog** (`isMoneyApiMissing`).
  - **MoneyLine** (`src/components/MoneyLine.tsx`, `src/utils/money-summary.ts`) renders
    `order.moneySummary` on every order card / twin card / live-ops row; a twin leg shows its
    GROUP's line ("חלק מתשלום משולב"). No `moneySummary` → the legacy `charge-state.ts` badge.
  - **"חייבים ללקוח"** (`src/views/admin/money/MoneyOwed.tsx`, `/admin/money-owed`,
    `src/utils/money-owed.ts`): the owed queue (`money/owed`), record a portal refund
    (`money/record-refund`), resolve an in-doubt HYP refund (`money/resolve-unknown`). Finance =
    `MONEY_FINANCE_ROLES = ["master", "accountant"]` (`menu-access.ts`) — a NEW grant to
    `accountant` (Sari, 2026-11-06). **"החלף קופון להחזר"** (`MoneyFinanceModals.tsx`
    `ChangeDecisionModal` → `money/change-decision {to: "refund"}`) on a cancelled order / twin
    card with a keep coupon, finance + master only.
  - **Status dropdown** (`src/utils/cancel-money.ts` `statusChoicesFor` /
    `statusChangeNeedsCancelDialog`): an order with money at stake no longer offers the
    cancel/reject statuses there (they would be stamped `undecided` with nobody asked) — cancels go
    through "בטל הזמנה" and its dialog; "בטל הזמנה" is hidden on status 5.
    It offers no `10`/`11` (labels `ORDER_STATUS_HEBREW_SHORT` in `useOrderActions.tsx`:
    6/1/2/3/7/13/5), and no other admin screen sends them. An admin token (`roles`) is still
    exempt from the server's "handed over only from ready" guard (CORE invariant 2). So if
    `10`/`11` is ever added to the dropdown, support can correct an order from any status. Doing
    that on a cancelled order is still an un-cancel, and it reverses none of the cancel's side
    effects.
  - **Undo guard** (`src/utils/twin-cancel.ts` `undoDegradeBlock`) mirrors the server's
    `undoDegradeBlockReason` and also reads `group.moneySummary` (a coupon, a refund or a refund in
    doubt since the degrade hides undo).
  - Monitoring: `admin/order-monitoring/summary` carries `moneySummary` (+ `orderObjectId`,
    `appName`) and `twin.group.moneySummary`; `analytics/deliveries` `storeOrder` carries
    `moneySummary`.
- **Twin admin auth**: every `twin-order/admin/*` action takes `TWIN_ADMIN_ROLES` (every
  dashboard seat but `accountant`; support works on `viewer`), `group/:id/full` and
  `GET admin/twin-order-config` any dashboard seat, `POST admin/twin-order-config` admin (+ master).
- **Cancel money UI (shoofi-delivery-web#346)**: `src/utils/cancel-money.ts` — the status
  dropdown hides the cancel/reject statuses on an order with money at stake (they would be
  stamped `undecided` with nobody asked); those cancels go through "בטל הזמנה", which asks keep
  or refund; "בטל הזמנה" is hidden on status 5. `src/utils/twin-cancel.ts` — `undoDegradeBlock`
  mirrors the server's `undoDegradeBlockReason` (hides undo with `UNDO_BLOCK_TEXT`), and the
  twin cancel/degrade confirms no longer promise an automatic refund or coupon.
  `src/utils/charge-state.ts` — an `undecided` cancel (and a `cancel_no_decision` flag) gets
  its own badge; an undecided cancelled twin leg names no per-leg amount.
- **Twin admin**: full lifecycle control (degrade / undo / cancel / assign single|split)
  + the twin-order-config screen (`degradeAutoRefund`, timeouts, enable switch).
- **Coupon money on the admin order screens** (`src/utils/order-coupon-shares.ts`):
  - The single order card (`CardOrder`) and the twin card's price list print each leg's
    `appliedCoupon.discountAmount` (₪ actually off), never `coupon.value` / `maxDiscount`. A twin
    leg with `appliedCoupon: null` prints no coupon.
  - The twin side tile's «יועבר למסעדה» on a CARD leg is `cardStorePayout`: items − the store's
    own coupon share − coins. The share is the `full_discount` breakdown's `storeItemsAmount`, or
    a percent split's shekel share (`percentSplitOrderStoreShare`, the same port as the partner
    app's — C3 Money). Any other coupon keeps the tile's old rule, nothing taken back.
  - The driver payments screen (`DriverPayments`) counts the COURIER's part of a coupon through
    `couponDriverPortion`. A delivery coupon counts in full, a `full_discount` its
    `breakdown.deliveryAmount`, an items coupon (`order_items`) nothing. That last case printed the
    whole items discount as the courier's before.
  - `AppliedCoupons` (`order/admin/coupon-orders`) prints the `appliedCoupon.storeDiscount`
    the server resolves in shekels. Its amount cells are `dir="ltr"` + `text-right`, so the ₪
    reads in order and still sits on the right edge. Proof:
    `tests/e2e/coupons/applied-coupons-pct.spec.ts`.
- **State**: not centralized — component-local `useState`; MobX only for store open/close.
- **Key files**: `src/apis/admin/order/*`, `src/views/admin/orders.tsx`,
  `src/components/Cards/{CardOrder,CardTwinOrder}.tsx`,
  `src/components/Cards/order-actions/{useOrderActions,OrderActionsMenu}.tsx` — the per-order
  "⋯" actions (cancel + money decision, compensation, HYP re-charge, status update incl.
  approve-on-behalf with ready minutes, amend, master-only impersonation): handlers, gates and
  modals. Extracted from `CardOrder` so every admin screen runs the same actions — add an
  action there, not in a card,
  `src/views/admin/live-ops/` — the live-ops board (`/admin/live-ops`, feature-flagged):
  fraud review (`13`) and pending store approval (`6`, NOT `14` — that is an accepted future
  order) beside the delivery tasks; approve/reject/approve-on-behalf are sent after a 5 s
  undo window with the order card's payloads. Delivery rows show the STORE order's status
  from `storeOrder.status` (the `analytics/deliveries` join), labelled with
  `ORDER_STATUS_TEXT_HEBREW`; a "⚡ תאום" pill on both sides of a twin pair (orders:
  `twinGroup.{groupId,role,peerOrderId,pickupSequence}`; deliveries: `twinGroupId`,
  `twinPickupSequence`, `twinPeer.orderId`; none once degraded) opens the unchanged
  `TwinOrderCard` in an overlay, seeded with the whole order.
  **"מה מתקרב"** (`live-ops/components/Upcoming.tsx`, rules in `logic/upcoming.ts`) puts on
  the board the two kinds of order nothing else surfaces:
  - **future orders**: `isFutureOrder`, not in a terminal status, `orderDate` from today
    through 3 days, grouped by Israel day. Status `6` is awaiting the store. Status `14` is
    accepted, with prep at `startPreparingAt`; it becomes "prep due" once that has passed;
  - **school orders**: `isSchoolProject`; created as `1` with `isViewd:true`, so they skip
    every approval queue and the reminder / overdue / stuck crons. They are grouped by
    service day, then store → school → class.
  One cross-store read feeds it, `GET /api/admin/live-ops/upcoming` (shoofi-server
  `routes/admin/live-ops.js`, `services/live-ops/`, `docs/live-ops-upcoming.md`; any dashboard
  role; read-only over orders). Two server-stored ticks per store and service day,
  "store confirmed" and "courier dispatched", are written to `shoofi.liveOpsChecks` with who
  and when (`PUT …/school-checks`). School couriers are dispatched by hand, so the courier
  tick is a person's word. Thresholds are in `shoofi.liveOpsSettings` (`PUT …/settings`,
  master / admin / manager): school deadline 10:00 and T-90/45/30 before ready-by.
  ⚠️ **School service day is INFERRED**: `orderDate` when it is a later Israel day than
  `created`, else the day after `created`. `orderDate` on a school order comes from the
  client body and its meaning is unverified in production. Check with
  `db.orders.find({isSchoolProject:true}).sort({created:-1}).limit(20)`.
  `src/components/OrderMonitoring/OrderFlowDashboard.tsx`,
  `src/views/admin/settings/DeliverySettings.tsx`, `src/views/admin/fraud/FraudReview.tsx`.
- **The delivery address on admin surfaces** (§5 `orders.order.address`): `CardOrder`'s location
  modal ("⋯" → "הצג מיקום על המפה") renders `src/components/Cards/OrderAddressLines.tsx` — «שם
  הכתובת» (`order.order.address.name`; until 2026-11-10 it read a top-level `order.address.name`
  that never exists, so it never showed), «כתובת מלאה», then קומה / דירה / כניסה and «סימן דרך
  לשליח» (`notes`). The card's "פרטי משלוח" block shows «סימן דרך לשליח» beside the editable
  «הערות לשליח». The delivery board (`src/views/admin/analytics/DeliveryListAnalytics.tsx`) puts
  it on its own labelled line («סימן דרך:») in the «הערות לשליח» cell. One reader for all of them:
  `src/utils/order-address-details.ts` (trims, drops empty values, prefers the live order and
  falls back to the `bookDelivery.order` snapshot). Nothing renders for an empty value.
  ⚠️ The board reads it off `POST /api/analytics/deliveries`, whose `bookDelivery` projection
  (`routes/analytics.js`) is a whitelist: the line stays empty unless it lists
  `'order.order.address.notes'` — listed field by field with `floorNumber` / `apartmentNumber` /
  `entrance` since shoofi-server `feat/address-note-apartment-entrance` (2026-11-10), pinned by
  `test/integration/delivery-comment-to-courier-projection.js`; never the whole address. `CardOrder`
  is unaffected: `order/admin/all-orders` and `analytics/order/:id` return the whole order, and
  `delivery/order/:id` the whole booking (credentials redacted).
- **⚠️ Cross-repo consistency flags (candidate bugs — human verdict):**
  1. **Status-enum divergence** — admin-web `src/consts/shared.ts` uses
     `FUTURE_ORDER_PENDING:"16"` and `PENDING_START_PREPARING:"14"`, but the server &
     partner use `14`=FUTURE_ORDER_PENDING / `15`=RAMADAN. A wrong constant here mislabels
     or mis-transitions future orders. **Verify before trusting admin-side future-order logic.**
  2. **`admin/order/delete/{id}`** is called with **plain axios (no auth interceptor)** —
     confirm this is intended.

- **Customer note to the store** (CORE invariant 25), branch `feat/admin-customer-note-to-store`
  (built, not on `main` as of 2026-11-10):
  - **Reader:** `src/components/Cards/OrderStoreNote.tsx` reads `order.order.commentToStore`.
    `getCommentToStore` shows it only when it is a non-blank string, trimmed.
  - **Where it shows:** `CardOrder` renders it read-only right under the items, above
    «פרטי בית העסק», labelled «הערת הלקוח למסעדה», for any receipt method. Through that card it
    also reaches `/admin/orders`, `OrderDetailModal` (so the analytics screens), the live-ops
    order-details overlay and the twin card's per-side items.
  - **Where it does not show, on purpose:** the live-ops board rows/cards and
    `DeliveryListAnalytics`. Those are courier-dispatch views.
  - **No edit path and no `bookDelivery` mirror.** It is not «הערות לשליח» (`commentToCourier`),
    which is delivery-only and editable through `POST /api/order/comment-to-courier`.

- **Customer note to the courier in the driver popup** (partner `feat/driver-notes-visible`,
  2026-11-20). The «تفاصيل السائق» popup (`components/dialogs/driver-details.v3.tsx`, and the v1
  `driver-details.tsx` behind `ORDER_DIALOGS_V3`) shows `order.order.commentToCourier` under the
  phone, labelled «ملاحظات الزبون للمندوب» / «הערות הלקוח לשליח», in the v3 note colours, whether
  or not a courier is assigned yet. Only the v3 orders list (`screens/admin/order/list/index.v3.tsx`)
  passes it (`courierNote={getCourierNote(selectedOrderForDriverDetails)}`); the v1/v2/school lists
  and the delivery-only lists do not. Reader: `helpers/order-courier-note.ts` `getCourierNote`,
  which reuses `normalizeCustomerNote` (strings only, ≤ 200). Read-only: the store cannot edit it;
  support edits it through `POST /api/order/comment-to-courier`.

- **Combo lines on the admin order card** (CORE invariant 12 "Readers", branch
  `fix/admin-order-combo-picks`, 2026-11-17). Before it, `CardOrder` tested only
  `selectedExtras`, which is `{}` on a combo line, so it printed "תוספות: —" (order 5160-7994).
  - **Helpers:** `src/utils/combo-order-display.ts`, pure: `lineHasChoices`,
    `comboSelectionsOf`, `findMenuProduct`, `resolveComboComponent`, `comboPickName`,
    `comboPickSurcharge`, plus ports of the partner's `sortComboSelections` /
    `comboSlotLabel` (`components/shared/ComboSelectionsDisplay.tsx`) and
    `listComponentSelections` (`helpers/combo-summary.ts`). The admin is Hebrew, so names
    read `nameHE || nameAR`.
  - **Card (`OrderComboPicksWeb` in `CardOrder.tsx`):** under the line's "תוספות:" (mobile and
    desktop share `renderLineChoices`), one row per pick: slot chip, the stored name, `+₪surcharge`
    when > 0 (display snapshot, never charged). It shows without the menu. Before "הצג פרטי תוספות"
    loads the menu (`GET /api/menu`, `app-type: shoofi-admin`: hidden products included, combo
    options carry `option.product` snapshots), the chips read "בחירה n". After it, they read
    "<section> n", and each pick's choices render through the existing `OrderExtrasDisplayWeb`.
    The component's extras come from the menu product first, then the option snapshot. The "—"
    and the "הצג פרטי תוספות" button both use `lineHasChoices`, which counts
    `comboSelections` too. A plain line renders as before.
  - **Amend sheet (`AmendOrderModal.tsx`):** a combo line's picks are listed read-only (name,
    surcharge, a one-line summary of the choices). Amend stays qty/remove for a combo line
    (CORE invariant 12). The sheet's `ExtrasEditor` still renders for the combo's OWN extras
    definition. It renders nothing when that is empty, as on the 5160-7994 box. A combo with
    its own extras would get an editor whose change the server refuses with
    `400 COMBO_EXTRAS_NOT_AMENDABLE`. It is not hidden yet.
  - **Tests:** `src/utils/__tests__/combo-order-display.test.ts`,
    `tests/e2e/orders/order-combo-picks.spec.ts` (fixture: the real 5160-7994 line,
    `tests/e2e/factories/combo-order-data.ts`), run folder `tests/e2e/runs/combo-order-picks/`.

## C5. shoofi-kopa — the store till back-office (web)
Kopa (repo `shoofi-kopa`) is the store's back-office web app. It calls the server like the
partner app: a partner token, `app-type: shoofi-partner`, the store in `app-name`. Its order
reads are three new read-only routes in shoofi-server `routes/kopa/orders.js` (logic in
`services/kopa/orders.js`, tests `test/integration/kopa/orders.js`), built on
`feat/kopa-phase1` (2026-11-11, not on `main` yet). Rules: CORE invariant 29.

- **Gate (all three):** `KOPA_REPORTS` (`services/kopa/access.js`) = `auth.required` +
  `requireStoreMembership()` + `requireStoreRole("reports", "all")` (an owner holding `all` without
  `reports` passes; 38 of 406 prod docs, 2026-11-11). The store is
  `req.storeMembership.appName`, never the raw header. No token → 401; a customer token → 403;
  a member of another store → 403; a non-`isAdmin` doc or one whose `roles` has neither `reports` nor `all` →
  403 `Insufficient role`. `storeUserHasRole` does not treat `all` as a superset, so
  `KOPA_REPORTS` lists `all` explicitly. The store-analytics routes do not, and those 38 owners
  still get 403 there. (Corrected 2026-11-11: this line used to say they get 403 here too.)
- **`POST /api/kopa/orders`** — body `{ from, to, page?, limit?, receiptMethod?, paymentMethod?,
  status?, productId? }`. `from`/`to` are real `YYYY-MM-DD` days, `from ≤ to`, at most 93 days
  (both ends counted), else 400. `limit` defaults to 50 and is clamped to 200. `status` is a
  status string, a bucket (`completed` | `cancelled` | `inProgress`) or an array of them, and
  must be in the listed set. The filters must be plain strings: an object is a 400.
  `productId` matches `order.items.item_id` or a combo component
  (`order.items.comboSelections.productId`).
  Response `{ message, from, to, window: {start, end}, orders, totalCount, page, limit, hasMore,
  summary }`. The summary is over the whole filtered range:
  `{ byPayment: { CASH, CREDITCARD, OTHER }, total, cancelled, inProgress: {count} }`.
  Each bucket is `{count, amount}`. Rows are an allowlist: `_id, orderId, status, created,
  orderDate, viewdAt, completedAt, cancelledAt, amount, orderPrice, originalOrderPrice, total,
  shippingPrice, customerDetails{name, phone}, order{items[{item_id, nameAR, nameHE, qty, price,
  selectedExtras, note, comboSelections?}], receipt_method, payment_method, commentToStore},
  appliedCoupon{discountAmount}, usedCoins{amount, shekelValue}, promotions{items, delivery},
  cancelReason, updatedByName, amendments[{at, byName, reason, previousTotal, newTotal, diff}],
  twinGroupId`. It makes two reads. The first is every match, with a 5-field projection
  (summary, count and the sort by the instant of `created`). The second is the page's
  `_id`s only, with `ORDER_PROJECTION`.
- **`GET /api/kopa/cancel-log?from=&to=`** — same range rules. Response `{ message, from, to,
  window, rows, totalCount, truncated }`, newest first, capped at 2000 rows. The rows are:
  - **order** rows: one per order in `CANCELLED_STATUSES` (`4,5,7,8,9`) in the window,
    `price = orderPrice`, `priceBasis: "order_price"`.
  - **item** rows: one per `amendments[].diff` entry with `change: "removed"`, on any listed
    order in the window, `qty = diff.from`.

  Every row carries `{ kind, orderId, _id, name, price, by, at, reason }`, plus `status`,
  `byRole` (`support|store|customer|driver|system`) and `orderCreated` (and `itemId`, `qty`,
  `priceBasis` on items). Where "who" comes from is CORE invariant 29.
- **`GET /api/kopa/stories`** — `shoofi.stories` that are not archived, with `storeAppName`
  = the store OR `link.appName` = the store. Prod 2026-11-11 had 154 stories: 141 with no
  `link` (legacy, `target` only) and 0 whose `link.appName` differs from `storeAppName`. So the
  scope is reliable: it is the owning store. Rows: `_id, storeAppName, isOwnStory, mediaType,
  media{uri}, thumbnail{uri}, durationMs, caption{ar, he}, link, publishedAt, expiresAt,
  isActive, state (draft|inactive|scheduled|expired|live), viewsCount`. Never `approval` (it
  names admins), `marketingItemId` or `cityAreas`. `expired` rows stay: the `stories` TTL index
  that deleted a story a day after `expiresAt` is dropped by `ensureIndexes` (shoofi-server
  fix/stories-no-ttl-delete, 2026-12-11; until it is deployed they still vanish after a day).

### Kopa till: phases 3, 4 and 6 (CORE invariant 30)
These routes write only Kopa collections (`services/kopa/store-data.js` `STORE`), never `orders`,
`products` or `categories`. They are built on `feat/kopa-phase1` (2026-11-11, uncommitted) and
are not yet mounted in `routes/kopa/index.js`. Gates are in `services/kopa/access.js`:
- `KOPA_TILL` is `cashier | all | reports`.
- `KOPA_OWNER` is `all`.
- Both put the store and the acting staff member (`req.storeMembership.me`) on the request.

Who acted is stored as `{ staffId, staffName }`. Errors are
`{ message, code }` (plus `productIds` / `comboIssues` / `orderId` / `tableIds` where named). A
`createIndex` is never awaited (`ensureIndexes`).

#### Kopa phase 3: cancellation reasons (`routes/kopa/reasons.js`)
- `GET /api/kopa/cancel-reasons?appliesTo=item|order&includeInactive=1` (`KOPA_TILL`): returns
  `{ message, reasons }`, active only by default, sorted by `order`. `appliesTo=item` also lists
  `both`.
- `POST` (`KOPA_OWNER`): body `{ nameAR?, nameHE? (one required, ≤ 80), appliesTo = "both",
  returnToStock = false, order = 0 (int 0-10000), active = true }`. Returns 201 `{ message,
  reason }`. At most 200 per store.
- `PATCH /:id` (`KOPA_OWNER`): partial. `DELETE /:id` (`KOPA_OWNER`): soft, `active: false`.
  Both return `{ message, reason }` and 404 on an unknown id.

#### Kopa phase 4: tables (`routes/kopa/tables.js`)
- **Collections.** `kopaTables` holds `{ number (int 1-99999, unique per store), seats,
  sectionId (string | null), visible, layout: { x, y, w, h, shape: square|circle|rect, rotation } }`.
  `kopaTableSections` holds sections `{ nameAR, nameHE, order }` and ONE layout doc
  `{ _id: "floorLayout", walls: [{ x1, y1, x2, y2 }], canvas: { orientation:
  landscape|portrait } }`. Every section query excludes the layout doc.
- `GET /api/kopa/tables` (`KOPA_TILL`): returns `{ message, tables, sections, layout: { walls,
  canvas, updatedAt } }`. Every table is listed, hidden ones too. Each carries `status:
  "free" | "occupied"` and `occupiedBy: { orderId, number, total, balance, createdAt } | null`
  (an OPEN till order on it).
- `POST /api/kopa/tables`, `PATCH` / `DELETE /api/kopa/tables/:id` (`KOPA_OWNER`).
  - A duplicate number is 409 `TABLE_NUMBER_TAKEN`.
  - PATCH merges a partial `layout` over the stored one.
  - Hiding or deleting a table with an open order is 409 `TABLE_OCCUPIED`.
  - Delete is a hard delete. A till order keeps its own `tableNumber`.
- `PUT /api/kopa/tables/layout` (`KOPA_OWNER`): body `{ tables: [{ id, layout }], walls,
  canvas: { orientation } }`.
  - Validation is all-or-nothing: an unknown id is 400 with `tableIds`, and nothing is written.
  - The positions are bulk-written, and the walls and canvas are upserted onto `floorLayout`.
  - Returns the GET shape.
- `GET` / `POST /api/kopa/table-sections`, `PATCH` / `DELETE /api/kopa/table-sections/:id`
  (read `KOPA_TILL`, write `KOPA_OWNER`). Deleting a section a table uses is 409
  `SECTION_IN_USE`.

#### Kopa phase 4: till orders (`routes/kopa/till-orders.js`, all `KOPA_TILL`)
- **Document (`kopaTillOrders`).**
  - Header fields: `{ number (nextSeq "tillOrder", gapless), status: open|paid|cancelled,
    receiptMethod: TABLE|TAKEAWAY|DELIVERY, tableId, tableNumber, customer: { name, phone,
    profileId? } | null, staffId, staffName, waiterId, waiterName, isStaffMeal`.
  - Lines and money: `items, subtotal, total, amountDue, payments, paidAmount, balance, unpaid,
    unpaidAt, cancel, createdAt, updatedAt, closedAt, rev }`.
  - Phase 4d adds `discount?`, `discountLog?`, `tip?`, `refunds?` and `refundedAmount?`, and
    `refundedQty` / `refunded` on a line. They are written by `services/kopa/till-money.js`;
    shapes and rules are in payments reference §6b.
  - A line is `{ lineId, productId | null, nameAR, nameHE, qty (1-999), unitPrice, lineTotal,
    selectedExtras, comboSelections?, note, kitchenIds, status: new|preparing|ready|served|cancelled,
    statusTimes, addedAt, addedBy, cancel? }`.
  - A payment is `{ paymentId, method, amount, tendered?, change?, clientPaymentId?, sessionId,
    staffId, staffName, at }`. `sessionId` is the till session (shift) it was taken in.
- `POST /api/kopa/till/orders`: body `{ receiptMethod, tableId?, customer?, waiterId?,
  isStaffMeal?, items? }`. Returns 201 `{ message, order }`.
  - TAKEAWAY and DELIVERY need `customer.name` + `phone`.
  - TABLE needs a visible table with no open order. Otherwise 409 `TABLE_OCCUPIED` with
    `orderId`.
  - `waiterId` must be a `storeUsers` doc of this store.
  - An item is `{ productId, qty, selectedExtras, comboSelections?, note }` or
    `{ productId: null, nameAR, nameHE?, price, qty, note }`.
- `GET /api/kopa/till/orders?status=&from=&to=&tableId=&unpaid=1&limit=` returns `{ message,
  orders, totalCount }`, newest first.
  - `from` / `to` are a `YYYY-MM-DD` Israel day or an ISO time, on `createdAt`, ≤ 93 days.
  - `limit` defaults to 100, max 500.
- `GET /api/kopa/till/orders/:id` returns `{ message, order }`, or 404.
- `POST /:id/items` takes `{ items }`. `PATCH /:id/items/:lineId` takes `{ qty?, note? }` and
  works only while the line is `new`, else 409 `LINE_NOT_EDITABLE`.
  `POST /:id/items/:lineId/cancel` takes `{ reasonId }` (an item reason). Each returns
  `{ message, order }`.
- `POST /:id/cancel` takes `{ reasonId }` (an order reason). It is 409 `PAYMENT_RECORDED` once
  any payment exists.
- `POST /:id/move` takes `{ tableId }`. It works on TABLE orders only, to a free visible
  table.
- `POST /:id/payments` takes `{ method, amount, tendered?, clientPaymentId? }`.
  - It returns 201 `{ message, order, payment, replay: false }`.
  - A repeated `clientPaymentId` returns 200 with the original payment and `replay: true`.
    This holds after the order is paid too. The same id with another method or amount is
    409 `CLIENT_PAYMENT_ID_REUSED`.
  - The order is paid when the payments reach `amountDue` (total + tip).

  Refusals:
  - 409 `OVERPAY` (amount > balance, tip included);
  - 400 `TENDERED_TOO_LOW`;
  - 409 `ALREADY_UNPAID`;
  - 409 `CONFLICT` (another device wrote first);
  - 409 `ORDER_NOT_OPEN`;
  - 409 `NO_OPEN_SESSION` ("Start the shift before taking money"). A money method (all but
    UNPAID) needs an open till session. This is checked after the order's own refusals; a replay
    needs no session (shoofi-server@feat/kopa-phase5 407a0533; accountant reference §12).

  `amount: 0` closes a zero-balance order that has live lines (a staff meal).

#### Kopa phase 4: kitchen screen (`routes/kopa/kds.js`, `KOPA_TILL`)
- `GET /api/kopa/kds?kitchenId=&receiptMethod=` returns `{ message, tickets: [{ orderId,
  number, receiptMethod, tableId, tableNumber, customerName, isStaffMeal, createdAt,
  waitingSince, lines: [{ lineId, productId, nameAR, nameHE, qty, selectedExtras,
  comboSelections, note, kitchenIds, status, statusTimes, addedAt }] }], lineCount }`.
  - Only lines of open orders that are not served or cancelled are shown.
  - Tickets are sorted oldest waiting line first. No prices or payments are returned.
  - `kitchenId` is matched lowercased. A line with no kitchen shows only with no `kitchenId`
    (or `all`).
- `PATCH /api/kopa/kds/:orderId/lines/:lineId` takes `{ status: preparing|ready|served }`. It
  moves forward only, else 409 `NOT_FORWARD`. Returns `{ message, orderId, line }`.

#### Kopa phase 6: store settings (`routes/kopa/settings.js`, `KOPA_OWNER`)
- `GET /api/kopa/settings` returns `{ message, settings: { wifi: { ssid, password }, guestWifi,
  gateway, externalIp, receipts: { enabled }, updatedAt, updatedBy } }`, with defaults when
  nothing has been saved.
- `PUT /api/kopa/settings` is a partial update of `{ wifi?, guestWifi?, gateway?, externalIp? }`.
  - SSID ≤ 32 characters, password ≤ 63.
  - `gateway` / `externalIp` take an IPv4 or IPv6 address, or `""`.
  - Unknown keys are 400 `UNKNOWN_FIELD`.
  - A `receipts` value other than the stored one is 400 `RECEIPTS_LOCKED`.

### Kopa QR table orders (CORE invariant 31)
`POST /api/kopa/public/table-orders/:store` is PUBLIC (no token); the table code `k` is the proof.
- **Body:** `{ k, items: [{ productId (24 hex), qty 1..20, choices?: [{ extraId, optionId }] }] (1..30),
  name? ≤ 40, note? ≤ 200, coords: { lat, lng, accuracy }, idempotencyKey 8..64 [A-Za-z0-9_-], lang?: "ar"|"he" }`.
- **Reply:** `200 { message: "ok", order: { orderId, total, table: "<label>", items: [{ productId, nameAR, nameHE, qty, unitPrice, lineTotal }] } }`.
  A refusal is `{ message, code, data? }` with `no-store`.
- **Codes, in check order:**
  1. 400 `INVALID_BODY`.
  2. 404 `STORE_NOT_FOUND`: not in `shoofi.stores` (looked up before any store DB is opened),
     or the Kopa switch `shoofi.kopaStores` is off.
  3. 403 `TABLE_ORDERING_OFF`: the QR menu is not `enabled`, or `tableOrdering` is off.
  4. 403 `INVALID_TABLE`.
  5. The idempotency key:
     - a known key returns the same order (200);
     - 409 `IDEMPOTENCY_KEY_REUSED` when the key belongs to another table;
     - 409 `ORDER_IN_PROGRESS` while the first attempt (under 30 s) is still inserting.
  6. 409 `STORE_CLOSED` `{ reason: closed|busy|notice }`, by the app cart's rule.
  7. 400 `LOCATION_REQUIRED` `{ reason: missing|inaccurate }` (`inaccurate` = accuracy over 200 m).
  8. 409 `TABLE_ORDERING_UNAVAILABLE`: the store has no pin.
  9. 403 `TOO_FAR`: more than 150 m away.
  10. 429 `RATE_LIMITED` + `Retry-After`: 20 per IP per hour, then 6 per table per 10 min,
      counted on every attempt that gets this far.
  11. 409 `ITEM_UNAVAILABLE` `{ productIds }`.
- **Idempotency:** `kopaQrOrderKeys` (store DB) holds `{ _id: key, orderObjectId, tableId, createdAt, purgeAt }`
  (TTL 24 h). It is claimed with a `$setOnInsert` upsert before the insert.
- **Partner side:** shoofi-partner#68 shows "Table N · QR" from `order.table.label`. Its amend
  dialog will meet the new `blockedReason` `KOPA_QR_ORDER_NOT_AMENDABLE`.
- **Client:** shoofi-kopa#12.

## Cross-repo invariants (the whole-domain view)
- **Status source of truth = server** (store `orders.status`). Clients each keep their
  own `ORDER_STATUS` copy in `consts/shared.ts` — they must stay in sync with
  `shoofi-server/consts/consts.js`. The **admin-web copy has already drifted** (above).
  A change to statuses is a **multi-repo PR** touching every client's constants.
- **Driver app speaks `DELIVERY_STATUS`** (bookDelivery), everyone else speaks
  `ORDER_STATUS`; nothing bridges them — delivery progress lives only on `bookDelivery`.
  Don't cross the wires.
- **ACCEPT is `order/update/viewd`** (partner + admin); generic transitions are `order/update`.
- Every client sends `app-name` (tenant) + its own `app-type`; the server branches on `app-type`.

## 11. Definition of done
Inherit `_shared-guardrails.md` §7 fully. For orders specifically:
- Prefer the `investigate-order` skill for read/diagnosis tasks.
- Any change near a transition: state which statuses can reach/leave the code path,
  and confirm you did not weaken a §2 guard.
- Never claim smoke passed without infra. Report what you verified, and every
  guardrail boundary where you stopped and proposed rather than edited.
