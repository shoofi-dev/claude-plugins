# Menu / Catalog — Domain Context

> **Who you are:** You are the agent that owns the **menu / catalog** domain of
> `shoofi-server` (the Shoofi multi-tenant food-delivery backend). This document
> is your ground truth. Read it fully before touching catalog code. If reality
> contradicts this doc, trust the code and flag the drift — do not silently
> proceed on a stale assumption.

## 0. Scope — what you own, what you must not touch

**You own:** product/category/menu assembly and CRUD, catalog i18n, product
options/extras, availability & stock representation, and menu caching.

Primary files:
- `routes/menu.js` — customer menu assembly + cross-store search
- `routes/product.js` — admin/partner product CRUD, images, ordering, stock toggles
- `routes/category.js` — general (top-level) categories
- `routes/store.js` — regular (sub)category CRUD + stock-enable backfill (catalog slice only)
- `routes/translations.js` — catalog i18n labels
- `routes/global-search.js` — central store search
- `utils/menu-cache.js`, `utils/order-stock.js`, `utils/image-variants.js`
- `utils/combo-validation.js`, `services/menu/combo-snapshots.js`, `utils/client-features.js`
  — combo deals: the product kind at the write boundary, the menu snapshot + old-client
  strip, and the capability header (§2, §4, §6, §6b)
- `services/ordering-intelligence/` (+ `routes/for-you.js`, `utils/crons/suggest-index-cron.js`,
  `bin/build-suggest-index.js`) — the "For you" suggestion index, dish types and the live
  re-check (§2 `suggestProductIndex`, §7, §7c); plus the dish labelling —
  `taxonomy.js`, `product-labeler.js`, `craving.js`, `routes/admin/dish-taxonomy.js`,
  `utils/crons/product-labels-cron.js`, `bin/label-products.js` (§2 `dishTaxonomy` /
  `productLabels` / `productLabelRuns`, §7, §7d)
- The AI helper's effect on suggestions (§2 `tasteProfiles`, §7, §7f) — `avoid.js` (the `avoid`
  filter), the profile hooks in `suggest.js` (`applyProfile`, `profileBias`, `rejectedFacts`, the
  `drink` / `sweet` / `cross_sell` modes) and `suggest-service.js` (`loadProfile`, `modeClauses`,
  `filterByAvoid`), `utils/extras-required.js` (`hasRequiredOptions`), and
  `GET /api/ai-helper/cuisines` (`routes/ai-helper.js` → `ai-helper-service.js`); in the app, the
  chat's quick add `hooks/useChatAddToCart.ts` + `helpers/chat-cart-line.ts` (§7f) and the
  minimized-chat bubble `components/for-you/{bubble-math.ts,ChatBubbleOverlay.tsx}` (§7g). The profile's
  owner and login merge (`taste-profile.js`, the other `/api/ai-helper/*` routes) are the
  customers domain's; the history facts are `facts.js` — all in `docs/ai-helper.md`.
- `services/catalog/menu-copy.js` + `routes/admin/menu-copy.js` — copy one store's whole menu into
  another (§7n, CORE invariant 35); `services/catalog/clone-from-template.js` — the template-store
  product clone behind create-from-mock (keeps the template's `_id`s, stamps `mockProductId`)
- Docs: `docs/stock-management.md`, `docs/menu-search.md`, `docs/explore-cache-invalidation.md`,
  `docs/combo-deals.md`, `docs/for-you.md`, `docs/ai-helper.md`, `docs/menu-copy.md`

**You must NOT touch without explicit human review** (per `CLAUDE.md` guardrails):
- Order creation / status transitions (`routes/order.js`), payments, auth.
- ⚠️ `utils/order-stock.js` is **shared with the order flow** — it's called from
  order confirm/cancel/reject. It lives in your domain for *stock semantics*, but
  edits here ripple into orders. Treat as a review boundary, not free territory.

**Collections you write are per-store and tenant-isolated — see §1. A wrong DB
selection leaks one store's catalog into another. This is the #1 way to cause harm here.**

## 1. Multi-tenant scoping (read this first, every time)

One MongoDB cluster, **one database per store**, plus central `shoofi` and
`delivery-company` DBs. The store is chosen by the `app-name` request header.

Canonical pattern (use this — do not hand-index `req.app.db[...]` in new code):
```js
const appName  = req.headers['app-name'];                      // store selector
const db       = await getOrInitializeDb(appName, req.app.db); // lib/db.js — lazy-loads store DB
const shoofiDb = req.app.db['shoofi'];                         // central registry
```
- `app-type` header = client identity: `shoofi-app`/`shoofi-shopping` (customer),
  `shoofi-partner` (partner), `shoofi-admin` (admin web). It gates hidden-product
  visibility and cache bypass (`menu.js`).
- **Intentional cross-store reads** (verify carefully, they touch other tenants'
  DBs on purpose): `/api/menu/search` (all stores), `/api/menu/mock` &
  create-from-mock (a mock store's DB), `store/copy-arabic-products` (source→dest), and the menu
  copy `POST /api/admin/menu/copy` (§7n). The menu copy names BOTH stores in the body, never in
  `app-name`. Each one is looked up in `shoofi.stores` (404 `STORE_NOT_FOUND`) before
  `getOrInitializeDb` opens it. It reads the source and writes only the target.
- **Existing non-lazy access to be aware of:** `category.js`
  (`req.app.db[appName || 'shoofi']`) skips `getOrInitializeDb` and can 500 for a
  store DB not yet in memory. Prefer the canonical pattern for anything new.

## 2. Data model (per-store DB unless noted)

Accessors are defined in `services/database/DatabaseInitializationService.js`.

### `products`
- **i18n:** `nameAR`, `nameHE`, `descriptionAR`, `descriptionHE`,
  `notInStoreDescriptionAR`, `notInStoreDescriptionHE`
- **Pricing (DB):** `price`, `hasDiscount`, `discountQuantity`, `discountPrice`.
  ⚠️ The *displayed* `price`/`originalPrice`/`discountPercent` are **derived at
  read time** in `menu.js` from the category's `discountPercent` (max across the
  product's categories). The stored `price` is NOT the displayed price.
- **Categorization/order:** `supportedCategoryIds` (**array of strings** — many-to-many
  to categories), legacy `categoryId`/`subCategoryId`/`order`, and
  `categoryOrders` (map `{ [categoryId]: index }`, the current ordering source).
- **Availability/stock:** `isInStore`, `quantity`, `outOfStockByQuantity`,
  `outOfStoreUntil` (timed reopen — an offset date string, cleared only by the 07:00 cron; §5),
  `isHidden` (catalog visibility).
- **Photo:** `img[0].uri`; `previousImg` = the photo it replaced, for the admin's restore (§7p).
- **Options:** `extras` (embedded, see §4), `others` (JSON blob).
- **Kind / combo (`docs/combo-deals.md`):** `productType` (`"combo"`; absent / `""` /
  `"regular"` are regular) and `combo: { sections[{ id, nameAR, nameHE, order, count,
  options[{ productId, surcharge }] }] }` — string `_id`s of products in the SAME store,
  normalised to exactly these fields on every write (CORE invariant 10). `price` is the fixed
  bundle price (category `discountPercent` applies like any product); `extras` are optional
  combo-level extras priced like today's. Never stores a component snapshot — `option.product`
  is added at read time (§6). Phase 1: never `soldByWeight`, no nested combos, `price > 0`.
- **Images:** `img` (array of `{ uri }`; size variants generated on upload).
- **Barcode/mock:** `barcode`, `barcodeId` (store-prefixed unique), `mockStoreAppName`,
  `mockProductId`, `mockType`.
- **Copy provenance:** `copiedFrom: { appName, id, runId, at }`. The menu copy (§7n) writes it on
  every product, category and general category it inserts. `id` is the source `_id` as a string,
  `runId` the `shoofi.menu-copy-runs` id as a string; a rollback deletes by `copiedFrom.runId`. A
  copied doc never carries the `mock*` fields.

### `categories` (regular subcategories)
`nameAR`, `nameHE`, `order`, `img[]`, `supportedGeneralCategoryIds` (array of
strings), `discountPercent` (**drives menu discounting**), `isSchoolProject`,
`isCampaign`, `isHidden`, `descriptionAR/HE`, and optional `activeHours: { from: "HH:mm", to:
"HH:mm" }` (Israel time, `to` exclusive, overnight when `from > to`; on the customer menu only
inside it — CORE invariant 39).
Writers: the admin store-category routes (`routes/store.js`; `isHidden` / `activeHours` only
when the body has them), `POST /api/admin/category/update/isHidden` (partner app + admin, only
`isHidden`; CORE invariant 39) and, since Kopa phase 2, the Kopa
category routes (§7k), which write the admin's create shape key for key and otherwise only a
targeted `$set` of `nameAR`/`nameHE`/`img`/`isHidden` (+ `updatedAt`), or `order` on reorder.
The menu copy (§7n) also inserts categories, with `discountPercent: 0`, `isCampaign: false` and
`copiedFrom`. Its general categories carry `copiedFrom` too.

### `general-categories` (`db.generalCategories`, top-level groups)
`nameAR`, `nameHE`, `img`, `order`, `isSchoolProject`, `isHidden`. Enriched at
read with `subCategories` (the matching `categories`) — only when
`store.hasGeneralCategories` is true.
Served sorted by `order` via `sortGeneralCategories` (`utils/general-category-order.js`) — missing
`order` last, ties by string `_id`; never in natural order (CORE invariant 6). `POST
/api/category/general/add` sets no `order`, so a new tile appears last until someone drags it.
Add, update and delete clear both menu cache keys (`clearMenuCaches` in `routes/category.js`; a failed
clear is logged, never fails the save). `GET /api/menu` leaves a tile with no sub-categories out for customers.

### `extras` — declared in `DatabaseInitializationService.js`, **unused**: nothing in the server reads or writes it. Every option lives embedded in its product's `extras` array (§4); delivery-web's `ExtraGroup` is editor-side only.
### `store` (singleton `{id:1}`) — per-store config
Catalog-relevant flags: `isStockManagment` (the stock gate — **source of truth is
this per-store doc, NOT central `shoofi.stores`**), `hasGeneralCategories`,
`mockStoreAppName`, `outOfStockExtras` (surfaced in the menu response),
plus open/visibility flags.

**Who writes it: `POST /api/store/update`** (CORE invariant 28, `services/catalog/store-update-access.js`).
`$set` of each top-level key received (`req.body.data || req.body`, `_id` = the target), so a key
left out keeps its stored value; a nested object (`coinsSettings`, `accounting`) is replaced whole.
- **Dashboard** (`DASHBOARD_ROLES`, `Bearer` + `app-type: shoofi-admin`): any store, any key. Admin-web
  callers: `views/admin/stores/StoreData.tsx`, `views/admin/accounting/{BankAccountDetails,ContractDetails}.tsx`
  (both re-post the whole `GET /api/store/get/:appName` document), `apis/delivery/update-store.ts`
  (`{ isStoreClose, _id }`, default `app-name: shoofi`). Server: the billing-contacts self-call
  (`PUT /api/shoofiAdmin/stores/:storeId/billing-contacts`, forwards the admin's token).
- **Partner** (`Token` + `app-type: shoofi-partner`, own store only): `PARTNER_STORE_FIELDS`, i.e.
  `isStoreClose isOpen isBusy openHours creditcard_support cash_support takeaway_support
  delivery_support isOrderLaterSupport drive_in_support invoicePrintCount ramadanSettings
  prepTimeSuggestion`.
  The partner app posts `{ data: <its whole storeData> }` from `screens/admin/store-managment`
  `onSave` and the header open/close/busy toggles. That copy is `POST /api/store`'s answer:
  the stored keys minus `SENSITIVE_STORE_FIELDS`, plus `workingHours`, `isDeliveryOpen`,
  `isTwoPhaseCaptureActive`, `isPartnerOrderAmendActive`, `isDeliveryOnlyActive`,
  `walletPaymentProvider`, `googlePay*`, computed on every read and read from storage by
  nothing. With no `coinsSettings` stored it carries the app's `defaultCoinsSettings`
  (`enabled: false`); the coins toggle has been commented out of the screen since 2026-05-27.
- `invoicePrintCount` missing or invalid in the request is written as `1`, for any caller.
- `prepTimeSuggestion` — `{ enabled: boolean, defaultMinutes?: 10|15|20|25|30|35|40|45|60 }`, the
  partner's v3 new-order screen switch (absent = on). Normalised for any caller by
  `normalizePrepTimeSuggestion` (`services/catalog/prep-time-suggestion.js`): an off-slot
  `defaultMinutes` and unknown keys are dropped; no boolean `enabled` = the key is not written.
- `isStockManagment === true` in the write runs the stock backfill (§5), so only a dashboard save
  can run it.
- `busyUntil` (ISO or null) and `prepExtra` (`{ minutes: 10|20, until: ISO }` or null) — timed busy
  and extra prep time (CORE invariant 30), also in `PARTNER_STORE_FIELDS`. Normalised for any
  caller by `normalizeTimedStatusWrite` (`services/catalog/store-timed-status.js`); `POST /api/store`
  reads ended values as ended and, for customer-facing callers only, returns `minReady`/`maxReady`
  raised by the active `prepExtra.minutes`. Ended values are cleared in the DB by the one-minute
  `utils/crons/store-timed-status-cron.js`. A busy never outlasts the store's hours
  (`capBusyAtClose` on write, `isBusyOutsideHours` in the cron; CORE invariant 30).
- `closedUntil` (ISO or null, with `isStoreClose`) and `closedDays` (`["YYYY-MM-DD"]`) — special
  hours (CORE invariant 31), also in `PARTNER_STORE_FIELDS`; `closedDaysApplied` (`"YYYY-MM-DD"`) is
  written only by the cron. Same normaliser and cron; customers read only `isStoreClose` +
  `closedUntil` (`POST /api/store`, and `store.closedUntil` on every store card). `holidayDates`
  (and `/api/store/holiday/*`, removed 2026-11-08) is dead.

⚠️ **`hasGeneralCategories` lives in TWO documents and they drift.** `GET /api/menu`
reads it from this per-store `store {id:1}` doc (`routes/menu.js`), but the admin
store form writes it to central `shoofi.stores`
(`POST /api/shoofiAdmin/store/update/:id`), and the propagation block in that
route copies `storeLogo`, `cover_sliders`, `externalOrderProvider`,
`isCityToCity` and `isDeliveryOnlySupport` — **not this flag**. So ticking the
checkbox makes the admin importer create general categories (it reads the
registry) while `/api/menu` keeps returning none. The copy-from-mock-store flow
escapes this by setting both documents explicitly. Same shape as the
`isDeliveryOnlySupport` bug fixed in shoofi-server PR #185.

### `store-update-history` + `product-update-history` — who changed the store or a product (CORE invariant 36)
_Verified 2026-11-28 against shoofi-server `feat/partner-action-trail` (uncommitted worktree on origin/main 2b31f1d2)._
- **`store-update-history`** (`db.storeUpdateHistory`), one row per `POST /api/store/update` that
  changed a key: `timestamp` (Israel-offset string), `appName`, `storeId`, `changes { key: {old,new} }`,
  `oldValues`, `newValues`, `changedFields`, `userAgent`, `ipAddress`, `isStatusChanging`, and since
  2026-11 `callerKind` (`admin` / `partner`), `actorType`, `adminUserId`, `storeUserId`, `actorName`,
  `appType`, `appVersion`, `deviceId`. The timed-status cron writes rows here too, with
  `source: "store-timed-status-cron"` and no actor. Read by `services/store-analytics/busy-time.js`
  (`changedFields: "isBusy"`).
- **`product-update-history`** (`db.productUpdateHistory`, else `db.collection(...)`; no index, so
  no index build races the first insert): `appName`, `productId` (string), `productName` (the
  Arabic name before the write, else the Hebrew), `source` (`update`, `update/isInStore`, `update/quantity`,
  `update/isHidden`, `update/isInStore/byCategory`, `delete`), `changes { field: {old,new} }`, `changedFields`,
  `categoryId` (byCategory only), `oldUnknown` (only when the read before the write failed), the
  actor and app fields above, `timestamp` (Date). `POST /api/admin/product/delete` (and its Kopa
  mount) writes one row per product that was in the store, after the `deleteMany`
  (`recordProductDeletes`): `source: "delete"`, `deleted: true`, `changes: {}`,
  `changedFields: ["deleted"]`, `productName` from the doc read before the delete. Tracked fields only (`TRACKED_FIELDS`); never
  `img`, a `data:` URL, a Buffer, a token, a phone or the request body.
- **To answer "who did it":** filter the store's DB by `productId` (or `changedFields`) and sort by
  `timestamp`; a partner row's `storeUserId` is a `shoofi.storeUsers` `_id`, `deviceId` tells two
  tablets of one store apart. The same write also has a `shoofi.adminAuditLog` row (route, body,
  status code), where a partner row has `actorType: "storeUser"`.

### `menu-import-issues` — the operator worklist: what an import could not bring in, and what the catalog lint found
`runId`, `fileName`, `phase`, `code`, `row`, `detail`, `reason`, `resolved`, `resolvedAt`;
lint rows add `severity` (`critical` | `warning`), `productId`, `productName`, `extraId`,
`optionIndex` (null when the issue is on the extra), `resolvedBy` (`"lint"` | null),
`lastSeenAt`, `seenCount`, and for `BLOCKED_ADD_TO_CART` `users` / `events`.
Written by `routes/admin/menu-import-issues.js` (phases `parse` / `import`, one call per import
run) and by `services/catalog/catalog-lint.js` (phase `lint`); read by the admin screen
"בעיות ייבוא תפריט". **`phase` is load-bearing:**
`parse` = the file could not express the row, nothing written; `import` = the write failed
after the rest of the run went in; `lint` = the product IS in the catalog and is defective —
a re-import fixes nothing, the product needs editing (or the repair script). Lint rows are
**deduped on `(phase, code, productId, extraId, optionIndex)`** (index in
`DatabaseInitializationService.js`) and **never deleted by code**: a row that stops reproducing
is set `resolved: true, resolvedBy: "lint"`; one the lint closed re-opens if the defect
returns; one a HUMAN ticked stays ticked (the tick means "acknowledged" — otherwise a
BLOCKED row would re-open every night for the 7-day window after the fix). `reason` is
stored text, not derived from `code` at read time — the operator can edit it; for lint rows
it starts as the Hebrew from `LINT_REASON` in `utils/catalog-lint.js`. `detail` is
`<productId>/<extraId>[/<optionIndex>] <product nameAR>`. No TTL: it is a worklist, not a
diagnostic log. See `docs/menu-import-issues.md`.

**Names on a lint row (shoofi-server #219).** The admin extras editor shows **group** and **option**
names, never extra ids, and a grouped member's own `nameAR`/`nameHE` is usually `""` (the name is on
its header) — so every `phase: "lint"` row also carries, re-written on every run that sees it:

| Field | Meaning |
|---|---|
| `categoryName` | `supportedCategoryIds[0]` (else first `categoryOrders` key) resolved against the store's `categories` (`nameHE` else `nameAR`), one read per store per run (`readCategoryNames`); `""` when none |
| `extraName` | the extra's own `nameHE`/`nameAR`, else its `groupName`, else `""` — never an id |
| `groupName` | the header's name for the extra's `groupId`; `""` when ungrouped/headerless |
| `optionName` | option-level rows only; `""` otherwise |

The Hebrew `reason` quotes these (`בתוספת "…"` / `בקבוצה "…"` / `אפשרות "…"`, `אפשרות מס' N` when
unnamed) and prints no ids — except `ORPHAN_GROUP_MEMBER`, which keeps `(groupId …)` because there is
no header to name. `extraId`, `detail` and the dedupe key are unchanged. `BLOCKED_ADD_TO_CART` rows
take `extraName`/`productName` from the app event (Arabic), `groupName`/`optionName` are `""`.
Resolution: `utils/catalog-lint.js` (`displayName`), copied by `toLintRow`; the write boundary passes
the product's category ids so its rows get `categoryName` too.

**The Excel product import — what it checks before, and reports after** (shoofi-delivery-web
`src/views/admin/stores/ImportCategoriesProducts.tsx`, branch `feat/import-warnings`, 2026-11-22).
Background: on candy-mix (2026-11-21) a first import saved 329 products with the Hebrew title as
`nameAR`, `img: []` and price 0 and said nothing; a re-import with "update existing" off only linked
them to categories (`setProductCategories`), also silently; a re-import with it on froze at "1 / 332"
because the admin axios instance has no timeout and the loop is sequential.
- **Before: the file against the template** — `checkImportFile` in `src/utils/import-file-check.ts`
  (pure, tested). It reads the header row on its own (`sheet_to_json(ws, { header: 1 })[0]`):
  `sheet_to_json` keys a row by the header's **exact** text, so `"Price "` or `"image url"` makes
  `row["Price"]` undefined on every row, exactly like a missing column. It lists missing template
  columns, unknown ones (with the template column a loose match points at), and counts the product
  rows (v2: `PRODUCT` rows only) that left `Product Title (Arabic)`, `Image URL` or `Price` blank
  (Price: `parseImportedPrice` → `null`, so unreadable text counts as blank). A required / counted /
  expected column (`COLUMN_ROLE`) that is missing or blank on every product row gets the red banner
  with what it does to the products. Subcategory, description and barcode columns are optional.
- **No silent Hebrew-as-Arabic.** `ProductData.nameAR` is the raw Arabic cell (`""` when blank).
  The import button stays disabled until the operator ticks "ייבא N מוצרים בלי שם בערבית (יוצג השם
  בעברית)"; only then does **create** write `nameAR || nameHE` (an empty `nameAR` renders a nameless
  card to Arabic customers). **Update** never sends a blank `nameAR` — the route writes only the keys
  it receives, so an existing product keeps its own Arabic name.
- **Per-request time limit.** `IMPORT_REQUEST_TIMEOUT_MS` (90 s, `src/utils/import-run-summary.ts`)
  on product insert / update / `setProductCategories`; 30 s on the category writes and the read-back.
  A request that never answers becomes a failed row and the loop goes on. A **Stop** button aborts
  the request in flight (`AbortController`) and starts no new row. A timed-out or aborted **insert**
  is registered in the run's product index with no id, so a later row for the same product is
  reported (`PRODUCT_CATEGORY_NOT_LINKED`) instead of creating a second copy — no answer is not
  "not created".
- **After: a summary that stays on screen** (`ImportRunSummaryPanel`; the screen no longer navigates
  to the stores list when the run ends): created / updated / failed; with "update existing" off,
  "N products already existed — only linked to categories, not updated" (distinct product ids, plus
  linked vs unchanged rows); failed rows by product title with `describeImportFailure` —
  `IMAGE_DOWNLOAD_FAILED` (422 from `POST /api/admin/product/update`, §7) as "the image could not be
  downloaded: <imageUrl>", `IMAGE_UPLOAD_FAILED`, a timeout as "may still have been saved — check
  before importing again", anything else the server's own message and status. Products whose stored
  price was left alone (blank cell / by-weight) are listed by name.
- **The insert route's silent `img: []`** (§7: a failed `imageUrl` on insert still saves and answers
  200) is caught client-side: every product created with a non-Spaces `imageUrl` is read back with
  `GET /api/admin/product/:id`; an empty `img` lands in the summary as "created without image". The
  read-back is a check, not a write — its failure never fails the row.
- **Worklist rows** (`phase: "import"`, saved in the one `POST /api/admin/menu-import-issues` call
  per run): `PRODUCT_IMPORT_FAILED` / `SUBCATEGORY_CREATE_FAILED` / `CATEGORY_CREATE_FAILED` (reason
  from `failureToRecord`, which now uses the Hebrew of `describeImportFailure` for a timeout, a stop
  and the two image codes), `PRICE_NOT_UPDATED_*`, and two new codes:
  `PRODUCT_CREATED_WITHOUT_IMAGE` and `PRODUCT_CATEGORY_NOT_LINKED`.
- A product created in the run is added to the "already refreshed" set, so with "update existing"
  on its later rows (other categories) only link — they no longer re-send the same fields and
  download the image a second time.

### central `shoofi.translations` — i18n labels, one flat key space for every app
_Verified 2026-10-26 against shoofi-server `routes/translations.js` and the feat/coupon-drafts worktree,
with local Mongo for the counts. These are not prod counts._
- **Shape:** one document per key, both languages on it:
  `{ _id, key, ar, he, createdAt?, updatedAt?, seededBy?, owner? }`.
  - `createdAt` and `updatedAt` are often missing on old rows (locally 235 and 285 of 1042 docs have them).
  - `seededBy` names a seed script tag (e.g. `checkout-redesign-pr45`) or `'owned-translations'`.
  - `owner: { type, id }` is set only by `writeOwnedTranslation` (e.g. `{ type: 'coupon-draft', id: <draftId> }`).
- **One collection for everyone.** The customer, partner and driver apps all call
  `GET /api/getTranslations`. There is no split by app or `app-type`, and the read ignores the
  `app-name` the apps send. The admin web only edits rows (Translations panel); it does not use
  them for its own UI.
- **No unique index on `key`.** Only `_id_` exists, and nothing in
  `DatabaseInitializationService.js` creates one. Locally 8 keys have duplicate rows (`price`,
  `delete`, `store-is-closed`, `insert-customer-name`, …), so a unique index can't be built until
  they are de-duplicated.
- **Which duplicate wins:** `getTranslations` sorts `{ createdAt: -1, _id: 1 }` and the last row
  written into the map wins. That is the OLDEST `createdAt`; a row with NO `createdAt` sorts last
  and beats every dated row; a tie goes to the highest `_id`. So inserting a fresh row for an old
  key shows nothing. An empty `ar`/`he` falls back to the key itself (`element.ar || element.key`).
- **No cache anywhere on the server** (no Redis, in-memory, ETag or version). Every
  `getTranslations` and every write re-reads the whole collection (~72 KB) and returns it as
  `{ arTranslations, heTranslations }`. Nothing needs clearing after a write; the menu cache is
  unrelated.
