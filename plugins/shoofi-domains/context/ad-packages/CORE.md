# Ad Packages — CORE (always read)

> **Status (2026-12-18): merged 2026-12-15** — shoofi-server #843 (slice A: catalog + builder, capacity,
> fit/booking, sales held → paid → cancelled, stop, move, the production timeline with per-store push times, the
> expire-held cron), #844 (slice B: the HQ packages morning report), #845 (slice D: the package runs itself —
> `services/ad-packages/run.js`, `results.js`; §3 "Running a package"), #846 (slice E, accountant domain:
> the «חבילת פרסום» contract rows, cancel/move/lock, the credit-note number, the balance note, the package day's money —
> §3 "Billing"), #853 (start any day); shoofi-delivery-web#541 (slice C: the marketing hub's «חבילות» tab,
> `/admin/marketing?tab=packages`, `src/views/admin/marketing/hub/packages/`, API `src/apis/admin/ad-packages.ts`, and the
> HQ brief's «חבילות» block `views/admin/hq/HqPackages.tsx`). Code: `routes/ad-packages.js`, `services/ad-packages/*`,
> `docs/ad-packages.md`. **«צור» run (2026-12-18, shoofi-server#883):** the paid banner
> and story pictures are drawn by the creator (a cover fallback is marked and held from «אשר הכול»; `docs/ad-packages.md`
> "Pictures from the creator"). **Not built yet:** the partner page, and read-only package rows on the admin contract screen. Deploy: check, don't assume. Everything marked *exists* is verified in code (see
> `assert/ad-packages.assert.json`).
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
| 6 | **Package builder:** packages are built from parts (weeks, banner + swaps, pushes a week, in-app story weeks, IG story sets a week, feed posts in total, «مقترح لك», «شوفي جديد», instalments) with a price per slot, saved to the catalog and sold again. A one-store custom sale exists too.  | 2026-12-14 |
| 7 | **Stopping a live package:** whoever stops it picks **who asked** (the store / Shoofi) from a dropdown, plus a reason and a note. **A stop never touches the money** (owner, 2026-12-15): no credit is computed, the charge rows stay, and any refund is handled by hand. No automatic classification. | 2026-12-14 / 2026-12-15 |
| 8 | **No approval rules, for now:** anyone on the team may set any price (catalog, builder or custom) and approve a credit. The list price is kept on the sale for the record. ("no need for rules for now, any one can edit") | 2026-12-14 |
| 9 | **Renewal:** the current store has first refusal until 7 days before its end, then the waiting list. | 2026-12-14 |
| 10 | **How the store pays:** no hard rule. The sale form shows the store's last closed month (red when < 2× the package) before the seller chooses deduction or direct payment. | 2026-12-14 |
| 11 | **The lunch/evening split is dropped from v1.** Half slots, banner hours and results by half are not built. | 2026-12-14 |
| 12 | **Package pushes are automatic from phase 1.** **Audience replaced by the owner on 2026-12-30:** a package push goes to EVERY customer whose `cityAreaId` is the sale's region, whether or not deliveries are active; never a third, and customers with no region are not included. (Before: three customer groups, plus no-region customers in «אזור כפר קאסם».) | 2026-12-14 / 2026-12-30 |
| 13 | **"An order from the ad"** = an order at the promoted store within 24 hours after the same customer tapped its banner or story or opened its push; each order counted once. The terms say there is no guarantee of a number of orders. | 2026-12-14 |
| 14 | **Push time per store:** 30 min before the store's own busiest hour, in the half where it gets most orders (lunch 10:00–15:00, evening 16:00–23:00), from its last 90 days, recalculated monthly. < 60 orders in that half → default **18:30**, or **11:30** for a lunch-first store. Never 22:00–09:00; ≤1 package push per customer a day. It is a **suggestion in the production timeline**, not a sale field: every deliverable's day and time is editable (one item, or all pushes at once); a time-only change keeps the approval. (Kafr Qasem 13.09–12.12: 64 of 104 stores get their own time, 40 the default.) | 2026-12-14 |
| 15 | **Package rows have their own type «חבילת פרסום»** on the store contract, so the HYP invoice line (which shows `type` only) does not read like the coupon «קמפיינים» line. `contract-charges.js` maps it to `campaign`. `routes/hyp.js` is unchanged.  The paid-social add-on (extra Meta spend the store chooses) is a **separate «פרסום ממומן» row**; the package row alone covers everything the package promises. | 2026-12-15 |
| 16 | **The money behind a price is master's only** in the admin. Everyone else sees the price and what the store pays in total (including VAT), plus how it pays. VAT, net to Shoofi, the cost estimate, profit, the parts price and discount, and the paid-social budget/fee split are shown to `master` only (`useSeesMoneyBreakdown`, packages/ui.tsx). This is a screen rule, not a server gate. ("show the breakdown of the prices only for master role, the rest should see the final price the store should pay") | 2026-12-15 |
| 17 | **A package starts on any day** and runs whole 7-day weeks from that day (option A of three; the owner did not take "end on Saturday, pro-rated price" or "whole weeks + manual compensation"). A mid-week start holds its banner place one calendar week more. A start before today is refused. | 2026-12-15 |
| 18 | **The pictures' design is varied by the agents, or forced on the sale** (`sale.design`: auto | shoofi | instagram | general; `designs.js`). Auto = per picture the store's best SOURCE that was not just used (`designs.choose` → `services/marketing/creative/style-sources.js`, owner 2027-01-02: every source — a reference picture, Instagram, the dishes, the cover, Shoofi — has a score, minus the cost of repeating it; the decision goes to the creator with the set; `designs.pick`, the least-used family, only when the sources cannot be read): Shoofi's design (composed from the menu, free), the store's scanned Instagram design (when it has one) and the general look from the dishes (both drawn). A drawing that fails or runs late becomes Shoofi's design. ("let the agents decide, by what we already published … and let me pick one on purpose") | 2026-12-20 |

