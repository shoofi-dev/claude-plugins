# Delivery / Logistics — Domain Context

> **Who you are:** the agent that owns **delivery / logistics** — driver assignment,
> the delivery-area model, `bookDelivery`, driver shifts/availability/location, and
> coverage. You inherit `_shared-guardrails.md`; this doc adds delivery truth. Not a
> money domain, but **assignment & coverage correctness is critical** (a bad match =
> no driver, or a driver in the wrong zone). The **area model has misleading legacy
> names — get it wrong and you cause the platform's #1 class of delivery bugs.**
> Driver **payouts** are NOT yours — they belong to `accountant` (§8).

## 0. Scope
Server: `routes/delivery.js` (barrel) + `routes/delivery/{orders,driver,admin,company,
geography,driver-task-info,driver-issues}.js`, `routes/geo.js`, `routes/driver-shift-manager.js`, `services/delivery/*`
(`assignDriver.js`, `delayed-assignment.js`, `book-delivery.js`, `assignment-scheduler.js`,
`driver-status-service.js`), `lib/delivery/helpers`, delivery crons. Clients: driver app
(shoofir), admin (delivery-web), partner booking (§ Clients). **NOT yours:**
`routes/driver-reports.js` + MASAV = accountant; `routes/order.js` = orders (you're the callee at handoff).

## 1. The delivery-company DB & the AREA MODEL (read this first, every task)
Everything lives in **`delivery-company`** DB: there `store` = a delivery **company**
(not a shop), `customers` = **drivers/admins/employees**. **Read `docs/delivery-areas-model.md`.**
Legacy names — do not trust the word, trust this:
- **`cities`** = a **pickup ZONE** (has a `geometry` polygon)
- **`parentCities`** = the **TOWN** (`cityIds[]`)
- **`cityAreas`** = a multi-town **REGION**
- **`areas`** = a single **pickup→dropoff CONNECTION**: `cityId` (string) = pickup zone,
  `geometryId` = dropoff polygon, plus `price`, `minETA`, `maxETA`, `isActive`
- **`areasGeometry`** = reusable dropoff polygons (may carry `cashRestricted`)

**Coverage is keyed on `area.cityId` = the PICKUP zone.** A company is dispatchable only
if it supports **BOTH** `store.supportedCities` (ObjectId[] — permission) **AND**
`store.supportedAreas` (`[{areaId,price,minOrder,eta}]` — wired connection).
`supportedCities` alone is NOT enough (`assignDriver.js`). Driver override:
`customers.personalSupportedAreas` ([areaId]) — if non-empty it **fully replaces** company coverage.
**ID trap:** `area.cityId` is a **string**; cities/supportedCities are **ObjectIds** — always normalize (`getId()`/`.toString()`).

## 2. bookDelivery lifecycle & DELIVERY_STATUS
`delivery-company.bookDelivery`, one per delivery. `bookId = order.orderId`,
`originalBookId = order.originalOrderId` (set at partner-accept, `order.js`). **`bookId` is not
unique** (first4+last4 of `originalOrderId`; 88 bookIds shared across stores in prod,
2026-11-08) — an order's row is located by `originalBookId` through
`deliveryRowFilterForOrder` (`utils/delivery-row.js`), never by `bookId` alone (CORE
invariant 20; orders CORE invariant 23). A delivery-side request (`delivery/admin/cancel`,
`delivery/update`) is located by `locateDeliveryRow` (`services/delivery/delivery-row-locator.js`).
It takes `deliveryId` (the row `_id`), else `originalBookId` + `bookId`, else legacy `bookId`
(+ `appName`). Several matches resolve to the single live row (status `1/2/3/5` or pending), or the
request is refused with a 409 and no write.
**Status constants are authoritative in `consts/consts.js`** (`DELIVERY_STATUS`):
`1` WAITING_FOR_APPROVE → `2` APPROVED → `3` COLLECTED_FROM_RESTAURANT (pickup) →
`4` DELIVERED; `5` WAITING_IN_STORE; cancels `-1` by-driver, `-2` by-store, `-3` by-admin.
Transitions: driver `approve`/`start`/`complete`/`cancel`/`waiting-in-store`
(`routes/delivery/orders.js`; the courier's `nearby` / `arrived-at-customer` taps beside them are
NOT transitions — they stamp `customerNearbyAt` / `arrivedAtCustomerAt` and push the customer
once, CORE invariant 23), and driver `decline`, which is not a forward step but a re-queue
back to `1` + `isPendingAssignment` (CORE invariant 27; 409 `NOT_DECLINABLE` / `PEER_COLLECTED`,
400 `INVALID_REASON_CODE`); admin `assign`/`reassign`/`cancel` + generic
`order/status/update` (`admin.js`, admin-web only, CORE invariant 19); store cancel `-2`
(`store/order/cancel`, the delivery's own store or a dashboard role). Every transition writes a
`centralizedFlowMonitor` event. (⚠️ status-value inconsistencies exist — see §10.)
The driver's `start` / `complete` / `waiting-in-store` move only from `2|5` / `3` / `2`
(`STEP_TRANSITIONS` in `services/delivery/driver-step.js`, CORE invariant 19): a retry at the
target is a 200 `alreadyDone` with no side effects, anything else a 409 `STATUS_CONFLICT`.

## 2b. Delivery-only bookings (store books a courier, no order)
`services/delivery/delivery-only.js` + three `auth.required` routes in
`routes/delivery/orders.js`, all scoped by the `app-name` header. Authoritative write-up:
**`shoofi-server/docs/delivery-only-bookings.md`**.

| Route | Returns | Refusal |
|---|---|---|
| `GET /api/delivery/delivery-only/towns` | towns reachable from this store's pickup zone, each with `priceFrom/priceTo`, ETA, the store fee and `source` (`town`, or the `city` / `area` fallback for a covered place in no town — ids `"city:<id>"` / `"area:<geometryId>"`) | `{enabled:false, reason}` |
| `POST /api/delivery/delivery-only/book` | `{success, bookId, storeFee}` | 403 gate / 400 `Town not serviceable` / 200 `{success:false, reason:"no_eligible_driver"}` |
| `POST /api/delivery/delivery-only/list` | this store's bookings, newest 200 | — |

`DELIVERY_ONLY_REASONS` (`delivery-only.js:35`): `platform_disabled`, `store_disabled`,
`store_has_no_location`, `store_outside_any_pickup_zone`, `no_area_match`,
`no_company_covers_area`, `town_not_serviceable`, `town_has_no_geometry`,
`no_eligible_driver`, `duplicate_booking` — mapped to Arabic in the partner app's
`screens/delivery-only/reasons.ts`.

**Booking document:** `isDeliveryOnly: true`, `originalBookId = idempotencyKey` (client-supplied,
**required**, ≥8 chars — `bookDelivery()` invents a random one when absent, which silently
disables its de-dupe), `dropoffParentCityId` + `dropoffTownName{AR,HE}`, `deliveryOnlyFee`
(`storeAmount`/`driverAmount`/`cityAreaId`/`vatIncluded`/`snapshotAt`, frozen by
`snapshotDeliveryOnlyFee`), `deliveryOnlyPriceRange`, `isApproximateLocation: true`,
`price` (the goods), `pickupTime` = ready-minutes. **No `order`**, **no `twinGroupId`** (absent,
not `undefined` — the driver DB has `ignoreUndefined` off, so undefined would persist as `null`
and surface in `{twinGroupId:{$exists:true}}` queries).

**The fee comes off the REGION, found by array containment** (`resolveRegionDeliveryOnlyFees`,
`delivery-only.js`). The link is one-way — `city-areas.cityIds[]`; a `cities` doc has no
back-reference to its region — so the lookup is `cityAreas.find({cityIds: {$in: [String(cityId),
ObjectId(cityId)]}})` (both forms: `area.cityId` is a string, `cityIds[]` holds ObjectIds).
Nothing stops one zone sitting in **two** regions; then the lowest region `_id` wins, so the
amount is at least deterministic. Region `isActive` is deliberately not filtered. A zone in **no**
region resolves to `0/0` and the booking still goes through — Shoofi earns nothing, silently, on
every route out of that zone. Before trusting any delivery-only revenue figure, run
`scripts/delivery-only-preflight.js`; assigning the orphan zone to a region fixes all its routes.

**De-dupe is two-layered:** a lock `delivery_only_lock:<key>` → `{duplicate:true, inProgress:true}`,
then an `originalBookId` lookup → `{duplicate:true, bookId}`. Both return **success**, so a retry
after a timeout confirms the existing booking instead of reading as "no courier available".

**List visibility is server-side:** default `{status: {$in: [1,2,3,5]}}` (an active work queue),
`isAll:true` drops the status filter entirely. Not a date toggle — there is no time window
either way. Known limits: `.limit(200)` with no pagination, and the partner's عرض الكل
checkbox is `useState(false)` so it resets on every visit.

**Logs** (OpenSearch `shoofi-server-logs`): `[delivery-only] booked|book refused|book failed|
book duplicate-inflight|book replay|book errored`, and `[delivery-cancel] bookId=… isDeliveryOnly=…
driverId=…`. `/towns` refusals are deliberately **not** logged — the screen polls it on every
open and focus, and every call is a refusal while the platform flag is off.

**Tests:** `test/integration/delivery-only-region-fee.js`, `delivery-only-towns-fallback.js`, `delivery-support-gate.js`,
`store-delivery-only-expense.js`; `scripts/delivery-only-preflight.js` is a read-only prod
pre-flight for stores/regions that would book at ₪0.

## 2c. Courier state for the store (partner order card)
`services/delivery/courier-status.js`; rules and emit points in CORE invariant 21. Each DELIVERY
row of `POST /api/order/admin/orders` carries:

```ts
courier: null | {            // null = no booking for this order (not accepted / platform switch off)
  state: "searching" | "assigned" | "arriving" | "at_store" | "picked_up" | "delivered" | "cancelled";
  driverName: string | null;        // first word of booking.driver.fullName; null while searching
                                    // AND once cancelled (the row keeps `driver` as history)
  etaToStoreMinutes: number | null; // engine estimate, current courier only, measured basis, not passed
  etaToStoreAt: string | null;      // ISO instant of that estimate (client-side countdown)
  cancelledBy: "driver" | "store" | "admin" | null;
  updatedAt: string | null;         // ISO; created / reassignedAt‖assignedAt / approvedAt /
}                                   // waitingInStoreAt / startedAt / completedAt / cancelledAt
```
Frame: `{type: "courier_updated", data: {orderId, bookId, deliveryId, reason, timestamp}}` to the
booking's `appName` (`orderId` = the store order `_id` as a string, null on delivery-only).
`reason` ∈ `searching, assigned, approved, at_store, picked_up, delivered, reassigned,
cancelled_by_driver, cancelled_by_store, cancelled_by_admin, status_updated` — informational;
the client refetches rather than trusting it. Tests: `test/integration/courier-status.js`,
`test/integration/courier-updated-frame.js`. Latency (local, 55-row page, 96k bookings):
+0.5–1 ms with the `order._id` index, +~22 ms without it.

## 3. Driver assignment (`services/delivery/`)
**Area match** (`assignDriver.js findBestAreaForLocation`): customer point →
`areasGeometry.$geoIntersects` (dropoff candidates) → `areas` with those `geometryId` →
verify the **store** point sits inside that area's `cities` zone → the match gives
pickup zone (`area.cityId`) + dropoff geometry.
**Driver eligibility** (`findAllMatchingDrivers`): company must match BOTH `supportedAreas`
(areaId) AND `supportedCities` (cityId); `personalSupportedAreas` overrides. Then a
store allow/block list (`storeAssignmentMode`/`assignedStoreAppNames`).
**Load/selection**: counts active `bookDelivery` (**`ACTIVE_ORDER_STATUSES = ["1","2","3","5"]`**,
the canonical list, `services/delivery/driver-load.js:23` — **import it, never retype it**;
`"5"` WAITING_IN_STORE is the driver standing in the restaurant, which is in flight, and
every hand-written `["1","2","3"]` drops him. Values are **strings**; `driver._id` is an
**ObjectId** and is absent on the 0.27% of rows not yet assigned. Three competing spellings
are live today: the canonical one, `["2","3","5"]` at `routes/delivery/driver.js:997,:1133`
(the location broadcast and the live map), and the inline `["1","2","3","5"]` literal at
`routes/delivery/company.js:324`) per driver, drops those
at `maxOrdersByAdmin`, sorts ascending by load, **random tie-break**.
**Manager-dispatch companies** (`isControlledByAdmin && manualAssignmentOnly`, CORE invariant 30):
the company's only candidate is its manager (`role:"admin"`; `candidateRoleFilter` /
`subDriverExclusion` in `services/delivery/manager-dispatch.js`, used by both engines). When he wins,
the order is routed to him (`assignmentMethod:'manual-admin-routed'` + `routedToManager: true`); no
courier of that company is ever scored, and there is no fallback to one.
**Immediate vs delayed**: `book-delivery.js` picks delayed (`createPendingDelivery`,
`isPendingAssignment:true`, `assignDriverAt = pickupTime − assignmentWindowMinutes`) when
`config.useDelayedAssignment` (code default off, **`true` in production** — see CORE
invariant 2; `assignmentWindowMinutes` is **15** there, not the code's 10) **or the order is a twin**
(twins ALWAYS pend). The **assignment-scheduler** (60s, Redis-locked) processes due
pendings; the claim is atomic (`updateOne {isPendingAssignment:true}` → `matchedCount===0`
means another container won). Scored path (`delayed-assignment.js`) ranks by distance to store +
distance to customer + route deviation + order-load penalty + same-store batching bonus +
uncollected penalty + overdue penalty + **pickup-headroom penalty** (config in
`deliveryConfig {type:'driver-assignment'}`; see CORE invariants 14-15 — a new weight must be
defaulted at the read site as well as in `DEFAULT_CONFIG`, and the arrival estimate is scored,
so `assumedDriverSpeedKmh` is a dispatch lever). Two-tier sort: over-cap couriers go last
regardless of score, so no score term can pull one past a courier below the cap.

**`routeDeviation` has a floor of 0 and the clamp on it never fires.** It is
`d(driver,store) + d(driver,customer) − d(store,customer)`, which is **≥ 0 for every driver
position** by the triangle inequality, so the `Math.max(0, routeDeviation)` guarding the weighted
term only absorbs floating-point noise (measured min `2.7e-10` over a grid covering the service
area). It reaches 0 only when the driver sits exactly on the store→customer line.

This is the rule for **anything that substitutes a synthetic driver position** (the stale-GPS
degrade is the live example): the deviation term **rises**, it does not cancel. Moving a driver to
a point `P` costs `3.5·d(P,store) + 1.5·d(P,customer) − 0.5·d(store,customer)` from the three
geometric weights (3.0 / 1.0 / 0.5) — so **two** distance terms move, not one.
⚠️ **And since the arrival estimate became scored, a fourth term moves too.** `d(P,store)` feeds
`estimatedArrivalAtStore`, which feeds `pickupHeadroom`, which charges
`(60 / assumedDriverSpeedKmh) × pickupHeadroom` per km — 2.4 points/km at the shipped defaults.
So a synthetic position costs **5.9 points per km, not 3.5**, until `MAX_PICKUP_HEADROOM_PENALTY`
(20) caps the headroom share. Any estimate of what re-pricing a driver's position will do has to
count all four.

The only substitution that would zero the deviation is `storeLocation` itself, which also zeroes
`distanceToStore` and makes the substituted driver the **best** candidate on the board; never use
it as a fallback position.
**Idempotency**: de-dupe on `originalBookId`; never bypass the atomic claim.

## 3b. New-task push sound (the courier's pick, CORE invariant 28)
| | no pick (default) | a picked sound |
|---|---|---|
| server push | `sound: driver.wav`, no `channelId` | `sound: task_*.wav`, `channelId: task_*` |
| iPhone, locked / closed | `driver.wav` | the picked file |
| Android 8+, locked / closed | unchanged: no `channelId` is sent, so whatever channel rang before (the app's `default` channel has no sound of its own, so the phone's notification sound) | the picked sound's own channel |
| either, app open | iOS: `driver.wav` played by the app at media volume; Android: the `default` channel | the app plays the pick at media volume, the push's own ring held back |

- **Stored:** `delivery-company.customers.taskAlarmSound` (string from `COURIER_TASK_SOUNDS`, or
  `null`), written only by `update-notification-token` for `app-type: shoofi-shoofir`
  (`courierTaskSoundFields`; missing key = untouched, so an older app changes nothing).
- **It belongs to the courier record, not the device.** A courier signed in on a second phone
  with an older app (no channels, no `task_*.wav` files) gets the same `sound` / `channelId`:
  iOS then rings its default tri-tone and Android the expo fallback channel, until that phone
  runs the new app and registers again.
- **Firebase tokens:** the Firebase path sets `android.notification.channelId` the same way,
  but FCM `data` must be all strings and courier push data is not (ObjectIds, booleans), so
  that path is unproven for couriers; the courier app registers Expo tokens.
- Tests: shoofi-server `test/integration/courier-task-sound.js`; shoofi-shoofir
  `utils/__tests__/task-sound-channels.test.ts`, `task-alarm-sound.test.ts`.

## 4. Coverage / price / ETA
`findBestDeliveryCompany` (`book-delivery.js`) selects the store→company by **haversine
vs `company.coverageRadius`** (not a geo index) then load+distance. ⚠️ **In production this
path cannot match anything**: its guard is `if (!company?.location?.coordinates ||
!company.coverageRadius) return null` (`book-delivery.js:802`) and neither field exists on any
of the 173 companies (§7), so it returns `null` unconditionally. Its only live caller is
`utils/store-service.js:154`. Flagged 2026-09-29, awaiting a human verdict — do not "fix" it by
inventing coverage values. Price/ETA:
`POST /api/delivery/company/price-by-location` (`geography.js`) resolves geometry→areas→
`company.supportedAreas` → `{areaId, price, minOrder, eta}`.

**`POST /api/delivery/available-drivers`** (`routes/delivery/driver.js` →
`services/delivery/availability.js` `checkStoreDeliveryAvailability`, shared with the
store-availability audit cron, which reads only `available`) returns
`{available, isAreaSupported, isDeliveryPaused?, area?, companies?, distanceKm?, reason?}`:
- no ACTIVE area at the dropoff → `isAreaSupported:false` + `isDeliveryPaused` (`true` when an
  area exists but `isActive` is off — a second lookup with `ignoreAreaActive:true`; `false` when
  none exists). Customer app: `helpers/delivery-availability.ts` `getDeliveryZoneState` →
  `isDeliveryPaused` vs `isOutOfZone`.
  - **paused** (`isDeliveryPaused:true`) → also returns `area` = the paused area, the same
    `findBestAreaForLocation` document (with `geometry`) the active branch returns, so `area.price`
    is its own tariff. No `companies`, no `distanceKm`. It is there for the **fee**: a scheduled
    order still goes through into a paused area (CORE "Paused ≠ out of zone"), and every app
    version reads `availableDrivers?.area?.price || 0`. Before `fix/paused-area-quote-price`
    there was no `area` here and those orders were placed at `shippingPrice: 0`.
  - **no area** (`isDeliveryPaused:false`) → no `area`.
- area found, no company covers it → `isAreaSupported:false`, `area`, no `isDeliveryPaused`.
- So **`area` present ≠ supported** (two of the three `isAreaSupported:false` answers carry one).
  Consumers (verified 2026-11-03): shoofi-app reads `area.price` (fee: checkout + total-price +
  the menu's deal quote), `area.minETA/maxETA` (ETA lines, shown only when `available` or in the
  checkout "now" subtitle), `area._id` (coupon `areaIds`); every allow/block decision reads
  `available`/`isAreaSupported`/`isDeliveryPaused`. Partner/shoofir carry the same inherited
  customer checkout (fee from `area.price`, gating on `available`). delivery-web's driver
  availability monitor reads `available`/`companies`/`reason`. Server: only the route and the
  store-availability cron (`available`) call it.
- area + companies → `isAreaSupported:true`, `available` = any company has an eligible driver
  ("no drivers now", not out of zone).

**`expectedDeliveryAt = pickupTime + max(area.maxETA, 8 min + km/18 km/h)`** — the
store→customer distance, with the admin's `maxETA` as a **floor**. One implementation,
`services/delivery/delivery-promise.js:computeDeliveryPromise`, called by both writers
(`delayed-assignment.js:createPendingDelivery` and `book-delivery.js:bookDelivery`); the
constants are overridable per-deployment as `promiseBaseMinutes` / `promiseSpeedKmh` in
`deliveryConfig {type:'driver-assignment'}`. It was a flat `pickupTime + area.maxETA` until
2026-09-29, which made lateness climb straight through the distance bands (29.3% at 0-1 km
→ 62.7% at 5+ km over 25,753 completed deliveries) while the promise moved ~2 minutes.
> ⚠️ **The floor is load-bearing, not a detail: this computation may only ever LENGTHEN a
> promise.** Every consumer — the customer's order timer, the ops late alert
> (`routes/delivery/admin.js:104`, `:881`), the overdue term in driver scoring
> (`driver-load.js`) — is safe against it precisely because it can never hand back a
> tighter number than `maxETA`. Anything unusable (no coordinates, a `Number(null)`-style
> zero pair, a distance over 60 km) degrades to the floor alone, which is the pre-2026-09-29
> value. Do not "simplify" it into a plain distance formula.
> ⚠️ **`maxETA: 0` is UNSET, not a floor of zero** (`areaFloorMinutes` tests `> 0`) — the one
> place a real zero is not honoured, and the reason is the rule above. The pending path read
> `parseInt(area?.maxETA || 30)`, so a zero has always meant **30 minutes** in production;
> honouring it would let the distance term alone govern and promise ~18 min at 3 km, which is
> *shorter* than today. Zeros are machine-minted, not typed — `routes/delivery/admin.js:2294`
> fills a gap area with `refArea?.maxETA || 0` and `:2306` rounds a ratio onto one.
> ⚠️ **The promise is a DISPATCH lever, not only a customer-facing number.** A courier's
> modelled free time is `parsePromisedEta` on the run he is already carrying
> (`delayed-assignment.js:calculateDriverScore`, the `usingFutureLocation` branch), which
> feeds `estimateArrivalAtStore` → the `pickupHeadroom` term (invariant 15). So a longer
> promise **relaxes the overdue term (−15/order) and tightens the headroom term (+1 pt per
> minute, capped at 20)** on the same courier — "it can only lengthen" is a statement about
> the promise, never about the score. It also decides WHICH in-flight order is taken as his
> future location (latest promise wins), so a far drop can now outrank a nearer one booked
> later and move `distanceToStore` itself. Covered by
> `test/integration/delivery-promise-dispatch-interaction.js`.
> ⚠️ **`expectedDeliveryAt` is NOT recomputed on reassignment** (`admin.js:150`, `:358`,
> `driver.js:266`) and that is deliberate — the promise is made to the customer at booking
> and the app has already shown it. The one legitimate mutator is
> `POST /api/order/update-delay`, which **SHIFTS** it and preserves
> `originalExpectedDeliveryAt`; see the verdict at `routes/order.js:6749-6754`.
> ⚠️ **Historical rows (pre-2026-09-29) can carry a promise equal to `pickupTime`.** `maxETA`
> is stored as whatever the admin UI sent (`geography.js` assigns `req.body.maxETA` untyped),
> and `moment.add(NaN, 'minutes')` is a **silent no-op** that leaves the moment valid — it
> does not produce `"Invalid date"`. The old immediate path had no fallback at all and the
> old pending path's `|| 30` did not rescue `"abc"`. Any on-time metric must still drop these
> — they score late essentially always, so counting them measures a config gap, not courier
> performance. Detect by comparing `expectedDeliveryAt`'s `HH:mm` to the stored `pickupTime`
> (`services/delivery/late-delivery.js:isZeroEtaPromise`). Verified by execution against
> moment 2.30.1, not inferred. `computeDeliveryPromise` cannot produce the value (it floors
> at 1 minute), so the ~27 bookings/quarter in `maxETA: 0` areas that used to be excluded as
> unmeasurable now **re-enter** the late-delivery denominator — a falling `unmeasurable`
> count is that fix landing, and the pre/post-2026-09-29 populations are not comparable.

**Store-list ETA (`etaMin`/`etaMax`, since shoofi-server `feat/store-sort-data`).** Every store
card on home v2 and search carries the "now" ETA checkout would show for it, so a client can sort
by it. `attachStoreSortData` (`services/catalog/store-sort-data.js`) is the one entry point, called
once per response; it never throws.
- `loadCustomerAreaCandidates(deliveryDB, lat, lng)` (`services/delivery/store-list-eta.js`):
  `areas-geometry` `$geoIntersects` the customer point → their `areas` with `isActive: true` →
  those areas' `cities` (pickup-zone polygons). Mongo order kept.
- `pickAreaForStore(store.location, candidates)`: first candidate city (that order) whose polygon
  contains the store pin (`turf.booleanPointInPolygon`, Polygon or MultiPolygon) and has an area;
  that city's first area, `String(area.cityId) === String(city._id)`. Same precedence as
  `findBestAreaForLocation` (`assignDriver.js`); parity checked on 240 prod pairs, 0 mismatches.
- `computeStoreEta(area, prep)`: `{etaMin: minETA + minReady, etaMax: maxETA + maxReady}`; an
  area with neither bound → `null` (fields omitted); one bound missing → the other is used; prep
  missing → 0, as checkout's `nowSubText` does.
- Prep (`<appName>.store {id:1}` `minReady/maxReady`) is read only for stores whose leg resolved
  and kept per `appName` in process memory for 5 min (`PREP_TTL_MS`).
- **Home v2:** runs only on an explore-cache miss, started after the store enrichment and awaited
  before `setExploreCache`, so the cached cards carry it for the cache's 5 minutes; the cache key
  is per `area._id` (the first area on the customer's polygon), so a card's ETA is from the point
  that filled the cache. **Search:** per request (no cache), with the request's `location`; no
  location → no ETA.
- Cost: 3 sequential small queries per list (≈175 ms from a laptop at 57 ms RTT; a few ms
  in-region) + the prep reads on a cold process.
 Geo helpers in `lib/delivery/helpers` (`computeSupportedAreasForCities`,
`resolveParentCityGeometryId`, `populateAreaGeometry`, `calculateDistance`, …).

**The customer's delivery price is geometry only: `areas.price` of the one area
`findBestAreaForLocation` picks** (customer pin → `areas-geometry` → `areas` with
`isActive: true` → the `cities` polygon holding the store pin → `area.cityId === city._id.toString()`).
No city name, no `parentCities`/`cityAreas`, no distance enters the price.
- **`store.supportedAreas[].price` is not what the customer pays.** It is seeded once from
  `area.price` (`/admin/area/quick-add` with `autoAssignCompanies`, `routes/delivery/admin.js`),
  then edited separately (`POST /api/delivery/company/:companyId/area/update/:areaId`,
  `geography.js`) and drifts. Its only reader is `POST /api/delivery/company/price-by-location`,
  which no client calls, and `sanitizeAvailableCompanies` (`lib/delivery/helpers.js`) strips
  `supportedAreas` from the `available-drivers` answer. Editing it changes nothing a customer sees.
- **The pin alone decides the area.** A customer address carries free-text `city`/`street` and a
  `location` pin, and nothing on the server compares them — a pin dropped in the wrong place bills
  (and navigates the courier to) the pin's area, whatever the label says. The address-form side of
  this belongs to `customers`.
- **Pin fault vs. stale quote.** The area is resolved twice, independently: at checkout
  (`POST /api/delivery/available-drivers`) and again at booking (`book-delivery.area`, written by
  `createPendingDelivery` / `bookDelivery`). Same area in both → config and caching are fine and
  the **pin** is wrong. Different → suspect the app's stale quote (C4). Order creation does not
  re-price (orders domain: the client's `shippingPrice` wins).
- **A store pin in no pickup zone kills delivery for that store, before any coverage config is
  read.** If the store's `location` lies in no `cities` polygon, `findBestAreaForLocation`
  returns `null` for every customer point; `findAllMatchingDrivers` stops at `NO_AREA_MATCH`
  before `supportedCities`/`supportedAreas`/`personalSupportedAreas` are read, and
  `createPendingDelivery` writes the booking with `area: null` — no company, no driver, stuck at
  "waiting for assignment". `POST /api/store/update` (`routes/store.js`) `$set`s a posted
  `location` with no check that it lands in a pickup zone, so one mis-dragged pin in the admin does
  this. `utils/crons/store-delivery-availability-cron.js` (every 30 min) detects it as reason
  `no_pickup_zone` in `shoofi.store-delivery-availability-alerts` (`db.storeDeliveryAvailabilityAlerts`),
  emails, and the HQ inbox lists those stores (`services/hq/inbox-sources.js`). **When a delivery
  has no area/company, check the store pin and that alert first** — not the customer address,
  `cityId`, or company coverage. The fix is restoring the pin (data); validating `location` on
  store update is not built (known gap, 2026-12-10).

## 5. Driver shifts, availability, location, active-status
- **Active-status chokepoint:** NEVER write `customers.isActive` directly — always
  `services/delivery/driver-status-service.js:setDriverActiveStatus` (it writes
  `driverStatusHistory` in lock-step + WS-pushes `driver_status_updated`). Direct writes create phantom history.
- **`driver-status-history` is the availability audit trail** (code `db.driverStatusHistory`,
  collection **hyphenated**). 27,891 rows on 2026-09-25 and **all** of them are `isActive`
  changes — `{timestamp(offset STRING), driverId(ObjectId), driverName, companyId(string),
  changes:{isActive:{old,new}}, oldValues, newValues, changedFields:['isActive'], updateType,
  updatedBySource, updatedByName, updatedById, userAgent, ipAddress}`. The driver document
  has **no** toggle timestamp (see CORE invariant 3), so this is the only source of "when".
  Sort "latest per driver" on `_id`, not `timestamp` (offset string, DST-unsafe). Join it as
  a LEFT join: drivers are hard-deleted (`routes/delivery/company.js`, `driver.js`) and 26 of
  the 231 driver ids in the history have no `customers` document left — the row's own
  `driverName` is the fallback. Existing readers:
  `GET /api/driver-shift-manager/admin/driver-status-history` (per-driver, per-month
  forensics → `DriverActiveHours.tsx`) and
  `GET /api/driver-shift-manager/admin/driver-availability-changes`
  (`services/delivery/driver-availability-feed.js` → the admin's driver-activity board).
- **`isActive` (on shift/enabled) is the only availability flag that means anything.**
  `isOnline` is written only by the location ping and defaults to `true` with nothing
  writing it back (`routes/delivery/driver.js:893`) — sticky-true after the first GPS fix
  (220/242 true vs 3 `isActive`, 2026-09-25).
  `isAvailable`/`availabilityReason`/`lastAvailabilityUpdate`
  (`POST /api/delivery/driver/availability`, `routes/delivery/driver.js:1377`) are
  populated on **0 of 242** drivers and their only client method has no UI caller. Dispatch
  reads `isActive`. See CORE.md invariant 4.
- ⚠️ **Most of what the `isActive` stream looks like is normal operation. Measure before
  you build an alert on it** (`driver-status-history`, 30 days to 2026-09-27: **1,660
  switch-offs, 49 drivers**):
  - **44% is the system, not a person.** `cron` 731 · `driver_app` 712 · `shoofi_support`
    216 · `admin_web` 1. The hourly `driver-shift` cron switches off everyone whose slot
    ended, so switch-offs peak at 23:00 (228), 01:00 (179) and 00:00 (165). Any "who did
    this" feed that does not separate the sources is half cron rows a human must learn to
    scroll past.
  - **24% is flapping.** 391 switch-offs are the same driver back on inside **two minutes**;
    661 inside ten. Rendered raw, one person contradicts himself twice a minute.
  - **59% of switch-offs happen while the driver still holds an accepted, unfinished
    delivery — and that is not an incident.** 982 of 1,660, ~33/day. It produced **0
    orphaned deliveries** and **0 reassignments** in the whole window; median time from the
    flip to that delivery completing is 6–15 min. `isActive:false` does not stop a driver
    completing what he holds, and the cron switches drivers off exactly as they finish their
    last run. The narrow version (uncollected, and then >20 min to finish) is still 13.7%
    and still dominated by the cron. **Do not build a "switched off holding a delivery"
    alert** — a naive definition manufactures a red row for something that is working, the
    same trap as tuning the assignment penalty. There is also no orphaned-delivery detector
    anywhere, and `setDriverActiveStatus` does not block, warn, reassign or notify on
    deactivation; the only precedent is `routes/delivery/driver.js:227` refusing to DELETE a
    driver who holds active orders.
  - Checked and also not worth a row: dispatch handing work to an off driver happens **9
    times in 30 days**, all 1–2 min after the flip (a push already in flight).
- **Phone numbers:** `customers.phone` is a local `0XXXXXXXXX` — **240 of 244 drivers are
  exactly `05` + 8 digits**. The four that are not are two junk values (`123456789`,
  `12345678900012`) and two typos with an extra run of digits (`05337773030`,
  `0547190078111111`); none belongs to a driver who has flipped his switch recently. A
  `tel:`/`wa.me` builder must check the **`05` shape, not the length**: `123456789` is nine
  digits, so "strip the leading zero, expect nine" accepts it and produces
  `wa.me/972123456789` — a WhatsApp conversation with a stranger. There is no click-to-call
  or WhatsApp for a driver anywhere on the server (`notification-service.js` has
  `{websocket, push, email, sms}` and no WhatsApp channel; respond.io is customer-only), so
  any such link is client-side.
- **Location**: `POST /api/delivery/driver/location` writes `currentLocation` (GeoJSON) +
  `driverLocationHistory` (30-day TTL on `expiresAt`, ensured at startup by
  `services/delivery/driver-location-indexes.js`) + broadcasts to the **admin** map only. Driver
  app sends fg (10s) + background. **The driver is the token's** (`driverLocationPost` =
  `auth.optional` + `driverLocationIdentity`, `services/delivery/admin-access.js`): a body
  naming another driver is 403; a token-less post is still accepted but stored
  `lastFixVerified: false` and logged once per driver per 10 min; `DRIVER_LOCATION_REQUIRE_AUTH=1`
  turns that into 401. Callers (2026-11-25): shoofir only — `hooks/useDriverLocationTracking.ts`,
  `utils/locationBackgroundTask.ts`, `stores/delivery-driver/index.ts`, all `Token` +
  `shoofi-shoofir` with `driverId = userDetails.customerId`. The fetch-based
  `deliveryDriverService.updateDriverLocation` copied into partner/customer has no importer.
- **Who reads positions:** `GET /api/delivery/drivers/locations` — dashboard roles, or a shoofir
  company admin for its own company (`driverLocationsAccess`); and the customer's staff-pilot map
  `GET /api/delivery/customer/order/:orderId/driver-location` (CORE invariant 22), which shows
  only a `lastFixVerified` fix under 2 minutes old.
- **Shifts** (`routes/driver-shift-manager.js`, `driverShifts` collection): booking system
  gated by `useBookingSystem`; peak-hours per `cityArea`; permanent-drivers; block/unblock.
  `/shifts/book` refuses a slot whose start has passed (400 `SHIFT_ALREADY_STARTED`, CORE
  "DEAD CONFIG" bullet).
  **Seats are per REGION, not per town.** A `driverShifts` doc is one per `cityAreaId` (a
  multi-town `cityAreas` region, `models/DriverShift.js`) with one `minDrivers`/`maxDrivers` and
  a flat `bookedDrivers[]`. A courier who covers only one town of the region still takes a
  region-wide seat, so a region can read "full" while some of its towns have no booked courier.
  There are no per-town seat buckets on main (`townCapacities` does not exist).

## 5b. Courier task info + problem reports (shoofir redesign, Nov 2026)
`routes/delivery/driver-task-info.js` + `routes/delivery/driver-issues.js` (mounted LAST in
`routes/delivery.js`, on paths no older router declares), logic in
`services/delivery/{courier-task-info,courier-issues,courier-levels,courier-day-summary}.js`. Repo doc:
**`shoofi-server/docs/courier-task-routes.md`**. Client: shoofir `utils/courier-api.ts`, which
treats any failure (an older server's 404 included) as "leave that panel out".

| Route | Gate | Answer |
|---|---|---|
| `GET /api/delivery/driver/order/:id/store-status` | `driverSelfAction` | `{orderStatus, isReady, readyAt, pickupTime, originalPickupTime, delayMinutes, delayUpdatedAt, expectedDeliveryAt, deliveryStatus, startedAt, cancelledAt, cancelReason}` |
| `POST /api/delivery/driver/order/issue` | `driverSelfAction` | `{issueId}` |
| `GET /api/delivery/driver/order/:id/issues` | `driverSelfAction` | `{issues}` — the caller's own, newest first |
| `GET /api/delivery/driver/me/stats?days=30` | `driverSelfAction` | `{totalDelivered, courierSince, onTime{windowDays,onTime,late,measured,pct}, rating{avg,count}, declines, acceptance{windowDays,assigned,declined,pct}, level{key,name_ar,name_he}}` |
| `GET /api/delivery/driver/me/active-time?date=` | `driverSelfAction` | `{date, window{start,end}, activeMinutes, inShiftMinutes, outsideShiftMinutes, inWorkingHoursMinutes, earnings{total,deliveries}}` |
| `GET /api/delivery/driver/me/day-summary?date=` | `driverSelfAction` | `{date, window{start,end}, summary}` — `summary` has exactly `POST /payments/driver/summary`'s keys |
| `GET /api/delivery/admin/issues?status=&from=&to=&limit=` | `deliveryDashboardAdmin` | `{issues, total}` |
| `POST /api/delivery/admin/issues/:id/status` | `deliveryDashboardAdmin` | `{issue}`; `handledBy`/`handledAt` + `statusHistory[]` |
| `GET\|POST /api/delivery/admin/courier-levels` | `deliveryDashboardAdmin` | `{courierLevels}`; POST writes ONLY that key (null/[] removes it) |

- **Identity is the token.** `:id` is a `book-delivery._id`; a delivery whose `driver._id` is not
  the caller is a **404**. The GET routes read no driver id from URL or query.
- **Store status** reads `<bookDelivery.appName>.orders` by `bookDelivery.order._id` (never for a
  `shoofi`/`delivery-company` appName; null for delivery-only). `isReady` = order status
  `3/2/10/11/12`, or `isReadyForPickup`, or delivery `3/4`. `readyAt` = `readyForPickupAt`, else
  the latest `orderFlowEvents {orderId: <order ObjectId>, eventType:"status_change", status:"3"}`
  (keyed on the ObjectId — the short `orderNumber` repeats across stores). Clocks are passed
  through as stored (`"24:06"` is legal, CORE invariant 10).
- **Reports never move the delivery.** Bell (`type: "delivery_issue"`) and flow event
  (`delivery_issue_reported`) each in their own try/catch after the insert. `outcome` only for
  `cancelled_after_pickup` AND only on a row cancelled (`-1/-2/-3`, both types) with `startedAt`
  → else **409** `NOT_CANCELLED_AFTER_PICKUP`. >10 reports per courier per delivery → 429.
- **Stats** reuse the shared rules: on-time = `late-delivery.js` over completed rows where the
  courier is current OR under `PREVIOUS_DRIVER_KEYS`, counted for `accountableDriverId` only
  (windowed on `completedAt`, with a `created` bound widened by a day for the index). Rating =
  `shoofi.customers-feedback.deliveryRating` joined by `orderObjectId = bookDelivery.order._id`;
  feedback rows with no `orderObjectId` (old clients) fall back to `appName + orderId = bookId`.
  `declines` is **null** until `services/delivery/driver-decline.js` (shoofi-server #540,
  writes `bookDelivery.declines[]`) is in the tree — nothing on main writes the field.
- **Acceptance** is null under the same condition as `declines`. Otherwise
  `assigned` = distinct deliveries booked in the window where the courier is the driver or a
  previous driver, UNION those he declined there (a decline clears `driver`). `declined` =
  distinct deliveries he declined in the window. `pct` is a whole percent, null at 0 assigned.
- **Level**: the ladder is **`shoofi.store {id: 1}.courierLevels`**, on the platform doc that
  holds `driversSupportPhone`. Shape: `[{key, name_ar, name_he, minDeliveries, minOnTimePct}]`,
  ≤ 10 entries, keys `[a-z0-9_-]` and unique.
  - `minDeliveries` is compared with all-time `totalDelivered`. `minOnTimePct` (null = no
    requirement) is compared with the **30-day** on-time %, whatever `days` was asked, and a
    courier with nothing measured cannot reach a % level.
  - The highest level reached wins. Not set / none reached → null; there is **never a default
    level**.
  - Edited in the admin web's general settings (`CourierLevelsSettings.tsx`) through
    `admin/courier-levels` only. A partial body to `/api/shoofiAdmin/store/update` reads as a
    store status change (it compares `isOpen` etc. against `undefined`): it clears the explore
    cache and refreshes every customer.
  - The reader re-validates and drops a malformed ladder.
- **Day summary** (`me/day-summary`) is the courier's "today" earnings: the payments summary's
  `summary` object over the business day [D 09:00, D+1 02:00). The default D is the business day
  now belongs to (before 09:00 it is still yesterday's).
  - It reuses the summary's own per-delivery helpers (`effectiveDeliveryFee`,
    `couponDeliveryPortion`) and buckets by **`created`**, like the summary. A test pins it to
    the real route on a calendar day.
  - It deliberately differs only at window edges: an instant cut instead of a string compare,
    a compensation item counts only by its own `approvedAt`, and `status` matches `"4"`/`4`.
  - It is not `me/active-time`'s `earnings`, which windows on completion.
- **Store status** also carries the booking's own `deliveryStatus`, `startedAt` (collected),
  `cancelledAt` and `cancelReason`. The times are a Date on one writer and an ISO string on
  another; both are returned as ISO.
- **Active time** = `computeDayLive` for ANY courier (the hourly-only 403 of
  `/api/driver-hours/my` is untouched). `activeMinutes` covers the 09:00→09:00 day the hours
  screens show; `window` is 09:00→02:00. `earnings.total` = Σ `effectiveDeliveryFee`
  (`lib/payments/calc.js`, the per-delivery figure behind `payments/driver/summary`
  `totalEarnings`) over delivered, non-delivery-only rows **completed** in the window.

## 5c. Courier inbox «رسائل شوفي» (Dec 2026)
Shoofi → couriers, in shoofir. Repo doc **`shoofi-server/docs/courier-messages.md`** (the full
contract); CORE "Courier inbox" + invariant 29. A copy of the partner inbox
(`services/partner-messages/*`, store-growth domain): same How-Tos blocks with https-only images,
same two-step receipt upsert, same never-awaited index build — but its own files.
- **Files**: `routes/courier-messages.js`; `services/courier-messages/{validation,audience,receipts,
  push,go-online,shift-auto,indexes,message-service}.js`; hook lines in
  `services/delivery/driver-status-service.js` (`noteCourierWentOnline`) and
  `services/driver-shift/shift-notification-service.js` (`postShiftNoticeToInbox`); test
  `test/integration/courier-messages.js` (fake db + one real-Mongo group through
  `update-active-status`).
- **Courier routes** (`driverSelfAction`, identity = token id): `GET /api/courier-messages`
  (`{messages, unread}`, pinned first then newest), `GET …/unread-count` (`{unread, pinned:[ids]}`),
  `GET …/:id`, `POST …/:id/{seen,dismiss,answer}`. Answer errors are **400** (`NOT_A_QUESTION`,
  `UNKNOWN_OPTION`, `QUESTION_CLOSED`); anything not visible is 404.
- **Admin routes** (`checkAdminRole(["admin","manager"])`, master passes):
  `GET|POST /api/admin/courier-messages` (list filters `status`/`kind`/`source`),
  `POST …/audience-preview` (`{count, offline, sample}`), `GET …/targets` (companies, city areas,
  couriers with `online`), `GET|PATCH|DELETE …/:id` (drafts only for PATCH/DELETE),
  `POST …/:id/{send,archive}`, `GET …/:id/results` (`{counts, pushStats, rows, responders}` —
  responders ranked by `wentOnlineAt`).
- **Send**: one conditional `draft → sent` update (second press 409), audience frozen in
  `resolvedCourierIds` (strings), go-online also freezes `offlineAtSend` and fills
  `goOnline.until` (default +2h; it is also `expiresAt`). Delivery runs AFTER the response: a
  websocket frame `{type:"courier_message", data:{messageId, kind}}` to every targeted courier,
  and with `push: true` one `notificationService.sendNotification` per courier with a token
  (appType `shoofi-shoofir`, type `courier_message`, `localized` ar/he, device-default sound,
  8 at a time). `pushStats` lands on the message afterwards. `E2E_SANDBOX` pushes nothing.
- **Shift-auto**: `postShiftNoticeToInbox(appDb, notice, drivers, keyParts)` after each of
  `sendBookingOpenNotification` / `sendDailyAvailabilityReminder` / `sendWeeklyReminder`; never
  throws, so the push result is unchanged. `autoKey` (unique sparse) =
  `booking_open:<cityAreaId>:<weekStart>` | `daily_reminder:<date>` | `weekly_reminder:<weekStart>`.
  The push audience is unchanged (booking-open still pushes every `customers` doc of the
  region's companies, admins included); the inbox copy drops admins and blocked couriers.
  A freed waiting-list seat (`waiting-list-offers.js` `makeOfferNotifier`) also posts to that one
  courier's inbox after its push (`notice "waiting_list_offer"`, autoKey
  `waiting_list_offer:<shiftId>:<driverId>:<offerExpiresAt>`, expires with the 10-minute offer).

## 6. Crons (prod-only, Redis-locked; `docs/distributed-cron-jobs.md`)
`assignment-scheduler` (60s — assign due pendings) · `delivery-pickup-checker` (3m) ·
`delivery-completion-delay-checker` (4m; its courier push names the promise on the Israel clock,
`israelClockOf` — until 2026-12-04 it printed UTC, "10:25" for 12:25) **Owner decision (Sari, 2026-12-10): stores get NO
push about a late pickup or a late delivery — only the courier side is notified.** Neither cron has
a store-user push any more (removed in shoofi-server#798; before that it selected store users with
`isActive: true`, which no store user has — 0 of 428 in prod — so it never sent: 0
`pickup_delayed_store` / `delivery_delayed_store` records ever). Do not add one back. The
`pickup_delayed` / `delivery_delayed` websocket events to `shoofi-partner` remain, but the partner
app has no handler for them, so a store sees nothing. · `delivery-coverage-alert` (5m → `shoofi` DB, collection
**`delivery-coverage-alerts`**; `db.deliveryCoverageAlerts` is only the property binding,
`DatabaseInitializationService.js`; per pickup zone with an open visible store, see the block
below and CORE "The coverage alert counts PICKUP ZONES") · `store-delivery-availability` · `driver-shift` (hourly
deactivate off-shift / remind) · `driver-daily-hours` (precompute hours, 03:15 IL for the
previous working day; ⚠️ **known defect, not fixed as of 2026-12-10:** `processDay` calls
`computeDayBuckets` with no `openEnd`, which then defaults to the working-day end 09:00 — but at
03:15 that day has not closed, so a courier still online at cron time is credited straight to
09:00. Signature (for a courier online across 02:00): `outsideWorkingHoursMinutes` of exactly 7:00
(02:00→09:00) and a last stored interval ending exactly 09:00. Pay is unaffected (the phantom lies outside the 09:00–02:00
`inWorkingHoursMinutes` window), but `activeMinutes` is inflated and the stored doc disagrees with
any live computation of the same day. Fix shape: `openEnd: min(now, dayEnd)` as
`utils/driver-connected-hours.js` does. When a courier disputes hours, recompute the day live from
`driver-status-history` before trusting this doc) ·
`driver-inactivate` (**currently disabled** — commented out in app.js) · `customer-eta`
(every minute, lock `cron:customer-eta` — re-sets `customerEtaAt` ONCE when the courier collects
(`startedAt` + travel, marker `customerEtaCollectResetAt`, since 2026-12-04), skips a booking once
`arrivedAtCustomerAt`, raises `customerEtaAt` on the four delay signals and
sends the neutral delay push, max 1 per order and a missed pickup only once > 15 min late
(since 2026-12-03), and never for an order whose store pressed delay (the store's push claims
`delayNotice`, `claimStoreDelayNotice`); never writes `expectedDeliveryAt`; CORE invariant
22, shoofi-server `docs/order-tracking-delivery.md`).

**`delivery-coverage-alert`: what one record means.** Type `coverage` (the platform switch is the
separate `delivery_support` type, unchanged).
- `status`: `pending` (first run that saw the gap; not shown anywhere, dropped if the next run
  sees none) → `active` (second run in a row: SMS to the owner + email to `COVERAGE_ALERT_EMAIL`
  with every route of each dark zone) → `resolved`. The pending→active flip is a conditional
  `updateOne` on `{_id, status:"pending"}`, so only one run sends.
- `details.regions[]`: `{ regionId, regionName (nameHE||nameAR), activeZoneCount,
  uncoveredZones: [{ id, name, routeCount, reason: no_company|no_active_courier, routes, stores }] }`;
  `signature` = sorted `regionId:zoneId`. A changed signature while active rewrites
  `message`/`details` with no new SMS.
- `message` (the SMS), one line per region: `⚠️ אין שליח לאיסוף – {region}: zoneA, zoneB (2 מתוך 8
  אזורי איסוף)`, or `: כל האזורים` when every zone of the region with an active route is dark.
- Close: `resolveKind` `covered` (✅ SMS) | `quiet` (zones switched off or their stores closed; no
  SMS) | `legacy` (a record from before `details.regions`; ✅ SMS as before), with
  `resolveZones[].outcome`.
- Partly covered zones (some routes with a courier) are not reported: a store there still gets a
  courier for some dropoffs. Prod 2026-11-24..12-01: 22 alerts, all Kfar Qasem, at ~09:05 and
  ~18:00–20:00 daily, every one the three distant pickup zones served only by the خالد عامر company.
- HQ inbox (`services/hq/inbox-sources.js` `coverage`): one-line title from `details.regions` (a
  newline in a title breaks the Slack bold), the zones by reason as the detail, link
  `/admin/hq/inbox?item=coverage:<id>`. The admin's HqInbox does not read `?item=` yet, so the link
  lands on the inbox, not the card.

**`store-delivery-availability`: the alerts are noisy on the hour.**
- It runs every 30 minutes, around the clock, with no business-day gate, and writes `shoofi.store-delivery-availability-alerts`.
- Its `:00` run races the hourly `driver-shift` deactivation. The driver list is read before the hour's drivers go off, and the probes run after. So it opens `unavailable_despite_drivers` for every store: 123 at 00:01 and 147 at 01:01 on 2026-11-04, all resolved by the `:30` run.
- An alert a later run still finds keeps its `createdAt` and gets a new `updatedAt`.
- No reason means "every driver at capacity" or "outside shift hours". Neither the cron nor `checkStoreDeliveryAvailability` reads load (`maxOrdersByAdmin`).
- HQ's inbox (shoofi-server `services/hq/delivery-status.js`, `docs/hq.md` *Delivery off: one alert*):
  - counts a "despite drivers" alert only once `updatedAt > createdAt`;
  - alerts only inside the business day (`utils/shift-time.js`);
  - folds "delivery off for everyone" into one urgent item that carries each active driver's open deliveries / `getDriverCapacity`. Off for everyone means the `delivery_support` switch is off or no `isActive` driver.
  - every driver at his limit (none with `driverHasCapacity`) is NOT off: the customer check ignores load, so orders keep coming and wait in the `isPendingAssignment` queue. HQ shows a quiet "כל הנהגים מלאים" item (`delivery-full:`). It turns urgent once, as `delivery-late:`, when a queued delivery is 10 minutes past its `assignDriverAt` with no driver (`waitingForDriver`).
- The race itself is not fixed in the cron.

## 7. Data model (delivery-company DB)
⚠️ **Code names are property bindings, not collection names.**
`services/database/DatabaseInitializationService.js` binds `db.bookDelivery` →
**`book-delivery`**, `db.areasGeometry` → **`areas-geometry`**, `db.cityAreas` → **`city-areas`**,
`db.driverDailyHours` → `driver-daily-hours`, `db.driverShifts` → `driver-shifts` (but
`driverLocationHistory` really is camelCase — read the binding, never guess). In mongosh or a script that opens
collections by name, the camelCase name is a different, empty collection: it returns 0 rows
silently, which reads like "the customer is outside all coverage" or "no bookings". Two scripts
still open `collection('bookDelivery')` (`scripts/analyze-assignments.js`,
`test-delivery-status-notifications.js`), not the live data.

**Moving a driver to another company** is `services/delivery/driver-company-move.js` (admin
"העבר חברה", `POST /api/delivery/admin/driver/:driverId/move-company[/preview]`), never a hand
edit of `customers.companyId`: the company is copied onto `book-delivery` (`company`,
`driver.companyId` string), `shoofi.compensations`, `drivers-bonuses` and `driver-daily-hours`.
shoofi-server `docs/driver-company-move.md` has the table, the report blocker and the rollback.
- `bookDelivery` — `{status, isPendingAssignment, assignDriverAt, pickupTime, created,
  expectedDeliveryAt, area(embedded), company(embedded), driver(embedded), bookId,
  originalBookId, appName, customerLocation, order(snapshot), twinGroupId,
  twinPickupSequence, twinAssignmentMode, twinPeer, twinDegraded, *DelayNotified*,
  assignedAt, approvedAt, waitingInStoreAt(Date), startedAt, completedAt(Date), cancelledAt,
  isReadyForPickup, readyForPickupAt, customerEtaAt(Date), customerEtaHistory[],
  customerEtaCollectResetAt(Date),
  delayNotice{count,lastToldEtaAt,lastNoticeAt}, deliveredAt(Date),
  customerNearbyAt(Date), arrivedAtCustomerAt(Date), declinedDriverIds
  [ObjectId], declines[{driverId, reason, reasonCode, fromStatus, assignedAt, approvedAt,
  assignmentMethod, reassignedAt, at}], declinedAt}`. The decline fields are written only by
  `declineDelivery` (CORE invariant 27). `customerNearbyAt` / `arrivedAtCustomerAt` are the courier's manual
  taps (CORE invariant 23), absent before 2026-11-27 and on any booking he never tapped — they
  are not an arrival measurement (no GPS behind them).
  `customerEtaAt` is the customer's forward-only estimate — never confuse it with, or copy it
  into, `expectedDeliveryAt` (CORE invariant 22). Absent on bookings made before 2026-11.
  `customerEtaCollectResetAt` marks the one collect reset (CORE invariant 22), absent before
  2026-12-04 and until the cron sees the booking collected with a `startedAt`.
  ⚠️ `order._id` is an ObjectId on partner-accept bookings and a 24-hex **string** on bookings
  made over `POST /api/delivery/book` — query both forms (CORE invariant 21).
  ⚠️ Fields that are not what they look like (CORE invariant 11): `readyForPickupAt` exists
  only if a driver was already assigned when the store pressed ready — the full store-ready
  source is `shoofi.orderFlowEvents` `status_change` status `"3"`. `company.storeName` and
  `driver.name` are never populated — use `company.nameHE`/`nameAR`, `driver.fullName`.
  There is **no GPS-derived arrival field**: the optional "waiting in store" tap writes
  `waitingInStoreAt` (since shoofi-server#485; absent on older status-`5` rows) and the
  `delivery_waiting_in_store` flow event; otherwise `driverLocationHistory` within 150 m of
  `storeLocation`. Assignment lag =
  `assignedAt − max(assignDriverAt, created)` (CORE invariant 2), never `− assignDriverAt`.
- `courier-messages` / `courier-message-receipts` (`db.courierMessages` /
  `db.courierMessageReceipts`) — the courier inbox (§5c). Receipts are unique on
  `(messageId, courierId)` with `courierId` a STRING; `wentOnlineAt` / `wentOnlineSource` only on
  go-online calls (CORE invariant 29).
- `store` (company) — `supportedCities[ObjectId], supportedAreas
  [{areaId,price,minOrder,eta}], isControlledByAdmin, manualAssignmentOnly, accounting,
  nameHE, nameAR`.
  ⚠️ **No `location` and no `coverageRadius`** — verified 2026-09-29 as the union of every key
  across all 173 documents. Do not reach for `company.location` as a fallback position for a
  courier: it is `undefined` for every company, so `company.location.coordinates[0]` throws,
  and inside `calculateDriverScore` that lands in the catch and returns `score: 9999` with
  `distanceToStore: 0` — silently mis-ranking instead of erroring.
- `customers` (drivers) — `role, isActive, isOnline(sticky-true — NOT availability),
  companyId(string), currentLocation, lastLocationUpdate, lastFixAt, locationMetadata,
  personalSupportedAreas[areaId], maxOrdersByAdmin,
  storeAssignmentMode, assignedStoreAppNames[], lastAppVersion, lastAppPlatform,
  lastAppVersionAt(Date)`. The last three are the courier's app build (since 2026-12-04, CORE
  invariant 23): the STORE binary version from the `app-version` header (not the OTA), written
  only on a change by `services/delivery/driver-app-version.js`; absent on a courier who has not
  collected, delivered or opened his list since.
  ⚠️ `isOnline` is on the documents but means nothing, and
  `lastFixVerified` (bool, since feat/order-tracking) says whether a driver token signed the
  last fix; only a verified fix reaches a customer.
  `isAvailable`/`availabilityReason`/`lastAvailabilityUpdate` are populated on **0** drivers
  — which is why they are not in the list above at all. `isActive` is the only availability
  flag; see §5 and CORE invariant 4. Matching a driver: `role:'driver'` is 242 docs and
  `isDriver:true` is 243 (2026-09-25) — the one extra is a `role: "admin"` row, the
  company's admin login, which **also takes jobs when `isActive`** (~1,164 in 30 days on
  that account) and must be flagged in per-driver tables (CORE invariant 6). So a complete
  sweep is `{$or:[{role:'driver'},{isDriver:true}]}`, equal today to
  `role:{$in:['driver','admin']}` — which is the form dispatch itself queries, and the one
  to prefer, since `isDriver` is request-body-supplied and an admin created without it would
  be dispatchable yet invisible to the `$or`.
- Geo: `cities, parentCities, cityAreas, areas, areasGeometry`. Ops: `driverStatusHistory,
  driverLocationHistory(30-day TTL on `expiresAt`), driverShifts, driverDailyHours, deliveryConfig`.
  `deliveryConfig` (collection `delivery-config`) documents by `type`: `driver-assignment`,
  `twin-order`, and `customer-tracking` = `{mapPilotPhones: [...]}`, the staff map pilot
  allowlist (digits compared, leading 972 = 0; absent/empty = map off; re-read at most once a
  minute per server; no deploy). Edited in the admin site's הגדרות הקצאת נהגים screen
  (`src/views/admin/settings/MapPilotCard.tsx`) through `routes/admin/customer-tracking-config.js`:
  `GET /api/admin/customer-tracking-config` (each phone + the customer's `fullName` when one
  has it), `POST …/map-pilot-phones {phone}`, `DELETE …/map-pilot-phones/:phone`; roles admin +
  manager (master passes). Writes store the phone normalised, refuse anything not 9–10 digits
  (400), never add a phone twice in another spelling, remove every stored spelling, refresh
  this server's cache at once, and land in `admin-audit-log` (`add_map_pilot_phone` /
  `remove_map_pilot_phone`). A hand `$addToSet` / `$pull` still works.
- `delivery-issues` (code `db.deliveryIssues`, **hyphenated**, new Nov 2026, §5b) — one courier
  problem report per doc: `{deliveryId(ObjectId), bookId, originalBookId, appName,
  orderObjectId(ObjectId|null), driverId(ObjectId), driverName, kind, items[{index,name,qty}],
  decision, outcome, waitedSeconds, arrivedAt(Date), note, deliveryStatus, status:"open"|"handled",
  createdAt(Date), handledBy{id,name}, handledAt, statusHistory[], updatedAt}`. Indexes built at
  boot in `DatabaseInitializationService` (`{deliveryId,driverId,createdAt}`,
  `{status,createdAt}`, `{createdAt}`), never awaited before an insert.

## 8. Cross-domain edges (hand off, don't reach in)
- **ORDERS (you're the callee)**: at partner-accept `routes/order.js` builds `deliveryData`
  and fire-and-forgets `deliveryService.bookDelivery(...)` — **only if the GLOBAL switch
  `shoofi.store {id:1}.isSendNotificationToDeliveryCompany` is on** (else NO bookDelivery is
  created platform-wide, §10). Order cancellation mirrors into `bookDelivery` (→ `-3`) on the row located by
  `deliveryRowFilterForOrder` and written by its `_id`. You don't edit `order.js`.
- **PAYOUTS = accountant**: driver/company pay (`routes/driver-reports.js`, `driverDailyHours`,
  `shoofi.compensations`) and MASAV are the accountant's. You provide the delivery data; they compute pay.
- **NOTIFICATIONS**: driver/store/customer push + WS (`driver_location_update`,
  `driver_status_updated`, `pickup_delayed`, `delivery_delayed`) via the notification domain.
  `courier_updated` (store tablet, CORE invariant 21) is sent by delivery code itself through
  `websocketService.sendToAppAdmins`; that transport's single-process reach is the notification
  domain's to fix.

## C — Client repos (full-stack)
### C1. shoofi-shoofir — DRIVER app (the main delivery client)
`app-type: shoofi-shoofir`, default `app-name: delivery-company`. **Location**:
`hooks/useDriverLocationTracking.ts` (fg 10s) + `utils/locationBackgroundTask.ts`
(background, requires "always" permission), both POST `delivery/driver/location`, with an
AsyncStorage offline-retry queue. **Availability/active**: `delivery/driver/availability`
+ `.../update-active-status`. **Shifts**: `services/driverShiftService.ts` → `/driver-shift-manager/*`.
**Assignment**: arrives via push/WS (not polling); lifecycle actions POST `delivery/driver/order/*`
(`approve`/`waiting-in-store`/`start`/`complete`/`cancel`, and `decline` with `reason` and/or
`reasonCode`, whose UI is the courier redesign's separate shoofir PR, from `screens/delivery-driver/index.tsx`
and `notifications.tsx`) with `driverId = userDetails.customerId`. The redesign task screen
(`screens/delivery-driver/task.tsx`, feat/courier-bonuses line) adds two customer taps through
`utils/courier-arrival.ts`, body `{orderId}` only: «وصلت عند الزبون» keeps its local step
(`task-local-state.ts`) and calls `arrived-at-customer` in the background (any failure or an old
server's 404 never stops the courier; «أبلغنا الزبون إنك وصلت» on success), and an optional
«قريب من الزبون، بلّغه» button on the to-customer step calls `nearby` once, then reads «أبلغناه»
(hidden at the door and for delivery-only). One call for a twin (the first status-3 side); the
server stamps the other half (CORE invariant 23). The server takes the driver from
the token: a different body `driverId` is a 403, and a delivery not assigned to it is a 404 (CORE
invariant 19). The order list is `POST delivery/list {customerId}` (own id; a company admin of an
`isControlledByAdmin` company gets its company's rows). Order details are `GET delivery/order/:id`,
for the driver's own deliveries and, for a company admin, its company's.
**Status `1` reaches a plain driver only when his app asks for it** (shoofi-server
`services/delivery/driver-list-scope.js`, called from the `/delivery/list` handler in
`routes/delivery/orders.js`): for `role` `driver`/`employe`, a `statusList` containing `"1"` drops
the status filter entirely (every own row in the 28h window, `1` included); any other `statusList`
(every app before the offer) keeps the old behaviour — the status filter REPLACED by `{$ne: "1"}`,
the client's list ignored. Replaced, not narrowed, on both branches: the app reads `-2`/`-3` rows it
never asked for to say "cancelled". Scope stays `driver._id` = the signed-in courier; the company-admin
branch is untouched. The courier app asks for `1` (`stores/delivery-driver/index.ts`
`defaultStatusList`) and shows such a task as a **full-screen new-task offer**
(`components/courier-offer/TaskOfferOverlay.tsx`, rules in `utils/task-offer.ts`, unit-tested): map
(store, customer, straight line, courier), payout (`courierEarnings`, as the task screen's offer
step), stops, straight-line distance printed with `~`, cash collect / pay store, the full order, ONE
button «اقبل المهمة» («اقبل الاثنين» for a single-mode twin pair = one offer) → the existing
`driver/order/approve`. **No decline and no countdown** (owner, 2026-12-01; `DECLINE_ENABLED` stays
false). A company admin (`role === "admin"`) delivers too (owner, 2026-12-02): he gets the offer for
a task assigned to HIM (his list also carries his company's other "1" rows; `isMyOffer` drops them by
`driver._id`). A row routed to him (`isRoutedToManager`: `assignmentMetadata.routedToManager`, else
the `manual-admin-routed` method from an older server) is never an ACCEPT offer: a manager-dispatch
company's manager gets the same screen in DISPATCH mode (`dispatchOfferTasks` / `allOffers`,
`isMyDispatchOffer`) with two buttons, «أوصلها بنفسي» (the same approve) and «عيّن كابتن»
(`DriverReassignModal`, `isAssign`), plus a ✕ that hides it on the phone only (CORE invariant 30).
A twin's mirrored side carries the flag too, so the pair is one dispatch offer. Never an offer for an
unknown role. Accepting anywhere marks that task's unread `type: "order"` notification read on the
server (`services/delivery/approve-clears-notifications.js`, called un-awaited by
`driver/order/approve` for the booking and its single-mode twin peer, also on `alreadyApproved`), so the
bell never offers «موافقة» for a task already his.
One at a time, oldest `created` first. It reads the order list only, so it appears whenever the list
refreshes: the new-task push / websocket frame, app start, back to the foreground, a tapped new-task
push (`hooks/use-task-offer-triggers.ts`, mounted once in `main.tsx`). A task no longer his
(`ORDER_CANCELLED`, 404) closes the offer with «المهمة لم تعد متاحة». The bell's «موافقة»
(`notifications.tsx`) still approves too, and the offer then closes by itself. Against an older
server there are no `1` rows: no offer, the bell as before. Admin assigns of a pending booking and
company-admin reassigns land at `2` (no offer), with two exceptions for a manager-dispatch company
(CORE invariant 30): staff assigning its manager land at `1` routed to him (his dispatch offer), and
its manager handing a job to one of his couriers lands it at `1` on that courier (his accept offer;
pushed as `type: "order"` so an app without the offer accepts it from the bell). The manager's card
then reads «بانتظار قبول الكابتن» (`isAwaitingCourierAcceptance`, `OrderCard` + `TwinOrderCard`).
**Road route + ETA on the offer — `POST /api/delivery/driver/route`** (shoofi-server
`routes/delivery/driver-route.js` → `services/delivery/courier-route.js`, `docs/courier-road-route.md`;
gate `driverSelfAction`). Body `{bookId | twinGroupId, from?: {lat,lng}}`; only the courier's OWN
live bookings (`driver._id` = him, status 1/2/3/5, string or int), else **404**; a single-mode twin
side brings its peer. ONE Mapbox Directions v5 request per uncached call
(`GET …/directions/v5/mapbox/driving-traffic/{lng,lat;…}?geometries=geojson&overview=full&steps=false&alternatives=false`,
6 s timeout): waypoints courier (`from`) → each store not collected (status ≠ 3) in
`twinPickupSequence` order → the customer (no customer stop for a store-booked
`isApproximateLocation` town point). Answer `{provider:"mapbox", legs:[{fromKind,toKind,toBookId?,
durationSec,distanceM,startIndex,endIndex}], geometry:[[lat,lng]…], durationSec, distanceM, cached}`
— indexes split the geometry at Mapbox's snapped waypoints — or `{provider:"none", reason}`
(`no_token`, `sandbox`, `timeout`, `network`, `http_<n>`, `mapbox_<code>`); **never a 5xx**.
**Token:** `shoofi.amazonconfigs {app:"mapbox"}.ACCESS_TOKEN` (or env `MAPBOX_ACCESS_TOKEN`, which
wins), re-read every 5 min; never in a response, never logged (the URL carries it — never log the
URL or an axios error). **Cache:** in-process LRU, 500 entries, 10 min, per container (Redis may be
off); key = the waypoints, the courier's `from` snapped to a ~300 m grid (0.0027°), booking ids NOT
in the key (couriers share). No separate per-order store→customer cache. **Sandbox:**
`E2E_SANDBOX` → no outbound call. **Usage:** `delivery-company.courier-route-usage
{_id:"mapbox:YYYY-MM"}` `$inc` calls / ok / failed / cacheHits + one log line per call. **HQ Slack alerts** (`services/delivery/courier-route-alerts.js`, `urgent` via `services/hq/notify.js`): Mapbox failing — `no_token` / `http_401|403|429` at once, anything else after 3 in a row per container, ≤1 an hour across containers (claim `{_id:"mapbox:alerts"}.failAlertAt`); and the month's `calls` at 80% / 100% of `amazonconfigs {app:"mapbox"}.MONTHLY_FREE` (default 100,000), each once a month (`limitAlert80/100` on the month doc). **App**
(`utils/courier-route.ts`, `getCourierRoute`): asked once when the offer opens and once more if the
courier's fix arrives later; `TaskMap roadPath` draws the road (courier → store dashed, rest solid)
and the sheet prints «إلى المطعم 6 د · 2.1 كم»; loading / `none` / an older server's 404 keep the
straight lines and "~" figures. Not on the task screen yet (the to-customer leg is the next ask).
Own records, all gated to the signed-in driver since 2026-11-16 (CORE invariant 19):
`delivery/company/employee/:id` (profile, own id), `delivery/driver/stats`,
`delivery/driver/notifications`, `delivery/driver/earnings` (no screen calls it).
**The driver note is unreachable from the app:** `components/delivery-driver/NoteModal.tsx` posts
to `DELIVERY_DRIVER_API.ADD_NOTE` / `DELETE_NOTE`, which `consts/api.js` has never defined, so the
request goes to `delivery/undefined` (404) and never reaches `delivery/driver/order/note`.
⚠️ **A few driver-app routes still have NO auth** (the `NOT_YET_GATED.driver` list in
`test/integration/delivery-driver-loop-admin-auth.js`, which may only shrink; re-read on shoofi-server
main 2026-11-30): `driver/availability`, `driver/:driverId/location-history`,
`driver/notifications/read`, `notifications/admin`, `available-drivers`, `areas/by-city/:cityId`,
`location/supported`, and `driver/location` (optional auth: a token-less fix is stored
`lastFixVerified: false`). They take the driver id from the body or URL. Their responses are
redacted (`response-redaction.js`), but anyone can read or write as any driver on them.
**Redesign routes (§5b):** store status, problem reports, `me/stats`, `me/active-time` —
`utils/courier-api.ts`, every reader optional.
`DELIVERY_STATUS` copy = `1..4` (`consts/shared.ts`). Key: `stores/delivery-driver/index.ts`,
`screens/delivery-driver/*`, `hooks/{useDriverLocationTracking,use-websocket}.ts`.
**Company-admin dispatch lives HERE, not in partner:** an admin of an `isControlledByAdmin`
company (`profile.role === 'admin'`, `screens/delivery-driver/index.tsx`) gets `isAdmin`
passed into `OrderCard`, which renders the assigned-driver row + `DriverReassignModal` →
`POST delivery/admin/:adminId/order/:orderId/reassign`. This is the **only** mobile surface
that picks a driver. The same admin manages its own fleet in `screens/delivery-driver/manage-drivers.tsx`
(`delivery/admin/:adminId/{drivers, driver/add, driver/update/:driverId, driver/:driverId}`), and
`payments.tsx` reads `delivery/admin/:adminId/drivers` for its driver picker. All five send
`adminId = userDetails.customerId`, which is the token's own id. The server requires exactly that
(`companyAdminSelf`, CORE invariant 19): another id in the URL is a 403.
shoofir's only call into the six routes outside that prefix is `delivery/book/:bookId`, from
the inherited customer order-timer (`screens/order/active`). There a driver gets only its own
deliveries, and a company admin also gets its company's. Twin pairs collapse into `TwinOrderCard` (`groupTwinPairs`, unless
`twinAssignmentMode === 'split'`), so anything admin-only must be wired into BOTH cards or
it silently does not exist for twins.
**Delivery-only:** `components/delivery-driver/OrderCard.tsx` renders a `طلب يدوي` badge on its
own row and **replaces the order table with a two-line money block** (تدفع للمتجر / تحصّل من الزبون,
both `order.price`) — the order panel would otherwise render an all-zero table, since there is
no order.
**Dropoff details under the address (2026-11-10, shoofir `feat/driver-sees-address-note`):** both
`OrderCard` and `TwinOrderCard` render, under the street line, (a) a building line from
`floorNumber` / `apartmentNumber` / `entrance` («طابق 2 · شقة 4 · مدخل ب», only the parts that are
non-blank) and (b) the customer's **landmark note** `order.order.address.notes` («علامة مميزة للسائق»
in the customer app) in a **blue** banner, labelled «علامة مميزة:». It is deliberately a sibling of,
and NOT the same as, the amber «ملاحظات للمندوب» banner, which is `order.order.commentToCourier`
(typed at checkout). Landmark sits with the address, the checkout comment stays where it was below
it; either renders only when non-blank. The share-to-WhatsApp text in `OrderCard` adds the same two
lines under the address line. Logic is the pure `utils/address-details.ts` (Arabic/Hebrew labels
inline, because translations are DB-served), pinned by `utils/__tests__/address-details.test.ts`.
All four fields ride the existing `'order.order.address': 1` whitelist in `POST /api/delivery/list`
(`routes/delivery/orders.js`) — no server change. **They are a snapshot from booking time:** the
address object is copied onto the order at checkout and onto `bookDelivery` at booking, so a
customer who edits the saved address afterwards does NOT change what the courier sees. Writing and
cleaning those fields on the saved address (≤ 200 note / ≤ 20 others, add keeping
apartment + entrance) is `customers` CORE invariant 20. For a twin pair the values come from
whichever leg carries them (one customer, one dropoff), rendered once in the shared header.
A delivery-only booking has no `order`, so neither line ever renders there.
**Restaurant note and meal notes (2026-11-20, shoofir + server `feat/driver-notes-visible`):**
`OrderCard` renders `order.order.commentToStore` (the customer's note to the restaurant) in a
light-blue banner labelled «ملاحظة الزبون للمطعم» / «הערת הלקוח למסעדה», right under the amber
courier banner. `TwinOrderCard` renders each leg's own note inside that store's pickup block (one
note per store, orders CORE invariant 25), never in the shared header. `OrderItemsModal` shows each
item's `note` under the quantity, labelled «ملاحظة للوجبة» / «הערה למנה». Logic is the pure
`utils/customer-notes.ts` (`getCommentToStore`, `getItemNote`, labels take the language), pinned by
`utils/__tests__/customer-notes.test.ts`. Server side: `POST /api/delivery/list` needed
`'order.order.commentToStore': 1` in its whitelist (pinned by
`test/integration/delivery-comment-to-courier-projection.js`); `items[].note` already rode the
whole `'order.order.items': 1`. Both are booking-time snapshots like the address.
**Dead/inherited (leave alone):** `services/deliveryDriverService.ts` (legacy fetch dup,
`app-name: shoofi-app`), `getNearbyOrders`/`getSchedule` (no UI callers), customer-app city/address remnants.

### C2. shoofi-delivery-web — ADMIN (delivery control + area config)
`app-type: shoofi-admin`. **Management**: `apis/admin/delivery/*` → `delivery/admin/{assign,
reassign,cancel,drivers,orders,alerts}` (plus `driver-shifts/*` reading `delivery/admin/drivers`, and
the area tools in `apis/admin/delivery/driver-availability-monitor.ts` →
`delivery/admin/{driver-availability-monitor[/mock-test], city/quick-add, area/quick-add,
city/:cityId/companies-preview, stores/sync-supported-cities/{preview,apply},
cityarea/:id/missing-connections, areas/bulk-create}` and `store-availability-alerts[/run]`).
It is the only caller of those 18 routes, and the server takes any `DASHBOARD_ROLES` token on them
(`deliveryDashboardAdmin`, CORE invariant 19). The web never calls the `/:adminId/` company-admin routes.
The legacy pages `/delivery-list`, `/delivery-order`, `/add-customer` and `/employe-payments` (unprotected
routes in `src/index.tsx`) are the only callers of `delivery/{update, book, create-customer,
employe-list, employe-payments}`, now dashboard-token only. `views/admin/driver-routes` posts
`delivery/list` for any driver, and the order card reads `delivery/order/:id`.
`POST delivery/admin/order/cancel` has **no client at all** on main (only the root script
`test-delivery-status-notifications.js`); the web cancels through `delivery/admin/cancel` (`CancelDeliveryModal` → `buildCancelDeliveryData`: `{deliveryId: deliveryOrder._id, bookId}`, never `bookId` alone); boards `DeliveryMonitor`, `DeliveryListAnalytics`,
`OpsDashboard`. **Live driver map**: `GET delivery/drivers/locations` + WS
(`views/admin/driver-locations/DriverLocationsMap.tsx`); its pins and the restaurant↔customer
colour pairing (`getOrderColor(bookId)`, a hash into a fixed 15-slot palette) live in
`src/utils/driver-map-markers.ts` so every admin map draws the same order in the same colour.
The live-ops board (`views/admin/live-ops/`) reads `POST analytics/deliveries` like the delivery
list, resolves `pickupTime` (bare `"HH:mm"`, wraps at midnight) against `expectedDeliveryAt`,
and re-assigns through `delivery/admin/reassign` with the same 409 `needsConfirmation` handshake.
**`AssignDriverModal`** (order card, shown only when `GET delivery/order/:id` found no booking) sends the
whole store order to `delivery/admin/assign` with `supportsConfirmation: true` and the same 409 →
`confirmTextFromError` → `forceAssign: true` handshake. It asks for its list with
`getAvailableDrivers(order._id, order.storeData.appName || order.appName)`, so the server ranks a
booking-less store order (CORE invariant 24).
**shoofir company admin** (`DriverReassignModal`, `utils/admin-dispatch.ts`) asks
`GET delivery/admin/:adminId/drivers?orderId=` and shows the server's rank, distance/ETA and reason
chips, with over-limit and late in red. «تأكيد التعيين» is the only confirmation; success is a toast.
The store-rule 409 is resent with `forceAssign`. An order waiting on him shows «بانتظار التعيين»,
and `AdminAssignAlert` on his dashboard opens the picker for it.
**Staff pickers and a manager-dispatch company** (CORE invariant 30): the server drops its couriers
from every `GET delivery/admin/drivers?orderId=` branch and refuses them on every assign route with
409 `MANAGER_DISPATCH_ONLY`; `ReassignDriverModal`, `AssignDriverModal` and `TwinAssignDriverModal`
print `managerDispatchRefusalText` (`utils/sub-drivers.ts`). The plain list (no `orderId`) keeps them,
marked `isSubDriver: true`, because the shift screens read it; `TwinAssignDriverModal` filters them.
`analytics/deliveries` projects **`isFutureOrder`** (`bookDelivery.isFutureOrder`, written by
`services/delivery/book-delivery.js`). The board uses it for a sixth delivery group,
**`future`** (הזמנות עתידיות): a future booking with no courier whose pickup is further away than
`futureEscalateMinutes` (default 60, server-stored in `shoofi.liveOpsSettings`) parks there
instead of reading as hours of "pending allocation". Inside that window it escalates to
"at risk"; once a courier holds it, it follows the normal groups. A server without the
projection reads `false`, which keeps the old behaviour. Future orders are joined to their
booking by `bookDelivery.bookId = order.orderId` in `GET /api/admin/live-ops/upcoming`, which
shows "booked / courier" inside the 6 h booking window.
Its **couriers-per-zone** chips (`live-ops/components/ZoneBar.tsx`, `logic/zones.ts`) re-implement
the navbar zone bar (`components/Navbars/AdminNavbar.js`, inline, not exported) with the SAME reads
and rules: `GET delivery/city-areas`, then per region `delivery/company/employees?cityAreaId=`
(active = `isActive === true`, no location = no `lastLocationUpdate` in 10 min) and
`delivery/city-area/:id/disabled-areas`. A region reads **shut when ANY `areas` connection in it is
`isActive:false`** (there is no zone-level flag), and "כבה"/"הפעל" are
`POST delivery/city-area/:id/bulk-toggle-areas {isActive}`, the navbar's own call, so the
availability trace and the admin audit row are unchanged. That endpoint takes **no reason and no
duration** (the server hard-codes the trace reason) and has **no role check**. Zones are re-read at
most every 30 s, because `company/employees` counts every courier's open bookDelivery rows per call.
**Sub-drivers** (CORE invariant 30): `company/employees` puts `isControlledByAdmin` and
`manualAssignmentOnly` on each employee's `company`; the NAVBAR splits a manager-dispatch company's
`role:"driver"` couriers out (`splitSubDrivers`, `utils/sub-drivers.ts`) into a grey «נהגי משנה /
سائقون فرعيون» chip + list per region, information only, and leaves them out of «פעילים», «ללא
מיקום» and the capacity flags (the manager stays in). The live-ops `ZoneBar` does not split them yet.
The live-ops board labels a status-"1" row the manager still holds «אצל המנהל — טרם שובץ» instead of
«ממתין לאישור שליח» (`LiveTask.heldByManager` ← `assignmentMetadata.routedToManager`, which
`GET analytics/deliveries` projects as a named subfield; `stageLabel(…, heldByManager)` in
`live-ops/logic/stepper.ts`). Once he hands it on the flag clears and the courier's wait reads as usual.
**The area/coverage CONTROL PANEL**
lives here: `views/admin/delivery-areas/*` — full CRUD for cities, parent-cities, city-areas,
delivery-areas, company-areas, geometries (draw/fill-gaps/suggest). **Config**:
`views/admin/settings/DeliverySettings.tsx` (`admin/delivery-config`, `admin/twin-order-config`).
Shift admin: `apis/admin/driver-shift-manager.ts`. `DELIVERY_STATUS` copy = **all eight**
values, cancellations included (`src/consts/shared.ts:57-66`) — not `1..5`; the `status: -3`
cancel two lines below is sent from this very copy. Its Hebrew labels are
`DELIVERY_STATUS_TEXT_HEBREW` (`:77-86`), also all eight, and **that map is the only one a
screen may render from**. A screen that keeps a local partial copy of it draws an EMPTY cell
for the statuses it omits: `DeliveryListAnalytics.tsx` did exactly that with the three
cancellations commented out and no `||` fallback, blanking 1,194 of 96,061 bookings — `-3` is
the second most common status in `delivery-company.book-delivery` after `"4"`. Every other
delivery-status renderer in the repo falls back to the raw value
(`shared/opsDashboardUtils.ts`, `live-ops/logic/stepper.ts`), and so must any new one, because
`"0"` is reachable and is in no enum: `POST /api/delivery/update` → `updateDelivery`
(`services/delivery/book-delivery.js`) `$set`s the request body unvalidated (minus its identifier
keys) and branches on it. No client has ever done that successfully, though. The legacy
`/delivery-list` page echoes the whole row including `_id`, which `updateDelivery` refuses, as
Mongo's immutable-`_id` error did before (CORE invariant 20).
**Delivery-only:** `DeliveryListAnalytics.tsx` marks these rows with a `ידנית` badge and shows a
`ביטול משלוח` button — `isDeliveryOnly && !CLOSED_DELIVERY_STATUSES.includes(status)` — which
POSTs `delivery/order/status/update` with `status: -3`. That route clears `isPendingAssignment`
and pushes the driver a cancellation (see CORE invariants 12–13). The web is the route's only
caller, and so it takes only a dashboard token (`deliveryDashboardAdmin`, CORE invariant 19), as
does `delivery/driver/:id/orders`, the live-ops place cache's per-courier fallback
(`apis/delivery/get-driver-orders.ts`).
This is where a human curates coverage — treat it as the source of truth UI for §1/§4.

### C3. shoofi-partner — STORE-OWNER (booking trigger + coverage check)
`app-type: shoofi-partner`. Books delivery: `order/book-delivery` (`{updateData:{isDeliverySent},
orderId}`; the server writes **only** `isDeliverySent` (boolean) — `BOOK_DELIVERY_UPDATE_FIELDS` in
`routes/order.js` — drops and logs any other key, and answers 400 when nothing allowed is left; it
used to `$set` the whole `updateData`. `readyMinutes` is read for the booking's `pickupTime`, never
written), `order/book-custom-delivery` (ad-hoc), reads `delivery/book/:bookId` +
`delivery/order/:orderId/driver` (`getOrderDriverDetails`: the order list v1/v2, school orders,
and the delivery-only list, which passes the booking's own `_id`). The server answers only for
the token's own store (`bookDelivery.appName = storeUsers.appName`, CORE invariant 19).
Another store's id is a 404. `delivery/store/order/cancel` takes the same store token, but
nothing in partner calls it. Store-side coverage/ETA: `hooks/useAvailableDrivers.ts` →
`POST /delivery/available-drivers` (`stores/shoofi-admin`). Key: `stores/orders/index.tsx`,
`screens/book-delivery/*`, `hooks/useAvailableDrivers.ts`.
**Delivery-only booking (§2b) lives here:** `screens/delivery-only/{book,list}/index.tsx`,
`stores/delivery-only/index.ts` (`isBookable = enabled && towns.length > 0`), `reasons.ts`.
The town dropdown is `react-native-dropdown-picker`, whose list renders **inline** — siblings
after it paint over it, and `zIndex` fixes only iOS while `elevation` reorders the whole
subtree on the Urovo POS, so the quote lines below it are unmounted while it is open.
**Partner has NO driver-assignment surface** — it books and reads, it never picks a driver.
**Courier status on the order card (§2c):** the list rows of `POST order/admin/orders` carry
`courier` and the server sends `courier_updated`; the v3 list
(`screens/admin/order/list/index.v3.tsx` `WsOrderEvents`) must add that type to its refetch
filter, and `components/orders-v3/OrderCardV3.tsx`'s memo comparator must compare `courier`.
**Dead/inherited (leave alone):** `components|screens|stores/delivery-driver/*` (a pre-admin
copy of the shoofir driver UI — no `isAdmin`, no reassign, no `DriverReassignModal`, and no
navigation entry point despite being registered in `navigation/MainStackNavigator.tsx`),
customer-app city/address remnants, `screens/menu/menu.tsx.backup`.

### C4. shoofi-app — CUSTOMER (quote + ETA + courier status)
`app-type: shoofi-shopping`, `Token`. **Before the order:** `POST /delivery/available-drivers`
(`stores/shoofi-admin` `fetchAvailableDrivers` → `shoofiAdminStore.availableDrivers`) is the
delivery quote. `area.price` is the fee posted as `shippingPrice`, `area.minETA/maxETA` the ETA
lines, and `available`/`isAreaSupported`/`isDeliveryPaused` the coverage decisions (see §4 `POST /api/delivery/available-drivers`;
`area` present ≠ supported). ⚠️ **The quote cache is keyed on the customer point only — known
defect, not fixed as of 2026-12-10.** The re-fetch guard `sameCustomerLocation`
(`components/total-price/index.tsx`, `screens/checkout/index.tsx`) compares
`shoofiAdminStore.customerLocation` with the address pin and skips the fetch when a quote is
already held; the store is not part of the check. Switching to another store at the same address
therefore keeps the previous store's area (fee + ETA) until something else re-quotes (an address
pick in `components/address/*`). `shoofiAdminStore.clearAvailableDrivers` would reset it but has
no caller. **After the order:**
`delivery/book/:bookId` with `order.orderId` (`ordersStore.getDeliveryByBookId`). It is used by
the `order-timer.tsx` in `screens/order/{active,history,item}` and by
`twin-active-order-header.tsx`, both polling every 30 s, and it reads only `status` and
`expectedDeliveryAt`. The server returns only the customer's own delivery
(`order.customerId = token id`, CORE invariant 19). Another customer's delivery is a 404,
which the twin header already treats as "no booking yet". A 401 opens the app's sign-out
dialog, but every screen that polls this route already sits behind the auth-gated
`order/customer-active-orders`. The app never calls `delivery/order/:orderId/driver`.
**Since order tracking (CORE invariant 22)** a customer token gets `customerBookingView`, not
the snapshot: `{_id, bookId, appName, status, created, pickupTime, expectedDeliveryAt,
customerEtaAt, isDelayed (current estimate > promise + 5; false once arrived), deliveredAt, startedAt, customerNearbyAt, arrivedAtCustomerAt,
mapAvailable, driver: {firstName, phone}|null, order: {_id, orderId}, twinGroupId}` — `driver` only at status 3, never a last name or an id (the phone since 2026-12-04, for the courier WhatsApp button). The app
should send the order's Mongo `_id` (unique; both stored forms match) and count down from
`customerEtaAt`. With `mapAvailable` it polls
`GET delivery/customer/order/:orderId/driver-location` every 10 s
(`{available:false}` | `{available:true, lat, lng, at}`). Since 2026-12-04 the app ignores
`isDelayed` (no delay line for a delivery order; the push is the notice). The delay push arrives as
`type: "order_delay"` with `data {type, orderId, orderNumber, appName}`; the courier's manual
taps as `courier_nearby` / `courier_arrived` (CORE invariant 23; read by shoofi-app#172).
**Store lists (data only, 2026-12-06):** home v2 `storesMap` cards and search `stores[].store`
carry optional `etaMin`/`etaMax` (§4 "Store-list ETA") and `rating`/`ratingCount` (customers
reference 5l). `helpers/store-distance.ts` `storeDistanceKm(store, customer)` gives the
straight-line km from `store.location` (GeoJSON `[lng, lat]`), `null` when unknown; its
`StoreSortFields` type names the four server fields. No screen reads any of them yet — the sort UI
and whether ratings are public are the owner's open decisions.

## 10. Known status / flagged for verdict (do NOT silently "fix")
1. **CONFIRMED BUG — FIXED** (partner PR #4): partner `DELIVERY_STATUS` was `0..3`, off by one
   from the server's `1..4`, so `order-timer.tsx` showed "delivered" at pickup. Partner constants
   aligned to the server. **Server `consts/consts.js` is the single source of truth** — clients copy it.
2. **Delivered-status ambiguity server-side** — `consts/consts.js` says `4`, but
   `updateDelivery` legacy uses `"0"`, and the driver location broadcast filters on `{2,3,5}`;
   the delay-checker doc says `4`. Trust `consts/consts.js`; flag before relying on a literal.
3. **CLARIFIED (human-confirmed):** `isSendNotificationToDeliveryCompany` is a **GLOBAL
   platform switch** read from the central `shoofi.store {id:1}` — the master on/off for the
   delivery-company/driver integration. When off, **no `bookDelivery` is created platform-wide**.
   The **per-store** `storeData.isSendNotificationToDeliveryCompany` reads (`order.js/5351/5422`)
   are **LEGACY — ignore them**; the central flag is authoritative (hands-off cleanup per §1c policy).
4. **KNOWN — KEEP (by design):** the scored-assignment recency filter is intentionally
   disabled (`delayed-assignment.js`) — stale-location drivers are still eligible on purpose
   (don't starve assignment). Do NOT re-enable it without an explicit task.
5. **`driver-inactivate-cron` disabled** (commented in app.js) — confirm intended.
6. **Dead/inherited** across clients (per `_shared-guardrails.md` §1c) — noted above; hands-off.
7. **Fixed (shoofi-server #623, merged 2026-11-30):** `POST /api/delivery/driver/stats` used to
   return zeros for everyone (string-vs-ObjectId filter); it now matches both id shapes (CORE
   invariant 19), and the driver-own record routes are gated. The redesign still reads
   `me/stats` (§5b). The driver routes still without auth are listed in C1.

8. **FLAGGED (2026-12-01, not fixed):** the daily and weekly shift reminders are dead twice
   over. Their crons are commented out in `app.js` (`shift-availability-daily-checker`,
   `shift-availability-weekly-reminder`), and both senders throw first anyway:
   `getUnfilledShiftsForDateRange` reads `shift.cityId` off a `DriverShift`, which carries only
   `cityAreaId`, so any unfilled shift is a TypeError. Only booking-open (an admin action) pushes today, so only
   it posts the courier-inbox copy (§5c). Switching the reminders on starts daily pushes to
   couriers — needs the owner's word.

## 11. Definition of done
Inherit `_shared-guardrails.md` §7. For delivery specifically: any change to assignment,
coverage, or the area model must state which of pickup-zone/dropoff-geometry/`supportedCities`/
`supportedAreas` it affects and confirm the string-vs-ObjectId normalization; never write
`isActive` outside `setDriverActiveStatus`; preserve assignment idempotency (atomic claim +
`originalBookId`) and twin coordination; and confirm status values against `consts/consts.js`, not a client copy.