- **When apps see a change: at boot.**
  - Customer app (`stores/translations`): fetches in `prepare()` at cold start and on the
    offline-dialog path. It has no AsyncStorage copy. Since shoofi-app `fix/coupon-badge-raw-key`
    it also refetches (`refreshTranslations`, at most once a minute, merged with
    `addResourceBundle`, bumps `translationsStore.version`) when the app returns to the front
    (`App.tsx` AppState listener) and when `/coupons/active` on home brings a `storeTagName` the
    loaded copy lacks (`screens/explore.tsx`, `helpers/coupon-store-tag.ts`
    `isUnresolvedCouponTag`). Before that, a coupon approved while a phone had the app open
    showed its raw `coupon.<draftId>.store` key on the home card until a full restart
    (Alam Al-Bahr, 2026-11-23).
  - The home store card's coupon tag (`screens/stores/components/item.tsx`) goes through
    `couponTagLabel`: a key-shaped tag with no loaded text prints a generic «عرض» / «מבצע»
    (panel key `store-offer-tag`), free text is shown as typed, and with several running coupons
    for one store `pickStoreCoupon` takes the newest one whose tag has text.
  - Partner and driver apps (identical `utils/translations-boot.ts`): apply the AsyncStorage
    `@storage_translations` copy first, then the server payload, retrying on backoff up to 6
    times. They reload at boot and on `PREPARE_APP` / NetInfo.
  - A missing key renders as its raw slug, unless the call site passes `t(key, { defaultValue })`.
- **i18n settings:** all three apps run i18next 25.5.2 with default separators (`keySeparator '.'`,
  `nsSeparator ':'`, `ignoreJSONStructure` true). A dotted flat key resolves through i18next's
  `deepFind` fallback (prod precedent: `city_filter.title`). A `:` in a key is read as a
  namespace and the lookup misses.
- **Naming in the data (local):** mostly kebab-case (832/1033), plus `snake_case` (158), dotted
  (31: `city_filter.*`, `filters.*`), some uppercase (`Bcool-free-delivery`), no `:`. Coupon
  labels created by hand share the flat space: `free-delivery`, `delivery-free-100`,
  `shoofi-will-pay`, `delivery-discount-checkout`.
- **How coupons use it:** `nameForCheckout`, `nameForStore`, `subNameForStore`, `storeTagName`,
  `nameForPartner` and `nameForShoofir` hold translation KEYS, and every app passes them through
  `t()`.
- **Writers:**
  - **The panel routes** (`routes/translations.js`; see §7) are for people only.
  - **`writeOwnedTranslation`** (`services/translations/owned-translations.js`; CORE invariant 24)
    is for code. It uses the central DB, creates only if the key is absent (`$setOnInsert`
    upsert), updates only rows of the same owner, and throws `TRANSLATION_KEY_COLLISION`
    otherwise.
    - First caller: the coupon-drafts approval (`routes/admin/coupon-drafts.js`
      `/coupon-drafts/:id/approve`). It writes each custom label as
      `coupon.<draftId>.<surface>` (surface `checkout|store|store-sub|store-tag`, guarded by
      `LABEL_KEY_RE` in `services/coupons/coupon-drafts.js`), BEFORE the coupon is created, and
      a collision answers 409. Partner and driver labels are never generated: they stay
      `shoofi-will-pay`. Feature doc: shoofi-server `docs/coupon-drafts.md` "Labels and translations".
    - **The auto store-page subtitle is the whole sentence** (`withBenefit` in
      `services/coupons/coupon-drafts.js`, 2026-11-19): the store-page title, then the condition
      ("توصيل بـ5₪ لطلب فوق 140₪"), per language. shoofi-app's store strip
      (`components/shared/CouponCarousel.tsx`) prints `t(subNameForStore)` ALONE when a coupon has
      one, so a `store-sub` row holding only the condition shows half a sentence (WTS1LYMY read
      "لطلب فوق 140₪" beside a store deal from ₪200). A subtitle a person wrote is not touched, and
      rows written before the change keep the bare condition until the coupon is reopened and
      approved again. When you write or fix a `store-sub` row by hand, write the benefit too.
  - **Seed scripts** `scripts/seed-*-translations.js` write the central DB directly with a
    backup file; `scripts/rollback-translations.js` undoes a run.
### `images` — auxiliary image library: `{ data:{uri}, type, subType }`.
### central `shoofi.stores` — store registry (used by cross-store search & `initDb`).
Also the document every **store list** is built from (`RestaurantAvailabilityService.getAvailableStores`
→ explore v1/v2 and `available-stores`; `POST /api/menu/search`), so a field the store card needs
can live here with no per-store propagation. `launchDate` (Date, Israel midnight; `null`/absent =
not a new store) is one: written by the store form's "تاريخ الافتتاح", read only through the
server-computed `store.isNew` (CORE invariant 25). The window is the platform setting
`shoofi.store {id:1}.newStoreWindowDays` (default 30).
It also holds staff-only data: `accounting` = `{ bankAccount: { bank, branch, accountNumber,
companyId, email, phone, businessType? }, contract: { commissionTiers, monthlyPayments,
onetimePayments } }` (22 visible stores on prod, 2026-10-30). A public store card must go through
`toPublicStore` (`services/catalog/public-store.js`), which drops `accounting`, `hyp`, `credentials`
and `fraudConfig`. Every customer-facing store list does: explore v1/v2, `available-stores` (and its
delivery companies), `menu/search`, twin `eligible-stores`, For-you cards (CORE invariant 27).

### central `shoofi.menu-copy-runs` + `shoofi.menu-copy-backups` — the menu copy's record and undo (§7n)
`menu-copy-runs` holds one document per run. Its `_id` is the `runId`, and it holds:
- `sourceAppName`, `targetAppName`, `mode: "copy"|"replace"`, `by {id, fullName}`;
- `status: running|done|failed|rolling_back|rolled_back|rollback_failed`;
- `startedAt`, `expiresAt` (+7 days), `finishedAt`;
- the counts `backedUp`, `copied`, `removed`, `hidden {zeroPrice, brokenCombos}`, `labelsCopied`,
  `lintIssues`;
- `flags { before {store, central}, set }`, the `hasGeneralCategories` values to restore.

It has no TTL: it is the audit record. Index `{targetAppName, startedAt: -1}`.

`menu-copy-backups` holds `{ runId, collection, doc, at, expiresAt }`: one row per document of a
REPLACED target, written before anything is inserted. A TTL index on `expiresAt`
(`expireAfterSeconds: 0`) removes them after 7 days, and there is an index on `{runId}`. Both are
declared in `DatabaseInitializationService.js` (`db.menuCopyRuns`, `db.menuCopyBackups`).

### central `shoofi.suggestProductIndex` — the "For you" candidate index (derived, disposable)
One document per suggestible product of every food-service store (CORE invariant 11) — and, since
shoofi-server `feat/for-you-chat-freestyle` (open 2026-12-15), of every grocery store by name only
(`storeKind: "grocery"`, `dishType: null`, no labels):
`{ appName, productId (string), storeKind ("food"|"grocery"; missing = food), nameAR, nameHE, nameNorm, categoryNames[], dishType|null,
dishTypeSource (claude|admin|rules|null), course, sweet, spicy, vegetarian, light, protein,
searchTermsNorm[], price, img|null, qty30d, orders30d, storeOrders30d, builtAt }`. Indexes
(created by the builder, not by `DatabaseInitializationService`): `{ appName:1, productId:1 }`
unique, `{ appName:1, dishType:1 }`, `{ appName:1, course:1 }` (the chat-ordering modes, §7f),
`{ appName:1, searchTermsNorm:1 }`, `{ storeKind:1, appName:1 }` (the grocery search, §7q). Written ONLY by `buildSuggestIndex`
(`services/ordering-intelligence/index-builder.js`): per store, `bulkWrite` of `replaceOne`
upserts, then `deleteMany({ appName, builtAt: { $ne: builtAt } })`; at the end,
`deleteMany({ appName: { $nin: kept } })`.

How each field is derived — read this before trusting one:
- **Store selection:** `shoofi.stores` `{ appName exists, business_visible != false }`, kept when
  one of `store.categoryIds` is a central `shoofi.categories` doc (non-school-project) whose
  normalised `nameHE`/`nameAR` is in `FOOD_SERVICE_CATEGORY_NAMES`. Per store DB via the
  injected `dbFor` = `getOrInitializeDb(appName, appDb)`.