**Still open (the owner decides; do not pick for them):** current price list vs the suggested one
(reference §3); the price of instalments; the no-banner «בוסט» package; a management fee on paid
social. The full
list of real-life cases (stop, pause, take-down, make-goods, money back) is in the plan page's
"Real-life cases" section (2026-12-14); its "must" rows are the launch checklist.

## 2. Invariants (hold them from the first line of code)

1. **One slot, one sale.** An `ad-slots` doc per unit of capacity per week, whose **`_id` is the
   place** (`${region}|banner|${slot}|${week}`, `…|story|${i}|…`, `…|push|${group}.${i}|…`,
   `all|ig|${i}|…`, `all|post|${i}|…`) — Mongo's `_id` uniqueness stops a double sale from the
   first insert, with no index build to wait for (built: `services/ad-packages/bookings.js`; a
   race → 409 `TAKEN`, nothing left behind). A held sale keeps its places 48 h (`HOLD_MS`);
   `utils/crons/ad-packages-cron.js` frees expired holds every 10 min.
2. **Every channel is checked, not only the banner.** A sale fits only if, for every week of it:
   the banner slot is free, paid stories < limit, IG story days < limit, feed posts < limit (in
   weeks that carry a post), and the region has enough free package-push places (`groups` × `pushPerGroup` = 6 a week; the
   groups only number the places, they are not an audience).
   **Capacity is counted in calendar weeks (Sunday); a sale runs in package weeks** from its start
   day (decision 17: `startWeek` + `startDay`, missing = Sunday). A mid-week sale books its banner
   and paid story in every calendar week its days touch (`weeks.spanWeeks` = weeks + 1), and each
   push / IG set / feed post in the calendar week it lands on (`schedule.js`, read by both the
   bookings and the timeline — never compute those days in one place only). Those units carry
   `k`, their package week. Phase, end, results and the billing month come from the real dates
   (`startDateOf` / `endDateOf`), never from `startWeek` alone: a sale starting Friday 1.1 is
   billed in January though its first calendar week is December's.
