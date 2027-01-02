---
domain: delivery
last-verified: shoofi-server@feat/tracking-real-status + shoofi-app@feat/deal-price-on-menu (open PRs, not merged) / 2026-12-26 (invariant 22: courierNear / courierEtaAt for every customer, made of the courier's position); shoofi-shoofir@fix/weak-signal-stuck (open PR, not merged) / 2026-12-25 (invariant 19 step guards: the courier app gives a step 15 s, then queues and repeats it; its websocket reopens when the network returns; invariant 23: «وصلت عند الزبون» waits in the same queue, after start and before complete); shoofi-server@fix/ready-before-assign (open PR, not merged) / 2026-12-16 (invariant 11: the store's ready writes isReadyForPickup / readyForPickupAt whenever the booking exists, courier or not; the courier's order_ready_pickup push goes once per assignment of a courier through pushReadyToCourierOnce in services/delivery/ready-pickup-push.js, claimed on the new readyPushedDriverId, called by the store's ready and every assign path; old rows not backfilled; valid-before legs = main before that PR, drop them once merged); shoofi-shoofir + shoofi-delivery-web @fix/rough-location-warning (open PRs, not merged) / 2026-12-23 (rough courier fixes: locationMetadata.accuracy over 1 km = approximate location, the courier's blocking card and the faded live-ops pin; a registered background task is not a running one - hasStartedLocationUpdatesAsync); shoofi-server + shoofi-delivery-web @feat/quick-call-all-roles (open PRs, not merged) / 2026-12-18 (Courier inbox + reference 5c: the quick call for every admin role through /api/admin/courier-messages/quick-call{,/regions,/preview}, anyAdminRole, server-built text with number agreement, viewer still 403 on the composer routes; the new pin carries a valid-before leg); shoofi-server@fix/twin-storedata-leak / 2026-11-28 (invariant 19: a booking's order.storeData is the allowlist - written by bookDelivery/createPendingDelivery, cut by redactSecrets on every /api/delivery response and on payments/driver/details + twin-order group/full; reference §2); shoofi-server + shoofi-shoofir + shoofi-delivery-web @feat/go-online-without-shift (open PRs, not merged) / 2026-12-17 (invariant 29 + Courier inbox + reference 5c / 6: «اتصل الآن» seats, no-shift switch-on, GO_ONLINE_FULL, archivedReason filled/manual, customers.onlineViaCall skipped by the hourly sweep and cleared on every flip, the admin top-bar quick call; every new pin carries a valid-before leg); shoofi-server#773 (feat/store-sort-data) / 2026-12-06 (area model: store lists carry etaMin/etaMax from the findBestAreaForLocation area, bulk-resolved in services/delivery/store-list-eta.js; reference 4 + C4); shoofi-server + shoofi-delivery-web @feat/join-request-create-company (open PRs, not merged) / 2026-12-09 (invariant 26: create company + driver on an approved request, POST courier-applications/:id/provision, loadProvisioning reads the request's own records — the decision ids dangled in prod; vehicleInfo.type stored as the Arabic value via newDriverDoc; round 2: every request field mapped incl. billingContacts / driver email / userName, the summary, phone conflict PHONE_EXISTS_DRIVER / PHONE_EXISTS_COMPANY in any format on approve and provision); shoofi-server + shoofi-shoofir + shoofi-delivery-web @feat/manager-dispatch-company (open PRs, not merged) / 2026-12-06 (invariant 6 rewritten + invariant 30: manager-dispatch companies — the manager is the only candidate, no fallback, routedToManager survives the twin mirror, staff assign the manager only, a handed-on courier accepts at "1", sub-drivers exempt from the shift gate and the sweep, «נהגי משנה» in the top bar; invariants 6 and 19: the stale "no offer state" line; the reassign flow event after the pushes); shoofi-server@fix/customer-eta-collect-reset (open PR, not merged) / 2026-12-04 (invariant 22: the collect reset - customerEtaAt re-set ONCE to startedAt + travel when collected, marker customerEtaCollectResetAt, reason collected_reset; nothing projected or pushed once arrivedAtCustomerAt; isDelayed = current estimate vs promise, not delayNotice.count; invariant 23: the courier app build on the driver record, lastAppVersion / lastAppPlatform / lastAppVersionAt); shoofi-server@fix/customer-view-no-courier-phone / 2026-12-12 (invariant 22: customerBookingView sends driver {firstName} at status 3 only, never the phone — D3 restored, courierPhoneOf removed); shoofi-app@fix/delay-notice-time-only (open PR, not merged) / 2026-12-04 (invariant 22: the customer app no longer reads isDelayed; the field is still served); shoofi-server@fix/delay-push-once-after-15 (open PR, not merged) / 2026-12-03 (invariant 22: the delay push is once per order, MAX_NOTICES 1; a missed pickup counts only after MISSED_PICKUP_NOTICE_MIN 15 late, via noticeEtaOf; the store's update-delay push claims the same notice via claimStoreDelayNotice, twin halves included; Sari 2026-12-03); shoofi-server@fix/order-update-same-status-dedupe / 2026-12-03 (invariant 11: isReadyForPickup / readyForPickupAt written once, order_ready_pickup only with that write); shoofi-server@feat/courier-inbox (open PR, not merged) / 2026-12-01 (Courier inbox «رسائل شوفي» section + invariant 29: courier-messages in delivery-company, the courier audience, go-online stamping in setDriverActiveStatus, shift-auto copies); shoofi-server@fix/coverage-alert-pickup-zones / 2026-12-01 (the coverage alert counts pickup zones with an open visible store, two runs before the SMS, quiet close on a hand switch-off; HQ coverage item one-line title from details.regions; utils/hidden-stores.js); shoofi-server@feat/courier-task-sound + shoofi-shoofir@feat/courier-alarm-sounds / 2026-11-30 (invariant 28: a courier new-task push carries taskAlarm: true and rings the courier's picked sound - soundType for iOS, channelId for Android; reference 3b); shoofi-server@main bdfe6dd6 (#549) / 2026-11-30 (waiting list Booking: /shifts/book refuses a slot that has already started, SHIFT_ALREADY_STARTED); shoofi-server@feat/courier-document-read 6301cf24 / 2026-11-15 (invariant 26: reading a document to pre-fill the form, documentChecks); shoofi-server@feat/courier-applications 664471ff / 2026-11-15 (invariant 26: one approval per phone across requests, courier-approval-locks); shoofi-server@feat/courier-task-info-routes / 2026-11-16 (courier task info + problem reports, reference §5b; delivery/list hides status "1" from drivers, ungated driver routes, driver/stats zeros, reference C1); shoofi-server@feat/driver-decline-reassign / 2026-11-14 (invariants 5, 12, 27: the courier's decline, PEER_COLLECTED, the twin peer-copy exclusion, reasonCode, cleared per-courier stamps); shoofi-server@fix/admin-assign-existing-booking + shoofi-delivery-web@fix/assign-modal-late-confirm / 2026-11-28 (invariant 24: admin pickers are ranked by manual-assignment-ranking; admin/assign reuses a live booking, asks the reassign confirmation behind `supportsConfirmation`, ranks a store order with no booking via `storeAppName`, books with the order's own pickup clock `pickupFromStoreOrder` as minutes-from-now); shoofi-server@fix/admin-assign-existing-booking / 2026-11-28 (invariant 6: isControlledByAdmin vs manualAssignmentOnly, admin-routed dispatch and its no-active-admin fallback, integration-tested; invariant 24: company admins never reach the dashboard assign routes); shoofi-server@feat/company-admin-ranked-picker + shoofi-shoofir@feat/company-admin-dispatch-ux / 2026-11-28 (invariant 6: the routed admin's push asks him to assign; invariant 24: the company admin's picker ranked by ?orderId); shoofi-server@feat/courier-arrival-push + shoofi-shoofir@feat/courier-arrival-push / 2026-11-27 (invariant 23: the courier's manual nearby / arrived-at-customer taps, once per booking, one push per single-mode twin, never a status); shoofi-server@feat/map-pilot-admin + shoofi-delivery-web@feat/map-pilot-admin / 2026-11-29 (the map pilot list is edited in the admin site: routes/admin/customer-tracking-config.js, MapPilotCard; reference §7 deliveryConfig); shoofi-server@feat/order-tracking / 2026-11-25 (invariant 22: customerEtaAt forward-only, expectedDeliveryAt never written for the customer; the customer-eta cron + delay push; the customer book view; the staff map pilot; POST driver/location takes the driver from the token, GET drivers/locations dashboard / own-company admin only; invariant 21 book/:bookId matches both order._id forms); shoofi-server@fix/delivery-only-towns-no-town-fallback / 2026-11-20 (delivery-only /towns: a covered area with no town falls back to its city or its own polygon, source town|city|area); shoofi-server@fix/cancelled-delivery-hide-courier / 2026-11-20 (invariant 21: a cancelled delivery sends no driverName and the driver dialog route answers null; the route picks the live booking); shoofi-shoofir + shoofi-server @feat/driver-notes-visible / 2026-11-20 (driver card shows the note to the restaurant and the meal notes; /api/delivery/list whitelists commentToStore; reference C1); shoofi-partner@feat/deliveries-v3 / 2026-11-11 (delivery-only card states: status first, isPendingAssignment stale on old rows); shoofi-server@fix/delivery-side-row-by-original-id + shoofi-delivery-web@fix/admin-cancel-delivery-by-original-id / 2026-11-08 (invariant 20, invariant 19 `update` callers); shoofi-shoofir@feat/driver-sees-address-note / 2026-11-10 (driver card shows the address snapshot: floor / apartment / entrance + the landmark note order.order.address.notes, reference C1); shoofi-server@fix/delivery-row-by-original-order-id / 2026-11-08 (invariant 20); shoofi-server@327fa80 / 2026-09-18; shoofi-server@fix/HIGH-RISK-order-route-findings 4b62663e / 2026-11-28 (invariant: trackOrderFlowEventSafe; reference C3: book-delivery writes only isDeliverySent); shoofi-server@fix/delivery-only-towns-no-town-fallback / 2026-11-20 (delivery-only /towns: a covered area with no town falls back to its city or its own polygon, source town|city|area); shoofi-server@fix/cancelled-delivery-hide-courier / 2026-11-20 (invariant 21: a cancelled delivery sends no driverName and the driver dialog route answers null; the route picks the live booking); shoofi-shoofir + shoofi-server @feat/driver-notes-visible / 2026-11-20 (driver card shows the note to the restaurant and the meal notes; /api/delivery/list whitelists commentToStore; reference C1); shoofi-partner@feat/deliveries-v3 / 2026-11-11 (delivery-only card states: status first, isPendingAssignment stale on old rows); shoofi-server@fix/delivery-side-row-by-original-id + shoofi-delivery-web@fix/admin-cancel-delivery-by-original-id / 2026-11-08 (invariant 20, invariant 19 `update` callers); shoofi-shoofir@feat/driver-sees-address-note / 2026-11-10 (driver card shows the address snapshot: floor / apartment / entrance + the landmark note order.order.address.notes, reference C1); shoofi-server@fix/delivery-row-by-original-order-id / 2026-11-08 (invariant 20); shoofi-server@327fa80 / 2026-09-18
scope: full-stack (shoofi-server + shoofir + delivery-web + partner booking)
reference: ./reference.md   # endpoint tables, assignment scoring, crons, data model, clients
---

# Delivery / Logistics — CORE (always read)

Driver assignment, the delivery-area model, `bookDelivery`, shifts/availability/location,
coverage. Not a money domain — but **assignment and coverage correctness is critical**
(a bad match means no driver, or a driver in the wrong zone).

## Scope
Server: `routes/delivery.js` + `routes/delivery/*`, `routes/geo.js`,
`routes/driver-shift-manager.js`, `services/delivery/*` (`assignDriver`, `delayed-assignment`,
`book-delivery`, `assignment-scheduler`, `driver-status-service`), delivery crons.
Clients: driver app (shoofir), admin delivery + **area control panel** (delivery-web),
partner booking trigger + **delivery-only booking screens**.
Also yours: `services/delivery/delivery-only.js` and the three
`/api/delivery/delivery-only/*` routes in `routes/delivery/orders.js`; the courier-redesign
routes in `routes/delivery/{driver-task-info,driver-issues}.js` +
`services/delivery/{courier-task-info,courier-issues}.js` (reference §5b; summary below); the
courier inbox `routes/courier-messages.js` + `services/courier-messages/*` (reference §5c).
**Not yours:** driver **payouts** = `accountant`; order lifecycle = `orders` (you're the callee
at the booking handoff — never edit `routes/order.js`).

## ⚠️ The area model — misleading legacy names (the #1 source of delivery bugs)
**Read `docs/delivery-areas-model.md` before any coverage work.** Everything lives in the
**`delivery-company`** DB, where `store` = a delivery **company** and `customers` = **drivers**.
- **`cities`** = a **pickup ZONE** (has a geometry polygon)
- **`parentCities`** = the **TOWN**
- **`cityAreas`** = a multi-town **REGION**
- **`areas`** = a single **pickup→dropoff CONNECTION**: `cityId` = pickup zone (a **string**),
  `geometryId` = dropoff polygon, plus `price`/`minETA`/`maxETA`/`isActive`
- **`areasGeometry`** = reusable dropoff polygons

**Coverage is keyed on `area.cityId` = the PICKUP zone.** A company is dispatchable only if it
has **BOTH** `supportedCities` (permission) **AND** `supportedAreas` (the wired connection) —
`supportedCities` alone is not enough. Driver `personalSupportedAreas`, when non-empty,
**fully replaces** company coverage.
**ID trap:** `area.cityId` is a **string**, cities/`supportedCities` are **ObjectIds** — always
normalize (`getId()` / `.toString()`).
**`isActive` trap — an area is dispatchable only on a STRICT `true`.** `findBestAreaForLocation`
builds `areaQuery.isActive = true` (`services/delivery/assignDriver.js`), and the coverage-alert
and store-availability crons filter the same way. But **`POST /api/delivery/area/add` never sets
the field** (`routes/delivery/geography.js`) — so an area created through that route has
`isActive: undefined` and **is already not serving**, silently, from birth. (`/admin/area/quick-add`
in `routes/delivery/admin.js` does set `isActive: true`; the two creation paths disagree.)
Consequences: `find({isActive: true})` and `find({isActive: {$ne: false}})` return **different
sets**, and the second one is wrong for anything dispatch-related. Note the asymmetry with the
scope documents above it — `cityAreas.isActive` and `parentCities.isActive` really are read as
`{$ne: false}`, so absent means active *there*. Same field name, opposite default, one collection
apart. Anything reasoning about whether an area was serving must use `isActive === true`.
**Paused ≠ out of zone.** Staff pause delivery by switching areas off (the region "כבה" button
→ `areas.isActive=false`), so the active-only lookup misses exactly as for "no area here".
`checkStoreDeliveryAvailability` (`services/delivery/availability.js`, behind
`POST /api/delivery/available-drivers`) then looks again with `ignoreAreaActive: true` and
returns `isDeliveryPaused: true` (area exists, switched off) or `false` (no area). `isAreaSupported`
stays `false` and `available` stays `false` for a paused area on purpose: old app bundles keep
their behaviour, and a "now" delivery is blocked. The customer app shows "delivery not available
right now" for paused and "outside the delivery area" only for `isDeliveryPaused: false`.
The home screen's paused card (`components/home/DeliveryPausedBanner.tsx`) picks its words by the
clock, because the area keeps no pause reason: Friday 11:00–14:00 Israel time «المرسلين بصلاة
الجمعة، راح نرجع بعد الصلاة», otherwise «…الرجاء المحاولة مجددًا بعد 10 دقائق»
(`helpers/delivery-paused-message.ts`); checkout and the address screen keep the plain wording.
**A paused area does NOT stop a SCHEDULED order.** The app's availability gate
(`hooks/checkout/use-checkout-validate.ts` `validateAdress`, and `blocksCta` in
`helpers/delivery-availability.ts`) is skipped for `future`/`ramadan-iftar` timing, and booking
resolves the area with `ignoreAreaActive: true` (`delayed-assignment.js` `createPendingDelivery`),
so a driver is dispatched into the paused area. That is why the paused branch **also returns the
paused `area`** (the same `findBestAreaForLocation` document as the active branch): every app
version prices the fee as `availableDrivers?.area?.price || 0`, and before shoofi-server
`fix/paused-area-quote-price` the paused branch returned no `area`, so those orders went out at
`shippingPrice: 0` and the courier was paid ₪0 (5 of 123 scheduled orders since June 2026, all
5 at ₪0). **"`area` present" never means "supported"**: the no-company branch also returns
`area` with `isAreaSupported: false`. Gate on `isAreaSupported`/`available`, never on `area`.
**The store LISTS carry an ETA, resolved exactly as checkout resolves it.** Home v2
(`GET /api/shoofiAdmin/explore/categories-with-stores-v2`) and search (`POST /api/menu/search`)
put `etaMin`/`etaMax` on every store card = `area.minETA/maxETA` + the store's
`minReady/maxReady` (shoofi-server `services/delivery/store-list-eta.js`, called through
`services/catalog/store-sort-data.js`; `docs/store-sort-data.md`). The area is the one
`findBestAreaForLocation` would pick — active (`isActive === true`) areas on the customer's dropoff
polygons, pickup zone = the `cities` polygon containing the **store's pin** — but computed once
per customer point (3 queries) and matched per store in memory. Three things it must not drift
from: the pickup zone is geometric, never `store.supportedCities`; `area.cityId` (string) vs
`cities._id` (ObjectId) is compared through `String()`; a **paused** area gives no ETA (the
field is absent, not 0). Never `company.supportedAreas[].eta` (what `getAvailableStores` calls
`eta`) — checkout does not read it. On 2026-12-06 the bulk match equalled
`findBestAreaForLocation` on 240/240 prod (customer, store) pairs. Distance is NOT on the server
(the home list is cached per area, 5 min) — shoofi-app `helpers/store-distance.ts` computes it
from `store.location`. Data only: no client renders these fields yet.
**The coverage alert counts PICKUP ZONES, and "כבה" is not "covered".**
`utils/crons/delivery-coverage-alert-cron.js` (every 5 min) reports a pickup zone (`cities` doc)
as dark when none of its `isActive === true` routes has an active courier (`isActive`, never
`isOnline`; eligibility as dispatch: `personalSupportedAreas` else company `supportedAreas` ∩
`supportedCities`). A dark zone only counts when a store a customer can order from now sits in it:
not hidden / not a template (`utils/hidden-stores.js`, the same rule the HQ inbox uses),
`delivery_support !== false`, not `isStoreClose`, open by `storeService.isStoreOpenNow`, located
by its own `store` config pin. The gap must be seen on two runs in a row (a `status: "pending"`
record first) before the SMS goes. Two traps it was rebuilt around (2026-12-01):
(1) **routes are not places** — it used to count `areas`, so three distant pickup zones
(Senussi/Taibe, Tira, Lod) inside the Kfar Qasem region, 14–15 routes each, read as
"Kfar Qasem: 44 areas" while Kfar Qasem itself had a courier, and their stores were hidden or
dormant; (2) **switching a region off empties the check** — the 01:35 "כבה" sets every route
to `isActive:false`, the dark zones vanish, and the old cron sent "✅ כיסוי שוחזר - כל האזורים
מכוסים" every night. Now the close records `resolveZones[].outcome`
(`covered` | `switched_off` | `no_open_store`) and the ✅ SMS goes only on `covered`.

