# Ad Packages — CORE (always read)

> **Status (2026-12-13): planned, not built.** No package, slot or capacity code exists. Today a
> package is a contract one-time charge typed by hand (type «קמפיין») plus marketing items made in
> the hub. Everything below marked *planned* is the agreed design; everything marked *exists* is
> verified in code (see `assert/ad-packages.assert.json`).
>
> Design pages (owner-private claude.ai artifacts): plan
> https://claude.ai/artifact/P1Kvgxd7z1XtZXVS7HoQFE · interactive prototype of the «חבילות» tab
> https://claude.ai/artifact/XUUSGkZNTNKc7usY1eCoHM · capacity simulator
> https://claude.ai/artifact/8oVAaNgtzSynxnLeAEmQWt · current vs suggested packages (Hebrew)
> https://claude.ai/artifact/B5NuHAT1cFYryswnphvnUV

## 1. Owner decisions — do not re-litigate

| # | Decision | Date |
|---|---|---|
| 1 | Inventory is sold **per region** (`delivery-company.city-areas`), not per zone or town. | 2026-12-12 |
| 2 | **2 paid home banners per region** at the same time: slot 1 (first in the carousel) and slot 2. Shoofi's own banners run beside them, up to 4 in the carousel. | 2026-12-12 |
| 3 | Capacity limits come from research best practice, not from today's usage (§4). They are admin settings per region. | 2026-12-12 |
| 4 | After a sale, publishing runs through the existing creator «צור»: one creation run per package, draft → approve, scheduled publishing. **Materials come from the store's existing assets** (logo, cover, menu photos); the materials request and the store's OK are hidden for now. | 2026-12-13 |
| 5 | The packages agents sit **under the CMO**: this code owner and `shoofi-operators:packages-manager` are on the marketing board's team. | 2026-12-13 |

**Still open (the owner decides; do not pick for them):** current price list vs the suggested one
(reference §3); the lunch/evening split; payment up front vs settlement deduction; the price of
instalments; the no-banner «בוסט» package; a management fee on paid social.

## 2. Invariants (hold them from the first line of code)

1. **One slot, one sale.** A booking doc per region × channel × slot × half × week with a unique
   index. A held booking carries `heldUntil` (48 h) and is released when it passes unpaid.
2. **Every channel is checked, not only the banner.** A sale fits only if, for every week of it:
   the banner slot is free, paid stories < limit, IG story days < limit, feed posts < limit (in
   weeks that carry a post), and enough customer groups have package pushes < limit.
3. **A sale copies its package.** Price, weeks and contents are snapshotted on the sale; a later
   price-list change never touches a sold package.
4. **Charge rows: one per payment, start and until in the same month.** `isPaymentActiveInRange`
   (routes/payments/admin-reports.js) bills a row's full amount in every period its dates touch,
   and `installmentOf` (services/payments/installments.js) labels it "(n מ- m)". ₪4,000 typed over
   3 months bills ₪12,000. Instalments: only on the 3-month package, at most one payment per month
   of service, only for a store with a positive balance. The accountant domain writes the row.
5. **Cancel:** before the start = full refund, every slot freed, unbilled rows removed. After the
   start = no refund; remaining instalments stay due.
6. **A region is sold only while it has active delivery** (at least one `isActive === true`
   route). Taibe/Qalansawe/Tira has none today (2026-12-12).
7. **Nothing publishes without approval.** The production plan creates dated drafts; the hub's
   approval gate (`approval.status: draft|published`) is the only way to publish.
8. **Results count only the promoted store's orders.** Today's marketing attribution does not
   (an order at any store is credited to a banner) — fix or filter before showing a store a report.
9. **A store package is not a coupon or a deal.** Never create or change a coupon from here.

## 3. What exists today that you build on (verified)

- **Charges:** store DB `store.accounting.contract.onetimePayments[]` rows `{id,type,name,amount,
  startDate,untilDate}`, written by the admin contract screen (whole-doc save). Type «קמפיין» maps
  to `campaign` in `services/financial-overview/contract-charges.js` (`CATEGORY_BY_LABEL`). Stored
  gross (VAT included); a line on the monthly HYP 305 invoice. No store card charge, no prepayment,
  no per-line credit note.
- **Banners:** `shoofi.ads` with `cityAreas` (region targeting) and dates; `GET /ads/valid` in
  `routes/ads.js` resolves the customer's point to regions. No cap, no slots; carousel order is the
  manual `order` field. The «4 = full» rule is only a web calendar hint.
- **Stories:** `paidFirst` puts a store's story group first (`routes/stories.js`,
  `services/marketing/story-bar-order.js`); the creator writes `false`.
- **Pushes:** `customer-campaigns`, one `cityAreaId` per campaign, scheduled one-offs. The
  per-customer cap `marketingPushCap` exists (`services/customer-campaigns/marketing-push-policy.js`)
  and is **off** in prod. No customer groups.
- **Creator «צור»:** `services/marketing/creation-sets.js` makes one «קידום» with one draft per
  place; a banner without an end date gets `BANNER_DEFAULT_DAYS` (14).
- **Cost:** HQ «עלויות יצירה» prices every creation from `aiUsage`; rows carry the store, not a
  package.

## 4. Facts that size the product (prod, read-only, 2026-12-12)

- Regions: «אזור כפר קאסם» ~10,300 customers, ~115 stores; «אזור טייבה וקלנסווה וטירה» ~4,500
  customers, delivery off. ~4,300 customers have no region.
- So at most **2 banner packages at once** today (4 with the lunch/evening split).
- Lunch (07–16, business day) = 25.5% of orders, 28.5% of banner views, 30% of taps; Friday lunch
  12.8%. Splitting a slot earns only ~7–12% more; its value is serving more stores at once.
- Only 4 package charges ever (₪2,500); 2 of the 4 stores had a negative balance, so the
  deduction collected nothing.
- Capacity limits (planned defaults): 2 paid banners per region; ≤3 marketing pushes per customer
  a week (1 Shoofi + 2 packages), ≤1 a day; region split into 3 customer groups; ≤3 paid in-app
  stories at once; ≤4 paid feed posts a week (whole account); ≤3 paid IG stories a day.

## 5. Known gaps (planned work, in order)
1. Catalog, sale, booking and capacity records + the «חבילות» admin tab (reference §5).
2. `packageId` on «קידום», creation sets, channel docs and `aiUsage` rows.
3. Several dated pushes from one package, each to a customer group (groups do not exist).
4. Creator places that take the package's dates and slot; re-running «צור» for one place (swap).
5. Carousel order set from the slot; optional start/end hours on banners (lunch/evening).
6. Results scoped to the promoted store; the end report to the partner inbox.