3. **A sale copies its package.** Price, weeks and contents are snapshotted on the sale; a later
   price-list change never touches a sold package.
4. **Charge rows: one per payment, dated in the month the service runs.** `isPaymentActiveInRange`
   (routes/payments/admin-reports.js) bills a row's full amount in every report whose range its
   dates touch, and `installmentOf` (services/payments/installments.js) labels it "(n מ- m)".
   ₪4,000 typed over 3 months bills ₪12,000. **Built (slice E, `billing.js`):** `markPaid` with
   `method: "deduct"` `$push`es the row(s) with `packageId` + `saleId`, start = until = the 1st of
   the service month as a plain `YYYY-MM-DD` (never the sale month): the start month, or the next
   month of the service when a report already covers it (all covered → 409 `MONTH_REPORTED`, the
   sale stays held). Instalments → one row per month, split in agorot, rounding in the last.
   The «חבילת פרסום» row = the package price, gross — it covers everything the package promises;
   the **paid-social add-on is its own «פרסום ממומן» row** (`pkg-<sale>-<YYYY-MM>-social`, first
   billed month, not split) — decision 15. Written once (the push matches only while no row of the
   sale exists). A package paid directly gets **no** row. **Never a negative or zero row** (see
   §3). **The lock:** a row a `storeReports` report (any status) covers is never changed or
   removed by the packages code. The accountant domain owns the row.
5. **Cancel and stop:** before the start = full refund, every slot freed, unbilled rows removed
   (built). A row a report already covers → cancel refused 409 `ROW_REPORTED` `{credit, months}`,
   or with `acceptCredit` cancelled with that row kept and `cancelCredit` («צריך זיכוי»).
   After the start = «עצור» (decision 7): it runs to the end of the current **package** week
   (`weeks` cut to the package weeks that started, `stopped.endDate`), later items cancelled,
   later places freed (in the shared calendar week by `k`); **the money is untouched** whoever asked — the rows stay, no credit is
   computed, any refund is manual (decision 7). A credit (only a cancel after a report) is never
   a contract row: the accountant issues a manual single-line 330, then records its number
   (`POST …/sales/:id/credit-note`, `creditNote {number, amount, at, by}`). A closed store:
   `billing.storeClosed` moves future-month rows to `billing.debt` (not wired to any path yet).
6. **Every open region is sold** (`city-areas.isActive` not false; `regionSellable`). Delivery routes
   (`areas.isActive`) are never asked about: they are all off every night, which blocked sales and raised
   a false "delivery off" alarm in every morning report (owner, 2026-12-30). Do not bring the check back.
7. **Nothing publishes without approval.** The production plan creates dated drafts; the hub's
   approval gate (`approval.status: draft|published`) is the only way to publish.