- **Product selection:** `products.find({ isHidden: {$ne:true}, productType: {$ne:"combo"} })`;
  categories = `supportedCategoryIds` only (no `categoryId` fallback — `/api/menu` never reads
  it), resolved against the store's `categories` (projected `nameAR, nameHE, isSchoolProject,
  isHidden, discountPercent`) with hidden categories dropped; skipped when none remain or all
  that remain are `isSchoolProject === true`.
- `categoryNames` = both-language names of those categories; `nameNorm` =
  `normalizeSearchText(nameAR + " " + nameHE)`.
- **Labels:** per store, `shoofi.productLabels.find({ appName, status: { $in: ["applied",
  "admin"] } })`. With a trusted label: `dishType` = the label's (may be null),
  `dishTypeSource` = `admin` for an admin label else `claude`, the six attribute fields and
  `searchTermsNorm` copied from it. Without one: rules below, `dishTypeSource: "rules"` (or null
  when the rules find nothing), attributes `null`, `searchTermsNorm: []`. The build first
  force-reloads the active taxonomy (`loadActiveDishTypes`), so approved types' words classify.
- rules `dishType` = `classifyProduct` (`dish-types.js`): first, a name (AR or HE) whose first
  normalised word is «خبز» / «לחם» / «לחמניה» / «לחמניות» is `side` (`BREAD_FIRST_WORDS`,
  `startsWithBread`; ungated, shoofi-server `fix/for-you-chat-real-prompts`); else the earliest keyword hit in `nameAR`, then
  `nameHE`, then category names. Single-word keywords match as word PREFIXES (plurals), also
  after stripping `ال`/`אל` and one glued Hebrew prefix letter (`הובלמשכ`); keywords shorter
  than 3 chars after normalisation are dropped (so `דג` alone never matches). Keys: burger,
  shawarma, tortilla, mexican, pizza, falafel, schnitzel, sushi, grill, fried_chicken, pasta,
  asian, fish, hummus, breakfast, sandwich, salad, and `meal:false` dessert, drink, side — the
  SEED list; the live list is `shoofi.dishTaxonomy` `status: "active"` (below), swapped in with
  `setDishTypes`. A keyword written `=word` matches a whole word only (`=קרפ` so carpaccio is not
  a crêpe).
- `price` = `product.price` coerced to a number, then `applyProductDiscount` with a map built
  from the store's non-hidden, non-school-project categories (the same set `/api/menu` prices
  against) — the displayed price at build time, a ranking hint only; `img` = `img[0].uri`.
- `qty30d` / `orders30d` / `storeOrders30d`: the store's `orders` with `COMPLETED_STATUSES`,
  `created >=` an Israel-offset STRING 30 days back, `isSchoolProject != true`, grouped on
  `order.items.item_id` (a string) — the same rules as `services/menu/best-sellers.js`,
  including `$toInt` on `qty`.

**Reading it:** `suggestForCustomer` (`suggest-service.js`) runs ONE `find` on it, scoped to the
open stores' `appName`s and an `$or` of what the mode can use (with a taste profile, also the
stated cuisines' dish types; in a chat-ordering mode, its `modeClauses` — §7f), drops what the
profile's `avoid` excludes (`filterByAvoid`), ranks in memory, then
`applyLiveMenu` re-reads the winners from each store's `products` (projection `nameAR, nameHE,
price, img[0], isHidden, isInStore, productType, supportedCategoryIds, extras, soldByWeight` — the
last two only to compute `product.hasRequiredOptions`, §7f) and, in parallel, the
store's `categories` with `{ isHidden: {$ne:true}, isSchoolProject: {$ne:true} }` (projection
`discountPercent`). A row survives only if it exists, is not hidden, is not a combo, has at least
one of its `supportedCategoryIds` among those visible categories, has `isInStore === true`, and a
discounted `price > 0`. The card takes that discounted `price` (plus `originalPrice` /
`discountPercent` when a discount applies) — CORE invariant 3 — the live names and image, and
`hasRequiredOptions`.

### central `shoofi.dishTaxonomy` — the dish-type list as data (CORE invariant 12)
`{ _id: key, key, label_ar, label_he, meal, words[], status: "active"|"proposed"|"rejected",
source: "seed"|"claude"|"admin", productCount, storeCount, examples[{appName, productId, nameAR,
nameHE}], firstSeenAt, updatedAt, reviewedAt, reviewedBy }`. `ensureSeeded` upserts every seed
type with **`$setOnInsert` only** (runs inside `loadActiveDishTypes`, so on first read and every
10-min refresh — cheap, never overwrites). Proposed rows are written by `refreshProposals` in
`product-labeler.js` (only when `≥ PROPOSAL_MIN_PRODUCTS` labels carry the same
`proposedType.key`, and never over an existing non-proposed row); the same function deletes
`status: "proposed", source: "claude"` rows whose key fewer than 3 current labels still carry.
Before counting it merges duplicates: `proposalAliases(labelDocs)` (pure) unions proposal keys
whose normalised `label_he` or `label_ar` match and maps each alias to the key carried by the most
products (ties: alphabetical); the aliased labels' `proposedType` is rewritten to the canonical one.
Production 2026-09-28 merged samboosek/sambousek, burekas/boureka, kubbeh/kibbeh.
`parseLabels(text, activeKeys, proposedTypes)` maps a pending proposal's key — found in either
`dishType` or `proposedType` of a reply row — onto the stored proposal, so labels keep one key. Approve / reject / patch via the
admin endpoints (§7); approve and patch force-reload the classifier on that instance, other
instances pick it up within 10 min. An optional `img` (a CDN path) is read only by
`GET /api/ai-helper/cuisines` as the type's own tile image (§7f); **no code writes it** — the
`PATCH` takes `label_ar`, `label_he`, `meal` and `words` only — so it is absent unless set by hand.

### central `shoofi.productLabels` — Claude's per-product labels (CORE invariant 12)
`{ appName, productId, nameAR, nameHE, contentHash, dishType, proposedType?, course, sweet, spicy,
vegetarian, light, protein, searchTerms[], searchTermsNorm[], confidence, rulesDishType,
fromApprovedProposal,
status: "applied"|"review"|"admin", model, runId, labeledAt, reviewedBy?, reviewedAt? }`. Indexes:
`{appName, productId}` unique, `{status}`, `{"proposedType.key"}`. Product source is
`storeProducts`: non-hidden, non-combo products in at least one non-hidden, non-school category
(the same set the index uses). `course` ∈ main/side/drink/dessert/snack/sauce/other; `protein` ∈
chicken/beef/lamb/fish/seafood/cheese/egg/none/mixed. `decideStatus(label, rulesDishType)` and
the `contentHash` relabel rule: CORE invariant 12. Readers: `index-builder.js` (trusted only),
`GET /api/admin/product-labels/review` (`status: "review"`).

### central `shoofi.productLabelRuns` — one document per labelling run
`{ startedAt, finishedAt, status: "running"|"done"|"failed", model, error?, stores, products,
pending, labeled, applied, review, calls, errors, inputTokens, outputTokens, proposals }`. Dry runs
write none. Read by `GET /api/admin/product-labels/runs` (the admin page's cost history).

### central `shoofi.tasteProfiles` — the AI helper's taste profile (this domain only READS it)
One document per owner (a customer, or a visitor's `device-id`): `{ owner, stated: { cuisines[],
spice: 0-3|null, avoid[], mealTimes[], budget: 1-3|null }, confirmed: { [factKey]: boolean },
inferred, people[{ id, name, relation, avoid[], dishes[{ appName, productId, name, count, lastAt }] }],
family{ answer, answeredAt, offerSnoozedUntil, lastOfferAt, suggest }, onboardedAt, skippedAt,
updatedAt, createdAt, version }`. Written by
`PUT /api/ai-helper/profile` and the login merge (`taste-profile.js` — ownership and merge are the
customers domain's, `docs/ai-helper.md`); `stated` is sanitised there (`avoid` through
`sanitizeAvoid`, `cuisines` to `[a-z0-9_]` keys, not checked against the taxonomy). The
suggestions read ONLY `stated`, `confirmed` and — with `forPerson` — that one entry of `people`, via `loadProfile` (`suggest-service.js`): by the
customer id, else — only when there is no customer — by the `device-id` header; any error → no
profile. What they do: CORE invariant 18, §7f.

### central `shoofi.extras-catalog` + `extras-catalog-aliases` — the shared extras list (CORE invariant 29)
One list for every store, seeded once from the 2026-10-25 prod build (`scripts/seed-extras-catalog.js`,
`$setOnInsert` only, dry run by default; `docs/extras-icons.md` › Seeding).
- `extras-catalog`: `{ _id: key, key, nameAR, nameHE, category, parent, iconFile, aliasesAR[], aliasesHE[], usage, source: seed|admin }`.
  `key` is stable snake_case and never renamed. `iconFile` is the PNG under `extras-icons/v1/`
  without `.png`, from the designer map, and several keys share one (`cherry_tomato`'s is
  `tomato`). A key with `iconFile: null` shows its `parent`'s. 767 of the 768 seeded entries have
  one (`tofu` does not).
- `extras-catalog-aliases`: `{ _id: extraIconKey, kind, key, modifier, also[], source }` — kind
  `ingredient` (with `key`) or `size quantity nonfood preparation level color doneness unclear`
  (`key: null`, known but no icon); modifier `none without extra on_side` (only `without` shows,
  as `|w` in the map); source `seed` (voted from every prod option) / `seed-name` (an entry's own
  Arabic/Hebrew name) / `rule` / `claude` / `admin`. ~4.7k rows after the seed.
- `extras-catalog-queue`: `{ _id: extraIconKey, name, nameAR, nameHE, status: pending|review|auto|resolved,
  stores[], options, lastSample{appName,productId,extraId,optionId}, suggestion, why, attempts,
  resolution, decidedBy, decidedAt, source: save|nightly }`.
- `extras-catalog-runs`: `type: "sync"` (stats, `preview` on a dry run) and `type: "publish"`
  (`ok, hash, names, icons, url, trigger`). The last `ok` publish is the shrink guard's baseline.

### Kopa collections — `kopaItemMeta`, `kopaCategoryMeta`, `kopaKitchens` (Kopa phase 3, §7l)
Store DB, written and read ONLY by `/api/kopa/*` (`services/kopa/menu-meta.js`; names in
`services/kopa/store-data.js` `STORE`). The customer menu, search, For you and the partner/admin
apps never read them, and they never write `products`/`categories`.
- `kopaItemMeta`: `{ _id: "<productId string>", productId, prepMinutes|null, instructions, isLabelPrint,
  nameEN, descriptionEN, kitchenIds: [string], showInTill, createdAt, updatedAt, updatedBy }`.
  The `_id` IS the product id string, so the upsert is unique with no index. Index `{ kitchenIds: 1 }`
  (background, `ensureIndexes`).
- `kopaCategoryMeta`: `{ _id: "<categoryId string>", categoryId, nameEN, showInTill, tillOnly,
  createdAt, updatedAt, updatedBy }`.
- `kopaKitchens`: `{ _id: ObjectId, nameAR, nameHE, nameEN, order, createdAt, updatedAt, updatedBy }`.
  No printer fields (printing is out of scope).
A deleted product or category leaves its meta row behind (product delete does not know about
Kopa). Harmless: the till joins meta onto the menu, not the other way round.

### Kopa QR menu — `kopaQrProductRules`, `kopaQrCategoryRules`, `kopaStoreSettings {_id:"qrMenu"}` (§7m)
Store DB. The QR menu SHARES the app catalog (CORE invariant 34); these hold only what differs.
They are written only by `/api/kopa/qr-menu/*` (`services/kopa/qr-menu.js`) and read only by those
routes and the public `GET /api/kopa/public/qr-menu/:store`.
- `kopaQrProductRules`: `{ _id: "<product id string>", qrOnly, hiddenOnQr, qrPrice: number|null, updatedAt, updatedBy }`.
- `kopaQrCategoryRules`: `{ _id: "<category id string>", qrOnly, hiddenOnQr, updatedAt, updatedBy }`.
- `kopaStoreSettings` `{ _id: "qrMenu", enabled, titleAR, titleHE, showPrices, showOrderInAppButton,
  createdAt, updatedAt, updatedBy }`. The same collection holds phase 6's `{ _id: "settings" }`;
  each API writes only its own `_id`.
- A deleted product leaves its rule behind, and the rule is ignored. `kopaQrCategories` /
  `kopaQrItems` (the first design) no longer exist; no store ever had data in them.

## 3. Category → product hierarchy & ordering
Two levels: `general-categories` → `categories` (linked by
`category.supportedGeneralCategoryIds`) → `products` (linked by
`product.supportedCategoryIds`, many-to-many). **Ordering:** categories by
`order`; products by `categoryOrders[categoryId]`, falling back to legacy `order`.
General-category tiles by `order` too (missing last — `sortGeneralCategories`).
Reorder endpoints: `product.js` (`update/order`, `order-per-category`,
`bulk-reorder`, `reset-order`, `migrate-orders`) and `store.js`
(`store-category/update-order`, `category/general/update-order`). Both `store.js`
reorder routes write `{order}` per item with one `bulkWrite` on the `app-name` DB and then
clear both menu cache keys (`clearMenuCachesAfterReorder`; a failed clear is logged, never
fails the save). Admin callers: delivery-web `StoreCategoriesList.tsx` /
`GeneralCategoriesList.tsx` drag-and-drop, which renumbers every item 0..n-1.
Kopa's `POST /api/kopa/categories/reorder` writes the same `{order}` bulkWrite (order = position in
`ids`) and clears both keys (§7k).
**`POST /api/admin/product/update/order`** (the partner's products-order screen; the only
product-reorder route Kopa has, and only with a partner Token, §7k: phase 7a did not mount it for
Kopa sessions) writes the LEGACY `order` = index for each `productsList[]._id`. It
does not write `categoryOrders`, so it moves nothing in a category whose products carry
`categoryOrders[categoryId]` (that wins, invariant 6). It clears only the `appName` cache key, not
`_schoolProject` (invariant 2 drift, verified 2026-11-11; not fixed). `order-per-category`, which
writes `categoryOrders`, is **[admin]** only.

## 4. Product options / extras / pricing
Option icons are NOT stored on the product: the app looks each option's `nameAR`/`nameHE` up in
the published `extras-icons/v1/map.json` (CORE invariant 29, §7i).
A product's `extras` is an **array** of extras (stored verbatim from `JSON.parse(req.body.extras)`;
shape not enforced on write). Every extra has `{ id, type, nameAR, nameHE, order?, groupId?,
isGroupHeader?, freeCount? }`; group headers (`isGroupHeader:true`) are pseudo-extras that only
title a group and carry `freeCount`. In prod the member extras usually have an EMPTY `nameAR`
and the group's name lives on its header (shawarma sample 2026-11-01: 141 of them) — name a group
by its header, else the extra (`option-request.js optionsOf`, `helpers/chat-order.ts`). Option
names carry trailing spaces («حمص  »), and some menus have negated options («بدون سلطة»). Defaults
are seeded WITHOUT a stock check (`helpers/extras-defaults.ts`, the menu's `ExtrasSection`); the chat
clears out-of-stock ones (`withoutOutOfStock`), the menu screen does not. Real types:
- `single` — `options[{id,nameAR,nameHE,price}]`, `defaultOptionId`
- `multi` — `options[]`, `maxCount`, `defaultOptionIds[]`
- `counter` — `min,max,step,defaultValue,price` (price × value)
- `weight` — `min,max,step,defaultValue,price,unit?:"g"|"kg"`; `price` is the price of ONE
  `step`; `defaultValue` is the weight the product price already buys. The customer's choice
  travels as `selectedExtras[extra.id] = <number in the extra's unit>`.
- `pizza-topping` — `options[{ price?, areaOptions[{id,name,price}] }]`. Two traps, both
  verified against `utils/order-pricing.js` and the three order viewers:
  - **`areaOptions[].id` must be exactly `full` / `half1` / `half2`, and all three must be
    present on every option.** The selection travels as
    `selectedExtras[extra.id] = { [toppingId]: { areaId, isFree } }`, and every viewer looks
    the area up by the id the *customer* chose and then does an unguarded `switch (area.id)`
    to pick an icon — the customer's order card, the partner's order card, and
    `InvoiceOrderExtrasDisplay` (the **printed kitchen ticket**). A missing or invented area
    throws while rendering an order that has already been paid for.
  - **`areaOptions[].price` of 0 falls through to the option-level `price`.** The pricer tests
    `if (area && area.price)`, so a zero-priced area drops to the `else if (topping.price)`
    branch — an area meant to be free charges the option price instead. The admin editor
    writes `price: 0` at option level for this type, which is what keeps it harmless.

**Lint rules** (`utils/catalog-lint.js` `lintProduct(product, { outOfStockExtras })`), one
row per hit, in the customer's terms — `critical` = cannot buy / a viewer throws, `warning` =
works but not as configured. What each outcome means at the write boundary is CORE invariant 9;
the nightly run is §7b:

| code | severity | fires when | at the write boundary |
|---|---|---|---|
| `EMPTY_OPTION_ID` | critical | `options[].id` missing / null / `""`, any type | repaired (the #205 planner) |
| `DUPLICATE_OPTION_ID` | critical | same id twice in one extra | repaired: later duplicate re-id'd |
| `SINGLE_WITHOUT_OPTIONS` | critical | non-header `single` with no options | **refused** |
| `ORPHAN_GROUP_MEMBER` | warning | `groupId` with no `isGroupHeader` extra carrying it | saved + recorded |
| `DEFAULT_NOT_IN_OPTIONS` | warning | `defaultOptionId` / a `defaultOptionIds` entry matching no option (after the id repairs) | repaired: dropped |
| `PIZZA_AREA_VOCAB` | critical | a `pizza-topping` option whose `areaOptions[].id` list is not exactly `full`,`half1`,`half2` (missing, invented, duplicated, or no array) | **refused** |
| `MAX_COUNT_INVALID` | warning | `multi` with `maxCount` present and not `>= 1` | saved + recorded |
| `WEIGHT_PRICE_INVARIANT` | warning | `normalizeWeightExtraPrice` would correct the weight extra | never fires there (normalized first); cron reports |
| `REQUIRED_GROUP_ALL_OUT_OF_STOCK` | critical | non-header `single` with ≥1 option and every option's `nameAR` in `store.outOfStockExtras` | saved + recorded |
| `BLOCKED_ADD_TO_CART` | critical | cron only: ≥ `CATALOG_LINT_BLOCKED_MIN_USERS` (default 3) distinct customers hit `add_to_cart_blocked` on the same store/product/extra in 7 days | — |

`planProduct` (the empty-id planner) lives in `utils/catalog-lint.js`;
`scripts/fix-empty-extra-option-ids.js` re-exports it, so the script, the write boundary and
the cron cannot disagree about what "empty" means or what to write.

**Data quality — empty option ids.** Until 2025-06-13 (delivery-web 241fee0) the admin
`ExtraEditModal` seeded a new extra's first option with `id: ""`, and marking it default wrote
`defaultOptionId: ""` / `defaultOptionIds: [""]`. Product duplication (`views/admin/product.tsx
handleDuplicate`) and `POST /api/product/create-from-mock` copy extras verbatim, so the defect
outlives the fix, and the inherited editor in `shoofi-app/components/admin/ExtraEditModal.tsx`
still seeds `id: ""`. A `""` selection reads as "not answered" in the customer app (add-to-cart
blocked on a required group) and is dropped by the partner's `OrderExtrasDisplay` (kitchen ticket
omits the choice). Since shoofi-server #206 the write boundary repairs it in place
(`EMPTY_OPTION_ID`, the same planner — table above) and the nightly lint reports what is still
in the catalog; for that backlog, `scripts/fix-empty-extra-option-ids.js` (dry-run by default;
`--apply` writes with a compare-and-set on the extras array and clears both menu-cache keys when
Redis is reachable); the customer app also assigns `<extraId>-opt-<index>` inside its own product
copy as a guard (`shoofi-app/helpers/extras-normalize.ts`). Any bulk tool writing extras must emit
a non-empty `options[].id`; `areaOptions[].id` is a fixed vocabulary and is out of that script's
scope.

**Free pizza toppings — `freeCount: N` gives away at most N toppings per group.** A group
header's `freeCount` is ONE allowance shared by every `pizza-topping` extra under that header
(stores often model each topping as its own extra under one header). Before pricing,
`freePizzaToppings(extras, selections)` decides the free set per group, with one running count
that never goes below 0:
1. toppings the client flagged `isFree: true` claim slots first;
2. unflagged toppings take whatever slots remain, in menu order;
3. everything else is charged its area price (else `topping.price`, the area-0 fall-through
   above) — including a flagged topping once the allowance is spent, so flagging cannot buy
   extra free toppings.

A topping with no price spends no slot; an extra with no `groupId`, or a group with no header,
has no allowance. The same function, same semantics, lives in three pricers that must stay in
lockstep: `shoofi-server/utils/order-pricing.js` (shadow-prices order creation, prices the
amend flow for real), `shoofi-app/stores/extras/index.ts` and `shoofi-partner/stores/extras/index.ts`.
A fourth, read-only copy, `freeToppingKeys` in `shoofi-server/services/kopa/products.js`, decides
which toppings the Kopa extras stats count as free (§7j). A parity test against
`calculateExtrasPrice` pins it (CORE invariant 32).
In a group with a header, the customer app also **re-stamps** every topping's `isFree` on each change
(`components/extras-controls/ExtrasSection.tsx`, the `PizzaToppingGroup` `onChange`): the first
`freeCount` picked toppings in menu order are flagged, the rest unflagged — the same rule the
"free" badges use — so after a deselect/reselect the topping showing "+₪" is the one charged.
History: until shoofi-server #479 / shoofi-partner #46 / shoofi-app #87 (2026-11) a flagged
topping was free without spending a slot (the decrement sat inside `if (!isFree)`), so
`freeCount: N` gave away up to 2N; all three pricers agreed, so the shadow drift alarm stayed
silent. Prod estimate 2026-11-07: only anwar-alqods sold such products, ₪6 undercharged over 3
orders (lower bound).

**By-weight products** carry `product.soldByWeight: true` (whitelisted on create/update/
create-from-mock, projected by every menu `$project`). The flag chooses the client UI (per-kg
label, weight stepper instead of an extras row) and the pricing branch; storage does not change.
Invariant 7 in CORE.md binds `product.price` to the weight extra. Existing products are
opted in by `scripts/flag-sold-by-weight.js`; see `docs/sold-by-weight.md`.

**Which extras are mandatory (customer app).** `required` is a **dead field**: neither the admin
nor the partner `ExtraEditModal` writes it, the server stores extras verbatim, and 0 of ~3.7k
prod extras carried it on 2026-09-21. The only rule in effect is `extrasStore.validateWith`
(`shoofi-app/stores/extras/index.ts`): **every non-header `single` is mandatory, nothing else
is** — `multi`/`counter`/`pizza-topping`/`weight` never block add-to-cart, and a `single` with
`defaultOptionId` is pre-seeded on mount so only default-less singles ever do. The product
screen mirrors the same predicate in `shoofi-app/helpers/extras-groups.ts` (`isMandatoryExtra`,
unit-tested) to label groups "required / optional" and to list **mandatory groups first**,
each set in header `order`; keep it in lockstep with `validateWith` — and with the lint, whose
`SINGLE_WITHOUT_OPTIONS` / `REQUIRED_GROUP_ALL_OUT_OF_STOCK` are `critical` precisely because
this predicate leaves the add-to-cart button disabled forever. `validateWith` has a second
caller, the For-you chat's `selectionsValid` (`helpers/chat-cart-line.ts`, which adds the
`maxCount ?? max` cap the menu's checkbox enforces — §7f) — and a third, **"order again"**:
`resolveReorderItem` (`shoofi-app/hooks/reorderHelpers.ts`, behind the full reorder, the menu's
last-order quick add and the best-sellers row) replays the old line's `selectedExtras`, then
`seedNewSingleDefaults` writes the `defaultOptionId` of every non-header `single` the OLD line has
no key for at all (a choice the store added since — cacao 2026-11-09 added a size to הפוך and
"order again" lines went out with no size, so the ticket showed none), skipping an out-of-stock
default; a pick that WAS made but is now deleted or out of stock is never swapped for the default.
If `validateWith` still fails, the item comes back `blocked-required-extras` (the carousels open
the product sheet, the full reorder lists it in the missing-items dialog) instead of reaching the
cart without the choice. `multi` defaults are not seeded there (they can cost money and an old
line may have left one empty on purpose). The partner app enforces
nothing (`isValidForm={true}`), and order creation does not re-validate extras (see the recorded
risk below). Making `required` real is a full-stack change: both editors → server passthrough →
both validators → this doc — and the For-you quick-add flag `hasRequiredOptions`
(`utils/extras-required.js`, §7f), which also ignores `required` and is a deliberate superset
(defaulted singles, `weight` extras and `soldByWeight` count too).

**Pricing has three copies that must stay in lockstep** — `shoofi-app/stores/extras/index.ts`,
`shoofi-partner/stores/extras/index.ts`, and the server reference `utils/order-pricing.js`
(`calculateExtrasPrice(extras, selections, { soldByWeight })`, orders domain). The LINE formula
on top of it (`base + (d > 0 ? Math.round(extras × (1 − d/100)) : extras)`) has two app copies
besides the server's: the menu's product screen `screens/meal/index2.tsx` and the For-you chat's
`helpers/chat-cart-line.ts` `priceLine` (§7f) — the menu screen was deliberately not refactored to
share it, so the three change together. The weight
extra prices as the **delta from `defaultValue`** (branch B) when the product is flagged or the
weight is the only non-header extra; otherwise as an **add-on with the first step bundled**
(branch A). Order creation charges the client total and shadow-compares it
(`utils/order-pricing-shadow.js` → `order.serverPricing`); the amend flow reprices server-side.
`store.outOfStockExtras` (in the menu response) lets clients grey out unavailable extras —
matched by option `nameAR`, exactly, no trim (`menuStore.outOfStockExtras.includes(opt.nameAR)`
in RadioGroup / CheckboxGroup / PizzaToppingGroup); a renamed option silently comes back in stock. A sold-out default is never pre-selected in the customer app (`helpers/extras-defaults.ts` `resolveExtraDefaults(…, { outOfStock })`, called by `screens/meal/index2.tsx` and `ExtrasSection` with `menuStore.outOfStockExtras`, since shoofi-app#179): a `single` whose `defaultOptionId` is sold out starts empty and must be picked; a `multi` keeps only its on-sale `defaultOptionIds` (all sold out → nothing seeded). Before that the sheet opened with the sold-out default ticked and the line could be added as is. The chat sheet already cleared them (`withoutOutOfStock`).

**Combo lines price as ONE item** — `calculateComboExtrasPrice(comboProduct, item, components)`
(`utils/order-pricing.js`, orders domain; client copies `shoofi-app/helpers/combo-pricing.ts`
and its `shoofi-partner` twin) sums, per pick in `item.comboSelections`, the **catalog**
`option.surcharge` (never the `surcharge` the client wrote on the selection) plus
`calculateExtrasPrice` over the **component's** own `extras` definition against
`sel.selectedExtras`, plus any combo-level extras. That sum X takes the place of a plain
product's extras and rounds the same way:
`price = discounted(combo.price) + (d > 0 ? Math.round(X × (1 − d/100)) : X)`. The pricer
loads every `item_id` ∪ every `comboSelections[].productId` in one find. The "you save ₪N"
a customer sees (Σ component card prices − bundle price) is client display only and never
reaches the server. Orders CORE invariant 12 has the issue codes and the amend rule.

> ⚠️ **Recorded risk (confirmed, out of your scope to fix):** creation still trusts the
> client-sent total; a modified client could submit a fake price and it would only be
> *recorded* as drift. Making creation server-authoritative belongs in the order-create path
> (`routes/order.js`), a human-review boundary — NOT menu-agent territory.

## 5. Availability & stock
Three interacting product fields — keep them consistent:
- `isInStore` — availability (manual toggle or auto)
- `quantity` — stock count
- `outOfStockByQuantity` — distinguishes quantity-driven auto-disable from a manual `isInStore:false`
- plus `outOfStoreUntil` (timed reopen) and `isHidden` (visibility)

**Invariant for stock-managed stores** (`store.isStockManagment === true`) —
**human-confirmed, applies to ALL products, no exceptions:**
`quantity <= 0  ⟺  { isInStore:false, outOfStockByQuantity:true }`.
Enforced at: product edit (`product.js`), set-quantity
(`product.js`), enable-stock backfill (`store.js`, dashboard saves only: a partner
write cannot carry `isStockManagment`), and the
order lifecycle via `utils/order-stock.js` (`decrementOrderStock` /
`restoreOrderStock` — idempotent via `stockDecremented`/`stockRestored`; restore
only re-enables products that were `outOfStockByQuantity`, never un-hides manual
disables). Enabling stock management takes the whole catalog out of stock until
real quantities are entered. Details: `docs/stock-management.md`.

**Timed "off until…" — `outOfStoreUntil`** (a manual switch, separate from the stock invariant):
- **Written** by `POST /api/admin/product/update/isInStore` and `…/isInStore/byCategory`
  (`routes/product.js`): `isInStore: true` → `outOfStoreUntil: null`; `isInStore: false` with
  `outOfStoreUntil` in the body → stored as `moment(body.outOfStoreUntil).utcOffset(getUTCOffset()).format()`
  (an offset string, e.g. `2026-11-09T06:59:00+02:00`, not a BSON date); `isInStore: false`
  without one → `null` (off until someone switches it back on).
- **Cleared ONLY by the 07:00 cron** — `restoreTemporaryOutOfStoreProducts`
  (`utils/crons/products-in-store-update.js`, `cron.schedule('0 7 * * *', …, { timezone:
  "Asia/Jerusalem" })`, Redis lock `cron:restore-temporary-out-of-store-products`, started from
  `app.js` only under `NODE_ENV=production` + `ENABLE_CRONS=true`). Per store it finds
  `isInStore: false` products whose `outOfStoreUntil` (date, or a string `$convert`ed to one)
  is `<= now`, `$set: { isInStore: true }` + `$unset: { outOfStoreUntil }`, then emits
  `products_bulk_updated` (partner) and `menu_refresh` (customers).
- **No read-time check anywhere** — not the menu, not `utils/order-stock.js`, not the pricer. A
  product whose time passed at 15:00 stays off until the next 07:00 run; a time set for after
  07:00 waits a full extra day. That is why the partner's "until the morning" sends one minute
  before the next 07:00 Asia/Jerusalem.
- **Who sees it:** `GET /api/menu` projects `outOfStoreUntil` for `shoofi-partner` /
  `shoofi-admin` only (`...(isAdminApp ? { outOfStoreUntil: 1 } : {})` in the products `$lookup`
  `$project`), so the partner stock screen can say when the product comes back. The customer
  menu, `POST /api/menu/refresh` and the menu cache never carry it. The store-analytics
  "unavailable" reasons read it from their own projections.
- *Observed gap, not fixed:* the cron clears only `menuCache.clearStore(appName)`, not the
  `_schoolProject` key (CORE invariant 2), so a school-project menu can show the product off for
  up to the 5-minute TTL after the restore.

**Sold-out extras — `store.outOfStockExtras`** is ONE store-wide list of option `nameAR`s on the
per-store `store` doc (`GET`/`POST` in `routes/store.js`, surfaced as `outOfStockExtras` in the
menu response). There is **no per-product switch**: marking `"حمص"` sold out greys it out in
every product of that store that has an option with that exact `nameAR`, and cannot sell it out
in one product only (§4 for the exact-match rule).

## 6. Caching — the easiest thing to get wrong
`utils/menu-cache.js` = `MenuCache` singleton (Redis or in-memory Map, 5-min TTL,
keys `menu:${storeId}`). Menu cache is **customer-only** — `shoofi-partner` /
`shoofi-admin` bypass it (so hidden products never leak to customers; don't add
caching to admin paths).

**RULE: any write that changes menu output MUST clear BOTH cache keys:**
```js
menuCache.clearStore(appName);
menuCache.clearStore(`${appName}_schoolProject`);   // school-project menus are a separate filtered view
```
Missing this serves a stale menu for up to 5 minutes. Most product write
endpoints also emit a websocket `menu_refresh` (`shoofi-shopping`) /
`product_updated` (`shoofi-partner`) and re-run indexing. The menu copy (§7n) clears both of the
TARGET's keys after a copy, after a failed copy that wrote anything, and after a rollback. Then it
sends `menu_refresh` with `action: "menu_copied"` or `"menu_copy_rolled_back"`.

**A category's hours sit after the cache too** (CORE invariant 39). The cached menu keeps every
category with its `activeHours`; `filterMenuByCategoryHours` (`services/catalog/category-hours.js`)
drops the ones outside their window per customer request, after the cache read and after a fresh
build, in `GET /api/menu` and in `POST /api/menu/refresh`'s response. Partner/admin are never
filtered. The store-category add/update routes and `POST /api/admin/category/update/isHidden` clear
both keys (`clearStoreMenuCaches` in `routes/store.js`; update cleared none before 2026-12-20).

**Combo snapshots and the capability header sit on opposite sides of the cache.**
`resolveComboSnapshots` (`services/menu/combo-snapshots.js`) runs BEFORE `menuCache.set` in
both `GET /api/menu` and `POST /api/menu/refresh`, so a cached menu is always complete — one
`products.find` over every component of every combo, `isHidden` ignored, each snapshot
through `applyProductDiscount`, a deleted component → `product: null` + warning. `stripCombos`
runs AFTER the cache read (`stripCombos(cachedMenu)`) for a customer without
`x-client-features: combo` (§6b), never mutates the cached object, and drops a category /
general-category subcategory that held ONLY combos. The cache is keyed by store (+
`_schoolProject`), never by capability. A component hitting 0 stock disables the component
only: `notifyMenuRefresh` clears both keys, the snapshot carries `isInStore`, the app hides
that option (`docs/stock-management.md`).

*Pre-existing divergence, harmless — do not "fix" it in a combo PR:* the menu's
`categoryDiscountMap` is built from `menuAggregation`, the **filtered** category list (hidden /
school-project matches already applied), while `loadPricedProducts` (`utils/order-pricing.js`)
builds its map from **all** `categories`. A component's snapshot `price` can therefore differ
from what the pricer would derive for the same product, but nothing depends on it: pricing
never reads a component's price — only `option.surcharge` and the component's `extras`.

## 6b. Client capability header — `x-client-features`
`utils/client-features.js`: `HEADER = "x-client-features"`, `parseClientFeatures` (a
comma-separated list, trimmed and lower-cased), `hasClientFeature(req, 'combo')`. The customer
app sends it from the **same JS bundle** that renders the feature — that is the whole reason
it exists: `app-version` is the native binary version and does not move with an OTA
(`eas update`), so it cannot say whether the running JS understands a new menu shape; this
header can. Used ONLY to shape customer responses for old bundles: `GET /api/menu` and
`POST /api/menu/refresh` (`canSeeCombos = isAdminApp || hasClientFeature(req, 'combo')`, decided
per request AFTER the cache read) and `POST /api/menu/search` (`productType: { $ne: 'combo' }`
without it, and `productType` projected). It never gates admin/partner surfaces, never keys
the cache, and needs no CORS change (`cors()` reflects `Access-Control-Request-Headers`).
Adding the next feature: append its token to the list, add its strip, keep the strip after
the cache read.

## 7. Key endpoints (quick reference)
- `GET  /api/menu` — **the** customer menu fetch (assembly + discount + optional general-categories + combo snapshots). **Source of truth.** Combos reach a customer only with `x-client-features: combo` (§6b). `shoofi-partner` / `shoofi-admin` bypass the cache, see hidden products/categories, and alone get `outOfStoreUntil` on each product (§5); `shoofi-admin` alone also gets `previousImg` (§7p). Each category carries `activeHours` when set; a customer does not get a category outside its window (post-cache filter, CORE invariant 39).
- `POST /api/menu/search` — cross-store product/store search (regex on `nameAR/nameHE`, geo via `delivery-company.cities`). Each dish also carries `price` (displayed), `originalPrice`/`discountPercent` (on sale only), `img` (string), `soldByWeight` (true only), `hasRequiredOptions`, `onMenu` — §7o. See `docs/menu-search.md`.
- `GET  /api/menu/mock` — template/mock store menu (dedup vs current store); never offers a combo.
- `POST /api/menu/clear-cache[/:storeId]`, `GET /api/menu/cache-stats`
- **Product route auth** (`services/catalog/product-access.js`, CORE invariant 26). Each route below is tagged with its gate:
  **[admin]** is `PRODUCT_ADMIN`, i.e. `auth.required` + `checkAdminRole(DASHBOARD_ROLES)`, any dashboard role.
  **[admin|own store]** is `PRODUCT_ADMIN_OR_OWN_STORE`: a dashboard role, or a partner token whose `storeUsers.appName` equals `app-name`.
  Without a token the answer is `401`. A customer or driver token gets `403`, and so does a partner on another store or on an **[admin]** route.
- `POST /api/admin/product/insert | update | delete` **[admin|own store]** — product CRUD (partial update). Insert/update run the combo validation chain (`400 COMBO_INVALID`); delete is `409 PRODUCT_REFERENCED_BY_COMBO` when a combo still points at a requested product (CORE invariant 10).
- `POST /api/admin/product/update/{isInStore,quantity,isHidden,isInStore/byCategory,activeTastes}` **[admin|own store]** — availability/stock/visibility
- `POST /api/admin/product/update/order` **[admin|own store]** (the partner's products-order screen); `POST /api/admin/product/{update/order-per-category,bulk-reorder,reset-order/:cat,migrate-orders}` and `GET /api/admin/product/{order/:cat,orders}` **[admin]** — ordering
- `GET  /api/admin/product/extras` **[admin|own store]**, `GET /api/admin/product/:id` **[admin]**, `GET /api/admin/product/import-index` **[admin]**, `POST /api/admin/images/upload` **[admin|own store]** (gated before multer), `POST /api/images` **[admin|own store]** (the image list by `type`)
- `POST /api/product/create-from-mock` (`400 COMBO_NOT_CLONEABLE` for a combo template), `GET /api/product/mock-store/:appName`, `POST /api/product/update-barcode`, all **[admin]**
- **Category and explore route auth** (`services/catalog/category-access.js`, CORE invariant 27). **[admin]** below is `CATALOG_ADMIN`: `auth.required` + `checkAdminRole(DASHBOARD_ROLES)`, any dashboard role, before multer. No token is `401`; a customer, partner or driver token is `403`. **[public]** is called by the customer app before login.
- `/api/store-category/{all, add, update/:id, update-order, :id DELETE}` **[admin]** — regular subcategory CRUD (in `store.js`). `add` and `update/:id` also take `isHidden` and `activeHours` (multipart strings parsed: `"true"`/`"false"`, a JSON window, `"null"` clears), written only when sent; both clear both cache keys (CORE invariant 39).
- `POST /api/admin/category/update/isHidden` **[admin|own store]** (`PRODUCT_ADMIN_OR_OWN_STORE`, in `store.js`) — `{ categoryId, isHidden: <boolean> }`, `$set`s only `isHidden`; 400 non-boolean, 404 `category not found`; both cache keys, `category_updated` to partner tablets, `menu_refresh` (`category_hidden_updated`) to customers; audited `toggle_category_hidden` (CORE invariants 36, 39).
- `/api/category/general/{add, update/:id, :id DELETE, all/by-store}` **[admin]** (`category.js`), `POST /api/category/general/update-order` **[admin]** (`store.js`), `GET /api/category/by-general/:id` **[admin]** — general category CRUD; `GET /api/category/general/all` **[public]** (the central home tiles)
- `/api/shoofiAdmin/category/{GET list, add, GET :id, update/:id, update-order, :id DELETE}` **[admin]** — platform categories (central `shoofi.categories`); `POST /api/shoofiAdmin/category/list` **[public]** (same documents as the GET, the apps' boot read)
- `GET /api/shoofiAdmin/explore/categories-with-stores-v2` and v1 **[public]** — the home, store cards through `toPublicStore` (no `accounting`); `/api/shoofiAdmin/explore/{clear-cache, clear-cache-keys, cache-stats, debug-area}` **[admin]**
- `GET /api/store/get/:appName` **[admin]** — the whole per-store `store` document, payment credentials included (it had no auth). Admin web only; the server reads `db.store` directly instead of calling it.
- `POST /api/store/update` — save the per-store `store` document (`$set` per key). Its own gate, not `CATALOG_ADMIN`: `auth.required` + `storeUpdateGate` — any dashboard role, any key; a partner token for its own `app-name` only, cut to `PARTNER_STORE_FIELDS`; customer/driver 403, no token 401. Answers `200 { message: "Successfully saved" }` either way (§2 `store`, CORE invariant 28).
- `POST /api/store/out-of-stock-extras` **[admin|own store]** (`PRODUCT_ADMIN_OR_OWN_STORE`, no auth before 2026-11-08) — the store-wide sold-out options list (`store{id:1}.outOfStockExtras`, option `nameAR`s, exact match). Body `{ name: "<option nameAR>", outOfStock: true|false }` → `$addToSet` / `$pull` (atomic, `name` stored untrimmed), reply `200 { message, outOfStockExtras: <stored list after the write> }`, `404` when the store DB has no `store{id:1}`. Legacy body `{ outOfStockExtras: [...] }` → `$set` as sent, reply echoes it (installed partner builds; last writer wins between two tablets). `400` for both forms in one body, a non-array list, a missing/blank `name` or a non-boolean `outOfStock`. Both forms clear both menu cache keys and send `menu_refresh` (`action: extras_stock_updated`) to customers and `extras_stock_updated` to the store's partner admins. `GET /api/store/out-of-stock-extras` stays public (the same list the menu response carries).
- Public store lists through `toPublicStore` (no `accounting`/`hyp`/`credentials`/`fraudConfig`): explore v1/v2, `POST /api/shoofiAdmin/available-stores` (store + each `deliveryCompanies[].company`), `POST /api/menu/search`, `POST /api/twin-order/eligible-stores`, `POST /api/for-you/suggest` cards.
- `GET /api/admin/categories/:page?` — **no auth** still (delivery-web `get-categories.ts` sends no token). The legacy expressCart `GET /category/:cat/:pageNum?` is removed (2026-10-30).
- `POST /api/admin/menu-import-issues` — record one import run's issues (whole run, one call)
- `GET  /api/admin/menu-import-issues?status=open|resolved|all[&runId=]` — the store's worklist
- `POST /api/admin/menu-import-issues/:id` — edit `reason` / tick `resolved` (writes only the keys it receives)
- `DELETE /api/admin/menu-import-issues/:id`
- `GET  /api/admin/catalog-lint/summary` — open lint rows per store by severity (`{ totals, stores[] }`), admin token
- `POST /api/admin/catalog-lint/run` — `{ appName }` for one store, else every store; admin token; returns the run stats
- Menu spellcheck (`routes/admin/menu-spellcheck.js`; `auth.required` + `checkAdminRole(["master","admin","manager"])`, POSTs in the audit route map): `GET /api/admin/menu-spellcheck/issues?status=open|accepted|dismissed|resolved|stale&appName=&lang=ar|he` → `{ issues (≤2000), truncated, counts, lastRun }`; `POST /api/admin/menu-spellcheck/run [{ appName }]` → `202 { started, runId }` / `409 locked` / `503 no-api-key`; `POST /api/admin/menu-spellcheck/accept { ids, fixes? }` → `{ accepted, stale, failed, outOfStockKept, rows[] }`; `POST /api/admin/menu-spellcheck/dismiss { ids }` → `{ dismissed }` (§7e)
- `GET  /api/getTranslations` → `{ arTranslations, heTranslations }`. It reads the central DB through a header literally named `shoofi` that no client sends, so it is always `shoofi` (§9).
- `POST /api/translations/{update,add,delete}` — the admin Translations panel (`shoofi-delivery-web` `src/views/admin/translations/TranslationsList.tsx`, body `{ key, ar, he }`, sends `app-name: 'shoofi'`). Every write answers with the whole re-read map. Each write with an admin token is in the admin audit log (`services/audit/admin-audit-routes.js`, actions `add_translation` / `update_translation` / `delete_translation`, category `settings`, resource id = `key`) since shoofi-server `fix/audit-coupon-translation-routes`.
  - **These pick the DB from the `app-name` header** (default `shoofi`), not the `shoofi` header the read uses.
  - **No auth** on any of the four routes, and they are not in the admin audit route map.
  - `update` is `updateOne({ key }, { $set: { ar, he, updatedAt } })` with no upsert: a missing key is a silent no-op, and only one row of a duplicated key changes.
  - `add` is `insertOne({ ...req.body, createdAt, updatedAt })` with no existence check.
  - `delete` is `deleteOne({ key })`.
  - Code must not call them (CORE invariant 24); use `writeOwnedTranslation`.
- `POST /api/global-search` — central store name search
- `GET  /api/shoofiAdmin/store/all-stores[?search=][&isNew=true][&withDeals=true]` — the registry, every row with `isNew`. With `withDeals=true` (2026-12-11): only the stores with a deal that may be marketed — `isActive` and not ended, running or starting later (`services/promotions/promotion-service.js hasPromotableDeal`); the marketing «מבצע» picker's store list. With `isNew=true`: only the stores inside their "new" window now (`business_visible !== false`, not `isMockStore`), newest `launchDate` first, each with `newUntil` (CORE invariant 25). Admin token with any dashboard role, like the rest of `/api/shoofiAdmin/store/*` except `store/z-cr` (shoofi-server `utils/admin-token-routes.js`, 2026-10-29; they had no auth before).
- `store.isNew` (boolean) rides on every store-list response: explore v1/v2 (`storesMap`), `POST /api/shoofiAdmin/available-stores`, `POST /api/menu/search` (CORE invariant 25).
- `POST /api/for-you/suggest` — `{ mode?, text?, location:{lat,lng}, history?, lang?, cart?: { appName, productIds }, onboarded?, conversationId?, surface?, seen?: string[] }` → `{ replyCode, replyParams, cards[{ id: "<appName>:<productId>", appName, store, product:{ _id, nameAR, nameHE, img, price, originalPrice?, discountPercent?, hasRequiredOptions }, dishType, reason:{ code, params }, confidence }], personalized, suggestionId }` (`routes/for-you.js`, `auth.optional`; `suggestionId` on every reply, CORE invariant 21). Modes `opener` (default), `usual`, `new`, `surprise`, `popular`, and the chat-ordering `drink`, `sweet`, `cross_sell` (§7f); reason codes `usual`, `ordered_before`, `liked_type`, `you_like`, `popular`, `match`. Only a customer `app-type` (`shoofi-shopping` or none) personalises; without a customer, a visitor's taste profile is read by the `device-id` header (CORE invariant 18). `cart` goes through `sanitizeCart` (a string `appName` ≤ 100 chars, ≤ 50 `productIds`); `onboarded` counts only when `=== true`. With options in the message («… مع حمص وسلطة», `option-request.js`): the reply carries `optionRequest: { wanted, without }` and each card `optionMatch: { matched, ambiguous, missing, outOfStock, deselect, noteWithout }` (option refs `{ extraId, optionId, index, nameAR, nameHE, price, group }`), cards with fewer unmet words first; «شو الإضافات؟ / מה התוספות» answers `replyCode: "extras_question"` (cards of the dish it names, or none). `store` (an appName, else ignored) limits the reply to that OPEN store, and with one store in play text mode drops the 2-per-store cap (CORE invariant 19). `focusStore` / `otherThan` (appNames, same sanitising): the chat's store, used only when the text points back at it («في عندهم…؟», `store-focus.js` `resolveStoreScope`), and "look in other stores" (that store left out, its name not searched); a reply about one store carries `storeScope: { appName, name_ar, name_he }`, and nothing there is `replyCode: "store_no_match"`, `replyParams: { stores, dish, closed? }`, no cards (CORE invariant 14). The served line has `focusStore` (bool) and `otherThan`. `forPerson` — an id from the profile's `people` (`[A-Za-z0-9_-]{1,40}`, else ignored, never a 400) — answers for that person: their `avoid` replaces the customer's, the customer's taste is not used, their tagged dishes first (`personMode`, reason `for_person` `{ name, count }`), then popular; `replyCode` `for_person` / `for_person_new` (none of theirs open). An id not on the profile → the customer's own reply; the served log carries `forPerson` (CORE invariant 18). `seen` — the card `id`s this chat already showed, newest first — goes through `sanitizeSeen` (strings ≤ 120 chars, deduplicated, the newest 40; anything else ignored, never a 400): `popular`, `surprise`, `new`, `drink`, `sweet`, `cross_sell` then answer from the dishes not shown yet (the same mode on the unseen candidates) and are topped up with the normal reply's other cards only when fewer than 2 unseen cards survive `applyLiveMenu` + `dropAtServe`; `usual`, the opener and typed text ignore it (CORE invariant 23). Any failure is `200 { replyCode: "unavailable", cards: [] }`. Text mode may answer `craving_unavailable` with `replyParams.craving` (CORE invariant 13). When nothing matches as typed, text mode tries the consonant skeleton (`sounds-alike.js`, a misheard dish name) and answers `text_results` with `replyParams.soundsLike: { name_ar, name_he }`, the name it understood (CORE invariant 14). Reads `shoofi.suggestProductIndex` (§2), never the menu cache. Since shoofi-server `fix/for-you-chat-real-prompts` + `feat/for-you-chat-freestyle` (open, 2026-12-15; CORE invariant 37, §7q): also `filters?` (the newest reply's `understood.filters`, through `sanitizeFilters`) and `refine?: true` (no text: a chip was removed); the reply may add `understood`, `bundle`, `grocery`, `reorder`; new reply codes `help_topic`, `budget_results`, `budget_none`, `group_bundle`, `group_none`, `grocery_list`, `grocery_none`, `grocery_ask`, `reorder_last`, `reorder_none`, `more_none`; `replyParams.unverifiable` on a «بدون ملح / سكر» that no name can tell.
- `GET  /api/ai-helper/cuisines?lat=&lng=` — `{ cuisines: [{ key, label_ar, label_he, img, storeCount }] }` (`routes/ai-helper.js` → `ai-helper-service.js` `getCuisines`, `auth.optional`): the onboarding's cuisine tiles (§7f). `400` without a valid location; any other failure `200 { cuisines: [] }`. The other AI-helper routes — `GET`/`PUT /api/ai-helper/profile`, `POST /api/ai-helper/merge`, `GET /api/ai-helper/facts` — are the profile's side (`docs/ai-helper.md`; ownership and merge: customers domain).
- Extras catalog admin (`routes/admin/extras-catalog.js`; every route `auth.required` + `checkAdminRole(["master","admin","manager"])`; writes audited; no admin screen calls them yet):
  `GET /api/admin/extras-catalog/queue[?status=review|pending|auto|resolved]` (most stores first, + counts),
  `POST /api/admin/extras-catalog/queue/resolve { name, action: assign|create|not_ingredient, key?, modifier?, kind?, entry? }`
  (404 `NOT_FOUND`/`UNKNOWN_KEY`, 400 `BAD_*`/`UNKNOWN_PARENT`, 409 `KEY_EXISTS`; schedules a 30-s debounced publish),
  `GET /api/admin/extras-catalog/entries`, `GET /api/admin/extras-catalog/coverage`,
  `POST /api/admin/extras-catalog/entries/:key/icon` (multipart `icon`, PNG ≤ 512KB; 409 `ICON_ALREADY_SET` / `ICON_EXISTS`),
  `POST /api/admin/extras-catalog/run { dryRun?, appName? }` (202 `{ runId }`, 409 locked; ignores the flag),
  `POST /api/admin/extras-catalog/publish { dryRun? }` (`{ published, reason: unchanged|shrunk|dry_run }`).
- Dish taxonomy / labels admin (`routes/admin/dish-taxonomy.js`; every route `auth.required` + `checkAdminRole(["master","admin","manager"])`):
  `GET /api/admin/dish-taxonomy` (seeds on first use), `POST /api/admin/dish-taxonomy/:key/approve` (→ active; its proposing labels get the type + `fromApprovedProposal`, `applied` at confidence ≥ 0.5 else `review`; admin labels untouched), `POST /api/admin/dish-taxonomy/:key/reject` (proposed only), `PATCH /api/admin/dish-taxonomy/:key`, `GET /api/admin/product-labels/review[?appName=]`, `POST /api/admin/product-labels/resolve { appName, productId, dishType }` (→ `status: "admin"`; `dishType` active or null), `GET /api/admin/product-labels/runs`, `POST /api/admin/product-labels/run [{ maxProducts, stores[] }]` — `startProductLabelsJob` (same `cron:product-labels` lock and locked index rebuild as the cron) answers as soon as it knows: `202 { started: true }` (running in the background), `409` a run already holds the lock, `503` no `ANTHROPIC_API_KEY`.
- `GET /api/kopa/products/stats?from=&to=` and `GET /api/kopa/extras/stats?from=&to=`. These are
  read-only product and extras sales by exact business day, for the Kopa back-office
  (`routes/kopa/products.js`). The gate is `KOPA_REPORTS`: no token is `401`; a customer, another
  store's staff or staff without `reports` is `403`. Bad dates are `400`. Shapes and rules: §7j.
- Kopa phase 2, `KOPA_OWNER`: `POST /api/kopa/categories`, `PATCH /api/kopa/categories/:id`,
  `POST /api/kopa/categories/reorder`, `GET|POST /api/kopa/promotions`, `PATCH /api/kopa/promotions/:id`,
  `POST /api/kopa/promotions/:id/active` (§7k).
- Kopa phase 7a, `KOPA_OWNER` + `sameStoreAsGate`: `POST /api/kopa/products/{insert,update,is-in-store,
  is-hidden,delete}`, the admin product write handlers mounted again (§7k).
- Kopa phase 3: `GET /api/kopa/meta`, `GET /api/kopa/kitchens` (`KOPA_TILL`);
  `PUT /api/kopa/meta/items/:productId`, `PUT /api/kopa/meta/categories/:categoryId`,
  `POST /api/kopa/kitchens`, `PATCH|DELETE /api/kopa/kitchens/:id` (`KOPA_OWNER`) (§7l).
- `POST /api/admin/menu/copy` and `POST /api/admin/menu/copy/:runId/rollback`: `auth.required` +
  `checkAdminRole(PRICE_EDIT_ROLES)`, i.e. every dashboard role except `accountant` (master passes),
  with no partner path. This is NOT `PRODUCT_ADMIN`. Both are in the admin audit map. They copy one
  store's whole menu into another, and undo it (§7n).

## 7b. Nightly catalog lint — the cron and the app event contract
`utils/crons/catalog-lint-cron.js` — `30 4 * * *` Asia/Jerusalem, registered in `app.js` inside
the `shouldRunCrons` block (`NODE_ENV=production && ENABLE_CRONS=true`), under the Redis lock
`cron:catalog-lint` (60-min TTL). `services/catalog/catalog-lint.js lintAllStores(app.db)`:
one `apps-logs` aggregate for the BLOCKED rule, then per store `lintStore` → every product
through `lintProduct` (+ `store.outOfStockExtras`) → `syncLintRows` (upsert on the dedupe key,
auto-resolve what no longer reproduces). **Reports only — never writes a product.** If the
`apps-logs` aggregate fails, the catalog rules still run and existing BLOCKED rows are left
open rather than resolved on no evidence. One store failing is logged and the run continues.
`POST /api/admin/catalog-lint/run` is the same code path on demand (§7).

**The app event contract** (customer app `trackEvent("add_to_cart_blocked", {...})`):
`POST /api/app-logs/insert` stores the body verbatim as
`{ event_type, app_type, created: Date, userId, user_visit_id, properties }`, so the cron reads
`properties.storeDBName`, `properties.productId`, `properties.extraId`, `properties.productName`,
`properties.extraName`; a customer is `userId`, falling back to `user_visit_id` (device) when
logged out. Rename a property in the app and the BLOCKED rule silently finds nothing.

## 7c. "For you" index build — the cron and the dry run
`utils/crons/suggest-index-cron.js` — `SCHEDULE = "20 */3 * * *"` Asia/Jerusalem, registered in
`app.js` with the other crons (`NODE_ENV=production && ENABLE_CRONS=true`), Redis lock
`cron:suggest-index` (45-min TTL), plus a one-shot ~2 min after boot when the collection is
empty. `node bin/build-suggest-index.js <envfile> [--customers=N]` is a read-only dry run that
prints coverage (stores, products, % with a dish type, stores with popularity evidence);
`--write` rebuilds for real. One store failing is logged and the run continues; its old rows
survive. Design, evidence rules and flags: `docs/for-you.md` (shoofi-server).