**A twin SECONDARY is `shippingPrice: 0` by design, not a missing quote.** Only the primary side
carries the area fee (`services/twin-order/twin-delivery-price.js` `enforceTwinSideDeliveryPrice`:
`shippingPrice: isPrimary ? sideBody.shippingPrice : 0`); the secondary's order and its delivery
row both say 0, and the fee moves onto the secondary only if the primary is cancelled
(`twin-group-service.js`). Any "DELIVERY order at ₪0" hunt must filter on `twinGroup.role` first:
in 2026-10-26 → 11-09, 158 of 159 ₪0 DELIVERY orders were twin secondaries.

## Driver identity on the wire — `fullName` is the record, `name` is the response
In `delivery-company.customers` the driver's name is **`fullName`**; the `name` field is
**never populated** (0 of 246 driver/admin records, checked 2026-09-30). But
`GET /delivery/drivers/locations` collapses the two before it answers —
`name: driver.fullName || driver.name` in `routes/delivery/driver.js` — so the live map
(`shoofi-delivery-web/src/views/admin/driver-locations/DriverLocationsMap.tsx`) must read
**`name`**, while `DriversList.tsx`, which gets raw docs from a different route, must read
**`fullName`**. Copying a field name from one driver screen to the other yields `undefined`,
never an error.
- **Phones on those records are not uniformly `05XXXXXXXX`** — 241 of 246 are; the rest
  include one stored with a **leading space** and a few of other lengths. Match a phone on
  **digits only, on both sides** (`digitsOnly` / `driverMatchesSearch` in
  `DriverLocationsMap.tsx`), and guard the empty term: stripping non-digits from a Hebrew
  name leaves `""`, and `includes("")` is true for every phone on earth.
- **That endpoint drops any driver with no fix** — `currentLocation: {$exists:true}` plus a
  trailing `.filter(driver => driver.location !== null)` in `routes/delivery/driver.js`;
  22 of 246 today. A driver who has never reported a location cannot be shown *or searched*
  on the live map at any filter setting — `/admin/drivers` is the surface for him.
- Its projection whitelists `fullName`/`name`/`phone` inline, but `PUBLIC_DRIVER_FIELDS`
  (`lib/delivery/helpers.js`) has **neither `name` nor `phone`**. Refactoring this route onto
  `sanitizeAvailableCompanies` would silently delete the phone from the map and its search.
- **It is gated (`driverLocationsAccess`, `services/delivery/admin-access.js`) since
  feat/order-tracking.** Dashboard roles as before; a shoofir **company admin** for its own
  `companyId` only (forced; naming another company is 403) — that is shoofir's
  `drivers-map.tsx`, shown to `role: "admin"`. A plain driver, a store and a customer are 403.

## Delivery-only — a courier with no order behind it
A store can book a driver for goods **Shoofi never sold**: owner picks a town, gives a phone
and a ready-time, a courier goes. `services/delivery/delivery-only.js` +
`GET|POST /api/delivery/delivery-only/{towns,book,list}` (`routes/delivery/orders.js`).
Full write-up: **`shoofi-server/docs/delivery-only-bookings.md`**.

- The document is an ordinary `bookDelivery` with **`isDeliveryOnly: true` and no `order`**
  (the single exception is `order.order.commentToCourier`). Same `DELIVERY_STATUS` enum, same
  assignment engine, same driver app — it invents no statuses and no second pipeline.
- `customerLocation` is a **dispatch point inside the chosen town**, flagged
  `isApproximateLocation: true` — not an address. The driver phones the customer for the
  real one, which is also why a town is quoted as a **price range** (`deliveryOnlyPriceRange`,
  frozen at booking) and not a price: one town holds many areas at different prices.
- Towns are recovered **geometrically** (dropoff polygon → `cities` → `parent-cities`); areas
  carry no dropoff city id. Matching `areas.geometryId` to `parentCities.geometryId` matches
  nothing in prod — that bug shipped once and emptied the dropdown for every store.
- **A covered area is never dropped for want of a town** (`dropoffEntryFor`). `parent-cities`
  lags coverage — in prod (2026-11) the Kafr Qasim zone had 15 covered areas but 3 towns, and
  Oranit, Rosh HaAyin, Nirit… (no `cities` polygon) and the Petah Tikva hospitals (city in no
  town) were silently missing. Fallback order: town → its city (`_id "city:<cityId>"`) → its
  own polygon (`_id "area:<geometryId>"`, named from `areas-geometry.name`, `"עברית - عربي"`
  split into HE/AR). `/towns` returns `source: town|city|area`; the prefixed id comes back as
  `parentCityId` and is stored as `dropoffParentCityId` (nothing else reads it). Fix a place's
  label or grouping in the DATA (polygon name / town `cityIds`), not in this code.
- **Gate = OR of two flags**, both named `isDeliveryOnlySupport`: central `shoofi.store {id:1}`
  (on for everybody) and `<appName>.store {id:1}` (on for one store). Resolved server-side and
  exposed as the computed `isDeliveryOnlyActive` on `GET /api/store`; never re-implement it.
- **Three separate numbers, never mixed:** `price` = the goods (driver pays the store, collects
  from the customer — never Shoofi revenue, never a commission base);
  `deliveryOnlyFee.storeAmount` = store→Shoofi; `deliveryOnlyFee.driverAmount` = driver→Shoofi.
  Both fees are **region** (`city-areas`) values, so a town whose region is unset books at a
  silent ₪0 — `node scripts/delivery-only-preflight.js` (read-only) lists those.
- Reports **exclude** delivery-only from ordinary delivery counts
  (`isDeliveryOnly: { $ne: true }` in `driver-reports.js`, `payments/summaries.js`,
  `exec-dashboard/delivery-metrics.js`) and add the two fees as their own settlement lines.
- The store's list is filtered **server-side**: default = active work queue (`1,2,3,5`),
  عرض الكل = no status filter at all (not a date toggle), newest 200, `appName`-scoped.
- **On the store's card the STATUS decides the state, never `isPendingAssignment`:** rows from
  before Sept 2026 and rows support marked delivered/cancelled can still carry
  `isPendingAssignment: true` on status 4 or a cancel (v1 `screens/delivery-only/list` checks the
  flag first and labels them «بانتظار تعيين سائق»). The partner v3 screen (shoofi-partner
  `helpers/deliveries/bookings.ts`, behind `DELIVERIES_V3`) maps 1 → waiting (flag / no driver =
  searching, driver set = offered, not accepted), 2 / 5 / 3 → on the way (to the store / at the
  store / collected), 4 → delivered, -1/-2/-3 → cancelled. No status change is **pushed** to the
  tablet; the v3 screen polls every 20 s while open — the **active** query only (status index,
  ~15 docs on prod). **Never poll `isAll: true`:** no index covers `{appName, isDeliveryOnly}`, so
  it reads the whole `book-delivery` collection (106,782 docs, ~234 ms, 2026-11-11) for a store's
  dozen rows; the screen reloads it only when the active set changes. `pickupTime` is a bare
  `"HH:mm"`, meaningless on a row from another day.

## The dropoff note is TWO fields — the driver card shows both
`order.order.address.notes` = the **landmark** the customer saved ON THE ADDRESS («علامة مميزة
للسائق»); `order.order.commentToCourier` = free text typed **at checkout**. The shoofir cards show the
first in a blue «علامة مميزة:» banner (plus a floor / apartment / entrance line) under the address, and
the second in the amber «ملاحظات للمندوب» banner — never merge them. Both are **snapshots from
booking time**: editing the saved address later changes nothing on a placed order. Detail:
reference C1; the saved-address side is `customers` CORE invariant 20.
Two more customer notes reach the courier (shoofir `feat/driver-notes-visible`, 2026-11-20), both
about the FOOD, for checking the bag at pickup: `order.order.commentToStore` (the note to the
restaurant, a light-blue «ملاحظة الزبون للمطعم» banner; one per store on a twin, inside that
store's pickup block; needs the `'order.order.commentToStore'` key in the `/api/delivery/list`
whitelist) and each meal's `order.order.items[].note` («ملاحظة للوجبة» under the item in
`OrderItemsModal`; items are projected whole).