8. **Results count only the promoted store's orders**, by the decision-13 rule (24 h after a tap
   or push open, same customer, once). Today's marketing attribution does not (an order at any
   store is credited to a banner) — fix or filter before showing a store a report.
   **The end report** (shoofi-server `services/ad-packages/end-report.js`, owner 2026-12-21: "build the
   report as a draft for approval"): the `report` row's time (day after the last day, 09:00) → the
   packages cron (`draftDue`) drafts a partner-inbox message «رسائل شوفي» to that one store
   (`source: "ad-packages"`, `push: true`, kind `question`: the decision-13 results + «بدكم تجددوا
   الباقة؟» renew / no, 7 days). Row → `draft`, `channel: "partner"`, `channelDocId` = the message,
   `report` = the numbers. Sent ONLY when a person approves (sale page «✓ אשר» → `approveAll` →
   partner-messages `send`, row `published`; or «שלח» in «הודעות לעסקים», `sync` follows). Never
   skipped as late; a cancelled sale gets none (invariant 7 holds).
9. **A store package is not a coupon or a deal.** Never create or change a coupon from here.

## 3. What exists today that you build on (verified)

- **Charges:** store DB `store.accounting.contract.onetimePayments[]` rows `{id,type,name,amount,
  startDate,untilDate}`, written by the admin contract screen (whole-doc save). Type «קמפיין» maps
  to `campaign` in `services/financial-overview/contract-charges.js` (`CATEGORY_BY_LABEL`). Stored
  gross (VAT included); a line on the monthly HYP 305 invoice. No store card charge, no prepayment,
  no per-line credit note.
- **Banners:** `shoofi.ads` with `cityAreas` (region targeting) and dates; `GET /ads/valid` in
  `routes/ads.js` resolves the customer's point to regions and filters **only by dates and
  region**: a banner keeps showing while its store is closed or hidden (stories, by contrast, skip
  `business_visible !== true` stores). No cap, no slots; carousel order is the manual `order`
  field. The «4 = full» rule is only a web calendar hint.
- **Billing traps (accountant check, 2026-12-14):** the HYP invoice line shows only the row's
  `type`, not its name, and leaves out rows with amount ≤ 0 while the invoice total still counts
  them (so a negative row breaks the invoice); a Shoofi→business compensation adds commission on
  the refund; a 330 exists only as a whole-report `cancel-invoice`. The contract screen saves the
  whole `contract` it loaded — **since slice E `POST /api/store/update` keeps the stored package
  rows** (`keepPackageRows`); the screen still shows them editable (follow-up: read-only). A
  closed store's future rows are silently not billed (`settlement-stores.js` skips a store with no
  activity) — `billing.storeClosed` handles it when called.
- **Billing (slice E, merged 2026-12-15 — shoofi-server `services/ad-packages/billing.js`):**
  rows `{ id: "pkg-<saleId>-<YYYY-MM>", type: "חבילת פרסום", name: "<package> · dd.mm–dd.mm"[ · תשלום n
  מתוך m], amount, startDate = untilDate, packageId, saleId }` on `<appName>.store`
  (`findOne({})`, the doc the report reads). Sale fields: `billing { rows, total, writtenAt,
  debt? }`, `cancelCredit`, `creditNote`. Routes: `GET …/stores/:appName/balance` (the last
  CLOSED month's stored `totalForTransfer`, null if none — decision 10's note), `POST
  …/sales/:id/billing` (write missing rows, idempotent), `POST …/sales/:id/credit-note` (admin,
  manager, accountant). Move re-dates the rows (refused if one is locked). The package day's
  `money`: `noRow`, `uncollected` (a row whose month's report has a negative `totalForTransfer`),
  `creditsOwed` (no `creditNote.number`), `debts`. The rows' own type «חבילת פרסום» (and «פרסום ממומן»
  for paid social) is decision 15 — it keeps them apart from the coupon line «קמפיינים»;
  `contract-charges.js` maps both to `campaign` (verified 2026-12-18).
- **Stories:** `paidFirst` puts a store's story group first (`routes/stories.js`,
  `services/marketing/story-bar-order.js`); the creator writes `false`.
- **Pushes:** `customer-campaigns`, one `cityAreaId` per campaign, scheduled one-offs at the time a
  person picks. `buildCityAreaFilter` (`controllers/customerCampaignController.js`) takes one
  region id or `'none'` (customers without a `cityAreaId`), never both — a package push
  uses it with its region (decision 12). The per-customer cap `marketingPushCap`
  (`services/customer-campaigns/marketing-push-policy.js`) counts pushes in a window, has no
  quiet hours, and is **off** in prod. No customer groups.