**The customer-taste cache** (`services/ordering-intelligence/taste.js`, CORE invariant 11).
`getCustomerTaste` (90 days, newest 30 completed orders) is cached 10 min (`CACHE_TTL_MS`):
- **Redis first** when `REDIS_URL || REDIS_HOST` and not `E2E_SANDBOX` — `GET`/`SET … PX 600000`/`DEL`
  on `fy:taste:v<CACHE_VERSION>:<customerId>` (`redisKeyOf`), through `utils/redis-lock`
  `getRedisClient()` (one connection, shared with the locks and `chat-limits.js`). Each command
  races `REDIS_TIMEOUT_MS` (150). A hit returns with no DB read; a miss (or an unreadable value —
  `deserializeTaste` returns `null` for another version, bad JSON or a non-taste) recomputes and
  re-writes in the background.
- **Memory fallback** — the old capped per-process `Map` (`CACHE_MAX` 2000, oldest evicted): used
  when Redis is not configured, or for a call where Redis errored / timed out; any Redis failure
  (read, write or delete) also skips Redis for the next 30 s (`REDIS_BACKOFF_MS`). Every compute
  writes memory, so an outage starts warm. Logs: `[for-you] taste cache <read|write|delete>
  failed, using memory` at warn, error message only.
- **Shape:** `serializeTaste` turns `products`, `stores`, `dishTypes` and each dish type's `stores`
  into entry arrays (order kept) plus `v: CACHE_VERSION`; `deserializeTaste` rebuilds the Maps.
  Consumers (`suggest.js`, `facts.js`, `ai-chat.js` `tasteSummary`, `ai-helper-service.js`,
  `bin/build-suggest-index.js`) cannot tell a cached taste from a fresh one. Change the shape →
  bump `CACHE_VERSION` (it is in the key AND the payload).
- **Not cached:** no customer id (`EMPTY_TASTE`), the dry run's `opts.dishTypes`.
- **`invalidateCustomerTaste(customerId)`** deletes the Redis key and this instance's memory entry,
  never throws. Nothing calls it yet (wiring it to order completion would be an orders-domain
  change); other instances' memory copies only answer while their Redis is failing.

## 7d. Weekly dish labelling — the cron and the script
`utils/crons/product-labels-cron.js` — `SCHEDULE = "10 4 * * 0"` (Sunday 04:10 Asia/Jerusalem),
registered in `app.js` with the other crons (`ENABLE_CRONS`), Redis lock `cron:product-labels`
(4-h TTL). `startProductLabelsJob(appDb, opts)` → `{ started: true, done }` or
`{ started: false, reason: "no-api-key" | "locked" }`; `runProductLabelsJob` (the cron) waits on
it. A started job runs `runProductLabeling`, then `runSuggestIndex` from
`suggest-index-cron.js` — the index rebuild takes the `cron:suggest-index` lock like the 3-hourly
build. Metered API only (`services/ai/complete.js` `backend: "api"`, `effort: "low"` →
`output_config.effort`; `complete` returns `usage` token counts, absent on the bridge).
`node bin/label-products.js <envfile> [--dry-run] [--max=N] [--store=appName ...] [--force]
[--index] [--reapply] [--review]` — **writes labels and proposed dish types by default**; only `--dry-run` is
read-only (it counts what would be sent and does not even seed `dishTaxonomy`). `--reapply` calls no
model and needs no key: `reapplyStatusRules` re-decides the status of every `applied`/`review`
label from its stored fields with the current `decideStatus` (admin labels untouched), after
first promoting labels whose `proposedType.key` is now an active type (returns
`promotedToApprovedType`), then refreshes proposals; it writes. `--review` (`opts.reviewOnly`)
relabels only products whose label is `status: "review"` — it calls the model and costs tokens. `--force` relabels unchanged
products (a full pass; admin rows with an unchanged hash are still skipped — CORE invariant 12).
The script does **not** rebuild the "For you" index by default — the next server build (3-hourly,
under `cron:suggest-index`) picks the labels up. `--index` opts in to a `buildSuggestIndex` run
from the script, OUTSIDE that lock (off-server the Redis lock falls back to in-memory, so it
could not protect a script anyway): use it only when no server can be building at the same time,
since two concurrent builds delete each other's fresh rows. Tests: `test/integration/product-labels.js`.

## 7e. Monthly menu spellcheck — the cron, the cache and the accept write
`utils/crons/menu-spellcheck-cron.js` — `SCHEDULE = "15 3 1 * *"` (1st of the month, 03:15
Asia/Jerusalem), registered in `app.js` with the other crons; Redis lock `cron:menu-spellcheck`
(3-h TTL). `startMenuSpellcheckJob(appDb, opts)` → `{ started: true, runId, done }` or
`{ started: false, reason: "no-api-key" | "locked" }` (the admin route answers 202 with `runId`);
`runMenuSpellcheck` (the cron) waits on `done`.
`runSpellcheck` walks every `shoofi.stores` entry (mock templates included — their names are copied
by `create-from-mock`), `collectNames` per product (product, `extras[i]` with a non-empty `id`, its
`options[j]`, `combo.sections[k]` with a non-empty `id` — kind `comboSection`, section id in
`extraId`) and `collectCategoryNames` per store category (kind `category`, `productId: ""`,
slot keyed on the category id; rows carry `categoryName` and the store's `hasGeneralCategories`
for the admin edit link). Both languages; skipped: empty, < 2 letters of the field's script,
descriptions, central general categories, `areaOptions`. Unique `lang|text` keys are looked up in
`shoofi.menuSpellChecks` (`PROMPT_VERSION` — bump it when a prompt changes meaning); the rest go
to Haiku in batches of 80, 3 in parallel, `temperature: 0`, label `menu-spellcheck` (aiUsage).
Reply parsing (`parseReply`) takes the first parseable JSON array and drops no-op and implausible
fixes; `checkBatch` splits a cut-off/unreadable batch; `verifyFlagged` re-asks about the flagged
pairs only. Rows: `shoofi.menuSpellIssues`, unique `slotKey = appName|productId|kind|extraId|optionIndex|field`,
`status: open | accepted | dismissed | resolved | stale`, carrying `rawText` (the stored value, for
the compare-and-set), `suggestion`, `reason` (Hebrew), display names and `categoryId` for the admin
deep link `/admin/product/:appName/:categoryId/:productId`. Runs: `shoofi.menuSpellRuns`
(progress written after every store). Dismiss and accept both cache the decided text as correct.
Measured 2026-10-03 on 6 prod stores (~1.6k unique names): 19 calls, ≈ $0.03. Tests:
`test/integration/menu-spellcheck.js`.

## 7f. AI helper — what the taste profile does to suggestions, the cart modes, quick add, cuisines
Design: `docs/ai-helper.md` (shoofi-server). The invariants are CORE 18–19; this is the detail.
**Order inside `suggestForCustomer`:** open stores → customer taste and `loadProfile` in parallel →
ONE index `find` (`candidateQuery`; non-text modes add `{ dishType: { $in: stated.cuisines } }`
and `modeClauses(mode, cart, appNames)`) → `filterByAvoid` → Claude on
`applyProfile(docs, taste, profile)` (`aiChatTurn`, typed text, when switched on) or
`rankSuggestions` (which runs `applyProfile` itself) → `applyLiveMenu`; the rules path then goes
through `replyAfterAvoid`. Both paths get the whole profile — Claude's shortlist ranks its text
matches with `_bias`, `cardForDoc` sees `taste.rejected`, `tasteSummary` the stated cuisines.

**`avoid`** (`avoid.js`; `sanitizeAvoid` keeps only `AVOID_KEYS`, in canonical order;
`conflictsWithAvoid` / `filterByAvoid` are pure). A candidate is dropped when:

| key | rule (on the index row) | guaranteed |
|---|---|---|
| `vegetarian` | `vegetarian !== true` — only a TRUSTED label sets it, so unlabelled (`null`) is dropped | yes |
| `no_seafood` | `protein` null (unlabelled — no proof), fish or seafood; dish type `sushi` / `fish` or any key matching `fish\|seafood\|shrimp\|sushi\|salmon\|tuna`; a `SEAFOOD_WORDS` word in the name | yes |
| `vegan` | the `vegetarian` rule, or protein cheese / egg, or dish type pizza / dessert, or a `DAIRY_WORDS` word | best effort |
| `lactose_free` | protein cheese, dish type pizza, or a `DAIRY_WORDS` word | best effort |
| `gluten_free` | dish type in `GLUTEN_TYPES` (burger, shawarma, tortilla, pizza, falafel, schnitzel, pasta, sandwich, breakfast) or a `GLUTEN_WORDS` word | best effort |
| `nut_allergy` | a `NUT_WORDS` word | best effort |

Name words (`hasWord`) match at a word START on the row's `nameNorm`, also with one glued prefix
removed (Arabic وال / بال / لل / ال / و / ب / ل, Hebrew ו / ה / ב / ל / מ / ש / כ), so "דג" finds
"דגים" and "فستق" finds "بالفستق"; multi-word entries ("פירות ים") match as a phrase. There is no
allergen or dairy field on a product, a label or the Haat import. The app (`stores/ai-helper/index.ts`
`GUARANTEED_AVOID`) stars the four best-effort chips and, once one is picked, shows
`ai_helper_avoid_best_effort` ("we try, but can't guarantee — ask the store about allergies"),
decided 2026-10-16. Promoting a key = label fields `vegan` / `containsDairy` / `containsGluten` /
`containsNuts`, a forced full relabel (≈ $11, CORE invariant 12), the index build and
`suggest-service.js` `PROJECTION` carrying them (the filter sees only projected index fields), and
the key added to BOTH `GUARANTEED_AVOID` lists.

**`avoid_no_match`** — `replyAfterAvoid(ranked, cardCount, foundCount, keptCount)`: when `avoid`
removed candidates (`kept < found`) and the rules path ends with no card, the reply becomes
`replyCode: "avoid_no_match"` (app copy `for_you_reply_avoid_no_match`) instead of an opener over an
empty row; a `store_closed` reply is kept. The Claude path returns before it.

**Weighting** — `applyProfile(docs, taste, profile)` sets `_bias = profileBias(doc, stated,
medianPriceOf)` on every candidate (1 = neutral, factors multiply):

| stated | factor |
|---|---|
| `cuisines` contains the row's dish type | ×1.4 |
| `spice: 0`, row `spicy === true` | ×0.3 |
| `spice: 2` / `3`, row `spicy === true` | ×1.3 / ×1.45 (`1 + 0.15 × spice`) |
| `budget: 1` | price ≤ the median of its dish type among the candidates ×1.15; > 1.3× the median ×0.8 |
| `budget: 3` | ≥ the median ×1.15; < 0.7× the median ×0.85 |

`spice: 1`, `budget: 2` and `budget: null` (not chosen — the app saves a budget only once it is
tapped, CORE invariant 18) are neutral; medians are per dish type (untyped rows share one bucket)
over the candidates' index `price`. `weighted(d) = qty30d × (_bias ?? 1)` replaces raw `qty30d` in
`bestOfType`, `popularDocs`, `addFill`, `addStatedCuisines` and the cart modes; text mode multiplies
its rank by `_bias`. `hasPopularEvidence` still reads raw `qty30d` — a bias never turns a product
into "popular". `stated.mealTimes` is stored but no rule reads it.

**`you_like` cards** (`addStatedCuisines`, from the opener — and so the `surprise` pool): per stated
cuisine, the best-weighted row of that type with `qty30d > 0` not already shown, skipping a type a
card already covers and any key that is not an active type (`dishTypeLabel` null);
`reason: { code: "you_like", params: { dishType } }`, `confidence: 0`. A customer with < 3 orders gets
up to 2 (after their one personal card) and, with 0 orders and at least one, `replyCode:
"opener_stated"`; an experienced customer gets 1, after the liked types. `onboarded: true` in the
body makes the opener answer `opener_onboarded` (the app fills `{{name}}` with `ai_helper_name`).

**Rejected facts** (`rejectedFacts(profile.confirmed)`) — the keys are `facts.js`'s:
`usual:<appName>`, `liked_type:<dishType>`, `meal_time:<meal>`, `likes_spicy`. Only `false` on the
first two changes anything: `personalReason` answers `ordered_before` instead of `usual` at that
store (the product is still offered), and `likedTypesToOffer` skips the type. A `true` answer
boosts nothing. The Claude path gets the same: `suggest-service.js` runs `applyProfile` before
`aiChatTurn`, so `cardForDoc` sees `taste.rejected`, and `ai-chat.js` `tasteSummary` drops
rejected types from "Likes" and adds the stated cuisines ("Told us they like").

**Without a profile** `applyProfile` returns docs and taste untouched (no `_bias`, `stated` or
`rejected`), so every existing mode ranks and answers exactly as before — test "profile ranking:
with no profile the reply is exactly as before".

**Cart modes** (`cart: { appName, productIds }`; `fromCartStoreFirst` never offers a product of
the cart's store that is in `productIds`; reason = the personal one, else `popular` with evidence,
else `match`):

| mode | index clause (`modeClauses`) | pick (`suggest.js`) | stores | replyCode |
|---|---|---|---|---|
| `drink` | `course: "drink"` or `dishType: "drink"` | `isDrink` | the cart's store first (no cap), then other open stores ≤ 2 each | `drink_ideas` / `drink_unavailable` |
| `sweet` | `sweet: true`, `course: "dessert"` or `dishType: "dessert"` | `isSweet`: `sweet === true`, or `sweet` unknown + dish type dessert, or course dessert | same | `sweet_ideas` / `sweet_unavailable` |
| `cross_sell` | only when the cart's store is open: that store's `course` drink / side / sauce or `dishType` drink / side | `isAddOn` | the cart's store ONLY; nothing when it is not open | `cross_sell`, also when empty |

`course` is a Claude-label attribute (`null` without a trusted label), so sauces exist only as
labels; the `{ appName: 1, course: 1 }` index serves these clauses. The app
(`isChatOrderingEnabled`, `components/for-you/context-chips.ts` `chipsFor`): with items in the cart
the chips are "complete the order" · a drink · something sweet · surprise, and `drink` / `sweet`
are sent with the cart's store and product ids (`cartForServer` in `ForYouScreen.tsx`).
`cross_sell` is asked by the quick add (below), once per store per chat, right after a dish goes
in — with `dropIfEmpty`, so an empty reply shows nothing — and its cards render as compact
`CrossSellPill`s (`isCrossSell` in `ForYouScreen.tsx`). "Complete the order" and the cart dock's order
button (`CartDock.tsx`, reads `cartStore`) open the normal `cart` screen (the dock's body asks which
line to change, `onEditLines`, CORE invariant 19); with an empty cart and an active
order the chips are "where is my order?" and "order again" (`usual`). The chat places no order.

**`hasRequiredOptions`** (`utils/extras-required.js`), set by `applyLiveMenu` on every card of both
paths: `true` when `soldByWeight === true` or any extra that is not `isGroupHeader` has `type`
`single` or `weight`. `required` is never read (§4) and a single with a `defaultOptionId` still
counts — "the product sheet has a choice to show", a superset of the app's add-to-cart block
(`validateWith`, which a defaulted single never trips). A row with no `extras` array answers
`false` unless it is `soldByWeight`. The app reads it as a HINT only: `true` opens the options
sheet at once (loading) while the menu loads; the decision is made on the full menu product.