## Courier task info + problem reports (Nov 2026)
Ten additive routes for the redesigned courier app (reference §5b,
`shoofi-server/docs/courier-task-routes.md`): `GET driver/order/:id/store-status`,
`POST driver/order/issue`, `GET driver/order/:id/issues`, `GET driver/me/stats`,
`GET driver/me/active-time`, `GET driver/me/day-summary` (all `driverSelfAction`: identity = the
token, another courier's delivery = 404) and `GET admin/issues`, `POST admin/issues/:id/status`,
`GET|POST admin/courier-levels` (`deliveryDashboardAdmin`).
- Reports live in the new **`delivery-company.delivery-issues`** (hyphenated; `db.deliveryIssues`)
  and **never change the delivery** — no status, no reassignment, no money. The admin bell
  (`delivery_issue`) and the flow event are each wrapped (invariant 6).
- Every figure is read through an existing shared helper, never re-derived: lateness =
  `late-delivery.js` keyed on `accountableDriverId`; minutes = `computeDayLive`; earnings =
  `effectiveDeliveryFee` (`lib/payments/calc.js`, imported read-only — payouts stay
  `accountant`'s). Change one of those and the courier's profile moves with the admin's screens.
- `me/stats.level` comes from the admin-set ladder **`shoofi.store {id: 1}.courierLevels`**
  (written only through `admin/courier-levels`). Not set or not reached → `null`, never a
  default level. `me/day-summary` is the payments summary's `summary` over the business day,
  pinned to the real route by a test, and buckets by `created`. `active-time` earnings use
  completion instead.
- `me/stats.declines` is `null`, not 0, until the decline feature that writes
  `bookDelivery.declines[]` (`services/delivery/driver-decline.js`) is in the tree (invariant 11's
  lesson: confirm a writer before reading a field). `me/stats.acceptance` follows the same rule.
- The older driver routes they replace for the app stay in place. Since shoofi-server #623
  `driver/stats` returns real numbers and the driver-own routes are gated (invariant 19); the few
  driver routes still without auth are listed in reference C1.

## Courier inbox «رسائل شوفي» (Dec 2026)
Shoofi's messages to its couriers in shoofir — a COPY of the partner inbox (store-growth domain),
never coupled to it. Routes `routes/courier-messages.js` (`/api/courier-messages*` behind
`driverSelfAction`, `/api/admin/courier-messages*` behind `checkAdminRole(["admin","manager"])`,
except `/api/admin/courier-messages/quick-call*`: any admin role, server-written message only),
logic `services/courier-messages/*`, collections **`delivery-company.courier-messages`** +
**`courier-message-receipts`** (unique on `messageId`+`courierId`, courierId a STRING). Repo doc:
**`shoofi-server/docs/courier-messages.md`**; reference §5c.
- **Who is a courier** (every audience): `role: "driver"` or `isDriver: true`, never
  `role: "admin"` (a company admin is a fleet login, invariant 6), never a courier with a driver
  block in force (`getBlockedDriverIds`). `isActive` is the ONLINE switch — an offline courier is
  in every audience; `onlyOffline` keeps `isActive !== true`.
- **`areas` audience** = a `cityAreas` REGION: company `supportedCities` meets the region's
  `cityIds`, OR the courier's `personalSupportedAreas` → `areas.cityId` (string pickup zone) is in
  it — the shift screen's union (`driver-duty.js`). No `supportedAreas`, no dropoff geometry.
- **Go-online calls** (kind `go-online`): `offlineAtSend` is frozen at send, and the ON switch
  stamps `wentOnlineAt` — invariant 29. Its «اتصل الآن» lets the first `neededCount` (default 5)
  on without a booked shift, then the call closes itself as `filled`; the admin's top-bar
  lightning button sends one to a region in two inputs, for EVERY admin role through its own
  quick-call routes — the server writes the message, so a viewer can call drivers but never
  compose (reference §5c). Do not widen the composer routes to make the quick call work.
- **Shift notices**: `ShiftNotificationService`'s three senders also post a `source: "shift-auto"`
  copy (push false, `autoKey` dedupe, cta `shifts`). Only booking-open fires today — the daily and
  weekly crons are commented out in `app.js`, and both senders throw on `shift.cityId` (reference §10).

## Invariants — never weaken
1. **`DELIVERY_STATUS` is authoritative in `consts/consts.js`**: `1` waiting-approve → `2`
   approved → `3` collected/pickup → `4` delivered; `5` waiting-in-store; cancels `-1` driver,
   `-2` store, `-3` admin. **This is NOT `ORDER_STATUS`** (where DELIVERED = `12`) — never mix
   the two. Each client keeps its own copy; a change is a multi-repo PR.
   **The stored value is a STRING on 95,989 production rows and a BSON `int` on 72 of them**
   (all `-3`, created 2025-08-05 → 2025-11-30; no current writer produces them — every one
   goes through the const). A string-only `$in` therefore under-counts silently: the delivery
   list's own filter builds `match.status = { $in: status }` from the client's strings
   (`routes/analytics.js:314-316`), so ticking "בוטל על ידי המנהל" returns 1,107 rows when
   1,179 exist. **Any query that filters on `status` must accept both types**
   (`{$in: ["-3", -3]}`); display is safe, because a JS object lookup coerces the key. The
   cancels are not a corner either — `-3` is the second-largest status in the collection after
   `4`, 1,089 of them `cancelledBy: "admin"`, so a label map or a report that omits it is
   blanking a four-figure population, not an edge case.
2. **Assignment idempotency:** de-dupe on `originalBookId`; the pending→assigned claim is an
   atomic `updateOne({isPendingAssignment:true})` (`matchedCount===0` = another container won).
   Never bypass either.
   **Delayed assignment is ON in production, and the window is 15 — not the code's 10.**
   `DEFAULT_CONFIG` in `services/delivery/delayed-assignment.js` (`DEFAULT_CONFIG`) says
   `useDelayedAssignment: false, assignmentWindowMinutes: 10`; both are overridden by
   `delivery-company.delivery-config {type:'driver-assignment'}`, which holds
   `{useDelayedAssignment: true, assignmentWindowMinutes: 15}`. Read the DB document, never
   the constant. Consequence: the platform is *designed* to dispatch at `pickupTime − 15`
   (`createPendingDelivery`, `assignDriverAt = pickupTimeDate − assignmentWindowMinutes`), so "this courier only got twelve minutes' notice" is
   normal operation rather than an anomaly — 559 of 4,957 completed deliveries in 1–17 Aug
   2026 reached their first courier under ten minutes before pickup. Any rule that measures
   notice-before-pickup from the other end (the late-delivery grace,
   `services/delivery/late-delivery.js`) is measuring the same quantity as
   `assignmentWindowMinutes` and moves as a step function of it: the lever for that
   population is the config value, not the report.
   **Measuring assignment lag:** whenever ready-minutes < 15, `assignDriverAt` is already in
   the past at the moment the booking is created, so `assignedAt − assignDriverAt` reports a
   fake lag (≈5 min on a 10-minute order) that is pure window arithmetic. Measure
   `assignedAt − max(assignDriverAt, created)`. All three are offset strings — parse to
   instants; and an admin reassign (`routes/delivery/driver.js`) overwrites `assignedAt`.
   **Measuring how long a courier has not ANSWERED is a different clock again, and
   `created` is not a proxy for it.** The wait that matters is `now − assignedAt` while
   `status === "1"` and `isPendingAssignment !== true`; `created` is the partner-accept
   instant and sits a **median 195 s** before `assignedAt` (4,063 bookings, 13–27 Oct 2026;
   p90 674 s, 54% over two minutes). So both existing `created`-based definitions —
   `routes/delivery/admin.js` `unresponsive_driver` (`{status:"1", created:{$lte:now−2min}}`)
   and `shoofi-delivery-web/src/shared/opsDashboardUtils.ts` `classifyDeliveryTimings`
   (`isOldPending` / `isLateApproval`) — fire on a courier who was handed the job seconds
   ago, and neither filters out un-dispatched rows, so both also count every
   waiting-for-assignment booking as an unresponsive courier. `assignedAt` is present on
   4,063 of 4,090 bookings (exactly **one** carries a driver without it) and comes in two
   types — 3,913 offset strings, 150 BSON Dates — so parse, never string-compare.
   It does **reach the admin clients**: `assignedAt` and `reassignedAt` are in
   `ASSIGNMENT_PROVENANCE_PROJECTION` (`services/delivery/assignment-provenance.js`), which
   `routes/analytics.js` spreads into the `POST /api/analytics/deliveries` whitelist — they
   are absent from that route's explicit key list, so reading the list alone concludes,
   wrongly, that a server change is needed to surface the wait.
   The wait is **predictive, not cosmetic**: of bookings whose courier took over 90 s to
   accept, 49.0% were delivered after `expectedDeliveryAt` against a 28.9% baseline for the
   rest (57.5% past 5 minutes) — same window, `completedAt` vs `expectedDeliveryAt`.
3. **Never write `customers.isActive` directly** — always `setDriverActiveStatus`
   (`services/delivery/driver-status-service.js`), which writes `driverStatusHistory` in
   lock-step and pushes a websocket update. Direct writes create phantom history.
   **And that collection is the ONLY place "when did he switch on/off" exists.** The driver
   document has no `isActiveUpdatedAt`, no `lastActiveAt`, no `activeSince` (0 of 242 carry
   any of them), and its `updatedAt` is bumped by unrelated profile edits — so `updatedAt`
   is **not** a toggle time. `delivery-company.driver-status-history` (code handle
   `db.driverStatusHistory` — **the collection is hyphenated**) is a complete availability
   audit trail: 27,891 rows on 2026-09-25, oldest 2025-12-20, and **every single one is an
   `isActive` change** (`changedFields:['isActive']` on 27,891/27,891, `newValues.isActive`
   present on all of them). Each row carries `timestamp`, `driverId`, a denormalised
   `driverName`/`companyId`, `changes.isActive.{old,new}` and — since the attribution fix —
   `updatedBySource` + `updatedByName`. So a "who turned what on, when, and who did it"
   feature is a read, never a schema change. Three traps: (a) `timestamp` is an
   offset-suffixed STRING, so a lexicographic bound is an hour out across the DST flip —
   widen the Mongo bound and cut precisely in JS, and sort "latest per driver" on **`_id`**,
   which is monotonic in insertion order; (b) `updatedBySource` is absent on 11,879
   historical rows (newest unattributed: 2026-08-17) — that is `unknown`, not a default to
   guess at; (c) the hourly `driver-shift` cron writes ~4,200 of the rows in bursts, so any
   "who did this" feed must separate `driver_app` / `shoofi_support` / `cron` or the human
   actions are buried. Attribution split of all rows: `shoofi_support` 7,407 ·
   `cron` 4,223 · `driver_app` 4,042 · `admin_web` 60 · `shift_admin` 11 · legacy 12,148.
4. **`isActive` is the ONLY real availability flag. `isOnline` and `isAvailable` are not
   what they look like** — "three separate flags, don't conflate" reads as though all three
   carry meaning, and two of them do not. `isOnline` is written **only** by the location
   ping, defaults to `true` and is never written back to `false`
   (`routes/delivery/driver.js:893`, `$set` at `:981`) — so it is sticky-true forever after
   a driver's first GPS fix: measured 2026-09-25, **220 of 242 drivers `isOnline:true` while
   3 were `isActive:true`**. `isAvailable` / `availabilityReason` / `lastAvailabilityUpdate`
   are written by `POST /api/delivery/driver/availability`
   (`routes/delivery/driver.js:1377`), whose only client method
   (`shoofi-shoofir/stores/delivery-driver/index.ts:433`) has no UI caller: **0 of 242
   drivers carry any of the three**. Dispatch reads `isActive` and nothing else. The only
   other durable presence signal is `customers.lastLocationUpdate` (an offset STRING, not a
   Date), which the map treats as stale at 10 minutes — useful as "GPS fresh / stale", never
   as "available". A screen built on `isOnline` reports a fleet of 220 that is really 3.
5. **Twins always go pending** and (single mode) must share ONE driver: the
   `twinPickupSequence:1` side drives selection, the peer mirrors it, and `assignDriverAt` is
   aligned to the later side. Breaking any of it splits a twin. One deliberate exception: the
   scheduler never mirrors a peer's courier onto a side whose `declinedDriverIds` holds him
   (invariant 27); that side is scored instead, so a declined courier is not handed the job back.
6. **Admin-controlled companies — two flags, two different things** (`delivery-company.store`,
   admin web: Delivery companies → edit). Integration-tested in
   `test/integration/delivery-company-admin-dispatch.js` (shoofi-server#711 and
   feat/manager-dispatch-company):
   - **`isControlledByAdmin` alone.** The company has its own admin, who manages its couriers
     from the courier app. Both engines still auto-assign a courier. Every active
     `role:"admin"` of the company, minus the assignee, gets an OVERSIGHT push naming the
     courier (`book-delivery.js` / `delayed-assignment.js` "Notify company admins"). His
     reassign (`/api/delivery/admin/:adminId/order/:orderId/reassign`) lands the courier at
     `2` at once.
   - **`+ manualAssignmentOnly` = a MANAGER-DISPATCH company** — invariant 30. The company
     competes through its manager only, its couriers are never candidates, the order is
     routed to him to choose, and a courier he hands it to must accept. Since
     feat/manager-dispatch-company there is NO swap of the best courier for the admin and NO
     fallback to a courier when no admin is on (`resolveManualAdminAssignee` is gone).
   - **"Active" admin** = `isActive: true`, i.e. switched on in the courier app (invariant 4).
   - **There IS an offer, and it is not a separate state.** A booking at status `"1"` with a
     `driver` is that courier's offer: shoofir's full-screen offer
     (`components/courier-offer/TaskOfferOverlay.tsx`, rules in `utils/task-offer.ts`) shows it
     until he accepts through `driver/order/approve`. An app that does not ask for `"1"` in its
     list never sees the row and accepts from the bell (reference C1). Nothing broadcasts an
     offer to several couriers, and assignment still writes `driver` and status `"1"` in one
     write. (This bullet used to say "there is no offer state"; that went stale with
     shoofi-shoofir feat/courier-fullscreen-offer, 2026-12-01.)
   Corollary for reports: a
   company's admin login (`delivery-company.customers`, `role: "admin"`) **also takes jobs** —
   one such account took ~1,164 in 30 days — so it is a fleet, not a courier. Any per-driver
   table (lateness, load, pay) must flag `role === "admin"` rows rather than rank them.
   **`centralizedFlowMonitor.trackOrderFlowEvent` RETHROWS — always wrap it.** It logs and then
   `throw error` (`services/monitoring/centralized-flow-monitor.js:63-66`), so an `await`ed call
   with no local try/catch turns a monitoring failure into a 5xx on the dispatch route *after*
   the `bookDelivery` write has committed — and skips everything after it, which on the reassign
   routes is both driver notifications. The old driver is never told they lost the order, the new
   one is never told they have it, and the database says they own it. It reads like fire-and-forget
   telemetry and is not. Wrap every call in its own try/catch and place it **after** the
   notifications, not before (`routes/delivery/admin.js` reassign is the worked example; the
   company admin's reassign in `routes/delivery/driver.js` follows it since
   feat/manager-dispatch-company, through `trackOrderFlowEventSafe`). This is
   the delivery-side instance of the shared "a secondary feature must never fail the primary
   flow" rule, and the one place the code does not enforce it for you.
   **`trackOrderFlowEventSafe(params)`** (same file) is that wrapper: it awaits
   `trackOrderFlowEvent`, logs a failure and resolves `null`. Use it for an event written after the
   route's own write has committed. `/api/order/update` uses it for `status_change` and the
   order-cancel `delivery_cancelled_by_order_cancellation` event (a failure there used to answer
   400 after the status was saved, and skip the stock / coins / driver-notify / twin side effects).
7. **Collection name ≠ property name:** `db.bookDelivery` is bound to the MongoDB collection
   **`book-delivery`** (hyphenated) — `services/database/DatabaseInitializationService.js:28`.
   Querying `delivery-company.bookDelivery` directly returns **zero documents silently**
   (Mongo just reports an empty collection), so a read-only investigation looks like "no twin
   deliveries exist". Check the binding in that file before querying production by hand.
8. **A shift `date` is a business-day LABEL, not a wall-clock date.** The day runs
   `driverShiftConfig.timeSlotTemplate.startHour → endHour` — **09:00 → 02:00** in prod for
   every live area. Generation rolls `endHour += 24` and stores *every* slot of that day,
   including the `00:00`/`01:00` tail, under the **starting** date
   (`services/driver-shift/shift-service.js`). So `{date:"2026-08-06", startTime:"00:00"}`
   means **midnight on 7 Aug**, and each date holds exactly `[00:00, 01:00, 09:00 … 23:00]`.
   Never key "now" with `moment().format('YYYY-MM-DD')` and never compare bare `HH:mm` —
   after midnight both silently read the *following* night's slots. Corollary:
   `endTime <= startTime` is legal (`"23:00"→"00:00"`; `"24:00"` also exists in older data),
   so any `end > start` assertion or lexicographic `HH:mm` compare is a bug.
9. **Permanent drivers are per-weekday.** `dayTimeSlots[].dayOfWeek` is authoritative; the flat
   `timeSlots` array is the **union across all weekdays** and is meaningless without
   `daysOfWeek` beside it. Always resolve through
   `ShiftService.getPermanentDriverSlotsForDay(permDriver, dayOfWeek)` — iterating `timeSlots`
   alone books a driver into every slot they hold on *any* day. An overnight tail belongs to
   the weekday whose **night** it is (invariant 8), so "Mon 18:00→02:00" is entirely
   `dayOfWeek: 1`.
10. **`bookDelivery.pickupTime` is a wall-clock `"HH:mm"` string that wraps past midnight —
    it is not a timestamp.** Both create paths write
    `moment(...).utcOffset(offset).format("HH:mm")` (`services/delivery/book-delivery.js:104-113`,
    `services/delivery/delayed-assignment.js:429-435`), and `format("HH:mm")` carries no date,
    so a 23:50 booking with 25 ready-minutes stores `"00:15"` meaning **tomorrow**. In
    production 82,414/82,414 rows are strings — never numeric, despite the numeric
    `deliveryData.pickupTime` minutes the create paths receive and then overwrite — and **1,774
    have a pickup clock earlier than their own `created` clock**. To get an instant, snap the
    clock onto `created`’s date and **roll forward a day if it lands before `created`**, and sum
    `hours*60 + minutes` rather than `set({hour})`, because `routes/order.js:6694` adds
    `delayMinutes` with no mod-24 and has written `"24:00"`/`"24:06"` (3 rows). Two
    consequences are already in the data:
    - `originalPickupTime` (`"HH:mm"`, 823 rows, written only by
      `POST /api/order/update-delay`, `routes/order.js:6690-6715`) moves `pickupTime` **without
      recomputing `expectedDeliveryAt`**, so on those rows the stored promise still belongs to
      the *original* clock. Any check comparing `expectedDeliveryAt` against a pickup clock must
      use `originalPickupTime || pickupTime`.
    - The immediate path re-parses the already-wrapped `"HH:mm"` back onto the booking’s own
      date (`services/delivery/book-delivery.js:191-198`), which for a 23:50 booking lands
      `expectedDeliveryAt` ~24 hours in the **past** — 284 production rows, 2025-07 to 2025-10,
      none in 2026 (late-night orders now take the delayed path). Treat
      `expectedDeliveryAt < created` as unmeasurable; it is impossible by construction.
    The shared reader that gets all of this right is `services/delivery/late-delivery.js`
    (`pickupInstantOf`, `parsePromisedEta`) — use it rather than re-deriving.
11. **`bookDelivery.storeReadyAt` does not exist — nothing writes it, ever.** 0 of 82,414
    production documents carry the field and no code in any Shoofi repo assigns it. It is not
    legacy; it was never written. Three report consumers nonetheless read it off a delivery and
    subtracted store-side delay from the courier’s lateness, so every published “delayed above
    5 min, **net** of kitchen delay” number was gross and always had been — the subtraction
    never once fired. The store-ready instant does exist, in `shoofi.orderFlowEvents` as
    `{ eventType: "status_change", status: "3" }` keyed by
    `orderNumber === bookDelivery.bookId` (`routes/analytics.js:1136-1154` does this
    correctly). Removed from `utils/crons/growth-snapshots.js` and `lib/churn-360/signals.js`
    in shoofi-server `fix/late-delivery-shared-rule`. **Generalise the lesson: before adding a
    `bookDelivery.<field>` read, confirm something writes it.** `driver`, `company`, `area` and
    `order` are whole embedded documents, so a wished-for or misspelled field reads as
    `undefined` rather than throwing, and a guarded `if (d.field)` branch then quietly never
    runs — which looks identical to a correction that is simply rare.
    Same trap, live instances:
    - **`readyForPickupAt` is partial on OLD rows only.** Since shoofi-server
      fix/ready-before-assign (2026-12-16) `routes/order.js` (`handleOrderUpdate`) writes
      `isReadyForPickup` + `readyForPickupAt` (offset string) whenever the booking EXISTS when the
      store presses ready, courier or not. Before it, the write sat inside
      `if (deliveryRecord && deliveryRecord.driver?._id)`, so a booking still in the dispatch queue
      never got it — and with delayed assignment that is most of them (prod 9–11 Dec 2026: 38 of
      43 delivered rows had no flag; 7986-9992: row created with no driver, ready 2 s later,
      courier assigned 33 s after that, never told). Rows from before the fix, and an order marked
      ready before its booking existed (the row is then created later, unflagged), still lack it:
      the complete store-ready source stays the flow event above. Old rows were NOT backfilled.
    - **`isReadyForPickup` / `readyForPickupAt` are written ONCE.** The write's filter is the
      claim, `{ _id: deliveryRecord._id, isReadyForPickup: { $ne: true } }`, so a repeated or
      concurrent "ready" never moves `readyForPickupAt` (prod 2026-12: Burger Cave 3146-9521 took
      1 → 3 and six 3 → 3 in ~2s, and its courier got 7 pushes). Nothing resets the flag: a store
      that goes `3 → 1 → 3` keeps the FIRST ready time. A same-status `3 → 3` does not reach this
      block at all: `/api/order/update` answers a repeated status `{unchanged: true}` with no side
      effects (orders CORE invariant 2, `services/orders/repeat-status-guard.js`) — which is why
      the assign paths, not a second press, are what tell a courier assigned after the ready.
      Twin legs have a row each, so each leg's ready is claimed and pushed on its own.
    - **The courier's ready push (`order_ready_pickup`, «طلب جاهز للاستلام») goes once per ASSIGNMENT of a
      COURIER, through one helper**: `pushReadyToCourierOnce`
      (`services/delivery/ready-pickup-push.js`). It re-reads the booking and pushes only if
      `isReadyForPickup === true`, it has a `driver._id`, and it is before pickup (status
      `1`/`2`/`5`, string or int); the push is claimed on **`readyPushedDriverId`** (string id of
      the last courier told): `updateOne({_id, isReadyForPickup: true, "driver._id": <his id>,
      readyPushedDriverId: {$ne: <his id>}, status: {$in: pre-pickup}}, {$set:
      {readyPushedDriverId}})`, push only on `modifiedCount === 1`. Callers, each AFTER its own
      write: the store's ready (only the call that won the flag claim), the engine's claim
      (`assignDriverToPendingDelivery`) and its twin-peer mirror (asked per leg), admin
      `POST /api/delivery/admin/assign` (pending branch) and `reassignDeliveryToDriver`
      (`/admin/reassign` + assign of a live booking), the company admin's
      `/api/delivery/admin/:adminId/order/:orderId/reassign` (per twin side), and
      `POST /api/twin-order/admin/assign-driver` (per leg). So: assigned after ready → told at
      assignment; a reassign → the new courier is told; the same courier assigned again → not
      re-told; a hand-back A → B → A tells A again (the field holds only the LAST courier told).
      Re-reading after the caller's own write closes both races (ready between an assigner's read
      and its claim; an assignment between the store's read and its flag write). It never throws
      (a failure is logged, `{pushed: false, reason: "error"}`), and the claim is taken before
      the send, so a failed send is not retried. `readyPushedDriverId` is absent on every row
      before the fix and on rows nobody was told about. A manager-dispatch manager holding a
      routed row is "the courier" here too, as he always was at ready time. The courier's
      decline does not clear it (a declined courier is excluded from the re-dispatch anyway).
    - **`company.storeName` and `driver.name` are never populated** on the embedded copies —
      read `company.nameHE`/`nameAR` and `driver.fullName`. So the flow events'
      `metadata.companyInfo.name` (`book-delivery.js`, reads `company.storeName`) is always
      `undefined`, and `utils/crons/delivery-completion-delay-checker.js` reads
      `order.driver?.name`, so its admin push always says "נהג: לא ידוע". The rating push
      queued on "delivered" (`routes/delivery/orders.js`) read `company?.storeName` too, so
      it always held the store's appName slug; since shoofi-server fix/feedback-push-store-name
      it queues the appName and the cron resolves the name (orders reference §8). The other
      `company?.storeName` reads in `routes/delivery/orders.js` (flow-event `name`) still give
      `undefined`.
    - **Driver arrival at the store has no GPS-derived field.** Only the optional driver tap
      (`delivery_waiting_in_store` flow event, status `5`) or a reconstruction from
      `delivery-company.driverLocationHistory` (30-day TTL on `expiresAt`) — first fix within
      150 m of `bookDelivery.storeLocation` after dispatch. Pending: shoofi-server PR #285
      (`lib/support-analytics/delay-analysis.js`, not merged) implements exactly that.
      Since shoofi-server#485 the tap also writes **`waitingInStoreAt`** (BSON `Date`) on the
      booking, so tapped arrivals from then on carry their instant; every earlier status-`5`
      row has none, and a courier who never taps still has no arrival at all.
12. **`isPendingAssignment` is a queue-membership CLAIM TOKEN, not a status — and every exit
    from the queue must burn it, not only cancel.** `processPendingAssignments`
    (`services/delivery/delayed-assignment.js`) dispatches on
    `{isPendingAssignment: true, assignDriverAt: {$lte: now}}` every 60s, so a booking that
    keeps the token is re-dispatched forever. Cancels are the obvious case (the cancel
    un-cancels itself minutes later), but until 2026-09 the *forward* transitions —
    approve, collect, deliver, waiting-in-store — wrote a status and a timestamp and left the
    token set. Two bookings marked DELIVERED by support through
    `POST /api/delivery/order/status/update`, neither of which ever had a driver, reached
    85,296 dispatch attempts each: 97.6% of every row in
    `delivery-company.assignment-decisions`, which makes that collection unreadable as a
    measure of dispatch pressure until you filter them out. The token is minted in exactly
    two places, both alongside status `"1"`: `createPendingDelivery`, and the courier's decline
    (`declineDelivery` in `services/delivery/driver-decline.js`, invariant 27), which puts an
    assigned booking back in the queue. So
    **`WAITING_FOR_APPROVE` is the only status a genuinely-queued booking can hold** — the
    status filter in the scan excludes all seven others. That filter is a second line of
    defence, not the fix; and keep it a `$nin`, never an `$in` of `"1"`, because `$nin` also
    matches documents with no `status` field and a malformed pending row must stay
    dispatchable rather than silently vanish. Two places read the token where the status
    filter cannot help, because they are different queries: the twin sequence-2 defer gate
    reads the *peer's* flag (a stranded peer defers a live booking forever, logged only as
    `DEFERRED`, which raises no alert), and `GET /api/admin/delivery-config/pending` lists the
    admin "ready for assignment" screen. Both must test queue membership — use
    `isAwaitingAssignment()` / `PENDING_ASSIGNMENT_EXCLUDED_STATUSES`, exported from
    `delayed-assignment.js`. Do **not** add anything to the atomic claim filter itself
    (invariant 2) while doing so.
13. **Never assume a delivery has an order.** `deliveryOrder.order` is absent on every
    delivery-only booking, so anything keyed on `order.customerId`, `order.total` or
    `order.orderId` silently no-ops there. That is exactly how admin cancellation used to
    notify nobody while the driver was still driving to the store.
14. **A new `scoringWeights` key must be defaulted in TWO places or it ships dead.** The live
    `delivery-company.delivery-config {type:'driver-assignment'}` document holds exactly three
    weights — `{distanceToStore: 3, distanceToCustomer: 1, routeDeviation: 0.5}` — while
    `DEFAULT_CONFIG.scoringWeights` in `services/delivery/delayed-assignment.js` carries every
    term the scorer actually charges. `getAssignmentConfig` merges the two **per key**; it used
    to read `config.scoringWeights || DEFAULT_CONFIG.scoringWeights`, a wholesale swap, so any
    weight present in code and absent from the document arrived `undefined` and multiplied out
    to `NaN` — in production only, while every spec passed. And the merge is not sufficient on
    its own: `config` also reaches `calculateDriverScore` from the simulator and from the specs,
    which hold their own copies of that table and never pass through `getAssignmentConfig`.
    Default at the read site too. A `NaN` total is silent rather than loud — it makes every
    comparison in `byConcurrencyTierThenScore` (`services/delivery/driver-load.js`) false and
    leaves the candidate order down to whatever `Array.prototype.sort` happened to do, which
    for two twin peers scored microseconds apart is a coin flip no decision log can reproduce.
15. **`assignmentMetadata.estimatedArrivalAtStore` is scored, not a diagnostic — so
    `assumedDriverSpeedKmh` is a dispatch lever.** The scored path's total is
    `distance + orderPenalty + customer + routeDeviation + sameStoreBonus + uncollectedPenalty
    + overduePenalty + pickupHeadroomPenalty` (`services/delivery/delayed-assignment.js`), and
    the last term is `min(max(0, 10 − headroomMinutes) × w, 20)` where headroom is the pickup
    clock minus the predicted arrival. It was added Sep 2026; for a year the estimate was
    written beside the assignment and read by nothing, and 490 of 3,718 scored allocations
    (13%) went to a courier the engine itself predicted would reach the store after the food
    was ready — 97% of them couriers mid-run, priced at their next drop point by the
    future-location shortcut. Two consequences: lowering `assumedDriverSpeedKmh` in that config
    document now moves couriers down the ranking rather than only flattering a report, and the
    headroom term is **capped in points, never a filter** — a delivery the engine fails to
    assign is never inserted at all, so there is no pending record to retry from. The term
    needs a pickup *instant*, so it is computed via `late-delivery.currentPickupInstantOf`
    (invariant 10) and `bookDelivery.created` is threaded into the scorer for it; with no
    resolvable clock or no estimate it contributes 0 and reports
    `pickupHeadroomMinutes: null` — which is "no opinion", not "plenty of time". Both
    twin-mirroring spreads null it on purpose, because the peer's estimate was measured against
    the peer's store. Every component has a `scoreBreakdown` key, always present even at 0;
    `scripts/analyze-assignments.js` sums them key by key, so a component missing from its
    `totals` object is dropped from `avgTotal` too and the percentages stay plausible while
    describing a score they no longer break down.
16. **The delayed path REWRITES part of the booking, so a field absent from the data you hand
    `bookDelivery()` can still exist on the stored row.** `createPendingDelivery`
    (`services/delivery/delayed-assignment.js`) does not persist `deliveryData` verbatim: it
    spreads it and then sets `status: "1"`, `isPendingAssignment`, `assignDriverAt`, `created`,
    `area`, `bookId`, `appName`, `expectedDeliveryAt`, `expectedDeliveryBasis` — and
    **`appliedCoupon: deliveryData.appliedCoupon || null`**, which MINTS the key on every
    pending booking in the platform, coupon or no coupon. The immediate path in
    `services/delivery/book-delivery.js` does the same. So "the caller left field X out" and
    "field X is absent from the document" are two different claims, and only the second one is
    what a `{$exists: true}` filter answers. It matters for any booking that must stay invisible
    to a money aggregate: an explicitly-null key is still a key. Writing against the field
    rather than its presence is the robust form — the one reader of this one,
    `routes/order.js`'s coupon-order list, filters `{$ne: null, $exists: true}` and so is
    unaffected by the minting.
17. **A new `RANK_REASONS` code needs exactly ONE Hebrew label, and without it the chip
    vanishes with nothing failing.** `RANK_REASONS` in
    `services/delivery/manual-assignment-ranking.js` is the server's contract for "why is
    this courier here in the list"; the wording lives in the admin web, and
    `reasonLabels()` in `shoofi-delivery-web/src/utils/driver-assignment-score.ts` does
    `.map((code) => RANK_REASON_LABELS[code]).filter(Boolean)` — an unknown code is
    **dropped rather than printed raw**. That is deliberate (a raw `late_for_pickup` in the
    middle of a Hebrew line is worse than nothing), and it means a code nobody translated
    disappears from every picker — the live-ops popover, `ReassignDriverModal`,
    `AssignDriverModal` and the twin modal — silently, with no console warning and no
    failing test. `RANK_REASON_LABELS` is the **single** definition: `live-ops/strings.ts`
    re-exports it (`export { RANK_REASON_LABELS } from "utils/driver-assignment-score"`)
    and `live-ops/logic/driver-ranking.ts` holds no label table at all, so there is one
    place to edit and adding a second would put two vocabularies on four screens. Note also
    that `scoreSummaryLine()` in the same file filters `idle`, `en_route` and `same_store`
    out of the one-line form as context — a new code is treated as a warning and WILL show
    there, which is right for a penalty and wrong for a bonus.
18. **A booking always carries BOTH ends of the journey — but which admin read hands them
    to you does not.** `createPendingDelivery` refuses to insert without them: it
    `parseFloat`s `customerLocation.latitude/longitude` and
    `storeLocation.lat||latitude / lng||longitude` and returns
    `"Invalid customer/store location coordinates"` on a `NaN`, before the insert
    (`services/delivery/delayed-assignment.js`). So a *document* waiting for assignment that
    has no customer point is not a thing — and a screen that shows none is a READ that
    dropped it. Three reads, three different answers:
    `GET /api/delivery/order/:id` is **unprojected** (the whole document — which is why the
    admin order-detail modal working proves nothing about the others);
    `POST /api/analytics/deliveries` is a **projection whitelist** (it carried neither
    coordinate until Oct 2026, so live-ops, the delivery list and the ops dashboard all read
    rows with no geometry); and `GET /api/delivery/driver/:id/orders` carries both but filters
    on `driver._id`. **Generalise that last one: any admin backfill keyed on the courier is
    blind to exactly the pending-assignment population** — the state where "where is this
    going?" is the whole question. The admin web's live-ops board had been filling its map
    coordinates from the per-courier call for that reason, so the map button on a delivery
    nobody had been sent to drew the restaurant pin and nothing else.
    Two shape traps go with it. `customerLocation` is `{latitude, longitude}` from all four
    production writers (`routes/order.js` × 4 via `order.order.geo_positioning`,
    `delayed-assignment.js`, `routes/delivery/orders.js` via `pointInsideGeometry`,
    `routes/delivery/admin.js`), while `storeLocation` is `{lat, lng}` in 7,999 of the last
    8,000 bookings and **both** forms appear — the guard above reads `lat || latitude` for
    exactly that reason, which also means a **GeoJSON** `storeLocation` has neither key and
    *aborts the booking*. Neither field is the GeoJSON `shoofi.stores.location`; that is a
    different document. And `isApproximateLocation` is written in exactly one literal, beside
    `isDeliveryOnly: true` (`routes/delivery/orders.js`), so it **implies** delivery-only and
    never the converse — a map drawing that point as a doorstep is stating a town centroid
    nobody typed.
19. **Every `/api/delivery/admin/*` route has exactly two possible callers, and each gets its
    own gate (`services/delivery/admin-access.js`, shoofi-server).** Until 2026-10-30 none of
    the 23 had `auth.required`, so anyone could add or delete drivers, assign, reassign or
    cancel deliveries, and create cities and areas.
    - **The 18 in `routes/delivery/admin.js`** are admin-web only: `...deliveryDashboardAdmin`
      = `auth.required` + `checkAdminRole(DASHBOARD_ROLES)`, the list from
      `utils/analytics-access.js`, with `master` named. The gate keeps the internet out. It
      does **not** rank staff: viewer-only accounts did 17,427 of the logged reassigns and 92
      cancels (audit log, 2026-03-22..10-29). So narrowing a route to admin/master is a product
      decision, not a cleanup.
    - **The 5 `/api/delivery/admin/:adminId/...` in `routes/delivery/driver.js`** are
      shoofir's company-admin screens (`manage-drivers.tsx`, `DriverReassignModal.tsx`,
      `payments.tsx`): `...companyAdminSelf` = `auth.required` + `app-type: shoofi-shoofir` +
      **`:adminId === req.auth.id`**. The URL no longer chooses whose company is acted on. The
      handlers still enforce `role: "admin"`, `isControlledByAdmin`, and same-company on every
      driver and delivery they touch. Both `companyId`s are **strings** (258/258 in prod), and
      the strict `!==` compare relies on that. Admin-web tokens are refused here because no
      dashboard screen calls these routes. Prod has exactly one such account (one company).
    - Never put a role gate on the second group: mobile JWTs are `{phone, id}` with no
      `roles`, so it would 403 every company admin silently (shoofir reacts only to 401). A
      new route under the prefix must join one of the two groups, or
      `test/integration/delivery-admin-auth.js` fails.
    - **The six routes in `routes/delivery/admin.js` OUTSIDE the prefix** were open too, until
      2026-10-30. Anyone could read any delivery, mark it delivered, or cancel it as the store.
      Each is now gated in the same module, for the callers it really has:
      `GET delivery/book/:bookId` takes `...deliveryOwnerOrDashboard`, which is any dashboard
      role or a mobile token on its OWN delivery. Its callers are the customer app's ETA poll and
      the legacy order-timer in partner and shoofir. `GET delivery/order/:orderId/driver` (the
      partner's order cards and delivery-only list) and `POST delivery/store/order/cancel` (no
      client; 0 rows ever have `cancelledBy: "store"`) take `...storeOwnerOrDashboard`.
      `GET delivery/driver/:driverId/orders` and `POST delivery/order/status/update` are admin-web
      only, and so is `POST delivery/orders/batch`, which has no caller at all. Those three take
      `...deliveryDashboardAdmin`. All 1,197 prod status-update flow events carry
      `updatedBy: "shoofi_support"`, and no server code calls the route over HTTP.
      **Drivers never use `order/status/update`.** They move a status through
      `/api/delivery/driver/order/*` (`routes/delivery/orders.js`).
    - **Ownership comes from the token, never from the URL or body.** Customer means
      `order.customerId` (a **string**) equals the token id. Partner means `appName` equals the
      token's `storeUsers.appName`. Driver means `driver._id` (an **ObjectId**) equals the token
      id, and a company admin also gets `company._id` equal to its **string** `companyId`.
      Both shapes are matched. The gate leaves the filter on `req.deliveryScope`, and the handler
      ANDs it into its own query (`withDeliveryScope`), so another owner's delivery reads as
      **404**, not 403. On `book/:bookId` this also returns the caller's own row when two stores
      share a `bookId`; the unscoped lookup returns the newest one from any store.
    - **A raw `bookDelivery` doc carries live secrets.** Booking snapshots the whole driver and
      company records. On 2026-10-30, 4,971 of the last 5,000 rows held `driver.token`, which
      was the driver's CURRENT session on 500/500 checked, and 4,767 held `company.hyp.api_key`.
      `redactDeliveryCredentials` (`lib/delivery/helpers.js`) strips `driver.{token, authCode,
      notificationToken}` and `{company, driver.company}.{hyp, accounting, credentials}`. Run it
      on any route that hands out a raw delivery doc. `book/:bookId`, `orders/batch` and
      `GET /api/delivery/order/:id` do. A raw COURIER record (`delivery-company.customers`)
      carries the same three fields: `redactDriverCredentials` (same file, the driver half of
      the above) strips them, and the company admin's `GET admin/:adminId/drivers` (plain and
      ranked) and `POST admin/:adminId/driver/update/:driverId` answer through it (shoofi-server
      feat/company-admin-ranked-picker, 2026-11-28; before it, the company admin's courier list
      sent every courier's live login token to the app). His screens read none of the three.
      Pinned in `test/integration/company-admin-ranked-picker.js`. Since the driver-loop change, every `/api/delivery`
      response also goes through `services/delivery/response-redaction.js` (see the driver-loop
      bullet below).
      `test/integration/delivery-mobile-admin-auth.js` fails if any route in
      `routes/delivery/admin.js` reaches its handler without `auth.required` plus a gate.
    - **The driver loop is gated too (2026-10-30), and `driverId` comes from the token.**
      Before this, `routes/delivery/orders.js` had no auth, and
      `driver/order/{approve,cancel,start,complete,waiting-in-store}` took `driverId` from the
      **body**, so anyone could move any delivery as any driver. These five routes now take
      `...driverSelfAction`: a shoofir token, a 403 if the body's `driverId` names anyone else,
      and then the field is **overwritten with the token id**. Each handler's existing
      `driver._id = driverId` filter is therefore the ownership check. Cancel, start, complete and
      waiting answer **404 on a miss**. They used to answer 200 and still send the flow event and
      the customer push for a delivery that never moved. The offer to accept is the booking itself:
      assignment writes `driver` and status `1` together (the courier's full-screen offer reads that
      row, invariant 6), and an `isPendingAssignment` booking has no driver at all. A company admin acts on its own assignments like any driver, and moves its
      drivers' work only through the `/:adminId/` reassign route. shoofir always sends its own
      `userDetails.customerId`. In prod over the 30 days to 2026-10-30, 8,939 approves, 8,463
      starts, 8,574 completes and 1,415 waiting-in-store came from 46-47 drivers. The other
      routes in the file:
      `list` takes `...driverListAccess`: a dashboard role (the admin web's driver-routes view,
      any driver), or the driver's own `customerId`. `GET order/:id` (driver.js) takes
      `...deliveryOwnerOrDashboard`. `book` takes `...storeOwnerOrDashboard`, and a store token
      books for its own store whatever `app-name` says; only the admin web's legacy
      `/delivery-order` page calls it, and partner books through `routes/order.js` in process.
      `update`, `create-customer`, `employe-list` and `employe-payments` are
      `...deliveryDashboardAdmin`; their callers are legacy admin-web pages. shoofir's
      order-details also posts `update` with `{_id, status}`. The gate 403s it, and
      `updateDelivery` would refuse it anyway (a body with `_id`, invariant 20). No call to the
      route has ever succeeded: 0 `delivery_status_update` events since 2025-07-24. **Nothing calls the loop over
      HTTP from the server.** Order creation, twin orders, the assignment scheduler and the crons
      call `services/delivery/*` in process. Keep it that way, or forward a token.
    - **The forward steps move only from the status each follows (shoofi-server
      `feat/delivery-step-status-guards`, verified 2026-11-14).** A cancel keeps `driver._id` on the
      row, so the ownership filter alone let a late or retried step move a cancelled booking
      (`-1/-2/-3`) back to `5/3/4`, or a delivered one back to `3`, and re-send the customer push.
      shoofir's offline queue retries steps as a matter of course. Since shoofi-shoofir
      `fix/weak-signal-stuck` a step with no answer after 15 s (`STEP_TIME_LIMIT_MS`) is aborted
      and queued too, so a repeat of a step that DID land is normal: these steps and `approve`
      must keep answering a repeat with 200. `start`, `complete` and
      `waiting-in-store` now go through `advanceDriverStep` (`services/delivery/driver-step.js`,
      `STEP_TRANSITIONS`): waiting-in-store from `2`, start from `2` or `5`, complete from `3`.
      The status is IN the update filter (`status: {$in: from}`), so the move is atomic. When the
      row did not move: already at the target → 200 `{alreadyDone: true}`, no side effects; any
      other status → 409 `{code: "STATUS_CONFLICT", status}`, nothing written; not this courier's →
      404. The flow event, the customer push, the company-admin notice and the feedback schedule
      run only when the row moved. `approve` keeps its own status-`1` guard and its
      `ORDER_CANCELLED` 400; twin cascades are unchanged (only approve has one). On a 409 the
      courier's task screen shows a generic "update failed" alert and re-reads the list.
    - **No `/api/delivery` response carries a session token or a company's payment keys.**
      `redactDeliveryResponses` is installed once, path-scoped, at the top of
      `routes/delivery.js`. It removes `token`, `authCode` and `notificationToken` from any
      person record (any object with a `phone`, or under a `driver` key). It removes
      `{hyp, accounting, credentials}` from the `company` embedded in a delivery (an object with
      a `bookId`) or in a person record. A **company document on its own keeps them**: the admin
      web's DriverPayments and company screens read `accounting` and `hyp` there. Driver records
      carry `token` too (235 of 258), and `company/:companyId/employees` used to return them raw
      and unauthenticated. **74 routes in `geography.js`, `company.js` and `driver.js` are still
      ungated.** They are pinned as `NOT_YET_GATED` in
      `test/integration/delivery-driver-loop-admin-auth.js`, so the list can only shrink.
    - **The driver's own records are gated too (2026-11-16).** Until then anyone could read any
      driver's counts, earnings, notifications and full profile, write or delete a note on any
      delivery as any driver, post a "support" reply, and push any driver any text. Callers
      (grep of shoofir, partner, customer app, admin web, kopa) and gates:
      `driver/stats`, `driver/earnings`, `driver/notifications`, `driver/order/note` take
      `...driverSelfBody` (shoofir, own id; the body `driverId` is overwritten with the token's).
      `DELETE driver/order/note/:orderId/:driverId` takes `...driverSelfPath` (a path id naming
      anyone else is a 403; a path cannot be overwritten). `GET company/employee/:id` takes
      `...driverProfileAccess`: the driver's own profile (shoofir `getProfile`, always
      `userDetails.customerId`) or any profile for a dashboard role (the admin web's
      `DeliveryCompanyEmployeeForm`). `driver/order/note/comment` (support's reply, admin web
      `DriverNoteModal`) and `notifications/create` (no client at all) are
      `...deliveryDashboardAdmin`. None of the four driver-own routes has a dashboard pass: no
      admin screen calls them. **`driver/stats` answered all zeros until this change** - it
      filtered `driver._id` with the body's string against the ObjectId on every booking. It now
      matches both id shapes and both status shapes, counts earnings with
      `effectiveDeliveryFee` minus delivery-only (as `/payments/driver/summary` does), and times
      a delivery from `created` to `completedAt` (`deliveryTime`, which it used to read, is
      written by nothing). Pinned by `test/integration/delivery-driver-own-records-auth.js`.
    - **A booking's store copy is an allowlist too (orders CORE invariant 40).** A booking embeds
      the order (`order`), and with it `order.storeData`. That field holds only
      `ORDER_STORE_DATA_FIELDS` (`utils/order-store-data.js`): `_id`, `id`, `appName`, `storeId`,
      `storeName`, `name_ar`, `name_he`, `storeLogo`, `cover_sliders`, `location`, `address`,
      `phone`, `minReady`, `maxReady`. It never holds the store document, which carries the
      store's `accounting` and `hyp`. Three places keep it that way:
      - **Write.** `bookDelivery()` (`services/delivery/book-delivery.js`) and
        `createPendingDelivery()` (`services/delivery/delayed-assignment.js`) pass their input
        through `withBookingStoreData` before anything else. That trims `order.storeData` and any
        top-level `storeData`, whichever caller built the data (partner accept, admin assign,
        `POST /api/delivery/book` with a client body). The caller's object is not changed.
      - **Read, `/api/delivery`.** `redactSecrets` cuts **every** object under a `storeData` key
        to the allowlist. It keys on the property name, not on "inside a delivery", so an order
        returned on its own is covered too. No delivery route returns a store document under that
        name; a route that needs store settings reads `store {id:1}` itself.
      - **Read, outside `/api/delivery`.** Two routes hand out whole bookings and run
        `redactSecrets` themselves: `POST /api/payments/driver/details` (the courier's payments
        screen) and `GET /api/twin-order/admin/group/:groupId/full` (which also passes the order
        through `withOrderStoreData`). The other booking reads elsewhere are projections or
        aggregates (`POST /api/analytics/deliveries` projects only `order.storeData.phone`).
        A new route outside `/api/delivery` that returns a raw booking must call `redactSecrets`.
      Every client reader of a booking's store copy reads allowlisted fields only. Shoofir
      reads `name_ar`/`name_he`, `phone`, `location`, `storeLogo`, `_id`, `storeId` and
      `cover_sliders`/`maxReady` (OrderCard, TwinOrderCard, CompensationRequestModal,
      payments, compensations, order-header, order-timer). The admin web reads `name_*`,
      `phone`, `location`, `appName`, `_id`/`storeId`/`id`, `address` and `storeLogo` (CardOrder,
      CompensationModal, twin-card, live-ops normalize, FraudReview, financial-overview). The
      server reads `order.storeData.appName`, `_id`, `storeId`, `name_*`, `phone` and `location`
      (settlement, compensations, financial overview). **Adding a field to the allowlist is a
      decision, not a fix:** check it against `NON_PUBLIC_STORE_FIELDS` first. Bookings saved
      before 2026-11-28 were cleaned by `scripts/scrub-order-store-data.js` (run on prod 2026-12-18); the read-side cut
      stays regardless, as the second line.
      `test/integration/delivery-storedata-redaction.js` pins the write paths, each audience on
      `order/:id` and `book/:bookId`, the dashboard lists, `nearby-orders`, and both outside routes.

20. **`bookId` is a short display number, not an identity. Locate an order's row by
    `originalBookId`, or the row by its `_id`.** `bookId` = the order's `orderId` = first4+last4
    of `originalOrderId`, so it repeats. On 2026-11-08, prod `book-delivery` held 108 bookIds on
    more than one row (225 rows): 88 shared by two or more stores and 20 reused inside one store.
    The largest group had 8 rows. `originalBookId` (= `order.originalOrderId`) is on every row
    created since 2025-12-12. It has one duplicate, a double-booking of a single vapego order
    (rows `-3` and `4`). The order side locates "this order's row" only through
    `deliveryRowFilterForOrder` (`utils/delivery-row.js`, orders CORE invariant 23):
    `{originalBookId, bookId}`, or `{bookId, appName}` for a legacy order, never `bookId` alone.
    - **The delivery-side writes use `locateDeliveryRow`**
      (`services/delivery/delivery-row-locator.js`). These are `POST /api/delivery/admin/cancel`
      and `POST /api/delivery/update` → `updateDelivery` (`services/delivery/book-delivery.js`).
      The first identifier present wins:
      1. `deliveryId`, the row `_id`, 24-hex; `bookId`/`originalBookId` sent with it are ANDed in;
      2. `originalBookId` + `bookId`, both required (no index on `originalBookId`; the short
         number can't be derived on delivery-only rows, whose `originalBookId` is
         `"<ms>-<random>"`);
      3. legacy `bookId`, plus `appName` when sent.
    - **Selection is `pickDeliveryRow`.** One match → that row, so a unique legacy bookId behaves
      exactly as before. Several matches → the single **live** row (status `1/2/3/5`, or
      `isPendingAssignment`). Several matches with zero or 2+ live → **refused**, a 409 with no
      write. Every multi-row match is logged at `warn` with the candidates. Then the write goes
      by `{_id: row._id}`.
    - **Why the live row.** On 2026-11-08 no bookId had two live rows, and no live row was older
      than two days. Both routes are dashboard-only (`deliveryDashboardAdmin`), so there is no
      driver or company to narrow by.
    - **Why it had to change.** The old `findOne({bookId})` returned the **oldest** row; 402 of
      402 logged admin cancels match that model. It misfired twice. On 2026-09-03 (`4966-9966`)
      an admin cancelling GCP's live courier cancelled tortilla's delivered row, then got 18
      "already cancelled" 400s while GCP's courier kept driving. The same happened on 2026-09-23
      (`6497-5590`, cremerie-de-leclair's delivered row, vapego's courier). Those two delivered
      rows still read `-3` in prod.
    - **Replay.** 30 days of rows (8,485) were replayed as legacy `{bookId}` requests while live.
      The old rule picked right on 8,472 and the new one on 8,485, with 0 regressions and 0
      refusals.
    - **Callers.** delivery-web `CancelDeliveryModal` sends `{deliveryId, bookId}`
      (`buildCancelDeliveryData` in `apis/admin/delivery/cancel-delivery.ts`; the card's
      `deliveryOrder` comes from `GET delivery/order/:order._id`, which is the exact row).
      `/api/delivery/update` has no working client. The legacy `/delivery-list` page echoes the
      whole row, and the mobile legacy screens send `{_id, status}`; those get a dashboard-gate
      403 first. `updateDelivery` refuses any body that carries `_id` (400 `row_id_in_body`). It
      never wrote one: Mongo rejects `$set` of `_id`, and there have been 0
      `delivery_status_update` flow events since 2025-07-24. It never `$set`s the identifier keys
      either, and on a miss it returns `{ok:false}` instead of throwing. The custom-delivery
      cancel (`/api/order/update-custom-delivery`) passes the store-db row's `_id` string as
      `bookId`, and prod has 0 such rows, so it gets `not_found`.
    - **Reads with the same weakness:** `GET /api/delivery/book/:bookId`, where a mobile caller
      only sees its own rows and a dashboard caller gets the newest of any store's, and
      `POST /api/delivery/orders/batch`, which has no caller.
    - Tests: `test/integration/delivery-row-delivery-side.js`. A decoy from another store and
      an older same-store decoy are inserted first. On the old code 12 of 16 fail; the 4 that
      pass are the pure-module and unique-bookId compatibility pins.


21. **The store sees its courier through ONE reader and ONE frame — and every new writer of
    `driver` or `status` on a booking must send the frame.** `services/delivery/courier-status.js`
    (shoofi-server#485):
    - **Reader.** `attachCourierSummaries` adds `courier` to every DELIVERY row of
      `POST /api/order/admin/orders` (the partner order list) with ONE
      `{appName, "order._id": {$in}}` read of `book-delivery` per page, projected to a whitelist
      (`COURIER_SUMMARY_PROJECTION` — never the ~20 KB `assignmentMetadata` blob) and served by
      the `{'order._id': 1}` index from `DatabaseInitializationService`. States: `searching`
      (`"1"`, no `driver._id`) · `assigned` (`"1"` with a driver — offered, not accepted) ·
      `arriving` (`"2"`) · `at_store` (`"5"`, the tap) · `picked_up` (`"3"`) · `delivered` (`"4"`)
      · `cancelled` (`-1/-2/-3`, with `cancelledBy`). `courier: null` = no booking; a non-delivery
      row has no key; a failed read serves the page without any key. Of several bookings for one
      order, the newest live one wins over a newer cancelled one.
    - **A cancelled delivery names nobody to the store.** No cancel path clears `driver` on the
      booking (admin web and reports read it as history), so the row still carries the courier
      who held it. `summarizeCourier` sends `driverName: null` for `cancelled` as for
      `searching`, and `GET /api/delivery/order/:orderId/driver` answers `200 null` (the
      dialog's "no driver yet") when the booking it picked is cancelled. That route picks with
      `pickBookingForOrder` too, so after a re-book the dialog shows the live courier, not the
      cancelled row a bare `findOne` might return (order 7129-4235, 2026-11-19: the card read
      «أُلغي التوصيل · <courier>» and the dialog offered his phone). Do not "fix" this by
      unsetting `driver` on cancel.
    - **`book-delivery.order._id` is an ObjectId OR a 24-hex STRING.** Partner-accept spreads
      the order document in (ObjectId); `POST /api/delivery/book` takes it from a JSON body
      (string). Any lookup by order must ask for both (`idVariants`). `GET
      /api/delivery/order/:orderId/driver` asked for the ObjectId only, so the partner's driver
      dialog 404ed on a string-stored booking; it matches both since shoofi-server PR 486.
      `GET delivery/book/:bookId` and `GET /api/delivery/customer/order/:orderId/driver-location`
      match both forms since feat/order-tracking (the customer app moves to sending the order
      `_id`, invariant 22). Still ObjectId-only, unreached today: the support location update in
      `routes/customer.js` (it also matches on `bookId`).
    - **ETA = the engine's assignment-time `estimatedArrivalAtStore`; there is no live ETA.**
      It is quoted only for the courier who holds the row NOW: after a reassignment only
      `reassignmentMetadata.pickupFeasibility` (the reassign routes leave the previous courier's
      blob in `assignmentMetadata`); after a manual queue assignment
      `assignmentMetadata.pickupFeasibility`, but never on a twin row (the twin manual assign
      spreads the previous metadata); otherwise only `assignmentMethod: 'score-based'`. Basis must
      be `current-location`/`future-location` (invariant 15's `neutral-location` is never a time),
      and a passed estimate is null, not 0.
    - **Frame.** `notifyStoreCourierUpdated(booking, {reason})` sends
      `{type: "courier_updated", data: {orderId, bookId, deliveryId, reason, timestamp}}` to
      `sendToAppAdmins('shoofi-partner', …, booking.appName)` — a nudge to refetch, never a state.
      Fire-and-forget and non-throwing; call it right after the committed write and before
      `centralizedFlowMonitor` (which re-throws). Sent today from the five driver transitions
      (+ the twin approve cascade's peer), `createPendingDelivery`, the atomic claim — **after** it
      wins, never on `matchedCount === 0` — and its twin mirror, the immediate `bookDelivery`
      insert, admin `assign`/`reassign`/`cancel`/`order/cancel`/`order/status/update`, store
      `order/cancel`, the company-admin `/:adminId/order/:orderId/reassign`, and the twin manual
      `assign-driver`. **Twin: each side is a different store's booking, so each side gets its own
      frame to its own `appName`.** A writer that skips it leaves the card stale until the next
      focus. Order-side cancels in `routes/order.js` already send `order_status_updated`.
    - **Reach.** `sendToAppAdmins` iterates only the sending process's sockets — no Redis
      fan-out — and prod runs two instances, so a frame does not reach a tablet held by the other
      instance. True of every partner frame; the card must keep its focus/action refetch.

22. **The customer's estimate is `customerEtaAt`, a separate forward-only field —
    `expectedDeliveryAt` is NEVER written for the customer.** `expectedDeliveryAt` is the
    courier's lateness KPI (`late-delivery.js`) and a dispatch input (overdue + headroom terms);
    only the store's `POST /api/order/update-delay` moves it. Order tracking (shoofi-server
    `docs/order-tracking-delivery.md`, `services/delivery/customer-eta.js`):
    - **Fields on `book-delivery`:** `customerEtaAt` (Date; written at booking by
      `customerEtaAtFrom(expectedDeliveryAt)` in both writers, absent on older rows),
      `customerEtaHistory [{at, etaAt, reason}]` (internal, newest 50; reasons `store_delay` ·
      `missed_pickup` · `no_driver` · `past_promise` · `collected_reset`, which also carries
      `collectedAt`), `customerEtaCollectResetAt` (Date, the collect reset's once-only marker),
      `delayNotice {count, lastToldEtaAt,
      lastNoticeAt}`, `deliveredAt` (Date beside `completedAt` at status 4; readers fall back to
      `completedAt`). Read it through `effectiveCustomerEtaOf` = stored value, never earlier than
      the current `expectedDeliveryAt`, and `expectedDeliveryAt` when absent.
    - **Forward-only is in the write FILTER** (`customerEtaAt: {$lt: new}` or absent), not only
      in the arithmetic — a racing writer can never lower it. Never `$set` it unfiltered.
    - **The ONE exception: the collect reset (2026-12-04).** Once the courier collects, the
      cron (`applyCollectResets` → `resetCustomerEtaOnCollect`, run before the signals) re-sets
      `customerEtaAt` ONCE to `startedAt` + travel leg, never earlier than the current
      `expectedDeliveryAt` — earlier or later than the stored value. Its write filter is the
      marker `customerEtaCollectResetAt` absent/null + status still 3, so it happens once even
      with two runners; it writes the marker and a `collected_reset` entry
      (`collectedAt` = `startedAt`). Afterwards forward-only holds again (`past_promise` on an
      overrun). No `startedAt` = no reset (never guess the collection time); a booking already
      arrived is not reset; a courier who re-collects after a reassign is not reset again.
      Single-mode twins wait until every active half is collected, then every half gets the
      LATER half's reset (aligned, as the raises are). The collect route does not write it (one
      writer). Why: order 1358-7816 (2026-12-04) — raised to 12:40 by `no_driver` /
      `missed_pickup`, collected 12:23 with a ~13 min ride, courier at the door 12:29, the app
      still said "9 min left" because forward-only kept the stale guess. A new writer that lowers
      `customerEtaAt` any other way breaks this invariant.
    - **Once the courier tapped "I've arrived"** (`arrivedAtCustomerAt`, invariant 23) the booking
      is out of the projection: no signal, no raise, no reset, no delay push (a twin group pushes
      only on its not-arrived halves; all arrived = no push).
    - **The cron** `utils/crons/customer-eta-cron.js` (every minute, lock `cron:customer-eta`)
      evaluates four signals on active bookings (1/2/3/5, not delivery-only, with an
      `order.customerId`, promise not more than 4 h past): store delay → the new promise;
      missed pickup (`currentPickupInstantOf`, never the pickup-checker's `set({hour})`) →
      now + 5 + travel; no courier 10 min past `assignDriverAt` → max(now + 10, pickup) +
      travel; past our own estimate → now + 10. Travel = the transit term of
      `computeDeliveryPromise` (not the `maxETA`-floored promise). Constants: `CUSTOMER_ETA`.
    - **Delay push (F1, revised by Sari 2026-12-03: "1 push per order; missed pickup counts only
      after 15 min late"):** ONE push per order (`MAX_NOTICES` 1, was 3 with a re-send > 5 min
      past `lastToldEtaAt` — that branch is now unreachable), when the NOTICE estimate is > 5 min
      past the booking promise (`originalExpectedDeliveryAt || expectedDeliveryAt`). The notice
      estimate (`noticeEtaOf`) is `expectedDeliveryAt` raised only by the `customerEtaHistory`
      entries that count (`historyEntryCountsForNotice`, against the current pickup instant):
      `store_delay` always; `missed_pickup` only when written MORE than
      `MISSED_PICKUP_NOTICE_MIN` (15) after the pickup; `no_driver` / `past_promise` as before
      except inside (pickup, pickup + 15] — they fire off the same late pickup there
      (`no_driver` out-projects `missed_pickup`) and would push early. After a collect reset only
      the latest `collected_reset` entry and later ones are read (the guesses it replaced no
      longer count), and the reset entry counts only when `collectedAt` is more than 15 after the
      pickup. The shown `customerEtaAt`
      and its history are NOT gated: they move from the first late minute. A courier who collects
      inside the window leaves a raised estimate that pushes nothing; a later overrun can.
      **Once collected, the courier's position decides (2026-12-24, `courierNoticeEtaOf`):** when
      the rule above says "send", the cron reads the courier's last fix (`customers.currentLocation`)
      and judges each collected half again. Within `COURIER_CLOSE_M` (500) of the customer = no
      push; farther = now + straight-line ride + `COURIER_DOOR_MIN` (2) must itself be > 5 min past
      the booking promise; no fix from the last `COURIER_FIX_MAX_AGE_MIN` (3) = `startedAt` + travel,
      or now once that has passed, must be. It only holds a push back, never adds one; a held push
      is NOT claimed (`held` in the run summary), so the next minute decides again. Food still at
      the store, the store's push and the shown estimate are unchanged. Why: `past_promise` steps
      10 min, so one late minute passed the threshold (12-10..12-23: 151 of 606 pushed orders got it
      3 min or less before the courier arrived). Why the 15-minute window:
      `missed_pickup` = now + 5 + travel slides a minute per minute, so the old rule sent 2–3
      pushes 5–8 min apart, the first ~3 min after the miss (prod 11-29 → 12-03: 334 orders,
      83 ×2, 40 ×3; 301 of 337 first reasons `missed_pickup`). Claimed by a CAS on
      `delayNotice.count` BEFORE sending (at-most-once); rows from before the change can hold
      `count` 2 or 3. A twin group is one customer: one push, state mirrored on the halves,
      single mode aligns both estimates. Sent with the orders domain's `sendCustomerOrderPush`
      (`services/order-tracking/customer-push.js`: D4 text, the order's language then the
      customer's, `appType: "shoofi-shopping"`, `type: "order_delay"`).
      **The store's delay button claims the same notice (Sari 2026-12-03: "store delay push counts
      as the one delay notice").** `POST /api/order/update-delay` (orders domain) sends its own
      push naming the minutes; BEFORE it moves `expectedDeliveryAt` it calls
      `claimStoreDelayNotice` (`customer-eta.js`): the same count-0 CAS and fields
      (`{count: 1, lastToldEtaAt: <estimate after the delay>, lastNoticeAt}`) on the delayed row
      and on every active half of its twin group (`twinGroupId || order.twinGroup.groupId`, either
      mode). So this cron never pushes for that order afterwards. A row already claimed (the cron
      pushed first) is left as it is and the store's push still goes; every store press still
      pushes. `isDelayed` does NOT read the claim (below), so a store delay of 5 min or less does
      not set it.
      **The customer app no longer reads `isDelayed` (shoofi-app 2026-12-04):** a delivery order
      shows no delay sentence or colour, only the moved `customerEtaAt`; the push is the one
      notice (orders CORE invariant 37). The field is still served (older app builds read it).
    - **`isDelayed` (`isDelayedBooking`, the customer view) = the CURRENT estimate vs the booking
      promise** (`effectiveCustomerEtaOf` > `originalExpectedDeliveryAt || expectedDeliveryAt` + 5
      min), and false once `arrivedAtCustomerAt` is set. Since 2026-12-04 `delayNotice.count > 0`
      no longer forces it true, so after the collect reset brings the estimate near the promise
      an older app build stops saying "late". Safe for F1: `shouldSendDelayNotice` reads `delayNotice`
      itself and never calls `isDelayedBooking`; never make the push decision read `isDelayed`.
    - **A customer sees the courier as first name only, only on the way (D3/F2).**
      `GET delivery/book/:bookId` and `GET delivery/order/:id` answer a customer token
      (`req.deliveryAudience === "customer"`) with `customerBookingView` — a whitelist with
      `driver: {firstName}` only at status 3, else `null` (never phone, last name, id, company
      or token), plus `customerEtaAt`, `isDelayed`, `deliveredAt`, `mapAvailable`. The phone was
      sent from 2026-12-04 for the tracking WhatsApp button; Sari restored D3 on 2026-12-12 (the
      button always goes to Shoofi support, shoofi-app#201) and `courierPhoneOf` was removed.
      Store, courier and dashboard tokens keep the full redacted document. Customer pushes from
      `routes/delivery/admin.js` go through `sendCustomerOrderPush` too: no courier name/phone,
      `appType: "shoofi-shopping"` (the customer socket's registered type; the old
      `"shoofi-app"` never matched it, so those live frames were dropped).
    - **Every customer gets what the courier's position MEANS, never the position**
      (`courierNear`, `courierEtaAt` on `GET delivery/book/:bookId`; owner, 2026-12-26).
      `nextDropFixOf` (`customer-tracking.js`) applies the map's rules without the allowlist
      (collected, his next drop, a verified fix < 2 min); `courierRideOf` (`customer-eta.js`) turns
      it into "within `COURIER_CLOSE_M`" and now + the straight-line ride + `COURIER_SHOWN_DOOR_MIN`.
      Unknown = `false` / `null`, also after "arrived", and on a twin while the same courier still
      has the other half to collect (`hasTwinHalfToCollect`). Computed per read, NEVER written:
      `customerEtaAt` stays forward-only and alone drives the delay push. It is a screen text only;
      the "no automatic proximity push" ruling (invariant 23) stands.
      `GET delivery/order/:id` sends them as `false` / `null`.
    - **The live map is a staff pilot.** `GET /api/delivery/customer/order/:orderId/driver-location`
      (`routes/delivery/customer-tracking.js`) is available only for a phone on
      `delivery-config {type: "customer-tracking"}.mapPilotPhones`, status 3, this order the
      courier's **next drop** (every status-3 booking he holds belongs to this customer), and a
      fix < 2 min old with `lastFixVerified: true`. Staff edit the list in the admin site
      (הגדרות הקצאת נהגים → `MapPilotCard.tsx`; `routes/admin/customer-tracking-config.js`,
      admin + manager, stored normalised, audited) or in the DB; no deploy either way.
      A twin pair passes the next-drop check (two collected bookings, same customer), so each half
      gets `mapAvailable`; the customer app shows the map on a twin only once both halves are
      offered and polls one half (orders reference, the tracking design; Mohannad 2026-12-23).
    - **`POST /api/delivery/driver/location` takes the driver from the TOKEN**
      (`driverLocationPost`). A token-less post is still accepted for now, stored
      `lastFixVerified: false` and logged; `DRIVER_LOCATION_REQUIRE_AUTH=1` refuses it. There is
      no per-ping customer broadcast (the old one read a top-level `customerId` and never sent).

23. **"I'm close" / "I've arrived" are MANUAL courier taps that stamp a field and push once —
    they are NOT a `DELIVERY_STATUS`** (Sari's ruling 2026-11-27: no geofence, no automatic
    proximity push; push only, D7). `POST /api/delivery/driver/order/nearby` and
    `POST /api/delivery/driver/order/arrived-at-customer`, body `{orderId: <book-delivery _id>}`,
    `driverSelfAction` like the other courier steps (`services/delivery/courier-arrival.js`,
    shoofi-server `docs/order-tracking-delivery.md` §6).
    - **Stamps:** `customerNearbyAt` / `arrivedAtCustomerAt` (Date) on `book-delivery`. The
      status stays `"3"` until delivered — never add a status for these, and never read them as
      a transition. Before this the only "arrived at the customer" was local phone state
      (shoofir `utils/task-local-state.ts` `atCustomer`), which still drives the courier's step.
    - **Only while collected** (`status` `"3"` or the int `3`); anything else is **409
      `{code: "NOT_ON_THE_WAY"}`**. Another courier's booking is 404; a body `driverId` naming
      someone else or a non-driver token is 403.
    - **On a weak signal the app sends "arrived" late, in order** (shoofi-shoofir
      `fix/weak-signal-stuck`): while the booking's `start` (or a twin side's) waits on the phone,
      or when no answer comes back, it waits in the courier's offline queue and goes after `start`
      and before `complete`. So the stamp and the push carry the SEND time, not the tap, and
      `courier_arrived` can reach the customer seconds before the delivered push. A refusal drops
      only the notice. `nearby` is not queued: the courier gets an alert and taps again.
    - **Once per booking:** the stamp is an atomic claim (`{[field]: null}` in the update filter);
      the winner pushes, a repeat answers 200 `{alreadySent: true}` with no push. First answer
      `{alreadySent: false, pushed, at}`; `pushed: false` = nobody to push (delivery-only, or a
      customer with no token).
    - **Twin, single mode** (invariant 5 — `twinAssignmentMode` absent or `"single"`): ONE event.
      Every side of the group (`twinGroupId` or `order.twinGroup.groupId`) the courier holds in
      status 3 for the same `order.customerId` is stamped and ONE push goes out, opening the order
      tapped. The push claim is taken on the lowest-`_id` side, so taps on both halves at once
      still push once; a side already stamped makes the whole group "already sent" (a half
      collected later is stamped silently). A side not yet collected is not stamped.
    - **Push:** orders' `sendCustomerOrderPush`, `data.type` `courier_nearby` / `courier_arrived`
      (Arabic + Hebrew in `CUSTOMER_PUSH_TEXTS`, no courier name — D3), stored notification type
      the same, `extraData {bookId, deliveryStatus: "3"}`. Flow events
      `delivery_courier_nearby` / `delivery_arrived_at_customer` (status `"3"`) after the push, in
      their own try/catch (invariant 6).
    - **Readers:** `customerBookingView` carries both as ISO or null (`GET delivery/book/:bookId`,
      `GET delivery/order/:id` for a customer); `POST delivery/list` projects both, so the courier
      card shows «أبلغناه» after a reload. `arrivedAtCustomerAt` also ends the customer-eta
      projection and `isDelayed` (invariant 22).
    - **Almost nobody taps them** (2 couriers ever, as of 2026-12-04), and nothing said who has a
      build with the buttons. So the driver record (`delivery-company.customers`) now carries
      the courier's app build: `lastAppVersion` (the `app-version` header shoofir sends — the
      STORE binary `Constants.nativeAppVersion`, NOT the OTA update), `lastAppPlatform`
      (`ios`/`android`/`web` from an `app-platform` header, else the RN User-Agent: okhttp =
      android, CFNetwork/Darwin = ios), `lastAppVersionAt` (when the CURRENT value was first
      recorded — written only on a change, not a "last seen"). Writer:
      `noteDriverAppVersionFromReq` (`services/delivery/driver-app-version.js`), fire-and-forget
      from `driver/order/start`, `driver/order/complete` and `POST delivery/list`; shoofir token
      only, the token's id; an in-process cache + a `$ne` filter, so no write per request and none
      on location pings. It never touches `isActive` (invariant 3). A reminder, an OTA or a
      GPS auto-arrive are Sari's calls — not built.

24. **Every admin driver picker is ranked by the engine, and `/admin/assign` is the one that
    starts from a store order, not a booking.** `GET /api/delivery/admin/drivers?orderId=`
    (`routes/delivery/admin.js`) filters with `findAllMatchingDrivers` (coverage, store rule,
    switched-off, blocks, at-limit; reassign's rules, which Sari has not changed) and orders
    best-first with `rankDriversForManualAssignment` (`services/delivery/manual-assignment-ranking.js`),
    the automatic engine's score and `byConcurrencyTierThenScore` comparator. Each row gets a
    read-only `assignmentScore` (rank, distance/ETA + `estimatedArrivalBasis`, load, `reasons`
    chips; see invariant 17). Nothing is written to `assignment-decisions`. `assignmentScore: null`
    means unrankable (no order, or no customer point), and that is the honest answer.
    - **`orderId` is a booking `_id`, except from `AssignDriverModal`.** That window opens on an
      order with NO booking and sends the store order `_id` plus `storeAppName`. With no booking
      under that id, `storeOrderAsDelivery` builds a stand-in from the store order. The store db
      comes from `getOrInitializeDb`, which validates the name against `shoofi.stores`. It takes
      `store{id:1}.location`, `order.geo_positioning`, `pickupFromStoreOrder` as the pickup,
      and the pickup zone. Then it runs the same filter + ranking. Missing a
      point → the old all-active list minus store-excluded and blocked couriers. Coverage cannot
      be applied there: it needs the dropoff point. With no `storeAppName` (older bundle),
      behaviour is unchanged.
    - **`POST /api/delivery/admin/assign` never makes a second booking.** It finds the order's
      bookings by `originalBookId`, `order._id` (ObjectId and string) or `bookId`+store
      (`pickBookingForOrder`):
      - waiting for a courier → manual assignment;
      - any other live booking → the `/reassign` logic (`reassignDeliveryToDriver`);
      - delivered → 409.
      A fresh booking is attempted only once the store (from the order, never the admin web's
      default `app-name: shoofi`), the store point and the customer point are known. Otherwise
      it returns 400 with nothing written. It books with the order's own pickup clock,
      `pickupFromStoreOrder` (`orderDate`, or now when missing or past). This is the same helper
      the ranked list uses, so the list and the booking agree. It is passed to `bookDelivery`
      as **minutes from now**, the input form partner-accept uses (`readyMinutes` + twin
      buffer), and `bookDelivery` stores the usual `"HH:mm"` (invariant 10). It used to be
      `pickupTime: 0`, "now" whatever the kitchen said. So the courier app's pickup clock and
      countdown, `expectedDeliveryAt` and the late-delivery measure now follow the order's
      ready time on admin-created bookings. `bookDelivery` refuses a hand-picked courier with no
      area BEFORE its insert (it used to insert, then 500 on `result.area._id`).
    - **Same confirmation as reassign** (`collectAssignConfirmations`/`confirmationConflict`,
      409 `needsConfirmation`, cleared by `forceAssign: true`, `lateConfirmedByAdmin: true` on
      the confirmed retry), on all three branches. A fresh booking is asked both questions
      against the booking it would create (`bookingStandIn`), with nothing written on the 409.
      `bookDelivery` records the result in `assignmentMetadata.pickupFeasibility`, never at the
      top level. **The gate applies only when the body carries
      `supportsConfirmation: true`**, which only the new `AssignDriverModal` sends. A tab on the
      old bundle cannot read a 409, so it stays ungated and records `lateConfirmedByAdmin: false`.
      This is also why server and web may deploy in either order. Removing the marker check
      strands every stale tab on a generic "Failed to assign driver".
    - **The company admin's own picker is ranked too** (shoofi-server
      feat/company-admin-ranked-picker). `GET /api/delivery/admin/:adminId/drivers?orderId=<booking>`
      (`routes/delivery/driver.js`, `companyAdminSelf`) returns the same list as before: his
      company's couriers and admins only, NOT `findAllMatchingDrivers`. For a booking of HIS
      company it is ordered by `rankDriversForManualAssignment`, with `assignmentScore`. Only
      his switched-on couriers are ranked, so the ranks he sees are 1..N. Switched-off ones
      follow, unranked (`assignmentScore: null`); the app hides them. Nobody
      is filtered out: a courier at or over the limit stays listed with `over_capacity` and his
      `capacity` (Sari, 2026-11-28: he dispatches by hand and must see everyone; the courier
      app paints it red). Another company's booking, a malformed id, an unscorable booking or a
      ranking failure answers the plain list. With no `orderId`, behaviour is unchanged.
    - **A delivery-company admin never reaches these three routes.** Its courier-app token has
      no `roles`, so `deliveryDashboardAdmin` refuses it with 403. Its surface is
      `companyAdminSelf` (invariant 19): its company's couriers only (unranked), and reassigning
      only its own company's bookings to its own couriers. A booking still waiting in the queue
      (`company: null`) and another company's booking are both refused. Pinned in
      `test/integration/delivery-admin-assign-existing-booking.js`.

26. **A courier joins through a REQUEST, and approval writes the two records an admin writes by
    hand.** `routes/courier-applications.js` + `services/courier-applications/` (README there).
    Collections in `delivery-company`: `courier-applications`, `courier-application-files` (document
    BYTES, served only through an admin token — never the public-read CDN: ID cards and bank
    letters), `applicant-otps`, `applicant-rate-limits` (per-IP counters, TTL on `purgeAt`),
    `courier-approval-locks` (one approval per phone, below). The
    applicant has no account: a hashed 4-digit code (10 min, 5 tries, 5 sends/hour; a phone that
    is already a driver gets `ALREADY_DRIVER`) buys a request KEY (`x-applicant-phone` +
    `x-applicant-key`) that opens only that phone's request — it is NOT
    `POST /api/customer/create`, which refuses non-driver shoofir phones (−7) and mints account
    tokens. **Both per-phone counters are claimed atomically** (`findOneAndUpdate` with
    `attempts < 5` / `sends < 5` in the filter) BEFORE the code is compared or sent, so parallel
    guesses get at most 5 comparisons per code — never "read attempts, compare, then increment".
    Per `req.ip`: 20 sends and 30 FAILED verifies an hour (`rate-limit.js`, the
    `services/kopa/auth.js` window pattern; a right code gives its slot back). Phone or IP over a
    limit → 429 `TOO_MANY` (5 wrong tries on one code stay 429 `TOO_MANY_ATTEMPTS`).
    **Phones:** a number must be an Israeli mobile `05XXXXXXXX` (`normalizePhone`), except that
    outside production (`NODE_ENV` not `production`) a number listed in `config/test-phones.js`
    (fixed code 1234) is accepted exactly as listed, also when it is not `05XXXXXXXX` (the usual
    `12345678xx` simulator phones; `applicantPhone` in `applicant-auth.js`, server #545). In
    production every listed test phone is refused with 400 `BAD_PHONE`. `channel` goes through `otpChannels`
    (a local copy in `services/courier-applications/otp-channel.js`; server #541 has put
    `services/customer/otp-channel.js` on main, and a test keeps the two identical until the copy
    is deleted).
    **One open request per phone**: an open request carries `openKey: <phone>` (unique partial
    index `openKey_unique`, unset on approve/reject), so a double-tapped verify opens one draft;
    the `SH-` number has `number_unique` and a collision is drawn again.
    Statuses `draft → new → review → info | interview → approved | rejected` (plus the transient
    `approving`); reject sets `rejection.reapplyAt` = +30 days, the back office can reopen any time
    (409 `PHONE_HAS_OPEN_REQUEST` if the phone opened a newer one).
    **Work area**: `GET /api/courier-applications/me/work-areas` lists only pickup zones (`cities`)
    that have at least one connection — an `areas` doc whose STRING `cityId` is the zone, i.e. what
    `computeSupportedAreasForCities` would give the new company — so an applicant cannot pick a zone
    that yields `supportedCities` with no `supportedAreas` (undispatchable). `workCityIds` must be
    ObjectIds of existing `cities` docs, else 400 `BAD_CITY` (form save, admin form, approval).
    **Documents**: each kind keeps its current file + 2 before it; older BYTES are deleted from
    the files collection (`document-versions.js`, written with the previous `fileId` in the filter
    and retried, so parallel uploads lose nothing). An applicant gets 30 uploads per request
    (`uploadCount`), then 429 `UPLOAD_LIMIT` before multer buffers anything; back-office uploads
    are never refused. 8 MB, one file per request.
    **Reading a document to pre-fill the form** (`services/courier-applications/document-read.js`):
    `POST /api/courier-applications/me/documents/:kind/read` (applicant headers, `draft`/`info`)
    sends the CURRENT file of the kind to Claude (`MODELS.documents` = Opus 5.5, `effort: "low"`,
    maxTokens 4000, a strict JSON schema per kind as `output_config.format`; a PDF goes as a
    document block, both force the API backend) and answers `{ok: true, kind, reading}`,
    `reading = {fileId, at, ok, fields, isExpectedDocument, readable, code?}`. It is a
    SUGGESTION: it never writes `form`; the courier confirms and saves through `PUT /me` as
    before. A refusal, an unparsable reply or no API key is `reading.ok: false` with 200, never a
    500 (the app lets the courier type). The model transcribes, code decides: a valid Israeli
    IBAN (mod-97) overrides bank/branch/account (zeros stripped); the bank code goes through
    `banks.js` and an unknown bank is an EMPTY code, never a guess; numbers are digits only; the
    ID check digit is the shoofir `isValidIsraeliId` algorithm. **Cache**: stored on
    `documents.<kind>.reading`, keyed by `fileId`, so a file is never sent twice (a new upload
    replaces the slot and drops its reading); a call is claimed atomically with a per-file
    `readingLock` and one of 20 model calls per request (`readCount`, then 429 `READ_LIMIT`), and
    the result is written only while the slot still holds that file. 404 `NO_DOCUMENT` when
    nothing is uploaded. **Checks**: `forApplicant`/`forAdmin` carry `documentChecks: [{code,
    kinds}]` from the usable readings — `BUSINESS_NOT_APPLICANT`, `BANK_NOT_APPLICANT`,
    `ID_NUMBER_INVALID`, and `UNDER_18` for the admin view only; names compared as a normalised
    Hebrew token set. **⚠️ Privacy**: ID and bank documents — never log a field value, the bytes
    or the model's output (the service logs `{kind, ok, ms, code}`; usage-log `meta` is `{kind}`),
    and never read a real person's documents in a test.
    **The courier app** (shoofi-shoofir `screens/courier-apply`, feat/courier-apply-docs-first)
    asks for the three documents FIRST (camera, gallery, or a PDF via `expo-document-picker` —
    native, hidden in older builds), reads each one after its upload, and opens "check your
    details" pre-filled (`prefillFromReadings`: a fresh read overwrites that document's fields,
    a reopen fills only empty ones); `GET /me` does NOT carry the readings, so on reopen the app
    calls the read endpoint again (cached, no model call). `documentChecks` show there with a
    WhatsApp link to `driversSupportPhone`; "no business file yet" opens a WhatsApp chat instead
    of the upload.
    **Bank details are re-verified**: changing `bankCode` / `branch` / `accountNumber` (applicant
    in `info`, or the admin form) after the bank document was reviewed puts
    `documents.bank.status` back to `pending` with a history note, because approval copies those
    fields into `accounting.bankAccount`, which feeds MASAV.
    **Contract held on the server** (`services/courier-applications/contract.js`, `CONTRACT =
    {version: "1", placeholder: true, text: {ar, he}}` — placeholder text until the owner supplies
    the agreement; a text change bumps `version`): `GET /api/courier-applications/contract?lang=ar|he`
    (applicant headers) → `{version, lang, text, hash}` (sha256 hex of `text`);
    `POST /api/courier-applications/me/contract {version, lang?, signature, device}` refuses another
    version with 400 `BAD_CONTRACT_VERSION` (and a lang other than ar/he with `BAD_CONTRACT_LANG`;
    absent = `ar`) and stores `contract = {version, lang, hash, textSnapshot, signedAt, device,
    signature}`. The admin detail returns all of it, so it can show which text was signed.
    Approve (`master`/`admin` only; every document `verified`, contract signed, the phone not
    already someone else's — see **Phone conflict** below — `maxOrdersByAdmin` 1–10 required because an empty limit is a switched-off
    courier) writes `delivery-company.store` (new company, `isControlledByAdmin: false`,
    `supportedCities` = the work zones + `computeSupportedAreasForCities`,
    `accounting.bankAccount = {companyId: businessNumber, businessType, bank: the bank NAME (the
    same names as delivery-web `israeli-banks.ts`), branch, accountNumber, email, phone}` — what
    the company's accounting screen edits and the payment export reads — and
    `accounting.billingContacts = [{phone, email, name: fullName, isActive: true}]`, the export's
    «איש קשר» columns and the invoice/report phone fallback) or attaches to an existing one, and
    `delivery-company.customers` (`role: "driver"`, `isDriver: true`, `isActive: false`,
    `storeAssignmentMode: "all"`, `fullName`, `email`, `userName` = "11" + phone[2:] as the
    add-driver form sets it, `vehicleInfo.type`), both with `fromApplicationId`. The request
    field → record map is `FIELD_MAP`; `NOT_STORED` = the fields no record holds (`idNumber` —
    the ת.ז, `bankAccount.companyId` is the business number; `accountHolder`; `cityId`/`cityName`). Both records are built by
    `newCompanyDoc` / `newDriverDoc` (`applications.js`), and `vehicleInfo.type` is the
    STORED ARABIC value (`DRIVER_VEHICLE_TYPE`: car → `سيارة`, scooter/motorcycle →
    `دراجة نارية`, ebike/bicycle → `دراجة`) that the driver's profile and the admin employee
    form write — approval used to store the request's code (`"car"`), which those screens
    cannot show. Claimed via status `approving`
    (`approvingAt`, `approvingFrom`) only while the request still has the status, bank fields and
    verified documents the reviewer saw, so a double click makes one driver.
    **One approval per phone ACROSS requests**: the claim is per request, so two different
    requests of one phone (an old one reopened + a new one) approved in the same second would
    each pass "no driver has this phone" (a read, then an insert) and create a driver each. A
    unique index on `customers.phone` cannot close it — prod phones are not uniform and hold
    duplicates (see "Driver identity on the wire"), so it cannot be built. Instead approval,
    after its claim, inserts `{_id: <phone digits, +972 folded to 05>}` into
    `delivery-company.courier-approval-locks` (`services/courier-applications/phone-lock.js`),
    re-reads the phone's driver UNDER the lock, creates, and deletes the lock on every way out.
    The phone is the `_id`, so the guarantee needs no index build (no write waits on one) and old
    driver data can never conflict; the `purgeAt` TTL index only sweeps a lock a crash left. The
    loser's request returns to its status with 409 `PHONE_APPROVAL_IN_PROGRESS`
    (`otherApplicationId`, `otherNumber`), or `PHONE_EXISTS_DRIVER` once the first one finished. A dead
    lock (holder no longer `approving`, older than 5 minutes, or this request's own) is taken over
    by matching the exact lock read. Never replace it with a check-then-insert on the phone.
    **Idempotent**: the ids go on the request (`approvalProgress: {mode,
    companyId, driverId}`) before the records are inserted with those `_id`s, and a request stuck
    in `approving` > 5 minutes (a crash) can be approved again, reusing what was created. A caught
    failure removes a company with no driver behind it and restores the status.
    **Phone conflict = 409, never a link** (`findPhoneConflict`, approve AND provision, checked
    again under the lock): the applicant's phone in ANY format (`phonePattern`: spaces, dashes,
    `0` / `972` / `+972`; `phoneLockKey` folds the same way) already on a `customers` record →
    `PHONE_EXISTS_DRIVER` (a company admin → `PHONE_EXISTS_COMPANY`), or a company's `phone` /
    `accounting.bankAccount.phone` → `PHONE_EXISTS_COMPANY`, each with `company: {id, nameHE,
    nameAR}`. Records this request created (decision / progress ids, `fromApplicationId`) are
    excluded, and so is the existing company approval attaches the courier to. Before Dec 2026
    approve compared the phone EXACTLY and answered `PHONE_EXISTS`.
    **`decision` ids can point at nothing — read what EXISTS.** In Dec 2026 the team deleted
    the driver each of the first three approvals made and added the courier again by hand
    (same company, new `_id`, no `fromApplicationId`), so `decision.driverId` was dangling on
    every approved request. `loadProvisioning` resolves the request's OWN records only —
    driver: `decision.driverId` → `fromApplicationId`; company: the driver's own company, else
    `decision.companyId` → `fromApplicationId` (a courier re-added by hand is NOT the request's:
    he is a phone conflict, so those three requests answer `PHONE_EXISTS_DRIVER`) — and the admin list
    carries it as `provisioning` on approved rows («מוכנות» shows the company, or
    «צור חברה ונהג»). **Create company + driver on an approved request**:
    `POST /api/admin/courier-applications/:id/provision {supportedCities}` (master/admin;
    409 `NOT_APPROVED` otherwise). `supportedCities` = the PICKUP ZONES under the towns the
    admin ticked (the company form's «אזורים נתמכים», delivery-web `supported-towns.ts`);
    unknown → 400 `BAD_CITY`; needed only when a company is created (empty → 400
    `AREAS_REQUIRED`, no connection → 400 `NO_DELIVERY_AREAS`, because `supportedCities`
    without `supportedAreas` is never dispatched). Both own records there → 200
    `alreadyDone: true` (a second click). Otherwise the phone conflict check, then it creates
    only what is missing (company named after the applicant, driver with `maxOrdersByAdmin` 1),
    and never moves the request's driver whose company is gone (409 `DRIVER_COMPANY_MISSING`).
    Provision and approve both answer `summary` (`buildProvisionSummary`, read back from the
    stored records: company incl. `accountNumberMasked` "****1234" — the full number never
    leaves — towns, billing contact, active; driver incl. vehicle, order limit, active;
    `missing` = empty request fields; `notStored`). Same safety as approval: a request
    claim (`provisioningAt`, 409 `BUSY`), the phone lock (`holderBusy` treats a fresh
    `provisioningAt` like `approving`), ids in `provisionProgress` before the inserts, a
    created company removed on failure. It ends by setting `decision.companyId/driverId`.
    **A courier's documents afterwards** (`routes/courier-documents.js`,
    `services/courier-documents/`): the courier reads their own, read-only
    (`GET /api/courier-documents/mine`, shoofir token): the request's documents and contract via
    `fromApplicationId`, plus any the back office added. The back office adds a document to ANY
    driver (`POST /api/admin/drivers/:driverId/documents/:kind`). These admin routes, and in a REQUEST the
    file bytes, upload, review and signed contract, are `DOCUMENT_ROLES` only (master, admin,
    accountant; owner 2026-12-31): any other dashboard role still works a request but gets only
    `{status, uploadedAt}` per document and `{version, signedAt}` of the contract
    (`withoutDocumentDetails` in `applications.js`). An added document is stored
    `verified`, wins over the request's one of the same kind, and its bytes are in
    `courier-document-files` — private like the request's, never the CDN. The driver's row
    (unique `driverId`) is created with an UPSERT, so two first uploads at once land on one row
    (a find-then-insert gave the second a duplicate-key 500); each kind keeps 3 files with older
    bytes deleted, through the requests' `document-versions.js`. The courier's contract carries
    `lang` / `hash` / `text` (the signed snapshot) when the request stored them.

27. **A courier's DECLINE is a re-queue, not a cancel.** `POST /api/delivery/driver/order/decline`
    (`services/delivery/driver-decline.js`, `...driverSelfAction`) is allowed only before pickup
    (status `1`, `2` or `5`) and only on the caller's own booking. It writes the queue's own
    entry state — status `"1"`, `isPendingAssignment: true`, `driver: null`, `company: null`,
    `assignedAt: null`, `assignDriverAt` = now (offset STRING, see invariant 12) — plus
    `declinedDriverIds` (`$addToSet`, ObjectIds) and a `declines[]` entry.
    - **`declines[]` entry:** `{driverId, reason, reasonCode, fromStatus, assignedAt, approvedAt,
      assignmentMethod, reassignedAt, at}`. `reason` is free text (trimmed, max 200).
      `reasonCode` is optional, one of `DECLINE_REASON_CODES` (`far | too_big | shift_ending |
      other`), else a 400 `INVALID_REASON_CODE`. A body with `reason` alone (older driver apps) is
      still accepted, with `reasonCode: null`.
    - **The first courier's stamps are cleared** (`$unset` of `PER_COURIER_FIELDS`: `approvedAt`,
      `activeOrderCount`, `assignmentMetadata`, `reassignedAt`, `reassignedBy`,
      `reassignmentMetadata`) and copied onto the `declines[]` entry. Left on the row they would
      describe the next courier's job: `services/delivery/late-delivery.js` reads `reassignedAt` /
      `reassignmentMetadata` as the dispatch instant and the previous courier.
    - **Who gets it next:** the next `processPendingAssignments` tick re-dispatches it.
      `findScoredDrivers` drops every id in `excludeDriverIds` (the booking's and, for a twin, its
      peer's `declinedDriverIds`) before the capacity fallback. When nobody else is eligible it
      waits for the next tick like any unassignable booking.
    - **The twin peer-copy honours it too.** In single mode `assignDriverToPendingDelivery` copies
      a peer's courier onto a pending side without scoring (invariant 5). It skips that copy when
      the peer's courier is on THIS booking's `declinedDriverIds` and scores instead
      (`peerDriverDeclinedHere`); the peer keeps its own courier.
    - **Twins:** a single-mode twin is one job, so declining either leg re-queues both. If the
      peer is already past pickup (status `3`, `4`, or cancelled with `startedAt` set,
      `isPastPickup`), the decline is refused with 409 `PEER_COLLECTED` and nothing is written.
      A split-mode leg is declined alone.
    - **Notices:** no customer push (the cancel route's "a new driver will be assigned" push is a
      promise no code keeps; the decline sends nothing). A `delivery_declined_by_driver` flow event
      (metadata `declineReason`, `declineReasonCode`), and a notice to the company's admins for an
      `isControlledByAdmin` company.
    - **Race-safe:** the write is filtered on the courier AND a declinable status, so a decline
      racing a pickup or a reassign changes nothing (409 `NOT_DECLINABLE`). Driver cancel (`-1`,
      terminal) is unchanged and still exists.
28. **A courier NEW-TASK push says so with `data.taskAlarm: true`, and only that push rings the
    courier's picked sound.** The courier app lets each courier pick the new-task sound
    («نغمة المهام الجديدة», shoofi-shoofir `utils/notification/task-sound.ts`) and sends it with
    the push token as `taskAlarmSound` (customers reference, Push tokens). With the phone
    locked or the app closed only the push decides the ring: iOS plays the file named in
    `sound`, Android 8+ ignores `sound` and rings the CHANNEL named in `channelId`. So
    `sendNotification` lays `courierTaskPushFor` (`utils/courier-task-sound.js`, pure) over the
    push data: for `appType: 'shoofi-shoofir'`, a caller `soundType` of `driver.wav`, and
    `data.taskAlarm === true`, a stored `taskAlarmSound` from `COURIER_TASK_SOUNDS` becomes the
    `soundType`, and `channelId` = the file name without `.wav`. The Expo message (and the
    Firebase `android.notification`) carries `channelId` only when set. Anything else is
    exactly what it was: `driver.wav`, no `channelId`, the app's `default` channel.
    - **Who marks it:** the assignment pushes. `book-delivery.js` and `delayed-assignment.js`
      (the courier's «تم تعيين طلب جديد» and the company admins' «طلب جديد»), `driver.js`
      `order_assigned` (company-admin reassign, the new courier), `admin.js` reassign (new
      courier) and `/admin/assign`, and the twin admin `POST /api/twin-order/admin/assign-driver`
      (`routes/twin-order.js`, orders domain: `notifyNewDriver`, each chosen courier). The admin
      reassign's push to the OLD courier («تم إلغاء تعيين الطلب», in `admin.js` and the twin
      route's `notifyOldDriver`) has the very shape of an assignment, so it carries
      `taskAlarm: false`; the courier app reads the flag first (`isNewTaskPush`). A new
      assignment push site that forgets the flag rings `driver.wav` on a locked phone.
    - **Channel ids are a contract between two repos.** The app creates one channel per
      picked sound right after `default` (`TASK_CHANNELS` / `createTaskChannels`) with the
      same id rule. A channel's sound can never change once it exists on a phone: a new or
      changed sound file needs a NEW name (and a store build), never a reused one. A
      `channelId` the phone does not have rings expo-notifications' fallback channel, not
      nothing.
    - Status, ready-for-pickup, late, cancel and notes pushes keep `driver.wav`. The courier
      app has NO "silence new tasks" switch (owner, 2026-11-30: a courier who wants quiet uses
      the phone's own settings). `newTaskSound` is always true in `courier-prefs.ts`; do not
      bring the switch back.

29. **A go-online call is answered ONLY through `setDriverActiveStatus`, and the stamp must never
    touch the switch.** `setDriverActiveStatus` (`services/delivery/driver-status-service.js`) calls
    `noteCourierWentOnline` (`services/courier-messages/go-online.js`) on every real false→true
    transition, fire-and-forget: never awaited, errors swallowed and logged. Because the helper is
    the single writer of `customers.isActive` (invariant 3), every ON path counts — the courier's
    own switch and support's (`update-active-status`), the admin employee edit, a company admin's
    edit of his driver. A new ON path that writes `isActive` around the helper silently drops
    responders, and an `await` on the stamp puts a Mongo query in front of every activation.
    - Who counts: the message is `sent` (archive stops counting), kind `go-online`, the courier
      is in `offlineAtSend` (frozen at send — a courier already online did not answer), and
      `sentAt <= now < goOnline.until` (default sentAt + 2h). Only the FIRST switch is kept
      (`setIfMissing` on the receipt), with `wentOnlineSource` = the helper's `source`
      (`driver_app`, `shoofi_support`, `admin_web`, …).
    - Results rank responders by `wentOnlineAt` (ties: receipt `_id`). **No bonus logic exists
      (Sari, 2026-12-01)**; the ranked list is kept so a "first N" rule can be added later — such
      a rule should decide whether `shoofi_support` switches count before it pays anyone.
    - **«اتصل الآن» lets the first N on WITHOUT a shift (owner, 2026-12-17).** The app's button
      sends `courierMessageId` to `update-active-status`; a seat (`goOnline.neededCount`, default 5,
      max 99) is claimed in ONE conditional update BEFORE the shift gate is skipped
      (`claimCallSeat`), so concurrent presses never exceed N; the last seat archives the call
      `archivedReason: "filled"`. A full call answers 409 `GO_ONLINE_FULL` only to a courier the
      gate would refuse. The block check stays first. The session gets `customers.onlineViaCall`,
      which the hourly `driver-shift` sweep skips — **never switch such a session off
      automatically** ("don't turn them off automatically") — and which `setDriverActiveStatus`
      clears on every flip but the one that sets it. A new automatic switch-off must skip it; a
      new ON path must not copy it. Reference §5c.

30. **A MANAGER-DISPATCH company (`isControlledByAdmin` + `manualAssignmentOnly`) is dispatched
    through its manager, and its couriers are never Shoofi's candidates** (owner, 2026-12-06;
    `services/delivery/manager-dispatch.js` holds every rule; prod has one such company). The
    manager is its `role: "admin"` login in the courier app; its `role: "driver"` rows are its
    "sub-drivers".
    - **Competition and timing are unchanged.** The manager is an ordinary engine candidate: his
      switch, his `currentLocation`, his own `maxOrdersByAdmin`, the same queue timing (pickup −
      15). The sub-drivers are removed from every candidate list, switched on or not: the per-company
      query (`candidateRoleFilter`), the `personalSupportedAreas` override query
      (`subDriverExclusion`) in both engines, the customer availability probe
      (`services/delivery/availability.js`), and the two crons that mirror it (coverage alert,
      store-availability audit, `isDispatchCandidate`). With the manager off, at his limit or out
      of coverage, the company has nobody available, exactly like any other company: the booking
      waits in the queue (no alert, no timer — the manager is in charge).
    - **When the manager wins, the order is ROUTED to him**: `driver` = him, status `"1"`,
      `assignmentMetadata = {assignmentMethod: "manual-admin-routed", routedToManager: true}`, and
      the push «طلب جديد بانتظار التعيين / … أوصلها بنفسك أو عيّن كابتن» with
      `data.needsAssignment: true` (`assignment-push.js`). **`routedToManager` is the mark, not
      the method**: the twin mirror rewrites the peer's method (`twin_mirrored_to_peer` /
      `_from_peer`) and spreads the rest, so only the separate flag reaches the peer.
      `POST /api/delivery/list` projects both. Reading the method alone is the bug this fixed:
      the mirrored side looked like his own task and he got «اقبل الاثنين».
    - **His choice** (shoofir full-screen offer, dispatch mode, two buttons): «أوصلها بنفسي» =
      `driver/order/approve` (status `2`, he is the courier; a twin's approve cascades) or «عيّن
      كابتن» = his picker → `POST /api/delivery/admin/:adminId/order/:orderId/reassign`. Until he
      chooses it stays «بانتظار التعيين» with the dashboard banner; the ✕ on the offer only hides
      it on the phone.
    - **A courier he hands it to must ACCEPT.** The reassign writes the courier at status `"1"`
      (pre-pickup rows only — a collected job is never put back to `1`), `$unset`s `approvedAt`,
      sets `assignmentMethod: "manager-dispatched"`, `routedToManager: false` and
      `reassignmentMetadata.awaitingAcceptance: true`, moves a single-mode twin's sides in one
      write, and pushes the courier `type: "order"` + `taskAlarm: true`. The type is the
      back-compat: a courier app without the full-screen offer never lists a `"1"` row
      (`driver-list-scope.js`) and accepts from the bell, which offers «موافقة» only on
      `type: "order"`. No decline (`DECLINE_ENABLED` stays false), no timer. Until he accepts,
      the manager's card reads «بانتظار قبول الكابتن» and he may hand it on again or take it
      himself (to himself = status `2`). Response field `awaitingAcceptance`. The flow event
      (`order_reassigned_by_admin`) runs AFTER the pushes through `trackOrderFlowEventSafe`.
    - **Shoofi staff assign the manager only.** `POST /api/delivery/admin/reassign`,
      `/admin/assign` (all three branches), `assignSpecificDriver` (a `driverId` booking) and
      `POST /api/twin-order/admin/assign-driver` answer **409 `MANAGER_DISPATCH_ONLY`** for a
      sub-driver, with nothing written. Staff picking the manager is ROUTED (status `"1"`,
      `routedToManager: true`, the choose push), and still provenance `manual` (`assignedBy:
      "admin"`). A staff reassign AWAY from the manager clears the mark and replaces the engine's
      `manual-admin-routed` method (`withRoutedMark`), or the new courier's app would not offer
      it. `GET /api/delivery/admin/drivers?orderId=` drops sub-drivers (all branches); without
      `orderId` the list also feeds the shift screens, so they stay, marked `isSubDriver: true`
      (the twin window hides them).
    - **Sub-drivers book no shifts.** `update-active-status` skips the `SHIFT_NOT_BOOKED` gate for
      them (the block check still comes first), and the hourly `driver-shift-cron` sweep skips
      them. Their manager keeps both.
    - **The admin web top bar** (`AdminNavbar.js`, `utils/sub-drivers.ts`) lists them per region as
      «נהגי משנה / سائقون فرعيون» (count + list, information only) and leaves them out of the
      «פעילים» count and the capacity flags; the manager stays in. It reads
      `company.isControlledByAdmin` / `company.manualAssignmentOnly`, which
      `GET /api/delivery/company/employees` puts on each employee's `company`.

## Known status (human-confirmed — do NOT "fix")
- **NOT ROLLED OUT (as of 2026-09-18):** prod `shoofi.store {id:1}` has **no**
  `isDeliveryOnlySupport` field, so the gate returns `platform_disabled`/`store_disabled` for
  every store and the partner button is hidden platform-wide. The feature is built and merged;
  it is waiting on the admin Settings toggle, not on code.
- **BY DESIGN:** `isSendNotificationToDeliveryCompany` on the **central** `shoofi.store {id:1}`
  is the **GLOBAL master switch** for the delivery-company/driver integration — when off,
  **no `bookDelivery` is created platform-wide**. The **per-store**
  `storeData.isSendNotificationToDeliveryCompany` reads in `routes/order.js` are **LEGACY —
  ignore them**; the central flag wins.
- **BY DESIGN — keep it off:** the scored-assignment **recency filter is intentionally
  disabled** in `services/delivery/delayed-assignment.js` (stale-location drivers stay eligible
  so assignment isn't starved). Do not re-enable without an explicit task.
- **How old a courier's position is: `lastFixAt`, and mind the rollout gap.** Two timestamps sit
  side by side in the same `$set` in `POST /api/delivery/driver/location`
  (`routes/delivery/driver.js`) and they mean different things. **`lastFixAt`** is a BSON **Date**
  and is the **device** fix time, so it is the real recency — the driver app replays failed posts
  from AsyncStorage, so one request can carry a fix that is hours old. **`lastLocationUpdate`** is
  an **offset string** and is the server **receive** time, kept that way deliberately so existing
  consumers keep working; a phone re-POSTing a cached fix therefore looks fresh by that measure
  forever. Prefer `lastFixAt`.
  But do **not** read it alone: it shipped 2026-09-12, and of the 224 couriers holding a
  `currentLocation` on 2026-09-29 only **83** had it — **141 had none**, the oldest of those
  carrying a `lastLocationUpdate` 319 days old. Any staleness rule that keys on `lastFixAt`
  exclusively silently ignores the couriers most likely to be stale. Fall back to
  `lastLocationUpdate` when `lastFixAt` is absent: for a courier who has not posted in weeks both
  are equally old, and the receive-time weakness only appears on a phone that IS posting — which
  has `lastFixAt`. `parseDeviceFixTime` also falls back to receive time for an absent, unparseable
  or implausible client timestamp, so `lastFixAt` is not a guarantee of device provenance either.
  ⚠️ **Compare both as instants, never as strings.** `lastLocationUpdate` carries its offset, so
  a lexicographic `$gte` (which is what the disabled filter above used) mis-windows across
  Israeli DST. Only `lastLocationUpdate` is indexed (`utils/init-location-indexes.js`);
  `lastFixAt` is not, so filter in JS after the fetch rather than in the query.
- **`includeOffline` switches the 10-minute staleness filter OFF — and then the CALLER owns
  freshness.** `GET /api/delivery/drivers/locations` normally hides couriers whose
  `lastLocationUpdate` is older than 10 minutes, but that whole `$expr` is skipped when the query
  carries `includeOffline` (`'true'` or `true` — `routes/delivery/driver.js`). Every admin screen
  that wants disconnected couriers drawn sends it: the full driver map, and the live-ops board
  (`shoofi-delivery-web src/views/admin/live-ops/data/liveOpsApi.ts`, `includeOffline: true`). For
  those callers **a position in the response carries no recency guarantee at all** — so anything
  derived from it ("he is at the restaurant", "he is not moving", an ETA) must age the fix itself
  or it states an hour-old pin as a fact about now. That is a real bug this cost us: the live-ops
  stage label said "במסעדה" for any courier on status `2` whose last fix happened to be within
  150 m of the store, however old. 10 minutes is the platform's number in four places
  (`LOCATION_FIX_RECOVERY_MS` and this filter in `routes/delivery/driver.js`,
  `DEFAULT_STALE_LOCATION_MINUTES` in `services/delivery/delayed-assignment.js`, and
  `STALE_LOCATION_MINUTES` in delivery-web `src/utils/driver-map-markers.ts`) — reuse it rather
  than inventing a window. It is deliberately generous: the phone goes quiet exactly when the
  courier stands still (`distanceInterval: 5` in shoofir `utils/locationBackgroundTask.ts`), which
  is the state "waiting at the restaurant" describes, so a tight window flaps him out of it while
  he is in the kitchen.
- **A fresh fix can still be kilometres wide: check `locationMetadata.accuracy`.** iOS with
  "Precise Location" off (Android: approximate location) keeps posting an approximate point —
  same coordinates, accuracy in kilometres, speed null — and expo-location gives the app **no**
  precise/approximate flag on iOS (`ios.scope` only), so `requestBackgroundPermissionsAsync`
  still says granted. The server stores whatever accuracy it gets (`POST driver/location` →
  `locationMetadata.accuracy`; `driverLocationHistory.accuracy` per fix) and rejects nothing on
  it, so before the fix below the live-ops board drew such a courier as a live red pin that never
  moved. Seen 2026-12-23: one courier's every fix for a month was 32.1195546/34.969959 at
  8,699.9 m; across all couriers in 24 h he was the only one whose fixes were all over 1 km (the
  worst other: 32 of 4,420). **1 km** is the line on both sides: shoofir `utils/location-accuracy.ts`
  (`ROUGH_ACCURACY_M`, 3 fresh foreground fixes in a row → the blocking «موقعك غير دقيق» card,
  one good fix clears it) and delivery-web `ROUGH_LOCATION_ACCURACY_M` in
  `src/utils/driver-map-markers.ts` (pin keeps its status colour, faded with a dashed orange ring;
  live-ops `Courier.accuracyM` from `normalizeCourier`; the MapDrawer header says
  «מיקום לא מדויק (±N ק"מ)»). The live-ops STAGE ("במסעדה") does not yet look at accuracy.
- **A registered background task is not a running one.** `TaskManager.isTaskRegisteredAsync`
  stays true after the OS stops the location updates; shoofir `startBackgroundLocationTracking`
  used to return early on it and never restart. It now checks
  `Location.hasStartedLocationUpdatesAsync` (`isBackgroundLocationRunning`), and the tracking hook
  re-checks and restarts the updates every time the app comes to the foreground.
- **A delivery company has NO location.** `delivery-company.store` carries no `location` and no
  `coverageRadius` — verified 2026-09-29 across all 173 documents. So "assume the courier is at
  his depot" is not an available fallback, however natural it sounds: `company` IS attached to
  every scored candidate (`delayed-assignment.js`, where `{...driver, company}` is built), which
  makes `driver.company.location` look free and correct right up to the point it throws. In
  `calculateDriverScore` that throw is caught and returns `score: 9999` / `distanceToStore: 0`,
  so the failure is a silently mis-ranked fleet, not an error anyone sees. Use the **pickup
  zone's** interior point instead (`cities.geometry` → `pointInsideGeometry`, never
  `computePolygonCentroid`). Consequence worth knowing: `findBestDeliveryCompany` guards on both
  missing fields and therefore returns `null` for every input in production (reference §4).
- **FIXED:** the partner app's `DELIVERY_STATUS` was off by one (showed "delivered" at pickup);
  it now matches the server. Server `consts/consts.js` is the single source of truth.
- **Awareness:** a legacy `updateDelivery` path uses different status literals; `driver-inactivate-cron`
  is currently disabled (commented out in `app.js`).
- **FIXED (Aug 2026):** invariant 8 was violated in six places — the
  `update-active-status` guard, both `driver-shift-cron` passes,
  `isShiftInProgress`, `checkBookingConflict`, `shiftWindows`, and the false
  `$or` in `driver-daily-hours` + `driver-reports`. All now go through
  **`utils/shift-time.js`**, the single business-day helper. Use it; never
  re-derive a slot window locally.
- **BY DESIGN — fail-closed is deliberately scoped.** The guard refuses (and the
  cron deactivates) when no slot covers "now", but ONLY when the day has slots
  AND `isWithinBusinessDay`. Two escapes, both load-bearing: outside 09:00–02:00
  the template produces no slots by design, so blocking there would be a lockout
  with no booking path out of it; and a day with NO slots means the area does not
  run on the shift system, where an hourly sweep would switch off drivers who
  never had a shift to miss. The guard and the cron share the predicate so they
  cannot disagree.
- **The activation refusal ladder has two rungs, and only the second one can be
  escaped.** `POST /api/delivery/company/employee/:id/update-active-status`
  (`routes/delivery/company.js`) checks a **driver block first** —
  `getActiveDriverBlock` → 403 `DRIVER_BLOCKED` — and it applies even to a driver
  who is already active, so re-asserting `isActive: true` is not a way back in.
  Only after that does the shift guard above run, and it is skipped entirely when
  `deliveryConfig.useBookingSystem === false` **or `updatedBySource ===
  "shoofi_support"`**. That string is not a label: it is the support escape, and
  it is why every operator toggle in the admin web sends it
  (`shoofi-delivery-web/src/apis/delivery/driver-activation.ts`,
  `components/Cards/DriverCard.tsx`). A support screen that omits it gets a 400
  `SHIFT_NOT_BOOKED` whose message is in Arabic and reads like the driver's own
  refusal. A block is never escaped by it, by design — so a support UI should
  show the block *before* the press rather than letting an operator discover it
  by pressing. **Deactivation has no gate of any kind.**
  (Appended 2026-12-06, feat/manager-dispatch-company: a third escape from the shift guard
  only — a manager-dispatch company's `role: "driver"` courier is not shift-gated, invariant
  30. The block rung still applies to him.)
- **STILL BROKEN (client side):** `ShiftsCalendar.tsx` day/list view and both
  Excel exports sort `startTime` lexicographically, floating the tail to the top;
  and both `getBusinessDayStartHour` copies INFER the start hour from the loaded
  week instead of reading `timeSlotTemplate.startHour`, so a sparse day reorders
  the board. The grid view and the driver app's `shifts.tsx` are correct.
- **BY DESIGN so far — money is NOT affected by the above.** The min-hourly guarantee is
  computed from `inWorkingHoursMinutes` (`workingHoursWindow` = `[D 09:00, D+1 02:00]`, the one
  correct business-day implementation in the codebase). `inShiftMinutes` is display-only —
  payload, PDF column, tooltip — so the shift bugs need **no settlement backfill**. Separately,
  `DriverPayments.tsx` computes its *own* per-calendar-day guarantee from a midnight-split
  `activeMinutes`; that one can move a payout and is tracked separately.
- **DEAD CONFIG:** `ShiftService.isBookingWindowOpen` is hard `return true`, so
  `bookingWindow.opensDayOfWeek` / `opensForWeekOffset` do nothing, and
  `bookingClosesHoursBefore` is stored and admin-editable but read by **no server code**.
  Real gating today is `cityAreas.bookingDisabledWeeks`, plus time: `POST /shifts/book`
  answers 400 `SHIFT_ALREADY_STARTED` once the slot's real Israel-time start has passed (a
  `00:00`/`01:00` tail slot under day D is still bookable on D before midnight; details in the
  waiting-list Booking bullet below). Admin `assign-driver` and joining the waiting list have no
  such check.
- **The waiting list OFFERS freed seats; it never books.** `utils/crons/shift-waiting-list-cron.js`
  (every minute, Redis lock `cron:shift-waiting-list`, only under `ENABLE_CRONS`) runs
  `services/driver-shift/waiting-list-offers.js` `runWaitingListPass`: for each shift not yet
  started with free seats (`maxDrivers` − booked − seats already held), the first `waiting` entries
  by `addedAt` become `offered` with `offerExpiresAt` = +10 min; an offer that ran out becomes
  `missed` (off the list for this shift; joining again adds a fresh entry) and the seat goes to the
  next one. It looks at the shift, not at what freed the seat, so a courier cancelling, an admin
  removing one or raising `maxDrivers` are all covered.
  - **Who is skipped** (left `waiting`, place kept): blocked couriers, and couriers already booked
    on a shift that overlaps this one in real time (`busyDriverIds`, same window as
    `checkBookingConflict`) — `/shifts/book` would refuse them, so holding the seat for them would
    only keep it from the next courier.
  - **The offer write is atomic with the seat count**: `updateOne` carries
    `$expr: seatStillFreeExpr(now)` (booked + live offers < `maxDrivers`, evaluated at write time)
    besides the entry's status, so a seat booked between the pass's read and its write is not
    offered and no push goes out; two instances offer a seat once.
  - **What the courier gets** (`makeOfferNotifier`): a websocket frame
    `{ type: "shift_waiting_list_offer", data }` sent to him only (`websocketService.sendToUser`,
    app type `shoofi-shoofir`; `OFFER_FRAME_TYPE` — the driver app refreshes its shifts screen on
    it, do not rename) plus a push through the notification service with the same `data.type`
    (tapping it opens the shifts screen on that slot). `data.date` is the business-day label the
    list is keyed on; `data.calendarDate` and the push text show the **calendar** date
    (`offerMessage`), so a 00:00 / 01:00 slot reads as the next day (invariant 8).
  - **Booking**: `POST /shifts/book` refuses (`HELD_FOR_WAITING_LIST`) a seat held for somebody else
    (`bookableSeatsFor`), and booking still `$pull`s the courier's entry. Without a `shiftId` it
    picks, among the courier's own regions, the one holding his offer (`holdsOffer`), then one with
    a seat he may take, then the first. **A slot that has already started is refused**: 400
    `SHIFT_ALREADY_STARTED` once the slot's real start has passed — Israel time on the business-day
    label, the 00:00 / 01:00 tail on the next calendar morning (`utils/shift-time.js` `slotWindow`
    with the region's day start hour; server #549, 2026-11-30). Before this a shift dated two weeks
    ago answered 200 and took a seat. Admin `assign-driver` has no such check.
  - **Leaving**: `POST /shifts/leave-waiting-list` matches `waiting` OR `offered`
    (`ACTIVE_WAITING_STATUSES`), pulls his entry from every region's copy of the slot, and when he
    gave back a held seat runs the pass at once for that shift, so the next courier is offered it
    without waiting for the cron tick.
  - **Joining** without a `shiftId` is scoped to the courier's own regions (`getDriverCityAreas`,
    optional `cityAreaId`), exactly like `/shifts/book`, and is refused when he is already on (or
    booked in) any region's copy of the slot. `/shifts/list` adds his own entries from his other
    regions to the grouped card's `waitingList`, so an offer in a second region is visible.
  - **Admin**: `GET /admin/shifts` lists `waiting` and `offered` entries (with `offerExpiresAt`);
    `waitingListCount` counts both, `offeredCount` the held seats; `missed` is off the board.
    `POST /admin/shifts/:id/assign-driver` into a seat held for someone else answers **409
    `HELD_FOR_WAITING_LIST`** unless the body carries `overrideWaitingListHold: true`; with the
    override the offer that lost its seat goes back to `waiting`, place kept
    (`withdrawUnbackedOffers`), and the audit row records it. Assigning the courier the seat is held
    for is always allowed. The admin web asks before sending the override.
  - `isOnWaitingList` counts `waiting` and `offered`.

## Recipe — change assignment or coverage
1. State which of **pickup-zone / dropoff-geometry / `supportedCities` / `supportedAreas` /
   `personalSupportedAreas`** your change affects — that sentence catches most bugs by itself.
2. Confirm string-vs-ObjectId normalization on every `cityId` comparison.
3. Preserve idempotency (invariant 2) and twin coordination (invariant 5).
4. Verify status values against `consts/consts.js`, **never** a client copy.

## Definition of done
Inherit `_shared-guardrails.md` §7, plus the four recipe points above. If a client's status
copy diverges from the server, that's a **multi-repo PR**, not a local patch.