- **Creator «צור»:** `services/marketing/creation-sets.js` makes one «קידום» with one draft per
  place; a banner without an end date gets `BANNER_DEFAULT_DAYS` (14). A package never saves its
  set (it writes its own drafts): it reads a place with `placePicture(appDb, setId, place)` and
  `saveSet` on a set with `packageId` saves INTO the package (`run.saveFromCreator`, 2026-12-20): a
  draft row's banner / story / Instagram creator story takes the place's current picture in place, a
  row not drafted yet takes it when drafted, an approved / published row is not changed; «שמור ואשר»
  approves the saved rows. Never a second, unstamped draft. The set's design and each Instagram
  picture's follow decision 18 (`designs.js`; `POST /sales/:id/design`).
- **Cost:** HQ «עלויות יצירה» prices every creation from `aiUsage`; rows carry the store, not a
  package. A package's creation set carries `packageId` + `saleId` and each of its
  `marketingGenerations` jobs `packageId` (shoofi-server PR on `feat/ad-packages-creator-run`, not
  merged) — the join to a package goes through them; `aiUsage` rows still do not carry it.

- **Built in slice A (shoofi-server#843, merged 2026-12-15):** `routes/ad-packages.js` (admin/manager +
  master, prefix `/api/admin/ad-packages`); `services/ad-packages/` — `catalog.js` (builder
  validation, `seedBuiltins` = the price sheet), `capacity.js` (`ad-capacity`, region doc + `all`),
  `region.js` (store → regions via `supportedCities` ∩ `city-areas.cityIds`, the creator's rule;
  sellable = the city-area itself is not `isActive: false`), `bookings.js` (fit / earliest / book /
  release), `weeks.js` + `schedule.js` (decision 17: start day, package days), `sales.js` (create, approve, markPaid, cancel, stop, move, expireHeld,
  `listSales`, `capacityForWeeks`), `plan.js` (`planRows`, `buildPlan`, `editDeliverable`,
  `deliverablesDue`), `push-time.js` (decision 14). A store in two regions must name its
  `cityAreaId`. Tests: `test/integration/ad-packages.js`.
- **Built in slice B (shoofi-server#844, merged 2026-12-15):** `services/hq/package-day.js`
  builds `hq-package-days` (`_id` = the Israel day) at 07:40 from `listSales`,
  `capacityForWeeks`, `earliest`, `deliverablesDue` and `regionSellable` — canSell, holdsExpiring,
  sales since yesterday, production, storeHealth, renewals, money (since slice E the money part is
  `billing.moneyPicture`: paid by deduction with no row, uncollected rows, credits owed without a
  credit-note number, debts). The packages manager runs at 07:50 by default; the brief keeps
  `packages`, and its Slack push carries `packagesLine`. Inbox source `packages`
  (`inbox-sources.js` `packageStores`): a live package whose store is hidden, closed past the next
  24 h, or in a delivery-off region is urgent. Routes `GET /api/hq/packages`,
  `POST /api/hq/packages/rebuild` (master). Its numbers are what the packages manager reports —
  a new field the manager should watch belongs there, not in the agent's prompt.

### The package advisor («יועץ חבילות») — live since 2026-12-30
`routes/package-advisor.js` + `services/package-advisor/` (shoofi-server `docs/package-advisor.md`); web
`src/views/admin/package-advisor/`. A Claude chat for every support role that picks a package and makes a store's growth
plan. It writes to this domain in one place only, `open-sale.js` (below):
- The card is built by `agent.js verifyRecommendation` from `catalog.getProduct` + `sales.preview` + `focus.options`.
  **Changing what those return changes the card**; its price / place / dates never come from the model.
- **It can open the package** (admin / manager). The advisor asks for what is missing (start, how the store pays, what to
  promote); the end is always start + the package's weeks. Its card then carries `recommendation.sale` { method, pay,
  price, social }, and a press on the card or a clear yes in the chat opens the card **as stored**: `sales.createSale`
  (held 48 h, no billing row) then `focus.setFocus`. Once per card (`openedCards` on the conversation). Paid, cancel and
  move stay in the packages tab. **A new required field of `createSale` must be added to `agent.js saleTerms`.**