**Quick add** (app only, no server change; `isChatOrderingEnabled`; built 2026-10-17) — the "+" on a
card (a stepper once the dish is in the cart; "−" removes the dish's last line at zero) or on a
cross-sell pill, through `hooks/useChatAddToCart.ts` `quickAdd`:
- **The card tap** opens the same sheet (`quickAdd(card, { show: true })`: the dish, its description
   and choices; never a straight add). Flag `isChatOrderingEnabled` off: the card still opens the store.
- **Which sheet** (`chatSheetMode`, `helpers/chat-cart-line.ts`). The SHEET looks the same for both
   (since shoofi-app PR #209, 2026-12-15, owner: "like the store product page"): the menu's
   `ExtrasSection` radio / checkbox rows and the shared `Counter` pill; the chat's own chips are gone,
   options carry `testID="extras-option-<id>"`. The mode still decides what the chat may do around the
   sheet (a straight add, the lines flow): `chips` — every extra a `single` / `multi`; `menu` — `soldByWeight`, a `weight` extra or a legacy `categoryId: "weight"` one,
   `pizza-topping`, `counter`, a group header with `freeCount > 0` (free toppings — the pricer applies
   them to `pizza-topping` only, §4): `ChatProductSheet` renders the menu's `ExtrasSection`
   (controlled; `onChange` through `setExtraSelection` = `extrasStore.setSelection`'s rule) under a
   `StoreContext` whose `menuStore` is `Object.create(menuStore, { outOfStockExtras: <the dish's
   store's list> })`, and a weight stepper (`getWeightExtra`, step/min/max, `roundWeight`,
   `formatWeight`) replaces the quantity; never a straight add. `store` — a combo or an unknown type.
- **Say why and offer the store — never open it by itself** (`fallback`; logged as
   `for_you_quick_add_fallback` with the reason) for a `store` dish, twin orders or a twin cart, a
   school cart, a failed load, an age-checked store not yet approved (`isCheckAge`) and extras that
   are not an array: lines `open_store_page` / `_twin` / `_school` / `_age` / `_failed` with the chip
   «افتح المحل» (`open_store:<cardId>` → `openStoreAtProduct`, logged `for_you_open_store`).
- **Load** the dish's store and menu with the fetch-only calls —
   `storeDataStore.getStoreDataFromServer(appName)` and `menuStore.getMenuFromServer(appName,
   false)` (`app-name: <the dish's store>`, `isSchoolProject=false`; cached 2 min per store in the
   hook). Never `getMenu` (it overwrites `menuStore.categories` / `generalCategories` /
   `outOfStockExtras` — the BROWSED store's), `getStoreData` or `setStoreDBName`. The product is
   found in `menu.menu[].products`, the full category list `GET /api/menu` returns for every store,
   tile-grid ones included. It is the customer menu (cached, hidden products already excluded).
- **Unavailable** — not found, `isInStore !== true`, `maxQuantity < 1` (stock cap only when
   `isStockManagment`), or a mandatory single with no option left (`mandatoryChoicesAvailable`;
   out-of-stock options matched by `nameAR` against the menu's `outOfStockExtras`, as the menu
   does) — and the chat says `add_unavailable` (an app-side message, not a server reply).
- **Build the line the menu would build** (`helpers/chat-cart-line.ts`): `prepareProduct` (deep
   copy, `ensureOptionIds`, `basePrice` / `baseOriginalPrice` from the menu's already-discounted
   price), `defaultSelections` (`resolveExtraDefaults`), `selectionsValid` (`validateWith` plus the
   `maxCount ?? max` cap the menu's checkbox enforces), and `priceLine` — the formula of
   `screens/meal/index2.tsx` and of the server's `utils/order-pricing.js`:
   `price = basePrice + (d > 0 ? Math.round(extras × (1 − d/100)) : extras)`,
   `originalPrice = baseOriginal + extras`, extras from `extrasStore.calculateExtrasPrice`. The menu
   screen was deliberately not refactored to share it, so the three must change together.
- **Straight in only when nothing is chosen for the customer**: no defaults and valid with no
   selection. Otherwise `ChatProductSheet.tsx` opens with the defaults pre-selected (a priced
   default is shown, never added silently); the rows follow the menu's own rules (single replaces,
   multi toggles within its cap, an out-of-stock option cannot be picked). Closing it — an add, a dismiss, a fallback — only HIDES it
   (`hideSheet`); its content is cleared on the modal's `onModalHide` (`clearSheet`). Clearing both
   at once flashed an empty sheet (spinner, no photo, "₪0") for the length of the slide-out.
- **An order from one message** (`startFromReply`, `helpers/chat-order.ts`; CORE invariant 19): the
   chat's own lines `order_which_store` / `order_which_product` / `order_which_option` /
   `order_which_group` (chips, answered chips echoed as the customer's bubble, a new question
   scrolls into view), then `order_added` (+ `order_undo` / `order_edit`), `order_missing`,
   `order_out_of_stock`, `order_over_cap`, `order_note`, `order_complete_choice` (sheet),
   `order_open_store` (fallback). The "+" on a card with `optionMatch` runs the same flow for that card
   (`requestFromMatch`); every add says `order_added` / `order_added_plain` with `order_undo` /
   `order_edit` keyed by that message (`addedLines`); `order_edit` opens the line
   (`editLine` → sheet `edit: { index, line }`, `initialQty`, button «حفظ» `for_you_save`) and
   `saveEdit` replaces it in place → `order_edited`; gone → `order_edit_gone`. The cart dock body →
   `cart_edit_which` with `cart_line:<i>` chips. `applyOptionMatch` starts from the defaults minus out-of-stock
   ones, unselects `deselect`, adds `matched` (`addOption`: a `single` replaces, a `multi` adds
   within `maxCount ?? max`), applies an `ambiguous` word when the menu leaves one, else asks.
   «شو الإضافات؟» → `extras_list` from the loaded menu product (`extrasListText`: one line per
   group, prices when set, out-of-stock marked) with «اطلبها» (the normal "+").
- **The chat's store** (`forYouStore.focusStore`, CORE invariant 14): set from a reply's
   `storeScope`, from a TYPED reply whose cards all share one store, from `chooseStore` (the order
   flow's pick) and `afterAdd`; cleared by a new chat's first turn (`ask`, like `forPerson`). `ForYouScreen` `askText` sends it as
   `focusStore` (else the cart's store, when the cart has items). A `store_no_match` line gets the
   chips `store_others` («دوّر بمحلات ثانية» → the same text with `otherThan`) and `store_stay`
   («لا، خليني هون» → `store_stay`); copy `store_no_match` / `_any` (no dish words) / `_closed`.
   Store names are trimmed in the line (prod names carry trailing spaces).
- **Commit**: `cartStore.addProductToCartForStore(line, storeData)` stamps an empty cart with the
   dish's store, never the browsed one (orders domain). A cart of another store is never mixed or
   silently emptied — the chat asks (`store_conflict`: empty the cart and add / keep the cart).

**Arabic copy rule (app):** no punctuation straight after a final «ك» in `helpers/for-you-copy.ts` /
`helpers/ai-helper-copy.ts`. MiddleEast (Nomad Type, the app's only typeface) draws that glyph with
about 0.23 em of empty space on its left, so the mark looks detached («طلبك :»); measured with
CoreText 2026-10-19. `__tests__/helpers/arabic-punctuation-copy.test.ts` guards it until the font
itself is fixed (a licensed font — its designer's change, not ours).

Reported verified on the simulator, 2026-10-17 (`docs/ai-helper.md`): the order placed after a chat
add carried the chosen extras and the server's shadow pricing showed drift 0. Tests:
`__tests__/helpers/chat-cart-line.test.ts`, `__tests__/hooks/use-chat-add-to-cart.test.tsx`.

**Cuisines** — `getCuisines(appDb, lat, lng)` → `rankCuisines(types, rows, typeImages)`: the
ACTIVE `meal` dish types (`loadActiveDishTypes`) that occur in the given index rows, ranked by
distinct stores then summed `qty30d`, at most `MAX_CUISINES` (9), each
`{ key, label_ar, label_he, img, storeCount }`. The rows widen until a tier yields at least
`MIN_CUISINES` (4) types: (1) ALL the area's stores, open + closed (`getAreaStores`; closed = not
open now: closed, busy or coming soon) — there is no open-only tier: the onboarding builds a
standing taste profile, so the hour it is answered must not hide a cuisine; only the chat's cards
are limited to open stores — (2) the whole catalog — one
`aggregate` over `suggestProductIndex` (`$match` meal types, `$sort` by `qty30d` descending,
`$group` per dish type × store with that store's best seller's `img` and summed `qty30d`),
returned whatever its size. So `storeCount` can
count closed or far stores. Image: the type's `img` from `shoofi.dishTaxonomy` (active, non-empty
string — no code writes it, §2), else the `img` of the best-selling row of that type in the tier
used; a type with no image is left out. Central index only — no store DB, no menu cache; the
whole-catalog tier is a deliberate platform-wide read that returns only type labels, image paths and
counts. The app enables "next" on an empty list (`OnboardingSteps.tsx`) and asks for 2 picks
otherwise.

**Flags** — `isAiHelperEnabled`, `isAiHelperForAll` (off = Shoofi employees only),
`isAiHelperOnboardingEnabled`, `isChatOrderingEnabled` on the central platform config document,
public through `SHOOFI_CONFIG_PUBLIC_FIELDS` (`routes/store.js`), toggled under Settings → Shoofi
(delivery-web `ShoofiSettings.tsx`). All default off; no server endpoint reads them. Tests:
`test/integration/ai-helper.js`. The chat-minimize pair comes right after them (§7g).

## 7g. The minimized chat — a floating bubble (app only; CORE invariant 20)
**Flags** `isChatMinimizeEnabled` + `isChatMinimizeForAll` (off = Shoofi employees only), gate
`isChatMinimizeOn` in `components/for-you/bubble-math.ts`; in `SHOOFI_CONFIG_PUBLIC_FIELDS` after the
four AI-helper flags (`test/integration/config-home-layout-flags.js` asserts all six are served),
switches under Settings → Shoofi (`ShoofiSettings.tsx`), default off. No server change otherwise.

**State** (`stores/for-you`, session-only, nothing persisted): `chatUi { mode: "full" | "minimized"
| "closed", bubble: { side, y } | null, unread, peek }`, plus `draft`, `scrollOffset`, `closedToast`.
A bot turn that lands while minimized adds to `unread` and sets `peek` (a 4 s peek from the bubble);
`openFull()` clears both. `reset()` clears the conversation only (messages, busy, draft, scroll).

**Lifecycle** (`ForYouScreen.tsx`). Flag OFF: `reset()` on mount and on unmount, as before. Flag
ON: a chat with messages is RESTORED on open (`restoring`, unless it comes from the onboarding) —
a home chip still asks its mode after what is there — and leaving it closes the window
(`close()`) unless it was minimized; coming back into focus from a store makes it full again.

**Full screen** (every customer, not only the flag): `for-you` is in `hideHHeaderScreens`
(`components/layout/header/header.tsx`), so no app header (address / coins) is drawn above the chat;
its own header sits right under the status bar.

**Minimize** — the header's ONE chevron (`for-you-minimize`, `components/for-you/ChatHeader.tsx`: at
the PHYSICAL left end; on the right the 36 px persona, the name `ai_helper_name` and the subtitle
`for_you_header_sub`, no divider; laid out `direction: "ltr"` so Arabic and Hebrew match; no grab
handle, no ×; flag off: today's back arrow and title), a header swipe down (released past 120 px or at over 600 px/s), back
or the edge swipe, or a card tap with `isChatOrderingEnabled` off (it opens the store; with the flag the
chat minimizes instead of closing — with ordering on, a card tap stays in the chat). Back and the edge swipe minimize a USED chat — a turn of the customer's own
(`forYouStore.customerTurns`) or items in the cart — and just close an unused one (`leaveAction`).
They arrive through a `beforeRemove` listener that acts only on the customer's own back
(`isUserBack`: `GO_BACK` / `POP`) — a reset after an order, a replace or a navigate always goes
through. The stack's swipe-back is off app-wide (`gestureEnabled: false`) and has no
gesture-handler root above the navigator, so on iOS the chat draws its own edge swipe: a 14 pt
strip on the PHYSICAL right edge (RTL's back edge), below the header, past 30 % of the width or a
fling. The chat leaves with no stack animation after drawing its own transition into the bubble.

**The "C · Genie" transition** (Sari, 2026-10-19 — replaces PROMPT.md §6 "Shrink" / "Expand"):
keyframes in `components/for-you/genie.ts` (pure, `__tests__/components/genie.test.ts`). One value
`m`, 0 = full screen, 1 = in the bubble: `m` 0 → 0.45 → 1 is scaleX 1 → 0.5 → 64/W, scaleY
1 → 0.92 → 64/H, radius 44 → 90 → 800 clamped to half the box (square at rest), opacity
1 → 1 → 0.2 — it narrows first, then drops in. 520 ms (`GENIE_MS`), `Easing.bezier(0.6, 0, 0.3, 1)`,
UI thread only, the whole chat in one `Animated.View` (absolute fill, clipped), scaled about the
bubble's centre by translation (`genieTranslate`). The open is the same curve backwards. The header
drag drives only the narrowing (`m = clamp(dy / (H · 0.55), 0, 0.45)`) and, released, finishes in
`520 · (1 − m)` ms or springs back. Closing, NO part of the chat stays on screen (Sari): the close
fades it fully out by `m` 0.9 (`GENIE_HANDOFF`; the open keeps the 0.2) and hands over there — the
chat hidden on the UI thread, then the store goes minimized and the screen pops — instead of
waiting out the curve's slow last ~160 ms. The bubble then LANDS (`landingFrame`, in
`ChatBubbleOverlay`): drops from 90 pt above, squash 1.22 × 0.78 at 55 %, stretch 0.9 × 1.12 at
75 %, 620 ms ease-out, a light haptic at 340 ms; "رجّع" still pops it back the old way. While it
moves the chat is a still picture: no scrolling, the persona's and the typing dots' loops paused
(`still` / `paused`), the root rasterized only then. Reduce Motion: a 200 ms crossfade, no drop
or bounce. `GENIE_UNIFORM` (one scale on both axes, Android only) is OFF — the low-end Android
50 fps check that would decide it has not been run (`.maestro/genie/README.md`).
During the bubble transitions (the `restore` expand route, and from the moment a minimize starts) the
chat's card is see-through — `CHAT_SEE_THROUGH_OPTIONS` (`components/for-you/chat-layout.ts`:
`transparentModal`, transparent card, no dim, the screen underneath kept attached and NOT
parallax-shifted) — or it flashes white. The frame the genie scales about is measured on an
UNTRANSFORMED wrapper (`measureInWindow` on the animated root returns the transformed rect), and
measured again ON THE TAP: the mount's measure can land mid-push, with `x` off by up to a screen
width, and the chat then aimed at the mirror of the bubble's spot (recorded; the pre-genie shrink
had the same bug).
With the flag, `chatBottomSpacing` (`components/for-you/chat-layout.ts`) sets the bottom: the input
8 pt above the safe area, chips → input 8, dock → chips 8, no divider above the chips. With the
flag the CHAT owns its bottom inset: `AppContainer` drops its bottom edge for `for-you`
(`chatOwnsInset`) and the chat pads `inset + 8` itself (`parentAppliesInset: false`). An inset
applied there resized home — drawn under the see-through chat — by ~34 pt while the chat was up,
so home's floating footer rose on open and dropped on close (Sari, 2026-10-19). Flag off: the
parent still applies it, today's values.

**The bubble** (`ChatBubbleOverlay.tsx`, mounted once in `components/layout/app-container/index.tsx`
with the focused leaf route name): 64 px, drags 1:1, snaps to a side (fling projected 0.18 s),
clamped under the safe area and above the tab pills on `TAB_BAR_ROUTES`, remembers its spot, shows
the cart count, laid out `direction: "ltr"` so positions stay physical under forced RTL. Hidden
(`overlayVisible`) while the keyboard is open and on `BUBBLE_HIDDEN_ROUTES` — the chat, checkout,
pick-time, credit cards, order-submitted, login, verify-code, insert-customer-name, the onboarding
and the admin's product preview.

**Expand** (tap): `openFull()`, then `StackActions.popTo("for-you", { restore: true })` when a chat
is still in the root stack (e.g. under the store a card opened), else
`navigate("for-you", { mode: "opener", restore: true })`; `MainStackNavigator` gives `for-you`
`animation: "none"` plus `CHAT_SEE_THROUGH_OPTIONS` when `params.restore`, and the chat genies out of
the bubble (520 ms) once its frame is measured — hidden until then — with scroll offset and draft
restored. The bubble is gone from the tap's first frame (`openFull()` unmounts it).

**Close** — drop the bubble on the × (60 px target, 80 px magnet, haptic): `close()` changes
`chatUi` only, a chat left under a store's menu is removed from the stack (so back does not land in
it), and the `for_you_closed_toast` toast offers "رجّع" for 3.5 s (`undoClose()` → minimized again).
**The cart is never touched**: the bubble reads `getProductsCount` and calls no cart mutator.
`AiHelperFab` stays hidden while the chat is open (`chatUi.mode` "full" — the genie lands on its
spot, which must be empty), while the bubble is out or the toast is up, then springs back.
Tests: `__tests__/components/bubble-math.test.ts`, `__tests__/stores/for-you-chat-ui.test.ts`;
`__tests__/components/genie.test.ts`; Maestro `.maestro/chat-minimize/`, `.maestro/genie/`.

## 7h. For you quality — the funnel, the health numbers, the nightly reviewer (CORE invariant 22)
Server `services/for-you-quality/` (`events.js`, `funnel.js`, `health.js`, `reviewer.js`,
`targets.js`), `routes/admin/for-you-quality.js`, `utils/crons/for-you-review-cron.js`; tests
`test/integration/for-you-quality.js`; full write-up `docs/for-you-quality.md`. Admin screen
**איכות For you** (delivery-web `views/admin/for-you-quality/`, `master|admin`).

**What the app sends.** `/api/for-you/suggest` takes `conversationId` (`[A-Za-z0-9_-]{6,64}`, born
with a chat's first turn — `ask()` on an empty chat, which is how every chat starts and what
`reset()` and logout leave behind; `reset()` itself is pinned in §7g and unchanged) and `surface`
(`home` | `chat`); both land in the `forYouServed` row with the reply time, Claude's shortlist
names, and per card its name, store, `spicy` and `sweet`. An app without them still works: its
home loads are then reviewed as conversations, grouped by owner with a 30-minute gap.

**Central collections** (all `shoofi`):
- `forYouEvents` — the app events the funnel reads, copied by `app-logs/insert` (customer
  app only; 90-day TTL on `created`; no `userId`). Copied: `button_clicked` / `impression`
  whose id starts `for_you_` or `ai_helper_`; `page_viewed` `for_you`, `ai_helper_onboarding`,
  and `ProductAddToCart` with `source: "for_you_chat"`; every `cart_checkout_pressed`,
  `cart_checkout_blocked`, `checkout_validation_failed`, `order_submit_error`,
  `order_submit_success`, `checkout_left`.
- `forYouReviews` — one per conversation per Israel day: masked turns and cards, outcome
  (tapped / added / ordered via `suggestionId` and `for_you_suggestion_ids`), `checks`,
  `severity`, `priority` (queue order: critical 0, judged bad 1, partial 2, flagged unjudged 3,
  flagged judged good 4, rest 5), `judge`, `status` (open · agreed · disagreed · fixed · dismissed
  · in_tests), `human`; `owner: { kind, hash }`. 90-day TTL on `createdAt`.
- `forYouReviewRuns` — one per run: counts, cost, `budgetHit`, `judgeSkipped`, `alreadyJudged`.
- `forYouGoldenCases` — "add to tests": masked turns, dish names, avoid keys, the person's note as
  the expectation; no customer id, no TTL. Nothing runs them automatically yet.

**The funnel** — one phone (`user_visit_id`) per Israel day: seen → opened → chat_opened →
engaged → picked → ordered (`order_submit_success.for_you_lines > 0`), each with its conversion,
target and the reasons of the ones who stopped; plus the home shortcut, personalization
(offered / started / finished / skipped / quit, where they quit, median time) and chat cart →
order. **Health** — from `forYouServed` + `aiUsage`: path mix, fallback reasons, empty /
unavailable / fallback rates, p50/p95 by path, avoid conflicts replayed on the stored labels,
spend for `for-you-chat` and `for-you-review`.

**The reviewer** — `30 5 * * *` Asia/Jerusalem under `ENABLE_CRONS` (lock `cron:for-you-review`),
or `POST /api/admin/for-you-quality/review/run { day? }` (202, or 409 when locked — always 409
without Redis). Checks: `avoid_conflict` and `ignored_negation` (critical); `error_reply`,
`empty_reply`, `slow` (rules 3 s / Claude 6 s), `ai_timeout|ai_api_error|ai_parse|ai_filtered`,
`rephrased_no_pick`, `no_engagement` (warn). The judge reads critical → typed → flagged → a sample,
at most `forYouReviewMaxPerDay` (300), until today's `for-you-review` spend reaches
`forYouReviewDailyBudgetUsd` ($3; ≈ $0.006 per conversation on Sonnet 5). It answers `{ verdict,
score, issues[code], explanation, fix{type} }` in Hebrew; unknown codes are dropped.

**The testing team's flag** — employees only, under each chat reply: «مش مزبوط؟» → reason chips
(`dishes` · `wording` · `missing` · `slow` · `other`) + a note ≤ 500 → `button_clicked`
`for_you_feedback` `{ suggestionId, conversationId, replyCode, cards, reasons, note }`. The event copy
calls `reviewer.recordFeedback`, which writes the conversation's review now (`flags[{ turn,
suggestionId, at, reasons, note }]`, `flagged: true`, `priority: -1`) if the audit row's owner is an
employee (skips: `no_reply`, `unknown_reply`, `visitor`, `home_box`, `not_employee`). The queue API
takes `flagged=1` and returns `flaggedOpen`.

**Admin API** (`auth.required` + `checkAdminRole(["master","admin"])`): `GET
/api/admin/for-you-quality/funnel?from=&to=`, `GET …/health?from=&to=` (Israel days, ≤ 31),
`GET …/reviews?day=&severity=&status=&verdict=&limit=&skip=` (+ `bySeverity`, `byVerdict`,
`calibration`, `lastRun`), `GET …/reviews/:id`, `POST …/reviews/:id/decision { action, verdict?,
note? }`, `POST …/review/run`.

## 7i. Extras icons — the save hook, the nightly sync and map.json (CORE invariant 29)
Full detail: shoofi-server `docs/extras-icons.md`.
- **Slots read** (`collectExtraNames`, `utils/extras-icons/match.js`): every option of a non-header
  extra, and the extra's own name when it has no options (a counter). Group headers are skipped. The
  same slots the app draws icons on.
- **Save hook** (`noteProductExtrasInBackground`, `services/catalog/extras-catalog.js`): one aliases
  `find({_id:{$in}})`, one queue upsert per unknown name (`$setOnInsert` status, `$addToSet` stores).
  Not awaited by the route; any error is logged and swallowed.
- **Nightly** (`runExtrasIconsSync`, `services/catalog/extras-icons-sync.js`; cron
  `utils/crons/extras-icons-sync-cron.js`, `SCHEDULE = "45 4 * * *"`, lock `cron:extras-icons-sync`
  1 h, gated by `readSyncFlags` → `isExtrasIconsSyncEnabled` / `extrasIconsSyncDryRun` on
  `shoofi.store {id:1}`): scan every non-`isMockStore` store → queue unknown → `ruleMatch` → Haiku
  (`MODELS.fast`, `backend: "api"`, `temperature: 0`, no `effort`, 40 names a call, 2 parallel,
  `maxTokens` 6000, halve on cut-off/unreadable, `MAX_CLASSIFY` 600 a run, label `extras-icons`) →
  `classify.decide` → `rebuildAndPublish`. Unanswered names retry; after `MAX_ATTEMPTS` (3) they go to
  `review`. No API key: scan, rules and publish still run (`classifySkipped: "no-api-key"`).
- **map.json** (`buildMap`, `utils/extras-icons/map.js`): `{ v: 1, generatedAt, n: { key: file | "file|w" } }`,
  keys sorted, own `iconFile` else `parent` chain (≤ 4). `putMap` writes only
  `extras-icons/v1/map.json` (`max-age=3600`); `putIcon` HEADs first and never overwrites
  (`immutable`). Checked 2026-10-30: the seed reproduces all 3,191 names it shares with the live
  map, except `xl`. The size "XL" (90 options) now wins over the energy drink "xl" (5 options).
- Tests: `test/integration/extras-icons.js` (app parity, rule, seed vote, map, publish guard, decide,
  sync/dry run, save hook never blocks, admin auth).

## 7j. Kopa product and extras statistics (CORE invariant 32)
These are for Kopa, the store's till back-office web app (repo `shoofi-kopa`). It calls like the
partner app: a partner token, `app-type: shoofi-partner`, the store in `app-name`. Code:
`routes/kopa/products.js` (thin) and `services/kopa/products.js`; tests:
`test/integration/kopa/products.js`. **Read-only.** No writes and no menu cache.
- **Gate:** `...KOPA_REPORTS` (`services/kopa/access.js`) = `auth.required` +
  `requireStoreMembership()` + `requireStoreRole("reports", "all")`. No token → `401`. A customer token,
  another store's staff, or staff with neither `reports` nor `all` → `403`. A legacy `isAdmin` doc with no `roles`
  array passes (utils/store-membership.js). The store is `req.storeMembership.appName` →
  `getOrInitializeDb`. Without it the handler answers `403` (fail closed).
- **Dates:** `?from=YYYY-MM-DD&to=YYYY-MM-DD` are the store's business days, inclusive, both
  required and strict. `from <= to`, at most 366 days; otherwise `400 { message }`. The order window
  is `storeReportBounds(from, to, db.store.findOne({}))`
  (`services/compensations/report-window.js`). That is the store report's and the partner sales
  screen's window: openHours-snapped, with the transition-month rule. `created` is an offset string,
  compared `$gte start, $lte end`. The response echoes `window: { start, end }`.
- **A sale** is `aggregateSoldItems`' (CORE invariant 32): completed statuses, school-project
  excluded, `qty`/`price` through the same `$convert` (bad qty → 1, bad price → 0). Revenue is
  `price × qty`, where `price` is the final unit price with extras and the category discount in it.
- **Splits:** `byPayment: { CASH, CREDITCARD, OTHER }` and `byReceiptMethod: { DELIVERY, TAKEAWAY,
  DRIVEIN, TABLE, OTHER }`, every key always present. Apple Pay and Google Pay are stored as
  `CREDITCARD`. A missing or unknown value goes to `OTHER`, so the splits always add up. Receipt
  values pass through `receiptMethodOf` (trimmed, upper-cased). Sums run in integer agorot, so
  every split adds up to its total to the agora. Per-item revenue can differ from
  `aggregateSoldItems`' single `round2` by at most one agora per payment × receipt cell.
- **`GET /api/kopa/products/stats`** → `data: { appName, from, to, window, products[], categories[],
  totals }`.
  - Each product is `{ itemId, nameAR, nameHE, inCatalog, categoryIds, categoryId, quantity,
    revenue, byPayment, byReceiptMethod }`.
  - The `$group` key is item × `payment_method` × `receipt_method`, folded by `String(item_id)`, so
    an ObjectId and a string id join.
  - Products load with `toObjectIds` and are keyed by `String(_id)` (the string-vs-ObjectId trap,
    store-analytics product-performance header).
  - The current names win. A sold id with no product (hard-deleted) is `inCatalog: false` and keeps
    its revenue and its order-line name. Lines with no `item_id` are one `__unidentified__` row.
  - **Category rollup:** one category per product, its first on the menu. Among its
    `supportedCategoryIds` that exist (string vs `String(_id)`), visible ones beat hidden ones, then
    `compareGeneralCategories` decides: lowest numeric `order`, missing `order` last, then the
    string `_id`. All memberships stay in `categoryIds`; `categoryId` is the one chosen.
  - `categories[]` is `{ categoryId, nameAR, nameHE, isHidden, productCount, quantity, revenue,
    byPayment, byReceiptMethod }`. It lists every visible non-school category, zeros included, plus
    any other category a product landed in. A `categoryId: null` bucket appears for deleted,
    orphaned or unidentified products. The category totals equal `totals`.
  - `totals` is `{ products, quantity, revenue, byPayment, byReceiptMethod }`.
- **`GET /api/kopa/extras/stats`** → `data: { appName, from, to, window, options[], unresolved,
  totals }`.
  - The same order match, streamed with a narrow projection. Only lines with a non-empty selection
    are kept.
  - The products of those lines and of their `comboSelections[].productId` load in ONE
    `find({_id:{$in: toObjectIds}})`, projected `{ extras: 1 }`. Selections resolve against the
    product's **current** `extras` (no history is stored).
  - Uses are multiplied by the line qty. Revenue is the option's catalogue `price` × uses: the list
    price today, before any category discount, so it is an estimate of what the extras earned.
  - Rules by type:
    - `single`: an option id. The legacy `["id"]` shape is read too.
    - `multi`: an array of ids. A lone scalar is read as one id.
    - `counter`: a number. Uses are the value, and the revenue is `extra.price × value`.
    - `weight`: a number. One use, plus `amount` (Σ value × qty) and `unit`. Revenue is 0, because
      the weight is how much of the product was bought; its money is in the product stats.
    - `pizza-topping` `{ [toppingId]: { areaId, isFree } }`: one use per topping, plus
      `byArea: { full, half1, half2, other }`. It is priced like `pizzaToppingPrice` (an area priced
      0 falls through to the topping price, §4).
  - **Free toppings:** the group's `freeCount` allowance is decided by the current server rule (flagged
    first, at most N per group, §4). A free topping counts in `uses` and in `freeUses` with no
    revenue. Orders from before shoofi-server #479 may have given up to 2N free; those are counted
    by today's rule, which overstates their topping revenue slightly (the 2026-11-07 estimate: ₪6 over 3 orders, a lower bound).
  - **Combos:** each `comboSelections[]` entry resolves against the COMPONENT product's extras, and
    combo-level extras against the combo itself.
  - **Merge key** `type|group|option`, each part trimmed. The group is the extra's `nameAR`, else
    `nameHE`, else its group header's name (most members of a headed group have an empty name),
    else the id. The option is `nameAR`, else `nameHE`, else the id. This is the Kopa menu page's
    `deriveExtras` key, plus the header fallback.
  - Each option row is `{ key, type, groupAR, groupHE, nameAR, nameHE, uses, revenue, byPayment,
    byReceiptMethod, freeUses, productCount, outOfStock, byArea?, amount?, unit? }`.
  - `outOfStock` is the current state, not history: `"all" | "some" | "none"`, by the exact,
    untrimmed `nameAR` against `store.outOfStockExtras`, as the app greys options. `"some"` means
    variants merged by the trimmed key differ by a space and only some are sold out. It is `null` for
    counter and weight.
  - **Unresolved, never dropped:** `unresolved: { lines, uses, byReason: { productDeleted,
    extraRemoved, optionRemoved, unreadable } }`. `unreadable` covers a value whose shape its type
    cannot hold, an unknown type, or a header id. Each unresolved id counts once × qty; a bare value
    counts once. An empty value (`null`, `""`, `[]`, `{}`, `0`) is no selection at all.
  - `totals` is `{ lines, freeUses, uses, revenue, byPayment, byReceiptMethod }`, over resolved
    options only.

## 7k. Kopa phase 2 — category writes; phase 7a — product writes (CORE invariant 33)
Code: `routes/kopa/menu-write.js` (thin), `services/kopa/menu-write.js`; tests
`test/integration/kopa/menu-write.js`. Every route is `...KOPA_OWNER` (`services/kopa/access.js`:
`auth.required` + `requireStoreMembership()` + `requireStoreRole("all")`); the store is
`req.storeMembership.appName` → `getOrInitializeDb`. Responses `{ message: "ok", data }`.
- **`POST /api/kopa/categories`** — JSON `{ nameAR, nameHE, order?, img? }` or multipart with ONE
  image file in `img`. Writes the admin `POST /api/store-category/add` document, same keys in the
  same order: `{ nameAR, nameHE, order, img, supportedGeneralCategoryIds: [], discountPercent: 0,
  createdAt, isSchoolProject: false, isCampaign: false }` (the test runs the admin route on the same
  fake DB and compares). Names trimmed, 1–200 chars. `order` omitted → last `order` + 1 (the admin
  defaults to 0). Any other field (a flag, `isHidden`, `discountPercent`) → `400`. → `data` = the doc
  with `_id`. Note: `supportedGeneralCategoryIds: []` means no general-category tile, so in a
  `hasGeneralCategories` store the new category needs the admin to place it.
- **`PATCH /api/kopa/categories/:id`** — any of `nameAR`, `nameHE`, `img`, `isHidden` (JSON booleans or
  multipart `"true"`/`"false"`); `$set` of exactly the fields sent + `updatedAt`. Anything else
  (`discountPercent`, `isCampaign`, `isSchoolProject`, `order`, `supportedGeneralCategoryIds`, …) →
  `400`, nothing written. An id not in THIS store's `categories` → `404` (a 24-hex id is an ObjectId,
  another short string is matched as is, a 24-char non-hex id is a 404, never the admin `getId`
  throw). → `data` = the category after the write. This is the safe alternative to the admin update
  route (Known status: it zeroes the discount and clears no cache), which is left as it is.
- **`POST /api/kopa/categories/reorder`** — `{ ids: [categoryId, …] }` (1–500, no repeats). Every id
  must be this store's (`404 { data: { missing } }`, nothing written); then `order` = position via
  one `bulkWrite`, the admin update-order shape. Categories not listed keep their `order`, so send
  the full list. → `data: { ids, updated }`.
- **Images.** JSON `img` is `[]` or `[{ uri }]` with `uri` under `<appName>/` (no `..`, ≤ 5). A file in
  multipart `img` (1 file, `image/*`, ≤ 10 MB) is uploaded with `routes/product.js` `uploadFile(files,
  req, "<appName>/store-categories")`, the admin's exact call (key `<appName>/<appName>/store-categories/…`).
  Text is validated before the upload, so a refused request uploads nothing. File + JSON `img` → `400`.
- **Side effects:** every write clears BOTH menu cache keys; create and update also run
  `syncCampaignCategoryForStore` as the admin add/update do (a no-op in practice: Kopa never sets a
  campaign trigger). Both swallowed and logged. No websocket event (the admin category routes send none).
- **Promotions** (the store's own deals, CORE invariant 18). `routes/promotion.js` exports its own
  `sanitizePromotion` and `validatePromotion` (= its private `validate`) for this; Kopa requires them
  and never builds a promotion itself. Never copy them: a field the admin form gains must reach Kopa
  through the same function.
  - `GET /api/kopa/promotions` → `data: { promotions, types }`: the admin list (`find({})`, newest
    `createdAt` first) plus `ALL_PROMOTION_TYPES`.
  - `POST /api/kopa/promotions` — the admin form body. Doc = `sanitizePromotion(body)` + `createdAt`,
    `updatedAt`, `createdBy` (= `req.auth.id`, the partner token's storeUsers id), the admin create's
    keys in the same order (the test runs `POST /api/admin/promotions` on the same fake DB and compares).
    `validatePromotion` errors → `400 { message, errors }` with the admin's messages. → `data` = doc + `_id`.
    For an active deal those include the texts-vs-fields check (`utils/promotion-title-check.js`,
    orders CORE invariant 13): a title saying "מעל 165₪" over a ₪20 minimum is refused.
  - `PATCH /api/kopa/promotions/:id` — any form fields; the doc is `sanitizePromotion({ ...stored,
    ...body })` + `updatedAt`, `updatedBy`, `$set` over the stored doc (top-level overlay: `config` and
    `scope` replace as whole objects). With the full form it writes exactly what
    `POST /api/admin/promotions/:id` writes (tested); with some fields, only those change, because
    re-sanitising a stored doc is idempotent. Empty or non-object body → `400`.
  - `POST /api/kopa/promotions/:id/active` — `{ isActive: <JSON boolean> }` (anything else `400`); the
    same re-sanitise with only `isActive` changed, as the admin's "post the doc back" update does.
    Switching OFF is never refused over the deal's wording; switching ON a deal whose texts
    contradict its fields is (`400`, the same lines).
  - Ids go through the admin's `getPromotionById` on the proven store's DB: another store's id or a
    malformed one → `404`, nothing written.
  - Side effects equal the admin's: both cache keys, then `syncCampaignCategoryForStore`, swallowed.
    No promotion delete from Kopa (switch it off instead). Scope ids are not checked against the
    store's products/categories, as in the admin.
- **The partner app writes deals too** (`/api/partner/promotions*`, since 2026-12-21, orders CORE
  invariant 13): list (with `status` running/scheduled/paused/ended and `used`), create, `preview`,
  full edit, `:id/active`, DELETE. Same sanitize/validate and side effects as above; only the wizard's
  fields are read from the body (image/color/receiptMethods keep stored values); texts written from
  the fields. Tests `test/integration/partner-promotions.js`.
- **Products: Kopa phase 7a mounts the admin handlers themselves** (`routes/kopa/products-write.js`;
  tests `test/integration/kopa/products-write.js`). Why: the admin routes are
  `PRODUCT_ADMIN_OR_OWN_STORE`, which starts with `auth.required` (partner/admin JWT only), so a Kopa
  session (`Authorization: Kopa <token>`) never passes them, and `routes/auth.js` must not learn Kopa
  tokens. `routes/product.js` names and exports the five handlers as `module.exports.handlers =
  { insert, update, isInStore, isHidden, delete }` plus `productImageUpload` (= `upload.array("img")`
  on the same multer instance); the admin routes register the same chain as before (their inline
  `upload.array("img")` is kept, so the invariant-26 asserts still match).

  | Kopa route | Same handler as |
  |---|---|
  | `POST /api/kopa/products/insert` (multipart) | `POST /api/admin/product/insert` |
  | `POST /api/kopa/products/update` (multipart) | `POST /api/admin/product/update` |
  | `POST /api/kopa/products/is-in-store` | `POST /api/admin/product/update/isInStore` |
  | `POST /api/kopa/products/is-hidden` | `POST /api/admin/product/update/isHidden` |
  | `POST /api/kopa/products/delete` | `POST /api/admin/product/delete` |

  - **Chain:** `...KOPA_OWNER`, then `sameStoreAsGate`, then (insert/update) `productImageUpload`, then
    the handler. The upload runs after the gate, as on the admin routes.
  - **The store is the `app-name` header**, because the shared handlers read it (they read nothing
    else the admin gate sets: `req.adminUser` / `req.productCaller` are unused). `sameStoreAsGate`
    answers 403 unless `req.storeMembership.appName === app-name` AND `req.storeMembership.me.appName`
    (the staff doc the role was read from) is that store. The second check matters:
    `requireStoreRole` reads the roles of the token's OWN storeUsers doc while membership is by
    phone, so with `KOPA_OWNER` alone an owner of store X who is only a cashier of store Y passes
    with X's partner Token and `app-name: Y` (pinned by a test; this gap remains in every other
    `KOPA_*` route used with a partner Token). Kopa sessions are always bound to the store's own
    doc, so the check never refuses one.
  - **Who:** an `all` staff member of the store, by Kopa session or a partner Token minted on that
    store's doc. No token `401`; customer, cashier, another store's owner `403`. Admin dashboard
    tokens are not accepted (no storeUsers doc).
  - **Same result, tested:** the admin route and the Kopa route, called by the same owner on the same
    fake DB with the same body, write the same document (same keys, same order), clear the same
    cache keys (both), push the same websocket messages and answer the same body.
  - Not mounted for Kopa: `update/order`, `update/quantity`, `update/isInStore/byCategory`,
    `update/activeTastes`, `images/upload`. Those stay partner-Token only.
  - The admin routes themselves stay as they were: no role, so a cashier's partner Token can still
    write products through `/api/admin/product/*`.
  - Bodies (the same for both mounts; `/api/kopa/products/<x>` takes exactly what the admin route takes):
  - `POST /api/admin/product/insert`, **multipart** (every value a string): `nameAR`, `nameHE`,
    `supportedCategoryIds` (JSON array of category id strings, required non-empty), `price` (JSON
    number string), `descriptionAR/HE`, `notInStoreDescriptionAR/HE`, `isInStore` (`"false"` → false,
    anything else true), `quantity`, `extras` (JSON string), `others` (JSON string), `soldByWeight`,
    `hasDiscount` + `discountQuantity`/`discountPrice`, `barcodeId` (3–100, else generated), `barcode`,
    `productType`/`combo` (JSON) for a combo; image: ONE file in `img`, or `img` as a JSON string of
    `[{ uri }]`, or `imageUrl` (downloaded server-side). → `200 { message, productId, lintIssues? }`;
    `400` `CATALOG_INVALID` / `COMBO_INVALID` / "At least one category is required".
  - `POST /api/admin/product/update`, **multipart**: `productId` + only the fields to change (omit =
    keep, invariant 8; a blank price must be omitted, never sent as 0). Image: a file in `img` or
    `imageUrl`; update does NOT read a JSON `img`. → `200 { message: "Successfully saved", product,
    lintIssues? }`; `400 "Failed to update product"` when the id is unknown. JSON bodies break here:
    `extras`/`supportedCategoryIds`/`price` go through `JSON.parse`, so they must be strings.
    An `imageUrl` that fails saves NOTHING from that request (no partial update — names and price
    in the same body are dropped too) and answers instead of hanging (a stalled download gives up after
    30 s of socket silence per hop): download failed (HTTP error, timeout,
    refused, HTML instead of an image) → `422 { code: "IMAGE_DOWNLOAD_FAILED", message: "Image
    download failed: <reason>", imageUrl }`; Spaces upload failed → `502 { code:
    "IMAGE_UPLOAD_FAILED", … }`. Any other throw → `500 { code: "PRODUCT_UPDATE_FAILED" }` (the
    handler is wrapped; before server PR fix/product-update-image-error an image failure was
    re-thrown out of the async handler, the request never answered and the Excel import hung on
    that row). A failed reindex after a good save still answers `200`. The insert route is
    different: a failed `imageUrl` there still saves the product with `img: []` and answers `200`.
  - **Who downloads an import's images** (admin Excel import, `shoofi-delivery-web`
    `views/admin/stores/ImportCategoriesProducts.tsx` + `utils/import-image-download.ts`, branch
    `feat/import-browser-image-download`, stacked on `feat/import-warnings`): for every
    non-Spaces `Image URL` — insert, "update existing" and "עדכן תמונות למוצרים קיימים" — the
    admin's **browser** fetches the image first (`mode: "cors"`, no cookies, no referrer, 20 s,
    `image/*` only, max 10 MB) and sends it as the `img` file; only when the browser cannot read it
    (no CORS, network/HTTP error, not an image, too large) does it send `imageUrl` for the server
    to download, as before. Why: the prod server's IP gets `HTTP 403` from Wix
    (`static.wixstatic.com`, 2026-11-21) while Wix answers browsers with
    `access-control-allow-origin: *`. Haat's `im.haat.delivery` (Azure blob behind Cloudflare) has
    **no CORS rule**, so Haat rows still go through the server. Shoofi-Spaces URLs are unchanged
    (`img` as JSON `[{ uri }]`). No third-party CORS proxy is used (the screen's old
    `downloadImageViaProxy` is dead code). A fallback that the server then refuses names both
    reasons in the run summary and the saved `menu-import-issues` row; the "created without image"
    read-back runs only for rows the server downloaded. While a run is going the screen asks before
    the admin leaves (`beforeunload` + a confirm on in-admin links, `hooks/useLeaveGuard.ts`).
  - `POST /api/admin/product/update/isInStore`, JSON `{ productId, isInStore: <boolean>,
    outOfStoreUntil? }` (ISO; only with `false`; `true` clears it). The raw value is `$set`, so send a
    real boolean.
  - `POST /api/admin/product/update/isHidden`, JSON `{ productId, isHidden: <boolean> }` (raw `$set`; a
    string `"true"` would not hide, the menu matches `$ne: true`).
  - `POST /api/admin/product/update/order`, JSON `{ productsList: [{ _id }, …] }` (order = index; see §3
    for what it does NOT do). Partner Token only: no Kopa mount, so a Kopa session cannot reorder products.
  - `POST /api/admin/product/delete`, JSON `{ productsIdsList: [id, …] }` → `200 { message: "Product
    successfully deleted", appName }` (the Kopa client compares that exact message), `400
    PRODUCT_IDS_REQUIRED` (list missing, empty, not an array, or an empty id), `409
    PRODUCT_REFERENCED_BY_COMBO`, or `500 { message: "Product delete failed", code:
    "PRODUCT_DELETE_FAILED", error }` when anything up to the delete throws. Until 2026-12 a throw
    answered `200 { message: <error> }`. A failed search-index rebuild after the delete is logged and
    still answers `200` (it used to leave the request unanswered).
  - **`POST /api/admin/images/upload` cannot set a product image.** It uploads into the `birthday`
    folder, inserts `images` docs `{ data: { uri }, type: "birthday", subType }` and returns only
    `{ message }`, no URI. Send product images through insert/update `img` instead.
  - All of these clear both cache keys except `update/order` (main key only). The Kopa mounts clear
    exactly what their admin twins clear (same handler).

## 7l. Kopa phase 3 — till-only menu details (CORE invariant 33)
Code: `routes/kopa/menu-meta.js`, `services/kopa/menu-meta.js`; tests `test/integration/kopa/menu-meta.js`.
JSON only. Writes only the three Kopa collections (§2), never `products`/`categories`, clears no
menu cache key (the customer menu cannot change). Every id is checked against THIS store's DB.
- **`GET /api/kopa/meta`** (`KOPA_TILL` = `cashier` | `all`; not `reports`, services/kopa/access.js) → `data: { items: { [productId]:
  meta }, categories: { [categoryId]: meta }, kitchens: [...] }` (meta without `_id`; kitchens by
  `order`, then `_id`).
- **`PUT /api/kopa/meta/items/:productId`** (`KOPA_OWNER`) — `{ prepMinutes, instructions, isLabelPrint,
  nameEN, descriptionEN, kitchenIds, showInTill }`. PUT REPLACES: an omitted field returns to its
  default (`null`, `""`, `false`, `[]`, `showInTill: true`). Strict types: `prepMinutes` integer 0–600
  or null; booleans are JSON booleans; texts ≤ 200 (names) / 1000 (instructions) / 2000 (description);
  `kitchenIds` ≤ 20 unique 24-hex ids, stored lower-case strings. Unknown key → `400`. Product not in
  this store → `404`. A kitchen id not in this store's `kopaKitchens` → `400 { code:
  "KITCHEN_NOT_FOUND", data: { kitchenIds } }`, nothing written. → `data` = the stored meta.
- **`PUT /api/kopa/meta/categories/:categoryId`** (`KOPA_OWNER`) — `{ nameEN, showInTill, tillOnly }`,
  same replace/strict rules; category not in this store → `404`. `tillOnly` / `showInTill` affect the
  till only: they do NOT hide anything from the customer menu (per-channel visibility is out of scope;
  the QR menu's QR-only items use `isHidden` + a Kopa rule, §7m).
- **Kitchens:** `GET /api/kopa/kitchens` (`KOPA_TILL`) → `data: [...]`; `POST` (`KOPA_OWNER`) `{ nameAR,
  nameHE, nameEN?, order? }` (both names required; `order` omitted → last + 1; ≤ 50 per store);
  `PATCH /:id` any of those four (at least one); `DELETE /:id` → `409 { code: "KITCHEN_IN_USE", data:
  { productIds } }` while any item meta lists it, else `200`. Another store's kitchen id → `404`.
- **Indexes never gate a write:** `ensureIndexes` (background, one shared build per db handle,
  retried on failure) is called but not awaited; a test with a rejecting `createIndex` proxy proves
  every write still lands.

## 7m. Kopa — the QR menu shares the app menu (CORE invariant 34)
Code: `routes/kopa/qr-menu.js` (owner), `routes/kopa/qr-menu-public.js` (no auth),
`services/kopa/qr-menu.js`, `services/kopa/qr-menu-cache.js`. Tests:
`test/integration/kopa/qr-menu.js`, `qr-menu-public.js`. Server doc: `docs/kopa.md` "Phase 8".
- **Reads** (`readStoreCatalog`, in parallel): every `categories` row (`nameAR/HE, img, order,
  isHidden, isSchoolProject, discountPercent`), every `products` row (names, descriptions, `price,
  img, order, categoryOrders, isInStore, isHidden, supportedCategoryIds, extras, productType`), both
  rule collections, `kopaItemMeta` / `kopaCategoryMeta` (English), and `store{id:1}.outOfStockExtras`.
- **Shown** (`qrShowsCategory` / `qrShowsProduct` / `buildQrMenu`):
  - Categories: not school (`isSchoolProject` missing or `false`), not `hiddenOnQr`, and
    `isHidden != true` or `qrOnly`; dropped when empty.
  - Products: not `hiddenOnQr`, `isHidden != true` or `qrOnly`, priced > 0, listed under EVERY
    shown category in `supportedCategoryIds`.
  - Sort: categories by `compareGeneralCategories`; items by
    `categoryOrders[cid] ?? order ?? 999999`, ties on `_id`.
- **Item fields:**
  - `available = isInStore === true`.
  - Price (`qrPriceOf`): `qrPrice > 0 ? qrPrice : price`, then `applyProductDiscount` with
    `buildCategoryDiscountMap` over the SHOWN categories (invariant 3).
  - `optionsNoteAR/HE`: the first non-header `single` with ≥ 2 options NOT in `outOfStockExtras`
    (exact `nameAR`), ≤ 6 names, ≤ 200 chars, "" for combos.
- **Owner** (`KOPA_OWNER`):
  - `GET /catalog` returns `{ settings, categories[{ id, nameAR, nameHE, hiddenInApp, rule,
    shownOnQr }], products[{ id, nameAR, nameHE, img, categoryIds, hiddenInApp, available,
    appPrice, shownPrice, rule, shownOnQr }] }`. `appPrice` uses the app-visible categories'
    discounts.
  - `PUT /products/:id { qrOnly?, hiddenOnQr?, qrPrice? }` and `PUT /categories/:id { qrOnly?,
    hiddenOnQr? }`:
    - booleans are strict; `qrPrice` is > 0 with ≤ 2 decimals, or `null`;
    - unknown keys are 400, and both flags at once is 400;
    - setting one flag clears the other;
    - `qrOnly` while visible in the app is 409; a school category is 404;
    - an unknown / malformed id is 404.
  - `GET/PUT /settings`.
  - Every successful write invalidates the public cache.
- **Public:**
  - Checks, in order: the slug regex, then `shoofi.stores.findOne({ appName })` before any store
    DB, then the `qrMenu` doc must be `enabled`. Every miss is `404 { message: "Menu not found" }`,
    `no-store`.
  - 200 = `{ store: { appName, nameAR, nameHE, logo }, settings: { titleAR, titleHE, showPrices,
    showOrderInAppButton }, categories: [{ id, nameAR, nameHE, nameEN, img, items: [{ id, nameAR,
    nameHE, nameEN, descriptionAR, descriptionHE, descriptionEN, price?, img, available,
    optionsNoteAR, optionsNoteHE }] }], table }`.
  - Cache: in memory per store, 20 s (`Cache-Control: public, max-age=20`). A known disabled store
    is cached as a miss, and a generation guard runs on invalidation.
- **Table ordering** (`tableOrdering` on; route in orders reference C5): `buildQrMenu` adds
  `orderable` (structurally orderable AND in stock) and, for products with choices,
  `choices: [{ extraId, nameAR, nameHE, options: [{ optionId, nameAR, nameHE, price }] }]`
  (`tableChoicesOf`).
  - Every `single` group is required: exactly one option that is not in `outOfStockExtras`. If
    none is left, the product is not orderable.
  - `multi` / `counter` / `pizza-topping` are optional in the app and not offered at the table.
  - Not orderable: combos, `soldByWeight`, any `weight` extra, unknown types, options with a
    missing or duplicate id, a price that isn't a number ≥ 0.
  - Option prices are hidden when `showPrices` is off. The view-only payload (ordering off) is
    unchanged.
- **No menu cache key is cleared by any of this** (`products` / `categories` are never written).

## 7n. Menu copy between stores (CORE invariant 35)
`services/catalog/menu-copy.js` holds the logic; `routes/admin/menu-copy.js` is thin and mounted
under `/api/admin`. Server doc: `docs/menu-copy.md`. Tests: `test/integration/menu-copy.js`
(in-memory Mongo).

**Gate** (`MENU_COPY_GATE` in the route): `auth.required` + `checkAdminRole(PRICE_EDIT_ROLES)` from
`services/catalog/bulk-price-update.js`, i.e. master, admin, manager, senior, operator, editor,
viewer. An `accountant`-only token gets 403, because a whole-menu replace is a bulk destructive write
and accountant seats are not on the menu screens. It matches the admin web's `MENU_COPY_ROLES`
(`src/components/Sidebar/menu-access.ts`) and copy-arabic-products. No token is 401; a customer,
partner or driver token is 403.

**`POST /api/admin/menu/copy`** `{ sourceAppName, targetAppName, dryRun: boolean, mode?: "replace", confirm?: string }`:
- `dryRun: true` → `200 { dryRun: true, source: { appName, generalCategories, categories, products,
  combos }, target: { appName, generalCategories, categories, products, isStockManagment },
  targetHasMenu, warnings: [{ code, message, count? }] }`. It writes nothing.
- The warning codes:
  - `ZERO_PRICE_HIDDEN`, `GENERAL_CATEGORIES_FLAG_SET`, `TARGET_STOCK_MANAGED_STARTS_AT_ZERO`,
    `REPLACE_ORPHANS_OLD_ORDERS` (`count` = the target's products), `COMBO_BROKEN` (checked in memory
    against the source);
  - `TARGET_GENERAL_CATEGORIES_KEPT`: the target has tiles on and the source has none. The flag is
    not turned off.
- `dryRun: false` → `200 { runId, copied: {generalCategories, categories, products}, removed: {…},
  lintIssues }`. `lintIssues` is `lintStore(...).issues`, or `null` when the lint failed.

**`POST /api/admin/menu/copy/:runId/rollback`** → `200 { restored: {…}, removed: {…} }`.

**Errors** are `{ code, message }`:
- 400 `INVALID_REQUEST` | `SAME_STORE` | `CONFIRM_MISMATCH`;
- 404 `STORE_NOT_FOUND` | `RUN_NOT_FOUND`;
- 409 `TARGET_HAS_MENU` | `COPY_IN_PROGRESS` | `RUN_NOT_ROLLBACKABLE`;
- 410 `BACKUP_EXPIRED`;
- 422 `SOURCE_EMPTY` (the source has no products);
- 500 `COPY_FAILED` | `ROLLBACK_FAILED`, with `runId` in the body.

**The pure plan.** `planCopy(source, target, { runId, now })` builds every new document and the
warnings, and the dry run answers from it:
- Three old→new maps, one per collection, keyed by the string `_id`.
- `remapId` keeps an ObjectId an ObjectId and a string a string.
- An array id or a `categoryOrders` key that is not in the source is dropped.
- A legacy scalar that is not a source id is kept.
- An unmapped combo `productId` is left as it was, so `validateComboReferences` refuses it and the
  combo is hidden.

**The run**, all inside the lock `menu-copy:<target>` (10 min TTL; `utils/redis-lock.js`):
1. Re-read the target, and check `TARGET_HAS_MENU` / `CONFIRM_MISMATCH`.
2. Insert the run doc.
3. Replace mode: snapshot the target into `menu-copy-backups`.
4. `insertMany` in batches of 500: general categories, then categories, then products.
5. `validateComboReferences` per copied combo, and `isHidden: true` on a refusal.
6. Delete the old documents by snapshotted id.
7. Set `hasGeneralCategories`.

A throw in 3–7 runs `undoPartial` (restore the deleted from the backup, delete by `copiedFrom.runId`,
put the flag back), marks the run `failed`, clears both cache keys and throws `COPY_FAILED`.

After success: `copyLabels`, then `afterWrite`. `afterWrite` clears both keys, sends the two
websocket frames, and runs `syncCampaignCategoryForStore` and `lintStore`. Each step is caught and
logged.

**Rollback** answers:
- 409 `RUN_NOT_ROLLBACKABLE` unless the status is `done` or `rollback_failed`, or when a later run
  into the same target is `running`, `done` or `rollback_failed`;
- 410 `BACKUP_EXPIRED` once `expiresAt` has passed, or when the backup rows are fewer than
  `backedUp`.

It runs `restoreDocs` (bulk `replaceOne` with upsert), then `deleteMany({"copiedFrom.runId"})`, the
flag, `productLabels.deleteMany({appName: target, "copiedFrom.runId"})`, and then `afterWrite`.

**Known limits:**
- In replace mode the target briefly holds both menus, between the inserts and the delete.
- The labels of a replaced target's old products are left in place. They are orphaned but
  harmless, since the index joins labels to live products, and a rollback brings their products
  back.
- Products the store adds after a copy survive a rollback.
- The `RUN_NOT_ROLLBACKABLE` / `COPY_FAILED` / `ROLLBACK_FAILED` / `INVALID_REQUEST` /
  `TARGET_GENERAL_CATEGORIES_KEPT` codes go beyond the contract the admin web was first built
  against. Its fallback text covers them.

## 7o. Search dish photo and price; the `isSearchDishPhotosEnabled` flag
**Server** (`services/search/dish-fields.js` `withDishFields`, called inside step 6 of `POST /api/menu/search`
in `routes/menu.js`, the per-store enrichment after ranking, on the same store DB handle). For each returned store with dishes (at
most 30 stores × 8 dishes) it reads `products` by `_id` (`price`, `img: { $slice: 1 }`,
`supportedCategoryIds`, `soldByWeight`, `extras`) and `categories` `{ isHidden: { $ne: true },
isSchoolProject: { $ne: true } }` from that store's own DB (`getOrInitializeDb(store.appName)`), and
merges per dish:

| Field | When | Meaning |
|---|---|---|
| `price` | stored price is a finite number | displayed price: `applyProductDiscount` with the visible categories' discount map — the same number `GET /api/menu` shows (CORE invariant 3); a "from" price |
| `originalPrice`, `discountPercent` | a category discount applies | pre-discount price, percent |
| `img` | the dish has a photo | first image `uri`, a **string** (the menu sends `[{ uri }]`) |
| `soldByWeight` | only when `true` | |
| `hasRequiredOptions` | always, once re-read | `utils/extras-required.js` (non-header `single`, `weight` extra, `soldByWeight`) |
| `onMenu` | always, once re-read | in at least one visible, non-school category; `false` = orphan |
| `promotions` | the dish is in a running deal's scope | `[{ _id, type, titleHE, titleAR }]`, the menu's own stamp (`promotionsForProduct`; a store-wide deal marks nothing). The app's card shows the «خصم» pill, delivery deals excluded (`productDeals`). Read only when the store has an `activePromotion` (`hasDeals`); a failed read is logged `menu search: dish deals skipped` and costs the mark only |

The 200-candidate text scan still projects only the four text fields — the extra fields are paid for
the returned dishes only. Never adds, drops or reorders a dish (orphan filtering is a separate,
deferred change). A failed re-read is logged `menu search: dish fields skipped` and the store's dishes
go out as before, without the fields. No cache (the search is not cached). Tests:
`test/integration/menu-search-dish-fields.js`.

**Flag** `isSearchDishPhotosEnabled` on the central platform config document, public through
`SHOOFI_CONFIG_PUBLIC_FIELDS` (`routes/store.js`; `test/integration/config-home-layout-flags.js`),
switch under Settings → Shoofi (delivery-web `ShoofiSettings.tsx`, `tr()` labels), default **off**.
No server endpoint reads it: the server always sends the fields.

**App** (`shoofi-app` `components/search/DishResults.tsx`, the full results of
`screens/SearchScreen.tsx`, shown as soon as a search answers while the customer types — no Enter
needed (shoofi-app#194; Enter only adds the word to recents); the redesign arrived in shoofi-app#188). Off: store rows only, and no
`GET /api/menu` is fetched for search. On: a per-store carousel built from the server fields; a
store's `GET /api/menu` is fetched (once per session, 4 at a time) only when one of its dishes has no
`price` (older server) or `onMenu: false`, and then the menu dish wins — the orphan twin is swapped
for the menu dish of the same `nameHE`, or dropped. Test: `__tests__/components/search-dish-results.test.tsx`.

## 7p. Store cover, product photo, store logo + category icon «צור בעזרת AI» (admin)
**Why:** support made store covers by hand in ChatGPT (operations, 2026-12-07). Owner 2026-12-16: the
**creator's rules** own the cover, not the guide page. Rules proven in 4 test rounds on prod stores
(24 renders). **Server:** `services/catalog/image-generate.js` + `image-generate-{photos,backgrounds,
prompts,review,look,colours,english}.js` + `services/catalog/cover-rules.js`, `routes/catalog-image-generate.js`, repo doc `docs/catalog-image-generate.md`.
The rules text: the cover's in `services/catalog/cover-rules.js` (2026-12-18 — ONE source: the
drawing prompt, the reviewer's checks and knowledge.md's "Store cover", which `section()` renders from
it; prompts pinned byte for byte by `test/fixtures/catalog-cover-prompts.json`; a rule's `draw` may
give several lines or none); `services/marketing/creative/knowledge.md` › "Product photo" /
"Category icon" / "Store logo" (all left out of the director's `knowledge()`). **Admin:** `views/admin/catalog-image/`
(`CoverDialog`, `ProductImageDialog`, `MenuLookPanel`, `LogoDialog`, `ImageTakes`, `previews`, `CatalogImageDialog` = icon only),
opened from `stores/StoreForm.tsx`, `Products.tsx` (each card), `AddCategory.tsx` and
`general-categories/GeneralCategoryForm.tsx` (a store's general category and the central list; the icon
dialog opens on the market series there, `initialSeries="market"`). An icon is a new drawing on white,
saved as a JPEG: it does not edit the current picture and gets no coloured tile in the app.

| Route (`/api/admin/catalog-image`) | Body | What it does |
|---|---|---|
| `GET /cover/options/:appName` | none | name, logo, `currentCover` (`cover_sliders[0]`), `readiness {ok, hasLogo, withPhoto, need:10}`, dishes, `backgrounds`, `suggestedBackgrounds` |
| `POST /cover` | `{ appName, productIds?, background?, avoidBackgrounds? }` | 2 takes, 16:9, 2 different backgrounds; 409 `not_ready` + readiness |
| `GET /product/options/:appName/:productId` | none | `{ product, hasRealPhoto, style: photo\|packshot, menuLook, needsLook, backgrounds }` |
| `POST /product` | `{ appName, productId }` | 2 takes, 4:3, from the product's real photo, on the store's menu look; 409 `no_photo` / `no_menu_look` |
| `POST /product` + `mode: "remove-background"` | `{ appName, productId, mode, engine? }` | «הסר רקע»: the same photo on solid white, 1 take, no menu look; another mode → 400 `bad_mode`. `engine`: `cut` (default, free; 503 `no_cutter`) or `ai` (paid); another → 400 `bad_engine` |
| `POST /product/remove-background` | `{ appName, productIds, engine? }` (≤ 40) | one job per product → `{ jobs[{productId, job}], skipped[{productId, code}] }` |
| `GET /product/remove-background/jobs?ids=` | none | the batch's jobs in one read |
| `GET /logo/options/:appName` | none | `{ store, logo: {url}\|null }` |
| `POST /logo` | `{ appName }` | 2 takes, 1:1, of the SAME logo cleaned up; 409 `no_logo` |
| `POST /menu-look/detect` | `{ appName }` | one vision call over ≤ 8 of the store's real photos → `{ uniform, share, sampled, description, example }`; saves nothing |
| `PUT /menu-look` | `{ appName, source: store, description, exampleProductId }` or `{ appName, source: catalogue, background }` | saves `stores.menuLook` |
| `DELETE /menu-look/:appName` | none | forgets it |
| `POST /:id/use` | `{ assetId }` | staff used the take; a product take may become the look's example |
| `POST /:id/edit` | `{ assetId, change }` (≤ 300 chars) | a NEW job, one take: image-to-image of that take + the dish photos; the change translated to English first |
| `POST /category-icon` | `{ series, category, description, referenceUrl, categoryId? }` | the guide's icon prompt, the name and description in English, 1:1; reviewed against knowledge.md "Category icon" (2026-12-18), never auto-fixed |
| `GET /:id` | none | `status, waiting, reviewing, imageUrl, bestAssetId, takes[{assetId, status, imageUrl, background, review}]` |
| `GET /:id/file?asset=` | none | the take's bytes (default: the best) |

Gate: `master, admin, manager, senior, operator, editor` (credits).

- **No database text in an image prompt** (test 2026-12-18: `the real logo of "<store name>"` made
  the model rewrite the logo's letters to the DB spelling; without the name, 0 letters changed). A
  quoted value is something the model DRAWS. Cover: no dish name — "1. The MAIN dish: a real dish of
  the restaurant…", "the dish in image 1 (the main dish)" (the name only picks the angle, in code,
  `isTall`). Product: no item name — "the store's real photo of the item" (a name beside "the
  packaging print stays" risked it printed on the packaging). Logo: no store name. Staff's words —
  an edit's `change`, an icon's `category` + `description` — go through
  `image-generate-english.js toEnglish` first: one `MODELS.fast` call on the API key (never the bridge
  queue), "marketing catalog image translate" (the marketing AI budget), bounded by `TIMEOUT_MS =
  8000`, the start waits for it; already-English text makes no call. No key / too slow / error /
  Hebrew-Arabic left outside "quotes" → null → staff's own words in quotes + "These words describe the
  change; never write them, or any text, in the picture" (logo / product edit: "never write them in
  the picture" — they keep their own letters / print; an icon: "never write their words"). Rows keep
  `input.change` + `input.changeEn` (null when untranslated) and an icon's `input.english`. The
  REVIEWER still gets every name (it judges, it does not draw). No exact geometry in the product
  prompt (the model does not keep percentages): "generous space around it", reviewer the same.
  Tests stub `deps.translate` and `deps.logoColours` — never the network.

- **Cover gate** (`image-generate-photos.js`, `COVER_NEED = 10`): a logo AND ≥ 10 products the
  customer menu would show with a REAL photo — `references.js offered()` + `img[0].uri` that is not
  the store logo (the app's compare: timestamp prefix and " (1)" stripped) + a `supportedCategoryIds`
  in a visible, non-school category (as `applyLiveMenu`). Prod 2026-12-16: 230 of 268 stores with a
  logo pass.
- **Cover rules** (`cover-rules.js`, the one source): EXACTLY N dishes (3–4) one of each — a dish includes the small side bowls in its photo, once each (reviewer: dropped → missing_dish, doubled → duplicate, both fixable); full and balanced over the
  whole frame, no forced empty corners (owner); each dish in its own fixed place by image number (`cover-rules.js COVER_LAYOUTS`: triangle for 3, diamond for 4, one layout per take, no three on one line, said only positively — 2026-12-18: "one behind, one in front of the middle" plus "not a diagonal" gave 2 of 4 covers in a row); main dish whole near the
  middle; no text incl. the real packaging's print (the model copies labels) — the prompt says it as its own line, "the one thing that changes from the photos": paper liners / wrappers / boxes redrawn as plain white paper, a flag pick as a bare wooden pick (2026-12-18: as a tail on "keeps exactly its serving dish" it lost, printed paper copied 2 of 2); the logo is NEVER
  attached to the image model (2026-12-18; it was a "colour hint, never draw it" style image) — the
  app draws it on top; `image-generate-colours.js logoColours` reads the logo from the CDN (5 s) and
  names its 2–3 main colours in WORDS (white ignored, never hex) → "Colour mood: the restaurant's own
  colours are deep red and cream — gently, in the light or a small accent"; none read → no line, the
  cover still starts; `input.logoColours` on the row. The gate still needs a logo. Dishes: `references.candidates(..., { keepDesserts })` — a store
  that `mostlyDesserts` keeps its desserts (the banner picker skips them).
- **Backgrounds** (`image-generate-backgrounds.js`, 12): the 2 takes get 2 different ones; skips
  those of the last 60 days' cover rows of stores sharing `supportedCities` or `categoryIds` (and
  the store's own), then food fit, least used, a stable per-store hash. Owner: never the same
  table across many stores.
- **Review** (`image-generate-review.js`; a category icon too since 2026-12-18 — codes `icon_subject` /
  `icon_style`, `AUTO_FIX_KINDS` = cover, product): `renders.finish` calls `afterRender` for
  `what: "catalog-image"` (not awaited) — one vision call per take with the dish photos; counts
  dishes both ways (a wrong count is never a pass), fidelity, any letters, depth, balance, main
  dish. `asset.review {verdict pass|fail|unreviewed, score, problems[{code, note_he}], dishCount, fixable, fix}`.
  No key / failure → `unreviewed`; > 3 min → unreviewed. **Auto-fix** (2026-12-17): a fail the
  reviewer marks `fixable` (only `FIXABLE` codes: an extra/doubled item, printed words, one dish unlike
  its photo, a missing dish) gets ONE edit on the same row (`autoFix`, asset `fixOf`), reviewed again;
  never a fix of a fix or of a staff edit; budget + bridge checked. The poll shows the fix in place
  (`shownTakes`: `fixing`, `autoFixed`, `fixedProblems`); a failed fix never fails the job. Layout
  problems get no auto-fix. Proven on 2 real takes (35→86, 62→88). Tuned 2026-12-16 on 6 real
  takes: all 3 known fails caught; a side dish cut by the edge is right. A PRODUCT take is checked
  against its original + the store's look example: a changed vessel (`not_the_dish`) or an item cut
  by the edge (`not_centred`) fails (2026-12-17: the reviewer had passed both).
- **Product photo**: only from a real photo; packshot (solid white, own label kept) when the store's
  own DB has `store {id:1}.hasGeneralCategories` + a visible `general-categories` row, else a food
  photo. The admin saves a take through `POST /api/admin/product/update` (`img` file only), then
  `POST /:id/use`. Same vessel as the photo; never cut by the edge, generous space around it (no
  "60%": prompt, reviewer check 2 and knowledge.md say the same words). **The store's own packaging print
  stays** (owner 2026-12-17, "keep the cup print") — prompt, review, edit and auto-fix of a product;
  a cover still has none.
- **Background removal «הסר רקע»** (2026-12-22, one product or several; admin `Products.tsx` →
  `ProductImageDialog mode="remove-background"` / `RemoveBackgroundDialog`). The SAME photo, only its
  background taken away, on SOLID WHITE for any store. Two engines, `job.input.engine` (since 2026-12-28):
  - **`cut`, the default, FREE** (`services/catalog/background-cut.js`): the bridge (shoofi-bridge
    `src/cutter.js`, BiRefNet 512) puts the photo's own pixels on white, so packaging print cannot change.
    Asset `tool: "cut"`, `prompt: null`; no credits, no Claude review, no `aiUsage` row, outside the daily
    image limit. The verdict is the cut's own numbers: `fail` when over 10% is unsure or the numbers are
    odd / missing, else `unreviewed`. No online bridge with the `cut-background` capability → 503
    `no_cutter`, NEVER a silent fall back to the paid engine. An «ערוך» of a cut is a paid AI drawing.
  - **`ai`, staff's «נסו עם AI», paid**: a REDRAW by the image model (one image of the daily limit), hence
    its review. `job.input.style: "white"` picks the prompt, the review (`whitePrompt`: the menu look does
    NOT apply) and `white-background.js` in `renders.finish` (edge-connected near-white → 255; white
    inside the item stays; not run on a cut).
  Never the menu look's example (no
  `lookSetAt`). Batch: `no_photo` / `no_product` skip that product; the daily limit or no bridge midway
  skips the rest and keeps what started; nothing started = the error itself. Nothing is saved before
  staff approve; «אשר הכל» leaves out a take that failed or is still being checked.
- **The replaced photo — `product.previousImg`** (`services/catalog/product-previous-image.js`): the
  `img` array before the last photo change, set by `POST /api/admin/product/update` on EVERY photo
  replacement (partner and Kopa too, same handler). `POST /api/admin/product/restore-image
  { productId, uri }` (`PRODUCT_ADMIN`) swaps the two; 409 `IMAGE_CHANGED` when `uri` is not the stored
  previous photo (a double click), 409 `NO_PREVIOUS_IMAGE`. One step only; none for photos replaced
  before it shipped. `GET /api/menu` carries it for `shoofi-admin` only (not partner, never the customer
  menu or its cache); the template clone, create-from-mock and menu copy drop it.
- **Menu look** (`image-generate-look.js`, owner 2026-12-17: products of one store must not each
  get a different background). `shoofi.stores.menuLook = { source: store|catalogue, background,
  description, exampleProductId, exampleUrl, exampleJobId, setAt, setBy }` — the ONLY store write
  of this feature. `store`: ≥ 75% of a sample of 8 real photos share one look (detect; staff
  confirm); the example is the store's own photo, its URL built from the product id. `catalogue`:
  ONE background from the cover catalogue; the first used take becomes the example (`markUsed`,
  only for the look it was drawn on — `job.input.lookSetAt`). A food photo without a look → 409
  `no_menu_look`; a packshot needs none. Each take: the look's description as its setting line +
  the example as a style reference (id `look`, after the product; not when it IS the product's
  photo); edits and fixes carry it. Reviewer check 5: another surface fails (`background`,
  fixable). Prod read 2026-12-17: Burgerina 7/8 uniform (white studio), Beiruti and Qashtuta 3/8.
- **Store logo** (owner 2026-12-17: "clean up the existing logo" — never a new one; «השתמש» replaces
  the store logo). Kind `logo`, from `references.logoUrl(stores.storeLogo)` only (no logo → 409
  `no_logo`); reference id `original-logo` (`LOGO_REF`), carried by edits and auto-fixes. Prompt: ONLY
  the store's name and its symbol (owner 2026-12-18), the name's letters copied as drawn shapes from
  the image; phone numbers, WhatsApp / Instagram / Facebook handles, addresses, hours, taglines and
  "what we sell" lines REMOVED (unreadable at 44–56 pt). **No store name in the prompt** (the model
  copied the DB spelling into the logo). **Size and centring in code** — `services/catalog/logo-layout.js`
  `fitToCircle`, called from `renders.finish` for kind `logo` before upload and review: white 2048
  square, every logo pixel inside the centred 80% circle (the app: 44–56 pt circle on a white plate,
  `components/store-logo-style.ts`; a rounded square on the store page). Reviewer: the real logo
  FLATTENED ON WHITE at 1024 px (`logoReference` — the shared small-JPEG path turns a transparent PNG
  black), then the take; `logo_text`, `logo_changed` and `logo_empty` (an empty half inside the ring)
  are NOT in `FIXABLE` (a new drawing); a leftover phone / handle / tagline `text` and `background`
  are fixable; removing those lines and the size in the frame never fail. Edits and fixes say "apart
  from what the change names, keep everything else" — never "same positions / frame", which made a
  paid move/resize edit come back unchanged. The admin's logo field gets the file like a picked one (green ring, «בטל» restores);
  the store form's save (`/api/shoofiAdmin/store/update/:id`, field `logo`) writes `storeLogo`.
  Test round 2026-12-18 (4 real prod logos, before the name-only rule): letters 8/8 kept, 2/8 passed,
  5 of 6 fails auto-fixable. Not yet run through the admin.
- **Replacing a cover**: customers only ever see `cover_sliders[0]`. «השתמש» sends
  `existing_cover_sliders` = every cover but the first + `new_covers_first=1`, so the store save
  (`services/catalog/cover-order.js`) puts the upload FIRST. Without the flag new uploads go last;
  an absent `existing_cover_sliders` still keeps every cover.
- **The render is a marketing render**: `shoofi.marketingGenerations` `what: "catalog-image"`,
  budget `images: <takes>`, credits in `aiUsage`, not kept in «יצירות», 30-day TTL, 503
  `no_renderer` with no bridge. Nothing is written to the catalog by these routes.
- **How the app shows them** (shoofi-app, read from code 2026-12-16): every cover use reads
  `cover_sliders[0]` (the carousel is commented out); boxes ≈ 2:1 store page (info card over the
  bottom 30%, back button top-right, 74 pt logo bottom-left), 1.8:1 store cards (badges top-right,
  logo circle bottom-left), 3.6:1 order headers; all `cover`-cropped; the app never asks for more
  than the 640 px variant. A product photo is `img[0]` only, cropped 1:1 in menu rows with "+",
  count, `-X%` and «אין במלאי» on the four corners; general-category stores show it `contain` on white.

## 7q. The chat's free-style turns (CORE invariant 37)

**After an order** (shoofi-app `fix/for-you-group-and-options`, 2026-12-15): checkout's success
(`hooks/checkout/use-checkout-submit.ts`, next to the family-dish bookkeeping) calls
`forYouStore.orderPlaced()` — a used conversation ends with one line, `order_placed`, and the
actions `order_track` («وين طلبي؟») / `order_new_chat` («محادثة جديدة»); the walk, `forPerson`
and filters are cleared; the next open adds the opener under it (`consumeAfterOrder`). Adding
from the chat while `ordersStore.activeOrders` is non-empty says `new_order_note` once per
conversation. «وين طلبي؟» and browse leave the chat first (minimized, or closed without
minimize) — `navigate("MainTabs")` from the chat used to push a second MainTabs over the open
chat and hide the Shoofi button. The header's «محادثة جديدة» (`for-you-new-chat`) starts over
with the cart kept.
shoofi-server `fix/for-you-chat-real-prompts` (open) and `feat/for-you-chat-freestyle` (open, stacked on
it); full contract in shoofi-server `docs/for-you.md` › "What a message is, before it is searched" and
"Free-style messages". Tests `test/integration/for-you-real-prompts.js` (79 real customer messages of
2026-12-14), `test/integration/for-you-freestyle.js`. Rules path only, behind the For-you gate.

| Turn | Detected by | Reply | Reads |
|---|---|---|---|
| help topic | `chat-intent.js` `helpTopic` (narrow phrases) | `help_topic { topic }`, no cards | nothing |
| content-free | `suggest.js` `isContentFree` (only fillers / small talk) | the opener | as the opener |
| reorder | `reorder.js` `reorderIntent` («نفس الطلب الأخير», «وجبتي المفضلة», «سلتي الأسبوعية») | `reorder_last { kind, count }` + `reorder`, or `reorder_none { kind, login? }` | `customers.orders[]` (15 newest) → store `orders` (completed, 3 newest); `shoofi.savedCarts` (5 newest, `active != false`) |
| groceries | `grocery.js` (`groceryIntent`, `looksLikeGroceryList`, a single word that matched no food) | `grocery_list { found, of, store }` + `grocery`, `grocery_none { items }`, `grocery_ask {}` | one `distinct` on `{storeKind, appName}`, one index query (≤ 12 items, ≤ 3000 rows), the top 3 stores live-checked |
| budget | `chat-turn.js` `parseTurn` (an amount with a currency / after a price word, ₪5–2000) | `budget_results { maxPrice, sort, cheaper?, was? }` / `budget_none { maxPrice, sort, cheapest }` | the candidates, live prices |
| group | `parseTurn` («ل 5 اشخاص», 1–30) | nothing named to eat and no `group` answer → `group_ask { people }`, no cards (`needsGroupAsk`); else `group_bundle { people, perPerson, total, built, withSide, store }` + `bundle`, or `group_none { people }`; the bundle uses ready dishes first (a `hasRequiredOptions` dish or side only when the store has nothing ready; `bundle.needsChoice` counts what still needs a choice) and a store with `needsChoice: 0` wins | `group_ask`: nothing; else ≤ 4 stores; a side query on `course: side` / `dishType: side\|salad` ≤ ₪25 |
| follow-up | `chat-filters.js` `mergeFilters` («ارخص», «بدون بصل», «اشي ثاني», «للعيلة») | the same codes; `more_none` when nothing unseen is left | the conversation's `filters` |
| others | `chat-turn.js` `OTHERS_WORDS` («غير هدول», «غيرهم», «محلات ثانية», «חנויות אחרות») — `more` even with a dish in the message («ملان محلات برجر غير هدول» → «برجر»); a store word sets `otherStores` | the dish's codes over dishes not in `seen`; with `otherStores` the stores `seen` came from leave too, back in when no other store matches (trace `otherStores: "none_left"`) | the candidates |
| best | `chat-turn.js` `BEST_WORDS` («مين عليه تقييم اعلى؟», «شو الاحسن؟», «احسن برجر», «הכי טוב») → `best` | `best_rated` (first card rated) or `popular_near_you`: `suggest-service.js` `byRating` over 60 ranked dishes — one per store, rated stores (`store-rating.js`, ≥ 10 rated orders) first by a weighted score (average pulled to the area mean by `RATING_PRIOR` = 100 ratings), card reason `rated { rating, count }`; `seen` not applied; nothing asked yet → `popular`; never sent to Claude | the candidates + the cached rating map |
| show more | the app's «عرض المزيد» tile, `{ page: true, shown, filters }` (`shown` ≤ 400) — only under a reply with `hasMore` (`text_results` / `without_results`) | the next 12 of the same conditions, none of `shown`, appended to that row; a later page fills from the stores left (`fillPage`); nothing new → `page_end` (`hasMore: false`) | the candidates |

**`understood`** = `{ filters: { text?, displayText?, dish?, maxPrice?, sort?: "price_asc", people?,
group?: "same", exclude?: string[], attrs?: string[], store?, shownMin? }, chips: [{ key, label_ar, label_he,
filtersWithout }] }`. `shownMin` is the cheapest card of the reply («ارخص» goes under it next). The app
(`components/for-you/UnderstoodChips.tsx`) draws the chips above the newest reply's cards; only the newest
are removable.

**Lists in the app** (`components/for-you/ChatLinesCard.tsx` + `ChatLinesMessage.tsx`,
`helpers/chat-lines.ts`, `hooks/useChatLines.ts`): a reorder, a group bundle or a grocery list is ONE card;
every line is resolved against the store's menu today (`hooks/reorderHelpers`, the order history's
"order again" resolver) and shown as `ok` / `changed` (a choice it had is gone) / `choose` (opens the dish
sheet) / `missing` (not sold / out of stock) / `not_found` (a grocery word with no product); the ticked
lines are added through `addProductToCartForStore`, then the cart opens and what was left out is said.

**The group walk in the app** (`hooks/useChatGroupOrder.ts`, `helpers/chat-group.ts`; CORE invariant
37): `group_ask` gets the chips `group_same` / `group_each`. Each person: `group_person { count, of }`
with `group_popular` (mode `popular`), `group_usual` (mode `usual`), `group_for:<id>` (mode `opener` +
`forPerson` for that request only — `forYouStore.ask` input `forPerson`), `group_skip`, and from person
2 `group_done`; free text is that person's search (`askText` adds `store` once locked). The first add
says `group_locked { stores }`; a card of another store → `group_other_store { stores }` and nothing
added (`useChatAddToCart` hook `canAdd`); `onAdded` takes the turn (no cross-sell, no «لمين هاد؟»).
End: `group_summary { people, list, total }` + `group_cart` (opens the cart), or
`group_summary_empty`. Lines are the picks still in the cart (`findAddedLine`).

**Index cost on prod** (read-only counts, 2026-12-15): 12 grocery stores ≈ +10,500 index rows (5,860 food
rows today, ~620 B each).

## 7r. Proactive nudges (CORE invariant 38)
shoofi-server #849 (merged 2026-12-15), full contract `docs/proactive-nudges.md`. Tests
`test/integration/proactive-*.js`.

- Switches in the admin: Settings → Shoofi (delivery-web `ShoofiSettings.tsx`, `tr()` labels, after the
  For You bubble switches): `isProactiveEnabled`, `isProactiveForAll`, `isProactivePushEnabled`,
  `isSavedCartsEnabled`, `isSavedCartsForAll`, all default off; saved through the generic
  `POST /api/shoofiAdmin/store/update` on the `shoofi` store doc. The numbers (`proactiveNudgeConfig`)
  still have no screen.

- `GET /api/nudges?lat=&lng=` → `{ nudges: [{ id, kind, priority, params }] }` (≤ 2, highest priority first,
  one per store; 400 without a valid location; any failure `{ nudges: [] }`).
  `POST /api/nudges/:id/event { event: seen|tapped|dismissed|never }` → 204 (400 bad id / event, 404 a
  nudge never served or pushed to this customer). Both `auth.required` + customer app-type only.
- Kinds (priority): `weekly_cart` (100, a `savedCarts` weekly cart on its day/hour; may carry `opensAt`),
  `usual_time` (80, a habits slot ±90 min at a store with ≥ 3 completed orders), `deal` (60, a running
  promotion or store-scoped promotable coupon at a store ordered from ≥ 2× in 60 d), `store_open` (40, a
  favourite store became orderable). Ids are deterministic: `<kind>~<part>~<part>`.
- In-app: a nudge shown ≤ 2 times; `dismissed` twice → the kind off 30 days; `never` → the kind off for
  good, in-app and push.
- Collections (central `shoofi`, keyed by the customer id string): `customerHabits` (rebuilt nightly),
  `proactiveNudgeStates` (TTL 120 d on `updatedAt`), `proactiveNudgePrefs`, `proactivePushes` (every push
  decision, TTL 120 d on `at`; skip reasons listed in the server doc), `proactiveStoreStates`.
- Push payload `data: { type: "nudge", nudgeId, kind, appName, savedCartId? }`; copy in
  `services/proactive/copy.js PUSH_COPY`, the customer's stored `language`.
- **App** (`feat/for-you-chat-freestyle`): `stores/nudges` (+ app-only kinds `weekly_offer` — the saved-cart
  offer — and `abandoned_cart`, a cart left 30+ min, once per cart), `hooks/useNudges.ts`,
  `components/for-you/NudgeCard.tsx`, `NudgesLoader.tsx`. The cards live in the chat's «اقتراحات إلك» tab
  (owner's call 2026-12-15: not on home); the Shoofi button on home (`components/ai-helper/AiHelperFab.tsx`)
  and the minimized bubble carry a red count of unseen ones; a tap opens the chat on that tab. A push tap
  routes through `utils/open-nudge-from-push.ts` (from `hooks/use-notifications.ts`) and posts `tapped`.

## 7s. Saved carts — the weekly cart and favourite meals (CORE invariant 38)
shoofi-server `feat/saved-carts` (open 2026-12-15), full contract `docs/saved-carts.md`. Tests
`test/integration/saved-carts.js`.

- Routes (`auth.required` + customer app-type only; off for the caller → GET `{ carts: [] }`, offer
  `offer: false`, writes `403 SAVED_CARTS_OFF`): `GET/POST /api/saved-carts`, `PATCH/DELETE
  /api/saved-carts/:id`, `POST /api/saved-carts/:id/used`, `GET /api/saved-carts/offer`,
  `POST /api/saved-carts/offer/answer`.
- `shoofi.savedCarts { customerId (string), kind: weekly|favorite_meal, appName, name, items (the order's
  lines exactly), itemsPreview, day 0–6|null, hour 9–21|null, active, remind, sourceOrderId, source:
  offer|repeat|manual, store {name_ar,name_he}, createdAt, updatedAt, lastUsedAt, lastRemindedAt }`;
  unique partial `weekly_one_per_store` on `{customerId, appName}` for `kind: "weekly"`; ≤ 10 favourites
  (`409 FAVORITES_LIMIT`). `shoofi.savedCartOffers` one row per (customer, store, order).
- Only a completed order (`COMPLETED_STATUSES`) of the caller, read from the store db
  (`409 ORDER_NOT_COMPLETED`, `400 ORDER_NOT_SAVABLE` for school / empty, `404 STORE_NOT_FOUND` for an
  unknown `appName` — no db handle is created).
- The weekly offer: a grocery store (`store-kind.js`), and > 3 distinct products or completed orders in 3
  of the last 4 Israel weeks; no active weekly cart there, no offer there in 30 days, < 2 declines. With
  no query it judges the latest completed order of the last 3 days (≤ 5 store reads).
- **App**: `screens/saved-carts/` (Account › «سلتي الأسبوعية ووجباتي»: order again through the chat,
  reminder day / switch, delete), `components/saved-carts/SaveFavoriteButton.tsx` on a received order
  (not a school order). Re-ordering goes through the chat's lines card (§7q), never straight to the cart.

## 8. Cross-repo consumers (inferred from endpoint surface — not verified against client repos)
- **Customer app** (`shoofi-app`/`shoofi-shopping`): `GET /api/menu`, `/api/menu/mock`, `/api/menu/search`, `/api/category/general/all`, `/api/getTranslations`, `/api/global-search`; listens for `menu_refresh`; sends `x-client-features: combo` from the bundle that renders combos (§6b). "For you":
  `POST /api/for-you/suggest` from `components/for-you/` + `screens/for-you/`, gated on the
  platform flags `isChatSuggestEnabled` / `isChatVoiceEnabled` / `isChatSuggestForAll` (entry shown to
  Shoofi employees only until the last is on; the mic is on-device speech-to-text in
  `hooks/useVoiceInput.ts`, shown only when the binary has the native module, and its transcript
  is sent as the same `text`); a card tap navigates to
  `menuScreen` with `productId` (`utils/open-store-at-product.ts`, wrapped by the
  `hooks/useOpenStoreAtProduct.ts` hook; marketing links — banner, story, push — use the same
  function), and the menu list opens the
  sheet by matching `products[]._id`: `AllCategoriesList` searches `categoryList[].products`;
  for tile-grid stores (`store.hasGeneralCategories`) `GeneralCategoriesList` receives the
  general categories, which carry NO `products` of their own, so it searches
  `generalCategories[].subCategories[].products` (and any direct `products`). Covered by
  `__tests__/components/general-categories-open-product.test.tsx`. Never navigate to the
  `meal` route for this — it is broken.
  Search inside a store (`screens/menu/components/StoreProductSearch.tsx`,
  `helpers/product-search.ts`): a client-side filter over the loaded menu, no server route
  (`POST /api/menu/search` covers all stores and returns at most 8 dishes per store). It matches
  `nameAR` and `nameHE` with spelling folded (أ/ا, ة/ه), one row per `_id`. Tile-grid stores search
  the visible `generalCategories[].subCategories[].products`, never `menuStore.categories`, which
  also holds categories under no visible tile. Out-of-stock products show dimmed, as on the page.
  AI helper (§7f): the floating persona `components/ai-helper/AiHelperFab.tsx` on home
  (`screens/explore.tsx`, `isAiHelperEnabled && (isAiHelperForAll || isShoofiEmployee)`, not in map
  mode; it hides the For-you home entry). A tap opens the taste onboarding (`screens/ai-helper/`)
  when `isAiHelperOnboardingEnabled` and `decideFabRoute` (`stores/ai-helper/index.ts`: not onboarded,
  not skipped in the last 7 days) says so, else the chat. The onboarding's cuisine tiles come from
  `GET /api/ai-helper/cuisines`, the avoid chips mirror `GUARANTEED_AVOID`, and the chat's first
  opener after it sends `onboarded: true` (`fromOnboarding` route param). With
  `isChatOrderingEnabled` the chat shows the cart dock and the cart chips (`components/for-you/`
  `CartDock.tsx`, `context-chips.ts`), sends `drink` / `sweet` with `cart`, and adds to the cart
  itself: a "+" (a stepper once in the cart) on every `SuggestionCard` and `CrossSellPill`, the
  options sheet `ChatProductSheet.tsx`, all through `hooks/useChatAddToCart.ts` +
  `helpers/chat-cart-line.ts`, which then asks `cross_sell` (§7f). Copy:
  `helpers/ai-helper-copy.ts` (onboarding, `ai_helper_avoid_*`, `ai_helper_avoid_best_effort`) and
  `helpers/for-you-copy.ts` (`for_you_reason_you_like`, `for_you_reply_opener_onboarded` /
  `opener_stated` / `drink_*` / `sweet_*` / `cross_sell`); `SuggestionCard` counts `you_like` as a
  personal tag. With `isChatMinimizeEnabled` (§7g) the chat minimizes into the floating
  `ChatBubbleOverlay` (mounted in `components/layout/app-container/index.tsx`); a tap brings the same
  conversation back.
  Store cards (`screens/stores/components/item.tsx`, used by home, the store lists and search)
  render the server's `store.isNew` as a "جديد"/"חדש" badge (CORE invariant 25).
  Categories and explore (verified 2026-10-30, all before login, the **[public]** routes of CORE
  invariant 27): `POST shoofiAdmin/category/list` (`App.tsx` boot), `GET category/general/all` and
  `GET shoofiAdmin/explore/categories-with-stores-v2` (`screens/explore.tsx`). `stores/shoofi-admin`
  still defines v1 explore, `explore/clear-cache` and `explore/cache-stats` calls, but nothing calls
  those methods.
- **Partner app** (`shoofi-partner`): product write + ordering endpoints; sends `app-type: shoofi-partner` to see hidden products; listens for `product_updated`. Search on the products list and the stock screen folds spelling (`helpers/menu/search-text.ts`: أ/ا, ة/ه, ى/ي, vowel marks, Hebrew final letters) for display filtering only; `outOfStockExtras` keys stay the exact `nameAR`. The product calls are all in `stores/menu/index.ts`, made with `Authorization: Token` and `app-name` set to the current store (`@storage_storeDB`, set together with the token by `switchStore`). They are: `insert`/`update` (`screens/admin/product/add`), `delete` (v1 `screens/menu/components/categoryItemsList.tsx`; in v3 «حذف المنتج» at the bottom of the product screen, with a confirm, a 409 `PRODUCT_REFERENCED_BY_COMBO` listing the combos, since shoofi-partner#130), `update/isInStore` (stock screen, product items, the order list), `update/isInStore/byCategory`, `update/quantity`, `update/activeTastes` (`screens/admin/stock-management`), `update/isHidden` (v1 product items; v3 sends it from the product screen's «مخفي عن الزبائن» switch after the main save succeeds, edit mode only) and `update/order` (`screens/admin/products-order`). These are exactly the **[admin|own store]** routes (§7). `GET extras` is defined there but nothing calls it. **Extras editor** (verified 2026-12-01, shoofi-partner#130): the v3 product screen (`screens/admin/product/add/index.v3.tsx`) renders `components/admin/ExtrasManager` (`embedded`) in its last card, «الإضافات (اختياري)», on the same `extras` state its save sends — so the save writes the card's list (`[]` after deleting all) and a product nobody touched there keeps its extras as loaded; the weight extra is hidden there (`hideWeightExtra`) and still rebuilt by the weight section. Between 2025-09-03 (v1 block commented out) and that PR the partner app had **no** extras editor. `ExtraEditModal` keeps extra-level fields its form does not show (`unit`, `freeCount`, import fields) when the type is unchanged; a type change starts clean. Checks (shoofi-partner#130, `helpers/menu/extras-validate.ts`): the editor runs `validateExtra` on the extra being edited and saves nothing until it passes — a single/multi with ≥1 option; Arabic **and** Hebrew names on the extra (a grouped member may leave its own empty) and on every option; option/area prices finite, ≥ 0, ≤ 2 decimals (typed as strings, "2,5" accepted, numbers on save); no duplicate `nameAR` in one extra; multi `maxCount` an integer ≥ 1 or absent (= no limit; empty field drops the key — v1 rewrote missing/0 to 1) and `defaultOptionIds.length ≤ maxCount`; counter/weight `step > 0`, `min ≥ 0`, `max > min`, `min ≤ defaultValue ≤ max`, `price ≥ 0` (counters now have a unit-price field; before, a partner-made counter always cost ₪0) and no `options`. The product screen runs only `serverRejects` (exactly the server's `REJECT_CODES`, pinned by a test that reads `utils/catalog-lint.js`) over the whole list before sending, so a legacy gap the server accepts never blocks an unrelated edit; a `400 CATALOG_INVALID` lists the refused issues by extra/option name (the body's `issues` also carries warnings and repaired ones, which are dropped). A save that succeeds with `lintIssues` (the codes the server keeps, minus `autoRepaired`) shows them in an alert in the owner's words (`fromServerWarnings`): «تمام» goes back, «ابقَ وصلّح» stays (edit mode only). A group's title/order/`freeCount` come from its `isGroupHeader` row (before #130 from `extras[0]`, which on imported menus is an unnamed member — the card showed a blank title and «تعديل المجموعة» wrote the empty names onto the header). Deleting an extra or a group asks first; the screen warns that the popup's «حفظ» still needs «حفظ التغييرات» and asks before leaving with unsaved changes. v3 offers no «وزن» type for a new extra (weight is the product's own section). The reuse chips («البحث عن إضافات موجودة», v3) are built by `helpers/menu/existing-extras.ts` from the extras on the store's OTHER products in `menuStore.categories` (one chip per titled group or ungrouped extra, merged by type + title + option names with a `usedIn` count; combos, weight extras, untitled groups and what the product already has are left out); a tap copies it with new extra/group ids (option ids kept, so `defaultOptionId(s)` still match). Before that (v1 still) they came from central `shoofi.categories[].extras` matched against a menu category id and were almost always empty. Out of stock follows a rename (shoofi-partner#130, `helpers/menu/out-of-stock-rename.ts`): after a v3 product save, an option matched by extra id + option id whose loaded `nameAR` was in `outOfStockExtras` and whose name changed gets the new name written sold out (`{ name, outOfStock: true }`); the old name is kept, as the server's spellcheck accept does (CORE invariant 17), since another product may still use it. Best effort after the save; v1 and other apps still have the old behaviour (a rename there puts the option back on sale). The v3 card marks sold-out options «غير متوفر». Categories (verified 2026-10-30): the two public reads, `POST shoofiAdmin/category/list` (`App.tsx` boot, `stores/shoofi-admin`) and `GET category/general/all` (`screens/explore.tsx`). Since shoofi-partner#147 (open, 2026-12-20) it writes one thing: hide/show a category from the v3 products list (`components/products-v3/ProductsListV3.tsx` «إخفاء» / «إظهار» with a confirm, `menuStore.updateCategoryIsHidden` → `POST admin/category/update/isHidden`), and the same list has a hide toggle on combo rows (product `update/isHidden`) and an hours chip from `activeHours` (read-only; hours are edited in the admin web). `screens/menu/menu.v3.tsx` refreshes on `category_updated` (CORE invariants 27, 39).
- **Admin web** (`shoofi-delivery-web`/`shoofi-admin`): category CRUD, product ordering/migration, translations CRUD, store config toggles (`isStockManagment`, `hasGeneralCategories`). "סוגי מנות (בשבילך)" at `/admin/dish-types` (`src/views/admin/dish-types/DishTypes.tsx`, API wrappers `src/apis/admin/dish-taxonomy.ts`): approve/reject/edit dish types, the "מוצרים לבדיקה" review list, run history with token counts, and a manual run. Platform flags `isChatSuggestEnabled` / `isChatVoiceEnabled` / `isChatSuggestForAll` ("For You — Open To All Customers"; off = Shoofi employees only) under Settings → Shoofi, and the AI helper's `isAiHelperEnabled` / `isAiHelperForAll` / `isAiHelperOnboardingEnabled` / `isChatOrderingEnabled` beside them (`src/views/admin/settings/ShoofiSettings.tsx`, §7f), then the chat's `isChatMinimizeEnabled` / `isChatMinimizeForAll` (§7g). Product routes it calls, all through `utils/http-interceptor` (`Bearer`, `app-type: shoofi-admin`): `GET admin/product/:id`, `insert`, `update` (`views/admin/product.tsx`), the same three plus `import-index` (`views/admin/stores/ImportCategoriesProducts.tsx`), `delete`, `order/:categoryId`, `update/order-per-category`, `reset-order/:categoryId`, `migrate-orders` (`views/admin/Products.tsx`; the same page searches product names across all categories of the chosen store, client-side over its `GET /api/menu` via `utils/menu-product-search.ts` — hidden and out-of-stock included; a product in no existing category cannot appear), and `product/mock-store/:x` + `product/create-from-mock` (`views/admin/stores/CreateProductFromMock.tsx`). The "העתקת תפריט" screen (`/admin/stores/menu-copy`, `src/apis/admin/menu-copy.ts`, shoofi-delivery-web branch `feat/admin-menu-copy`) is the only caller of `admin/menu/copy` and `admin/menu/copy/:runId/rollback` (§7n). It does NOT call `update/quantity` or the other availability toggles; those come from the partner app. `src/apis/admin/product/product-order.ts` (`bulk-reorder`, `update/order`) is imported by nothing. The store form's "تاريخ الافتتاح" (`launchDate`, `src/views/admin/stores/StoreForm.tsx`) and Settings → Shoofi → "New Stores" (`newStoreWindowDays`) drive the store card's "new" badge (CORE invariant 25). Category and explore routes (verified 2026-10-30, all through `axiosInstance`, the **[admin]** routes of CORE invariant 27): `views/admin/categories.tsx` + `AddCategory.tsx` (`shoofiAdmin/category/*`, `category/by-general/:id`), `CouponForm.tsx` / `CouponTemplatePicker.tsx` (`GET shoofiAdmin/category/list`), `general-categories/{GeneralCategoriesList,GeneralCategoryForm}.tsx` (`category/general/*`), `store-categories/{StoreCategoriesList,StoreCategoryForm}.tsx` (`store-category/*`; since shoofi-delivery-web#584 the form has a «hidden from customers» checkbox and from/to hours, `category-hours.ts`, and sends `isHidden` + `activeHours` on every add/update — CORE invariant 39), `stores/ImportCategoriesProducts.tsx` and `StoresList.tsx` (both families), `components/admin/MockProductSelector.tsx` (`all/by-store`), `ApiMonitor.tsx` (`explore/{cache-stats,clear-cache,clear-cache-keys}`). The exception: `apis/admin/category/get-categories.ts` (`GET admin/categories/:page`, `StoreForm.tsx`) uses plain `axios` with no token. `GET /api/store/get/:appName` (all through `axiosInstance`): `components/Navbars/AdminNavbar.js`, `DriverAvailabilityMonitor.tsx`, `settings/ShoofiSettings.tsx` (`shoofi`), `accounting/{AccountantFileNumber,BankAccountDetails,ContractDetails}.tsx`, `generate-stores-summaries.tsx`, `product.tsx`, `stores/StoreData.tsx`.

## 9. Known status (human-confirmed) — what's a bug vs. by-design
Each item below was reviewed with the product owner. Respect these verdicts.

- **CONFIRMED BUG — `update/isInStore/byCategory` cache-clear is commented out**
  (`product.js`) → stale menus after a bulk category toggle. Fix: restore
  both `clearStore(appName)` and `clearStore(\`${appName}_schoolProject\`)`. (Backlog #1.)
- **CONFIRMED BUG — `GET /api/menu` vs `POST /api/menu/refresh` diverge.**
  `refresh` is a *real, admin-triggered* action ("Refresh Menu Cache", audited)
  that re-caches under the same key `GET /api/menu` reads — but builds a
  different payload (`id.$oid` general-category matcher `menu.js`; omits
  `outOfStockExtras`/`supportedGeneralCategoryIds`), so clicking Refresh degrades
  the live menu for up to the 5-min TTL. Fix: **extract one shared menu-builder
  function** both endpoints call so they can't drift. (Backlog #2.)
- **CONFIRMED DEAD — remove `lib/indexing.js`.** The lunr index targets
  non-existent fields (`productTitle/productTags/productDescription`, expressCart
  legacy) → indexes nothing, yet runs on every product write. Real search is the
  regex in `/api/menu/search`. Fix: remove `lib/indexing.js` and its `indexProducts`
  call sites in `product.js`. (Backlog #3 — touches product-write paths, test after.)
- **BY DESIGN — do NOT change:** `translations.js` reads a header literally
  named `shoofi` because **translations are global/platform-wide by design**, not
  per-store. This is intentional; leave it. (Do not "fix" it to `app-name`.)
  _Note (2026-10-26, not a verdict change):_ only the READ uses that header. The three panel
  WRITE routes pick the DB from `app-name` (default `shoofi`). The admin panel sends
  `app-name: 'shoofi'`, so it lands correctly, but any other caller can write into a store DB
  where nobody reads. Code writes go through `writeOwnedTranslation`, which is pinned to the
  central DB (CORE invariant 24).
- **FACT (not a bug) — `supportedCategoryIds` are strings**, compared via
  `{$toString:'$_id'}` (`menu.js`). Don't switch to ObjectId comparison
  without a data migration.

## 9b. Menu agent — initial backlog (human-confirmed, safe to act on)
In priority order. #1–#2 are pure menu-domain. #3 touches product-write paths, so
run `npm run lint` + relevant tests after. Confirm the cross-repo/order-flow
risk item stays untouched.
1. Restore the commented-out cache-clear in `update/isInStore/byCategory`.
2. Extract a single shared menu-builder used by both `GET /api/menu` and
   `POST /api/menu/refresh`; delete the divergent `refresh` logic.
3. Remove the dead `lib/indexing.js` and its call sites.
- **Recorded risk, do NOT act (human-review boundary):** server trusts
  client-sent extras prices (§4). Any fix lives in the order-create path, not here.

## 10. Legacy — ignore (per `CLAUDE.md`)
`views/`, server-rendered admin pages, `lib/cart.js` (session cart; live orders go
through `/api/order/create`), Stripe/PayPal flows, and the `db.menu`/`db.variants`
collections (declared but unused). The active catalog uses
`products` / `categories` / `general-categories`.