- A card without `sale`: «לפתוח מכירה» opens the normal `NewSaleDialog` (`SalePrefill` has `startDay` and `regionId`), then saves the card's
  focus with `setSaleFocus`. Selling stays admin / manager.
- `new-store` is offered only up to 30 days on Shoofi (`NEW_STORE_DAYS`), in the advisor only: the sale form does not enforce it.
- `GET /store-plan/:token` is public: a plan a seller shared, no revenue or commission on it.
- The choosing rules live in its `prompt.js` and in the packages-manager CORE §2b. Change both.

## 4. Facts that size the product (prod, read-only, 2026-12-12)

- Regions: «אזור כפר קאסם» ~10,300 customers, ~115 stores; «אזור טייבה וקלנסווה וטירה» ~4,500
  customers, delivery off. ~4,300 customers have no region.
- So at most **2 banner packages at once** today (the lunch/evening split that would make it 4 is dropped from v1).
- Lunch (07–16, business day) = 25.5% of orders, 28.5% of banner views, 30% of taps; Friday lunch
  12.8%. Splitting a slot earns only ~7–12% more; its value is serving more stores at once.
- Only 4 package charges ever (₪2,500); 2 of the 4 stores had a negative balance, so the
  deduction collected nothing.
- Capacity limits (planned defaults): 2 paid banners per region; ≤3 marketing pushes per customer
  a week (1 Shoofi + 2 packages), ≤1 a day; 6 package pushes a region a week, each to the whole region; ≤3 paid in-app
  stories at once; ≤4 paid feed posts a week (whole account); ≤3 paid IG stories a day.

- **Running a package (slice D, merged 2026-12-15):** «צור הכול» = `POST /sales/:id/create-all` —
  banner / story / push rows become DRAFTS through the hub's own writers (`channel-writers.js`,
  `createCampaign`), one marketing item per row. Pushes: the store's names, never a price or an
  offer. **Pictures from the creator** (shoofi-server PR on `feat/ad-packages-creator-run`, not
  merged; docs/ad-packages.md "Pictures from the creator"): the first press makes ONE creation set
  for the store (`createSet`, places `banner`, `story`, + `social_story` when the package has
  Instagram story sets — the FIRST week's set only), its design by decision 18 (the general look pins the store's logo, `pins.logo:
  "store"`, dropped for a store with no logo), the note "no price, no discount, no offer", under
  the creator's daily budget; a swap gets its own set a week before it goes up. Rows are claimed
  (`creative` absent → `starting`) so two presses make one set, then WAIT (`creative.state:
  "waiting"`, still `plan`, no draft and no raw cover) until the place is ready; the next press or
  the packages cron (`run.advance`) drafts them from it (`packageCreative.source: "creator"` on the
  doc). **Fallback, never silent:** refused (budget / unavailable / the store), failed, or not ready
  after `CREATOR_WAIT_MS` (3 h; 30 min once the row's time passed) → the store's cover
  (`stores.cover_sliders[0]`) AND a mark: `creative {state: "fallback", code, note_he}` on the row,
  `packageCreative {source: "cover"}` on the doc, the item's title «תמונת כיסוי, לא מהיוצר · …» +
  `notice_he`; «אשר הכול» returns it in `held` instead of approving it (body `includeFallback:
  true` after a person looked). No cover → row `error.code NO_MEDIA`. The creator's cover gate (logo
  + 10 sellable products with a photo) is for a store COVER only, not a banner or story. The
  package day counts `production.waitingCreator` / `coverFallback`. The «חבילות» tab does not draw
  a row's `creative` yet (shoofi-delivery-web follow-up). Docs carry
  `packageId` + `deliverableId`; a banner `packageSlot` (routes/ads.js sorts it first, slot 1 then
  2, before `order`); a story `paidFirst` until its story weeks end. «אשר הכול» =
  `POST /sales/:id/approve-all` → the hub's `approveItemNow` per row; **late rule** < 2 days →
  `movePlace` to now, older → `skipped` + `makeGood`. A package push's audience is
  `buildCityAreaFilter(campaign.cityAreaId)`, the whole region, like any regional push (decision
  12, 2026-12-30). `packageAudience` is no longer stored, and an older campaign's is ignored. **A hidden / template / closed
  store at send → the push is `cancelled` with `execution.skippedReason`, nothing sent.** The
  10-minute packages cron syncs rows (published / failed / skipped). Results = decision 13 from
  `marketingOrderFacts.touches` (`GET /sales/:id/results`, the package day). Manual rows: paid
  Meta, «مقترح لك» and «شوفي جديد» (no end-dated paid membership in the app — listed as tasks in the
  package day). **Instagram / Facebook rows are automatic since 2026-12-20** (`social-stories.js`,
  owner: "yes, drafts"; "never the same things"; "the store's logo"; no person): `ig` = ONE story of a
  week's set of 3 — since 2026-12-21 a set is 3 rows spread over the week (`schedule.js igStories`:
  one set → days 1 / 3 / 5 at 18:00, two → one a day, three → two on some evenings at 18:00 + 21:00;
  `stories: 1`, `set`), still booked as ONE `ig` unit in its set day's week; a row planned before has
  no `stories` and stays a whole set (owner: "spread the 3 Instagram stories over the week") — `post` =
  one feed post with an Arabic caption («now» is هسا, never هلأ — owner rule). Every picture is «העיצוב של שופי»
  composed from the store's real menu photos + logo (`creative/compose-only.js`, no AI cost), a layout
  the package has not used (then the account's least used), never people/pick or cutout/popout, a dish
  the package has not shown (best sellers of 90 days, no drinks). One marketing item per row holds its
  `socialPublications` drafts; approval publishes; `sync` follows their status. A person ticks a manual row done on the sale page
  (`POST /deliverables/:id/done {done}` → `published` + `manualDone {at, by}`, or back to `plan`;
  any other kind 409 `NOT_MANUAL`). **The sale page handles the creations itself** (`creations.js`,
  owner 2026-12-20): `GET /sales/:id` rows carry a `preview` of their channel doc (push words,
  banner / story picture), and `PUT /deliverables/:id/text` changes a DRAFT push's four texts on its
  campaign only — never audience, time, link, `marketingItemId` or the stamps (409 `NOT_PUSH` /
  `NOT_DRAFT`). Use it instead of the admin campaign PUT for a package push.

## 5. Known gaps (planned work, in order)
1. ~~Catalog, sale, booking and capacity records~~ (built, shoofi-server#843) + ~~the «חבילות»
   admin tab~~ (built, shoofi-delivery-web#541) + ~~the billing row in `markPaid`~~ (slice E,
   merged 2026-12-15). The tab's payment note (the store's last CLOSED month vs 2× the package)
   can now read `GET …/stores/:appName/balance`; the web does not call it yet.
2. ~~`packageId` on channel docs~~ (slice D); ~~an AI «צור» run for a package and the swap
   re-run~~ (built on `feat/ad-packages-creator-run`, not merged; the set and its jobs carry
   `packageId`). Still missing: `packageId` on `aiUsage` rows (the cost joins through the set), and
   the «חבילות» tab showing a row's waiting / cover-fallback state.
3. ~~Several dated pushes from one package, each to a customer group~~ (slice D; since 2026-12-30 each to the whole region). The package
   push is not yet *reserved* ahead of Shoofi's own under the per-customer cap — both count the same.
4. ~~Carousel order from the slot~~ (slice D).
5. ~~Results scoped to the promoted store~~ (slice D); the end report to the partner inbox is not
   built. «مقترح لك» / «شوفي جديد» paid membership with an end date is not built (manual tasks).
