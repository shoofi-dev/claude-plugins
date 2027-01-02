---
domain: menu-catalog
last-verified: shoofi-server + shoofi-app @feat/deal-price-on-menu (open PRs, not merged) / 2026-12-26 (invariant 18: the display-only dealPrice of a certain percent deal); shoofi-server@feat/category-hide-and-hours + shoofi-partner#147 + shoofi-delivery-web#584 (all open) / 2026-12-20 (invariant 39: category hide route + activeHours post-cache filter; invariant 27 partner category hide; invariant 36 audit entry; store-category/update clears both cache keys); shoofi-server@feat/admin-image-generate + shoofi-delivery-web@feat/admin-image-generate (open) / 2026-12-16 (reference §7p: store cover by the creator's rules, product photo, review); shoofi-server + shoofi-app@fix/for-you-group-and-options (open) / 2026-12-15 (invariant 19: the "+" applies optionMatch, every chat add is said, «عدّل» edits the line in place, the dock edits lines; invariant 37: group_ask + the app's person-by-person walk, ordering verbs are fillers, one-store popular uncapped); shoofi-server@fix/for-you-chat-real-prompts + feat/for-you-chat-freestyle + feat/proactive-nudges + feat/saved-carts, shoofi-app@fix/for-you-chat-help-topics + feat/for-you-chat-freestyle (all open) / 2026-12-15 (invariant 11: bread named after a dish is a `side` (ungated), grocery stores indexed by name with storeKind grocery; invariant 37 free-style chat - help_topic, content-free opener, understood filters, budget, group, groceries, reorder; invariant 38 proactive nudges + saved carts - own flags, customer-app token only, push caps, delete cleanup; reference §7q-§7s); shoofi-server@fix/busy-ends-at-close / 2026-12-12 (invariant 30: a busy never outlasts the store's hours — capBusyAtClose on write, isBusyOutsideHours in the cron, isStoreOpenNow(openHours, at) returns closesAt); shoofi-app#194 (feat/search-results-while-typing, open) / 2026-12-10 (reference §7o: the full search results show while typing, not after Enter); shoofi-server@feat/search-dish-server-fields 4266bfe1 / 2026-12-06 (reference §7o: POST /api/menu/search per-dish price (category discount applied), originalPrice/discountPercent, img, soldByWeight, hasRequiredOptions, onMenu from services/search/dish-fields.js; platform flag isSearchDishPhotosEnabled gates the app's after-Enter dish carousel); shoofi-server@fix/HIGH-RISK-order-route-findings 4b62663e / 2026-11-28 (invariant 36: update/isInStore|quantity|isHidden answer 404 on no match, calendar enable/hour(/multi) 500 on error; partner menuStore wrappers reject); shoofi-server@feat/partner-action-trail (invariant 36 + reference §2: who changed a product or the store, product-update-history, the actor on store-update-history, the partner app in the admin audit log; uncommitted worktree on origin/main 2b31f1d2) / 2026-11-28; shoofi-server@fix/coupon-strip-benefit-promo-audit 6c1a7770 / 2026-11-19 (reference §2 writers: the auto store-page subtitle of a coupon draft is the title plus the condition, withBenefit); shoofi-server@feat/admin-menu-copy (invariant 35 + reference §7n — copy one store's whole menu into another: new ids + full remap, availability and discounts reset, replace + 7-day rollback, gated by PRICE_EDIT_ROLES (no accountant); scope adds menu-copy.js and clone-from-template.js) / 2026-11-17; shoofi-server@feat/kopa-qr-shared-menu / 2026-11-13 (invariant 34 + reference §7m: the QR menu SHARES the app menu - kopaQrProductRules / kopaQrCategoryRules, qrOnly needs isHidden, qrPrice on the base price with the category discount, 20 s public cache); shoofi-server@feat/kopa-phase8 (invariant 34 + reference §7m — Kopa phase 8 QR menu: its own catalog kopaQrCategories/kopaQrItems, copied once, public read; uncommitted worktree) / 2026-11-13; shoofi-server@feat/kopa-phase7 (invariant 33 + reference §7k — Kopa phase 7a product writes: /api/kopa/products/{insert,update,is-in-store,is-hidden,delete} mount routes/product.js handlers behind KOPA_OWNER + sameStoreAsGate; uncommitted worktree) / 2026-11-12; shoofi-server@feat/kopa-phase1 (invariant 33 — Kopa phase 2 category writes + phase 3 till-only meta, /api/kopa/{categories,meta,kitchens}; uncommitted worktree) / 2026-11-11; shoofi-server@feat/kopa-phase1 (invariant 32 — Kopa product and extras stats, /api/kopa/{products,extras}/stats; uncommitted worktree on origin/main cf25d5c2) / 2026-11-11; shoofi-app@design/round-2 67d4533 (invariant 29 — where the app draws option icons; the app files are committed) / 2026-11-08; shoofi-server@feat/store-closed-until (invariant 31 — special hours closedUntil / closedDays on isStoreClose, the same cron; invariant 28 partner fields; /api/store/holiday/* removed) / 2026-11-08; shoofi-server@feat/timed-busy-prep-extra (invariant 30 — timed busy busyUntil, extra prep time prepExtra, the expiry cron; invariant 28 partner fields) / 2026-11-07; shoofi-server@feat/prep-time-suggestion-field (invariant 28 — prepTimeSuggestion, a partner store field) / 2026-11-07; shoofi-server@feat/menu-admin-out-of-store-until (invariant 4 — outOfStoreUntil, the 07:00 restore, store-wide outOfStockExtras) / 2026-11-08; shoofi-server@fix/voice-sounds-alike + shoofi-app@feat/chat-sounds-like (invariant 14 — a misheard dish name found by its consonant skeleton, soundsLike) / 2026-11-02; shoofi-server@feat/chat-store-focus + shoofi-app@feat/chat-store-focus (invariant 14 — "do THEY have", store_no_match, otherThan) / 2026-11-01; shoofi-app@feat/chat-stay-in-chat (invariant 19 — the chat never leaves by itself: card tap + menu controls in the sheet) / 2026-11-01; shoofi-server@fix/onboarding-cuisines-closed-stores (invariant 19 — onboarding cuisines from ALL the area's stores, open + closed) / 2026-11-01; shoofi-server@feat/support-agent (invariant 16 — MODELS.support + converse(), the support assistant) / 2026-11-01; shoofi-server@9a07c2fb (feat/coupon-detail-link — invariant 18, the three public-coupon filters stay separate) / 2026-10-31; shoofi-server@feat/marketing-generate (MODELS.marketing + 5.5 price rows + artlist usage rows, invariant 16) / 2026-10-30; shoofi-server@feat/extras-icons-pipeline (extras icons catalog + map.json, invariant 29) / 2026-10-30; shoofi-server@fix/catalog-admin-auth (category/explore route auth, public store card, invariant 27) / 2026-10-30; shoofi-server@fix/store-update-auth (who may save a store document, invariant 28) / 2026-10-30; shoofi-server@fix/product-admin-auth (product route auth, invariant 26) / 2026-10-30; shoofi-server@feat/store-launch-date (store launchDate / isNew, invariant 25) / 2026-10-28; shoofi-server@64bfaf6c (fix/campaign-row-public-coupons — حملات coupons) / 2026-10-26; shoofi-server@514d1a4b (feat/store-card-deal-badge — store-card promotions) / 2026-10-26; shoofi-server@9cf91e62 + uncommitted feat/coupon-drafts worktree (translations, invariant 24) / 2026-10-26; rest shoofi-server@1870b2ff / 2026-10-19
scope: server-first (shoofi-server; clients mostly render what the server assembles)
reference: ./reference.md   # data model, endpoint tables, flows, options/extras detail
---

# Menu / Catalog — CORE (always read)

Products, categories, menu assembly, options/extras, availability & stock, catalog i18n.

## Scope
Kopa's menu slice: `routes/kopa/products.js` + `services/kopa/products.js` (invariant 32),
`routes/kopa/menu-write.js` + `services/kopa/menu-write.js`, `routes/kopa/menu-meta.js` +
`services/kopa/menu-meta.js` and `routes/kopa/products-write.js` (invariant 33); the QR menu
`routes/kopa/qr-menu.js`, `routes/kopa/qr-menu-public.js`, `services/kopa/qr-menu.js`,
`services/kopa/qr-menu-cache.js` (invariant 34); the gates are `services/kopa/access.js`.
Server: `routes/menu.js`, `routes/product.js` (and its gate `services/catalog/product-access.js`), `routes/category.js`, the catalog slice of
`routes/store.js` (the category gate `services/catalog/category-access.js`, the public store card
`services/catalog/public-store.js` — invariant 27, and who may save the store document,
`services/catalog/store-update-access.js` — invariant 28; timed busy and extra prep time,
`services/catalog/store-timed-status.js` + `utils/crons/store-timed-status-cron.js` — invariant 30,
and special hours on the same two files — invariant 31),
`routes/translations.js`, the search's per-dish photo and price `services/search/dish-fields.js`
(reference §7o),
`services/translations/owned-translations.js` (rows
written by code — invariant 24), `routes/global-search.js`, `utils/menu-cache.js`,
`utils/order-stock.js` (stock semantics only), `utils/weight-extra-invariant.js`,
`utils/general-category-order.js` (tile order),
the admin's «צור בעזרת AI» store cover / product photo / category icon `services/catalog/image-generate*.js` +
`routes/catalog-image-generate.js`, the cover order of a store save `services/catalog/cover-order.js` (reference §7p),
the menu copy between stores `services/catalog/menu-copy.js` + `routes/admin/menu-copy.js`
(invariant 35), the action trail of product and store writes `services/audit/actor.js` +
`services/audit/product-update-history.js`, and the partner half of
`middleware/admin-audit-middleware.js` (invariant 36), the template-store product clone behind create-from-mock
`services/catalog/clone-from-template.js` (`cloneProductForStore`; it KEEPS the template's `_id`s),
`utils/catalog-lint.js` (the extras lint rules), `services/catalog/catalog-lint.js` (the
worklist writer + nightly run), `routes/admin/catalog-lint.js`, `utils/crons/catalog-lint-cron.js`,
a category's hide and daily hours `services/catalog/category-hours.js` (invariant 39),
the combo-deals trio `utils/combo-validation.js`, `services/menu/combo-snapshots.js`,
`utils/client-features.js`, the store launch date / "new" badge `utils/store-launch.js`
(store-list enrichment only; invariant 25), and the "For you" suggestions — `services/ordering-intelligence/`
(incl. the server gate `access.js`, the Claude cap `chat-limits.js` and the served log `served-log.js`;
the chat's message reading `chat-intent.js` and the free-style turn `chat-turn.js`, `chat-filters.js`,
`bundle.js`, `grocery.js`, `reorder.js`, `store-kind.js` — invariant 37), the proactive nudges
`services/proactive/` + `routes/nudges.js` + `utils/crons/proactive-nudges-cron.js` and the saved
carts `services/saved-carts/` + `routes/saved-carts.js` (invariant 38; app `stores/nudges/`,
`hooks/useNudges.ts`, `components/for-you/NudgeCard.tsx`, `utils/open-nudge-from-push.ts`,
`screens/saved-carts/`, `components/saved-carts/`, `hooks/useChatLines.ts`, `helpers/chat-lines.ts`)
(the catalog-facing parts are `index-builder.js`, `dish-types.js` and the live re-check in
`suggest-service.js`; ranking/taste/open-stores ride along), `routes/for-you.js`,
`utils/crons/suggest-index-cron.js`, `bin/build-suggest-index.js`, and the dish labelling behind
it — `services/ordering-intelligence/{taxonomy,product-labeler,craving}.js`,
`utils/crons/product-labels-cron.js`, `routes/admin/dish-taxonomy.js`, `bin/label-products.js`
(admin web: `src/views/admin/dish-types/DishTypes.tsx`, `src/apis/admin/dish-taxonomy.ts`), and the
monthly menu spellcheck — `utils/menu-spellcheck-text.js`, `services/catalog/menu-spellcheck.js`,
`utils/crons/menu-spellcheck-cron.js`, `routes/admin/menu-spellcheck.js` (admin web:
`src/views/admin/stores/MenuSpellcheck.tsx`, `src/apis/admin/menu-spellcheck.ts`), the shared
extras catalog and the option icons map (invariant 29) — `utils/extras-icons/`,
`services/catalog/extras-catalog.js`, `services/catalog/extras-icons-sync.js`,
`utils/crons/extras-icons-sync-cron.js`, `routes/admin/extras-catalog.js`,
`scripts/seed-extras-catalog.js` (app: `utils/extras-icons.ts`,
`components/extras-controls/ExtraOptionIcon.tsx`, drawn by `CheckboxGroup`, `RadioGroup`,
`Counter` and `PizzaToppingGroup` — committed on shoofi-app `design/round-2`, PR #87), and what the
AI helper's taste profile does to suggestions — `services/ordering-intelligence/avoid.js`, the
profile hooks and chat-ordering modes in `suggest.js` / `suggest-service.js`,
`utils/extras-required.js`, and `GET /api/ai-helper/cuisines` (`routes/ai-helper.js` →
`ai-helper-service.js`) (app: `components/ai-helper/`, `screens/ai-helper/`, `stores/ai-helper/`,
`components/for-you/` — incl. the minimized-chat bubble — and the chat's quick add
`hooks/useChatAddToCart.ts` + `helpers/chat-cart-line.ts`). Who owns a profile and the login
merge are the customers domain's; the cart the quick add writes into and the deferred in-chat
checkout are the orders domain's.
Docs: `docs/stock-management.md`, `docs/menu-search.md`, `docs/sold-by-weight.md`,
`docs/menu-import-issues.md` (the worklist — now also documents the `lint` phase),
`docs/combo-deals.md`, `docs/store-launch-date.md`, `docs/for-you.md`, `docs/menu-spellcheck.md`, `docs/ai-helper.md`,
`docs/proactive-nudges.md`, `docs/saved-carts.md`,
`docs/extras-icons.md`, `docs/menu-copy.md`.
Mostly **server-first**: catalog data is server-owned and clients render it — but if a task
needs a client change (partner product screens, customer menu display), do it full-stack,
one PR per repo.
**Not yours:** order creation/status, payments, delivery, auth. ⚠️ `utils/order-stock.js` is
**shared with the order flow** (called on confirm/cancel) — treat edits there as a review
boundary and say so in the PR.

## Invariants — never weaken
1. **Multi-tenant scoping:** every query goes through
   `const db = await getOrInitializeDb(req.headers['app-name'], req.app.db)`.
   Central = `req.app.db['shoofi']`. A wrong DB leaks one store's catalog into another —
   the worst failure in this domain.
2. **CACHE RULE — any write that changes menu output MUST clear BOTH keys:**
   `menuCache.clearStore(appName)` **and** `menuCache.clearStore(\`${appName}_schoolProject\`)`.
   Missing one serves a stale menu for up to the 5-minute TTL. Menu cache is **customer-only** —
   admin/partner bypass it, so never add caching there (hidden products would leak).
3. **Displayed price is derived at READ time** from the category's `discountPercent` (max across
   the product's categories). The stored `product.price` is **not** what the customer sees.
4. **Stock invariant** (stock-managed stores, `store.isStockManagment`): `quantity <= 0` ⟺
   `{ isInStore:false, outOfStockByQuantity:true }`. **Human-confirmed: applies to ALL products,
   no exceptions.** Decrement only on order confirmation; restore only re-enables products that
   were `outOfStockByQuantity` (never un-hides a manual disable).
   **Timed "off until…"** (`outOfStoreUntil`) is a separate, manual switch, and only the 07:00
   Asia/Jerusalem cron turns it back on (`restoreTemporaryOutOfStoreProducts`,
   `utils/crons/products-in-store-update.js`): nothing checks it at read time, so a product whose
   time has passed stays off until the next 07:00 run. `GET /api/menu` projects it for
   `shoofi-partner` / `shoofi-admin` only (never the customer menu or its cache).
   **Sold-out extras** (`store.outOfStockExtras`) are store-wide by option `nameAR` — there is no
   per-product switch. Detail: reference §5.
5. **`supportedCategoryIds` are STRINGS**, compared via `{$toString:'$_id'}`. Don't switch to
   ObjectId comparison without a data migration.
6. **Product ordering** comes from `categoryOrders[categoryId]`, falling back to legacy `order`.
   **General-category tiles** (`<appName>.general-categories`, `hasGeneralCategories` stores) are
   served by `order` through ONE comparator, `sortGeneralCategories` (`utils/general-category-order.js`):
   numeric `order` ascending, a missing/invalid `order` **last**, ties by string `_id`. `GET /api/menu`,
   `POST /api/menu/refresh`, `GET /api/menu/mock` and the admin list
   (`GET /api/category/general/all/by-store`) all use it, so admin and app agree. Never return
   this collection unsorted: natural (insertion) order is what the app renders, which is how
   super-abu-shaqra's "ملحمه" was saved first (order 0) and served 27th of 28 (2026-10-22).
   Both reorder routes (`POST /api/store-category/update-order`,
   `POST /api/category/general/update-order`) clear both cache keys (invariant 2), and so do the
   tile writes `POST /api/category/general/{add, update/:id}` and `DELETE /api/category/general/:id`
   (`clearMenuCaches`, `routes/category.js`).
7. **By-weight price invariant:** a by-weight product stores its weight as an extra of
   `type:"weight"` (`{min,max,step,defaultValue,price,unit?}`, `price` = price of ONE step) and
   must satisfy `product.price === extra.price * (defaultValue / step)` to the agora. Which
   products it binds to: a product with `soldByWeight === true` (the weight extra whatever
   sits beside it) or, unflagged, a product whose ONLY non-header extra is the weight
   (`selectWeightExtra` / `getWeightExtra` in `utils/weight-extra-invariant.js`). Every
   writer of `product.price` or `extras` re-derives `extra.price` from the product price in
   the same write: product create/update/create-from-mock (`normalizeWeightExtraPrice`) and
   `services/catalog/bulk-price-update.js`. Never add a product-price writer that skips it.
   See `docs/sold-by-weight.md` for the flag, the unit, and the rollout scripts.
8. **A BULK TOOL MAY NOT WRITE A PRICE IT CANNOT INTERPRET.** Invariant 7 is about keeping
   the two prices consistent; this one is about the two prices a *file* cannot express:
   - **`price: 0` means "not for sale"** — `utils/crons/hide-zero-price-products.js` hides
     every product carrying it. So a **blank** cell in an import/price file is NOT 0. Parse it
     to `null` and omit the field; only an explicit 0 is posted. `POST
     /api/admin/product/update` writes only the keys it receives
     (`if (req.body.price !== undefined)`), so **omitting is the whole mechanism**.
   - **A by-weight product's price cannot be taken from a sheet at all.** By invariant 7 it is
     the price of `defaultValue` and the per-step rate is re-derived from it — so a bare
     number with no unit rewrites the per-kilo rate too, invisibly, with no audit trail on
     product updates. Bulk tools **skip these and report them by name** for a human to edit;
     they do not guess. (`bulk-price-update` is the exception and may write, because its file
     is a round-trip of our own export and the units are ours.)

   `GET /api/admin/product/import-index` computes `isByWeight` in the aggregation so the extras
   never travel to the browser. It answers **both** halves of invariant 7's test: flagged
   (`soldByWeight === true` plus exactly one non-header `weight` extra, however many other
   extras sit beside it) and legacy-unflagged (the sole non-header extra is the weight one).
   It deliberately does **not** also require `step > 0 && defaultValue > 0` the way
   `isSoldByWeightProduct` does — that pair decides how to *price*, while this flag decides
   whether a bulk tool may *overwrite* a price, and a flagged product with a malformed weight
   extra is the last one to hand to an importer. Consumers must treat a **missing**
   `isByWeight` key as "this server is too old to tell me" and say so out loud: the aggregation
   sets it on every row, so absence never means "this store has no by-weight products".
9. **Extras are linted on every product write** (`routes/product.js` insert / update /
   create-from-mock → `catalogLint.lintForWrite`, rules in `utils/catalog-lint.js`). The lint
   runs AFTER `normalizeWeightExtraPrice`, on the extras about to be saved. Three outcomes, by
   code, not by severity:
   - **auto-repaired and saved** (`autoRepaired: true` on the issue): `EMPTY_OPTION_ID`
     (the #205 planner — fresh admin-editor-shaped id, blank `defaultOptionId` /
     `defaultOptionIds` entry follows it when exactly one option was empty, cleared otherwise),
     `DUPLICATE_OPTION_ID` (the LATER duplicate is re-id'd; the first keeps its id — past
     orders, reorder and amend resolve against it), `DEFAULT_NOT_IN_OPTIONS` (dropped);
   - **refused with `400 { code: "CATALOG_INVALID", issues }`** — `REJECT_CODES` =
     `PIZZA_AREA_VOCAB`, `SINGLE_WITHOUT_OPTIONS`. Nothing is written and no cache key is
     cleared. Both admin editors (delivery-web + partner `ExtraEditModal`) always write all
     three pizza areas, so a product they produce never trips this;
   - **saved anyway, recorded, returned as `lintIssues`** — everything else (warnings and
     `REQUIRED_GROUP_ALL_OUT_OF_STOCK`, which is critical but is a stock state, not a data
     defect). Recorded on the store's `menu-import-issues` (phase `lint`) via
     `recordProductLintIssues`, scoped to that product, BLOCKED rows excluded.
   A product with no issues takes exactly the path it took before — same response body, no
   `lintIssues` key. `POST /api/admin/product/update` lints only when the request sends
   `extras`; an image-only or price-only save is never refused for defects it did not touch.
   Rule table, codes and the nightly run: reference §4 and §7b.
10. **COMBO PRODUCTS REFERENCE, NEVER COPY** (`docs/combo-deals.md`). A combo is a product
   *kind* — `productType: "combo"` (absent / `""` / `"regular"` are all regular) carrying
   `combo.sections[{ id, nameAR, nameHE, order, count, options[{ productId, surcharge }] }]`,
   whose options point at real products of the SAME store. Nothing about a component is ever
   stored on the combo: the menu embeds a live snapshot at read time and the order pricer
   re-reads the component's extras from the catalogue. What keeps that sound:
   - **Every write runs `utils/combo-validation.js`, in order:** `parseComboBody`
     (`PRODUCT_TYPE_INVALID`, `COMBO_NOT_JSON`; a `combo` body on a regular product is
     **dropped**), `validateComboShape` (non-empty sections, unique section ids, a name,
     numeric `order`, integer `count ≥ 1`, non-empty options, `productId` unique per section,
     `surcharge ≥ 0` defaulting to 0 — and the definition is **normalised to exactly those
     fields**, so a `product` snapshot a client echoes back from the menu is never persisted),
     `validateComboProductFields` (`COMBO_SOLD_BY_WEIGHT`; `COMBO_PRICE_REQUIRED` — `price`
     must be > 0 because 0 means "not for sale", invariant 8), then `validateComboReferences`
     with **ONE** `products.find` projected `{ productType, soldByWeight }`:
     `COMBO_COMPONENT_NOT_FOUND`, `COMBO_SELF_REFERENCE`, `COMBO_NESTED` (no combo inside a
     combo), `COMBO_COMPONENT_SOLD_BY_WEIGHT`. Every refusal is
     `400 { message: "Invalid combo", code: "COMBO_INVALID", errors: [{ code, sectionId?, productId?, … }] }`.
   - **Demotion is a `$unset`.** Update keeps omit-to-skip: with neither `productType` nor
     `combo` in the request the stored kind is untouched (an image-only save from the partner
     app). The web form always sends `productType`, so `productType=regular` on a stored combo
     is a demotion and the route `$unset`s `productType` + `combo` — the write is `$set` of the
     whole spread document, so deleting the keys from it alone would write nothing. Reference
     checks run only when `combo` or `productType` was actually sent.
   - **A referenced product cannot be deleted on its own.** `POST /api/admin/product/delete`
     answers `409 { code: "PRODUCT_REFERENCED_BY_COMBO", data: { combos: [{ _id, nameHE, nameAR,
     blockedProductIds }] } }` (query on `combo.sections.options.productId`). Deleting the
     combo together with its parts in one request is allowed — the combo is excluded from the
     lookup. Any throw is `500 PRODUCT_DELETE_FAILED` (it was a `200` until 2026-12, so the
     partner app said "deleted" when nothing was); reference §7k has every answer.
   - **The menu snapshot is resolved with ONE find, ignoring `isHidden`.**
     `services/menu/combo-snapshots.js` `resolveComboSnapshots` attaches `option.product`
     (`SNAPSHOT_PROJECTION`, run through `applyProductDiscount` so its `price` is the number on
     the component's own card) for every option of every combo in one `products.find`. A hidden
     component is still a valid pick inside a deal; a deleted one resolves to `product: null`
     plus a warning, never a thrown menu. Zero cost for a store without combos. It runs in
     `GET /api/menu` AND `POST /api/menu/refresh` **before the cache is written**, so the cache
     always holds the complete menu.
   - **`x-client-features: combo` is applied AFTER the cache read and never keys the cache.**
     A customer request without the header gets `stripCombos(menu)` — combo products removed,
     and any category or general-category subcategory that held ONLY combos removed with them
     — on a cache hit exactly as on a fresh build (`stripCombos(cachedMenu)`). The cache stays
     keyed by store (+ school-project), never by capability; admin/partner `app-type`s are never
     stripped; `POST /api/menu/search` applies the same gate. There is no feature flag: a store
     having a combo product is the flag. (`utils/client-features.js`; reference §6b.)
   - **Mock stores refuse combos.** `POST /api/product/create-from-mock` on a combo template is
     `400 COMBO_NOT_CLONEABLE`, and `GET /api/menu/mock` never offers one — its option ids
     belong to the template store.
   Phase-1 limits: no combo inside a combo; never `soldByWeight` on either side; `price > 0`;
   no Haat/xlsx import of combos. The order side — `calculateComboExtrasPrice`,
   `expandStockLines`, amend scope — is orders CORE invariants 11–12; `utils/order-stock.js`
   is the shared review boundary named in Scope.
11. **THE SUGGESTION INDEX IS A DISPOSABLE PROJECTION; WHAT A CUSTOMER SEES IS RE-READ LIVE.**
   `shoofi.suggestProductIndex` (central DB, one doc per product, `{ appName, productId }` unique)
   feeds the "For you" home-screen cards (`POST /api/for-you/suggest`, `docs/for-you.md`). It is
   rebuilt from the store DBs by `buildSuggestIndex` (`services/ordering-intelligence/index-builder.js`)
   every 3 h at :20 (`utils/crons/suggest-index-cron.js`, `ENABLE_CRONS`, Redis lock
   `cron:suggest-index`; plus once ~2 min after boot if empty). **Never edit it by hand and never
   read it as the truth about a product** — rows no longer produced are deleted per store
   (`builtAt` sweep), and stores that left the set are deleted wholesale (a store that merely
   *failed* a run keeps its rows).
   - **Which stores:** `shoofi.stores` with `business_visible !== false` AND in a food-service
     general category (`FOOD_SERVICE_CATEGORY_NAMES`, exact normalised name match — restaurant
     "דגים" counts, "חנות דגים" does not). Flowers, pharmacy never appear. **Grocery stores** (since
     shoofi-server `feat/for-you-chat-freestyle`, open 2026-12-15; before it they were never indexed):
     a store in «ماركت/מרקט», «دكان/סופר», «لحوم/בשר» or «مكسرات/פיצוחים» (`store-kind.js`
     `isGroceryStore`, central `categories` via `categoryIds` or `general-categories` via
     `supportedGeneralCategoryIds`) AND in no food-service category gets rows with
     `storeKind: "grocery"` — names only: `dishType`, labels and Claude labelling are skipped
     (`runProductLabeling` reads `listFoodStores().stores`, never `groceryStores`). Food rows carry
     `storeKind: "food"`; a row without the field is food. **Every meal query MUST carry
     `storeKind: {$ne: "grocery"}`** (`suggest-service.js` `candidateQuery`, the bundle's side
     query): without it a supermarket's «حليب» reaches the opener, popular, a dish search. Only
     the chat's grocery search (`grocery.js`) reads grocery rows. A store in both a grocery and a
     food-service category (a bakery or steak house tagged «لحوم») is food.
   - **Which products:** not `isHidden`, not `productType: "combo"` (v1), in at least one existing
     **non-hidden** store category by `supportedCategoryIds` (the legacy single `categoryId` is not
     read — `/api/menu` never matches on it), and not school-project-only. Out-of-stock products
     ARE indexed — stock is live state.
   - **Price and image in the index are hints for ranking, not display.** `price` is the
     category-discounted price (`applyProductDiscount`, invariant 3) as of the build; `img` is
     `img[0].uri`. The card's price always comes from the live re-check.
   - **`dishType`** comes from a TRUSTED Claude label when one exists (`shoofi.productLabels`
     with `status` `applied` or `admin` — invariant 12), else from the keyword rules
     (`dish-types.js` `classifyProduct`: product names first, category names only when the names
     say nothing; keywords go through `normalizeSearchText` from `services/search/text-search.js`,
     so the search's spelling folds apply). **A name whose FIRST word is bread** — «خبز», «לחם»,
     «לחמניה», «לחמניות» (`BREAD_FIRST_WORDS`, Arabic or Hebrew name) — is `side` before any keyword
     («خبز همبرغر» is not a burger: «بدي برجر» listed a bakery's ₪6 buns). This rule is NOT behind
     a flag: it changes the 3-hourly index build for every store, and `classifyProduct` is also the
     `rulesDishType` that `product-labeler.js` `decideStatus` compares Claude's label with
     (invariant 12) — bread Claude filed as `side` now agrees with the rules and auto-applies
     (shoofi-server `fix/for-you-chat-real-prompts`, open 2026-12-15). `dishTypeSource` records `claude` / `admin` / `rules`.
     A trusted label also fills `course, sweet, spicy, vegetarian, light, protein` and
     `searchTermsNorm`; without one they are `null` / `[]` (unknown, not false). `meal: false`
     types (drink/side/dessert) are never offered on their own.
   - **The live re-check is the invariant.** Before cards leave the server, `applyLiveMenu`
     (`suggest-service.js`) re-reads, per store that made the cut (≤ 6), the chosen `products`
     AND the store's visible `categories` (`isHidden != true`, `isSchoolProject != true` — the
     same filter `/api/menu` applies). It drops a product that is deleted, `isHidden: true`, a
     combo, in no visible category (by `supportedCategoryIds`), `isInStore !== true` (a MISSING
     `isInStore` is unavailable — the app greys out any falsy value and search requires `true`),
     or priced `<= 0` ("not for sale", invariant 8). The card's `price` is
     `applyProductDiscount(row, buildCategoryDiscountMap(visibleCategories))` — the menu's number —
     with `originalPrice`/`discountPercent` when discounted; names and image are the live row's.
     It also projects `extras` + `soldByWeight`, only to set `product.hasRequiredOptions`
     (invariant 19). Any new `/api/menu` visibility rule must be mirrored here, or a suggestion
     opens a store whose menu does not contain the product.
   - Nothing writes the menu cache; no cache key to clear. Catalog writes do not need to touch
     the index — the next build and the live re-check cover them.
   - **The customer's taste is cached 10 min and SHARED across instances** (`taste.js`
     `getCustomerTaste`): Redis key `fy:taste:v<CACHE_VERSION>:<customerId>`, `PX` 10 min, via the
     shared `utils/redis-lock` client, when `REDIS_URL || REDIS_HOST` and not `E2E_SANDBOX`. Redis is
     only a shortcut — unconfigured, an error, a 150 ms timeout or an unreadable value falls back
     to the per-process capped map (2000) for that call, and a failure skips Redis for 30 s; the
     write is fire-and-forget. While Redis works it is the truth: a Redis miss recomputes, it never
     falls through to a memory copy. The taste holds Maps, so it crosses Redis via
     `serializeTaste`/`deserializeTaste` (exact round trip); **bump `CACHE_VERSION` when
     `computeTaste`'s shape changes**. `invalidateCustomerTaste` drops both copies but is NOT wired
     to any order transition — a completed order reaches For you within 10 min. The dry run
     (`opts.dishTypes`) and the no-customer `EMPTY_TASTE` are never cached. Pinned by
     `test/integration/for-you-taste-cache.js`.
   - **Three platform flags gate the client:** `isChatSuggestEnabled` (home entry + chat),
     `isChatVoiceEnabled` (mic) and `isChatSuggestForAll` (staged rollout) on the
     central platform config document (app-name `shoofi`), exposed only because they are in
     `SHOOFI_CONFIG_PUBLIC_FIELDS` (`routes/store.js`). All default off. The app shows the home
     entry only when `isChatSuggestEnabled && (isChatSuggestForAll || customer.isShoofiEmployee)`
     and the AI helper persona is not showing (invariant 18 — home keeps one way into the chat)
     (`screens/explore.tsx`, the same staged-rollout shape as `isTwinEnabledForAll` at checkout;
     `isShoofiEmployee` comes from `GET /api/customer/details`). The server endpoint itself does not
     read any of them — the gate is client-side.
   - **Voice is on-device speech-to-text, then the typed path.** The mic shows only when
     `isChatVoiceEnabled` AND the binary has the `ExpoSpeechRecognition` native module
     (`isVoiceAvailable()` in `hooks/useVoiceInput.ts`, `expo-speech-recognition`); an older
     binary that gets the JS by OTA hides the mic instead of crashing, so the package is only
     ever `require`d lazily. Apple Speech / Android SpeechRecognizer in `ar-SA` / `he-IL`, with
     the dish and store names on screen as recognizer hints (`contextualStrings`). The final
     transcript is sent as ordinary `text` — the server cannot tell voice from typing, and no
     audio reaches our servers. Flag on + old binary = no mic; it needs a store build.
12. **DISH LABELS: A MACHINE PROPOSES, ONLY TRUSTED LABELS REACH CUSTOMERS.** Three central
   collections, all derived and all owned by `services/ordering-intelligence/`:
   - **`shoofi.dishTaxonomy`** — the dish-type list as data (`taxonomy.js`, `_id` = key,
     `status: active | proposed | rejected`, `source: seed | claude | admin`). Seeded from the
     hand-written `DISH_TYPES` in `dish-types.js` **with `$setOnInsert` only**, so an admin's edit
     to a seed type is never undone by a deploy. `loadActiveDishTypes` feeds ONLY `status: "active"`
     types to the classifier (`setDishTypes`, cached 10 min per process; forced after an admin
     approve/edit and at the start of each index build and label run). **A `proposed` type never
     reaches a customer**: it is created by the labeller once `PROPOSAL_MIN_PRODUCTS` (3) products
     carry it (the system prompt lists the pending proposals and Claude must reuse their keys, so
     one dish does not split into several proposals; before counting, `refreshProposals` folds
     duplicates — `proposalAliases` unions proposal keys sharing a normalised `label_he` or
     `label_ar` and rewrites the aliases' `proposedType` to the key carried by the most products,
     e.g. samboosek→sambousek; it then deletes a `proposed` + `source: "claude"` row once fewer
     than 3 current labels carry its key), and
     becomes active only through `POST /api/admin/dish-taxonomy/:key/approve`
     (admin web "סוגי מנות"), which also sets `dishType` + `fromApprovedProposal: true`
     on the labels that proposed it (never on an `admin` label; labels with `confidence ≥ AGREE_CONFIDENCE` (0.5, exported from `product-labeler.js`) become
     `applied`, the rest `review` — the same answer `decideStatus` gives). A
     proposal approved while a run is going is caught twice: `runProductLabeling` re-reads the
     active types before writing (`activeNow`, `loadActiveDishTypes` with `force: true`, so an
     approval on any instance is seen) and turns a proposal of an active key into `dishType`, and
     `reapplyStatusRules` promotes any label whose `proposedType.key` is now active
     (`promotedToApprovedType`; 108 on production 2026-09-28). The index picks those products up at its next build.
   - **`shoofi.productLabels`** — one per `(appName, productId)`, written only by
     `runProductLabeling` (`product-labeler.js`) and the admin resolve endpoint. **Relabel rule:**
     each label stores `contentHash` (sha1 of nameAR, nameHE, the first 200 chars of each
     description, sorted category names); a product is re-sent to Claude only when that hash
     changes — renaming a product, editing its description, or renaming/moving its category all
     count. **`decideStatus(label, rulesDishType)`, first match wins:** (1) a `proposedType` →
     `review`; (2) `fromApprovedProposal` with a `dishType` (an admin approved the type, Claude
     put the product in it) → `applied` if `confidence ≥ AGREE_CONFIDENCE (0.5)`, else `review`;
     (3) Claude's `dishType` equals the rules' → the same 0.5 test; (4) neither Claude nor the rules
     claim a type → `applied` (the product stays untyped, its attributes are still used); (5)
     `confidence < APPLY_CONFIDENCE (0.7)` → `review`; (6) disagreeing with a rules type and
     `confidence < OVERRULE_CONFIDENCE (0.85)` → `review`; otherwise `applied`. A normal relabel
     writes `fromApprovedProposal: false` unless the reply proposes a now-active key. `review` means the rules' answer
     stays in force. **Changing these rules needs no model call:** `reapplyStatusRules`
     (`bin/label-products.js --reapply`, no API key) first promotes labels proposing a now-active
     type, then re-decides every non-admin label from its stored fields — including the `rulesDishType` stored at labelling time, not today's rules —
     and refreshes proposals. Run it after any `decideStatus` change or production drifts from
     the code (2026-09-28: 1,022 labels review → applied; review 2,346 → 1,324). **An admin decision (`status: "admin"`, `POST /api/admin/product-labels/resolve`,
     `dishType` must be an active type or null) stands until the product's content hash changes** —
     then the product is relabelled like any other. The pending filter never re-sends an admin row
     whose hash is unchanged — **not even under `force`** (`bin/label-products.js --force`,
     "after a prompt change — costs a full pass"), which re-sends every other unchanged product.
     **Only `applied` and `admin` are trusted**
     (`index-builder.js` reads `status: { $in: ["applied", "admin"] }`; `effectiveLabel`); `review`
     labels are invisible to customers.
   - **`shoofi.productLabelRuns`** — one per run: `startedAt, finishedAt, status (running | done |
     failed), model`, the counters (`stores, products, pending, labeled, applied, review, calls,
     errors, proposals`) and **`inputTokens` / `outputTokens`** — the cost record.
   - **Metered API rule.** The labeller calls `services/ai/complete.js` with `backend: "api"`
     (`MODELS.best`, `ANTHROPIC_API_KEY`, token counts from the returned `usage`) — bulk and cron
     work never goes through the bridge, which is for a person waiting on a screen — with
     `effort: "low"` (`complete.js` passes it as `output_config.effort`, API backend only).
     Products go as a JSON array; the reply may be a JSON array or one object per line
     (`replyRows`). Batches of 40, 3 in parallel, `MAX_TOKENS` 12000, a cut-off
     (`stopReason: "max_tokens"`) or unreadable batch is halved and retried (depth ≤ 3), and products the model silently left
     out of an otherwise readable reply are re-sent as their own batch (depth < 3) — otherwise they
     would keep their old label; a run
     stops queuing at `PRODUCT_LABELS_MAX` (default 15000) products. `searchTerms`: at most 4,
     never sizes/quantities, store names or words already in the product's name. First full
     production pass, 2026-09-28 (effort low): 9,210 products, 311 calls, 1.43M input / 0.87M
     output tokens, 61 min, ≈ $11.5, 25 proposed types. Weekly runs after that cost only the
     week's new and edited products. `reviewOnly` (`--review`) re-sends ONLY labels in `review`
     (after a prompt fix aimed at them): 1,076 products, 130 calls, 429k / 123k tokens. After the
     prompt fixes and the approval of all 23 proposals (43 active types), production stood at 8,873
     applied / 535 review (9 proposal singletons, 389 low confidence, 137 disagreements).
     **Prompt rules that matter:** store category names are STRONG evidence (a product under a
     drinks category is a drink even when its name is only a brand, "XL"/"BLU"), a brand name is no
     reason to lower confidence, and prompt examples must not include real product names as
     counter-examples — the `searchTerms` example once listed "xl" as a size and Claude read the
     product "XL" as one.
     Cost must follow CHANGE: the only path that re-sends unchanged products is the explicit
     `force` option — never make it a default or wire it to a cron without a human decision on
     spend. Weekly cron Sunday 04:10 Asia/Jerusalem (`utils/crons/product-labels-cron.js`,
     `ENABLE_CRONS`, lock `cron:product-labels`), then the index is rebuilt through
     `runSuggestIndex` — i.e. under the `cron:suggest-index` lock, because two concurrent builds
     delete each other's fresh rows (each sweeps `builtAt != mine`). On demand:
     `POST /api/admin/product-labels/run` (`202` started, `409` a run holds the lock, `503` no
     key) or `node bin/label-products.js`. Every admin endpoint is `auth.required` +
     `checkAdminRole`.
13. **A CRAVING'S DESCRIPTIVE WORDS ARE FILTERS, NEVER SPELLINGS** (`craving.js`). The words after
   «مع / עם / with» in a message that names a dish are the dish's OPTIONS (`option-request.js`,
   invariant 19) and never reach this parser — «مع فلفل حار» is an option, not a spicy filter; a lone
   protein after «مع» («شاورما مع دجاج») stays the dish's. In text mode,
   `parseCraving` removes attribute words (sweet, spicy, vegetarian, light/healthy — Arabic, Hebrew,
   Latin) and one protein word (chicken, beef, fish) from the text and turns them into filters on
   the index labels (`satisfies`, and `cravingQuery` as the Mongo prefilter); **only what remains is
   matched against names**, so "حلو" can never find "بطاطا حلوة". Fallbacks for unlabelled products
   (label field `null`): `sweet` ← `dishType === "dessert"`, `light` ← `dishType === "salad"`, a
   protein filter ← the protein word as a token of the product's name; `spicy` and `vegetarian`
   have no fallback (only `true` passes). Claude's `searchTermsNorm` also match remaining typed
   words. When nothing open passes the filters the reply is `replyCode: "craving_unavailable"`
   with `replyParams.craving` (the label pair) and popular/fill cards — never the closest spelling
   of a different food. The app renders it as `for_you_reply_craving_unavailable`
   (`shoofi-app/helpers/for-you-copy.ts`).
   **"NOT X" IS AN EXCLUSION, NEVER A FILTER FOR X.** A negator ("مش", "بدون", "بلا", "من غير",
   "ما بدي", "בלי", "ללא", "לא", "without", "not", "no"; two-word ones read as one) turns what
   follows — up to an ender ("مع", "بس", "من", "עם", "אבל", "with", "but", "from") — into
   `craving.exclude`: attributes and proteins by label, a dish word's dish type, an allergen-group
   word through the avoid word lists (`ALLERGEN_WORDS` → `conflictsWithAvoid`, so "بدون مكسرات"
   drops "كنافة بالفستق"), and any other word by the product NAME. `satisfies` rejects
   `isExcluded` products, and `textMode` passes the same `skip` to the popular/fill fallbacks:
   what they said no to is in no card. A name-based exclusion replies `without_results` with
   `replyParams.without` ("ideas without X in their names — with an allergy, ask the store").
   Found when "مش حار" / "בלי חריף" returned a SPICY filter and "بدون مكسرات" searched FOR nuts.

14. **A STORE NAMED IN A CRAVING NARROWS; A NEAR-SPELLING IS A LAST RESORT** (`store-mention.js`,
   `suggest.js` text mode). `detectStoreMentions(craving.rest, openStores)` finds open stores the
   text names — whole 3- then 2-word phrases first ("burger house"), then single words as typed,
   without Arabic "ال" and without a glued Hebrew מ/ב/ש/ל — using only close matches
   (`TIER.WORD_START`+ on name_ar / name_he / appName slug). Those words, with the connector before
   them ("من", "מ", "from", "at", "של"), leave the dish search and the pool is limited to those
   stores (`candidateQuery` also fetches all of their products). Guards: a dish-type word is never a
   store even when a store is named after it ("טורטיה"), a phrase of only dish words is not a store,
   and a word matching more than 3 stores is too generic. Only a store and nothing else ("من gcp")
   → that store's dishes. Separately, when any product scores `TIER.WORD_START`+ on the typed
   words, products below `TIER.CONTAINS` (fuzzy-only, e.g. "بيتا" for "جبيتا") are dropped,
   however popular or familiar — found when "جبيتا من gcp" ranked another store's pita first.
   **Names are matched against every store in the area, open or closed** (`getAreaStores` →
   `{open, closed}`; closed = not open, busy or coming soon), but only open stores are suggested or
   fetched. When the only store named is closed, text mode answers `replyCode: "store_closed"` with
   `replyParams.stores` and the same dish from open stores (popular fill when nothing matches), and
   the Claude chat is told "named X, which is CLOSED now" — found when GCP was closed at 09:48 and
   its name fell into the dish search.
   **"Do THEY have…?" is the chat's store, and one store with nothing says so** (`store-focus.js`).
   The app sends `focusStore` (the store the conversation is on: a reply's `storeScope` or all its
   cards from one store, the order flow's pick, the store just added from, else the cart's). The
   server uses it ONLY when the message points back — «عندهم / منهم / هناك / نفس المحل»,
   «אצלם / יש להם / שם», "they / there" — and names no store itself; second person («عندكم») is
   Shoofi: every store. Asked about ONE store (that focus, or a single open store named) and nothing
   matches there → `store_no_match` `{ stores: [store], dish }` with NO cards (closed focus: `closed:
   true`) — never another store's dish under it; `avoid_no_match` keeps its code. The app offers
   «دوّر بمحلات ثانية» → the same text with `otherThan` (that store out of both lists, its name out of
   the dish search). Every one-store reply, a single named closed store's `store_closed` included,
   carries `storeScope`. «شو / ايش / what» are fillers. Found 2026-11-01: a customer picked a
   restaurant, asked «في عندهم صدر دجاج؟» and got other stores' chicken.
   **A dish name the mic misspelled is found by how it sounds — only when nothing else matched**
   (`sounds-alike.js`). The phone's recognizer wrote «بقيتش نتصل» for «باجيت شنيتسل»; `soundKey()`
   (no spaces, no long vowels / weak letters, ق ك غ → ج, ص ث → س, ط → ت, … , doubles collapsed)
   makes both «بجتشنتسل». `scoreText` tries it ONLY after the normal search scored no product, for a
   skeleton of 5+ letters (a name starting with it > one letter off at 6+ > inside the name at 7+);
   `candidateQuery` fetches skeleton-regex hits (`soundRegexSource`) so an unsold dish is reachable.
   The reply is `text_results` with `replyParams.soundsLike: { name_ar, name_he }` and the app says
   «قصدك «…»؟» — a guess is never presented as what they typed. Found 2026-11-02.
15. **CLAUDE IN THE CHAT IS OPT-IN, CAPPED, AND PICKS ONLY FROM OUR SHORTLIST** (`ai-chat.js`).
   Only typed messages, only from a LOGGED-IN customer, and only while `isChatAiEnabled` is true on
   the platform config doc (server-read; not in `SHOOFI_CONFIG_PUBLIC_FIELDS`). Off, a visitor
   (`not_eligible`), over `chatAiDailyBudgetUsd` (default 5, Israel day, summed from `aiUsage` rows
   with feature `for-you-chat`, cached 1 min), over the customer's own cap (`chat-limits.js`: 20 an
   hour, 60 a day; Redis when configured, else per-instance memory — `rate_limited`), a 6 s timeout,
   an API error, an unreadable reply or a reply `safeReply` rejects → `aiChatTurn` returns null, the
   rules answer unchanged, and `trace.reason` says why (invariant 21). The call uses `MODELS.chat`
   with `apiTimeoutMs: 6000` and `apiMaxRetries: 0`: the SDK ABORTS the request (a `Promise.race`
   only stops waiting — the request went on, was billed and logged as a success). Claude sees a
   shortlist (≤ 40: `scoreText` matches, then the customer's own dishes, then popular — open stores
   only, and never an `isExcluded` product), what the rules understood (craving attributes,
   exclusions, named store, dish types, and whether anything matched), a taste summary and history
   turns capped at 600 characters in all (newest kept); it returns `{reply, pick:["p<n>"]}` and ids
   outside the list are dropped. The prompt forbids any "free of X / safe for an allergy" claim and
   asks for Palestinian colloquial Arabic / gender-neutral Hebrew; `safeReply` drops a reply with a
   link, ₪/%, a coupon or discount word, a free-of claim, digits not in a listed dish's own name, or
   the wrong script — it is shown verbatim, so this is the prompt-injection guard. Cards keep our
   reasons and pass `applyLiveMenu`. Reply `replyCode: "ai_reply"` with `replyParams.text`,
   `ai: true`. Chips never call it.
16. **EVERY CLAUDE CALL IS LOGGED AND PRICED** (`services/ai/usage-log.js`, `pricing.js`).
   `complete.js` writes one `shoofi.aiUsage` row per call — `feature` (the caller's `label`), model,
   backend, tokens, `costUsd` at list prices when it ran (bridge = 0), ms, ok/error, `meta` — for
   every AI feature, not only For you. Fire-and-forget (a failed write never fails the call); TTL 180
   days; the sink is registered at boot (`app.js`) and by `bin/label-products.js`. Admin
   "שימוש ב-Claude" (`GET /api/admin/ai-usage`, admin roles) reads it. When a price changes, change
   `PRICES` in `pricing.js`. **Every model named in `MODELS` needs a price row** (a test in
   `test/integration/for-you-ai-chat.js` fails otherwise): an unpriced call logs `costUsd: null`, and
   the chat's budget counts such a row at `UNPRICED_BUDGET_PRICE` (twice the dearest known price) —
   never as $0, or a model upgrade would switch the cap off. Features with their own budget or
   quality gate have their own `MODELS` key (`chat`, `labels`, `marketing`, `support`, `documents`); moving `best` must not
   move them. The chat's message is stored with digits masked.
   - `MODELS.marketing` = `claude-opus-5-5` (2026-10-30, the marketing wizard's generator; customers
     CORE invariant 16): features `marketing copy` and `marketing image brief`, `effort: "low"`, no
     `temperature` (Opus 5.5 rejects it), its own daily budget in `services/marketing/generate/budget.js`
     over every `marketing *` row. Price rows for `claude-opus-5-5` ($4/$20), `claude-sonnet-5-5`
     ($2/$10) and `claude-haiku-5-5` ($0.10/$0.50) were added with it.
   - `MODELS.support` = `claude-opus-5-5` (2026-11-01, the admin support assistant —
     shoofi-server `docs/support-agent.md`): features `support-agent`, `support-agent dedupe`,
     `support-agent insights`, `effort: "low"`, its own daily budget (`supportAgentDailyBudgetUsd`,
     default $10) over every `support-agent*` row. It is the one caller of **`converse()`**, the second
     entry point in `complete.js`: one tool-use round (`messages` + `tools` in, raw content blocks out),
     API backend only, logged through the same `recordUsage` — a tool loop is still one priced row per
     model call. A server-side refusal fallback can serve a call on another model; the row logs the
     model that actually answered (`res.model`).
   - `MODELS.documents` = `claude-opus-5-5` (2026-11-15, reading a courier applicant's ID card,
     business certificate and bank letter to pre-fill the sign-up form — delivery CORE invariant 26):
     feature `courier-document-read`, `effort: "low"`, maxTokens 4000, no `temperature`, `meta` =
     `{kind}` ONLY (identity and bank documents: no field value, byte or model output is ever
     logged). It added two options to `complete()`: an `images` entry with `mediaType:
     "application/pdf"` is sent as a **document** block (anything else stays an image block, media
     before the text), and **`format`** (a JSON schema) goes out as `output_config.format =
     {type: "json_schema", schema}`, merged with `effort`. Media and a `format` both force the
     `api` backend — the bridge queue carries a prompt string only. A caller passing neither sends
     exactly what it did before.
   - **Not every row is a Claude call.** A finished marketing render is logged as feature
     `marketing image render`, `model: "artlist:<id>"` (`nano-banana-2` 130 credits, `gpt-image-2`
     150, `seedream-5` 100 — customers CORE invariant 16), `backend: "artlist"`, `costUsd: 0`
     (Artlist is prepaid) and `meta.credits`. Count credits from `meta`, not `costUsd`.
17. **SPELLCHECK PROPOSES; A NAME CHANGES ONLY ON A PERSON'S ACCEPT, AND ONLY IF UNCHANGED**
   (`services/catalog/menu-spellcheck.js`, `docs/menu-spellcheck.md`). A monthly cron
   (`15 3 1 * *`, lock `cron:menu-spellcheck`, shared with the admin "run now") asks Claude
   **Haiku** (`MODELS.fast`, never `effort` — Haiku rejects it) about category / product / extra /
   option / combo-section `nameAR`+`nameHE`. Verdicts are cached per `(lang|text, PROMPT_VERSION)` in
   `shoofi.menuSpellChecks`, so each text is asked once across all stores; a deterministic guard
   (`isPlausibleFix`: no added/removed word, ≤ 2 letters per word, not niqqud-only) and a second
   Haiku "verify" call filter the proposals; an unanswered text gets no verdict, never "correct".
   Rows live in the **central** `shoofi.menuSpellIssues` (one per slot) — a deliberate exception to
   the per-store worklist of invariant 1, because the screen spans every store and accept needs
   auth + audit. `acceptFixes` is the only catalog write: a compare-and-set on that ONE field
   against the stored `rawText` (extras/options/combo sections by `arrayFilters` on id + old name,
   never index; duplicate or empty ids refused; a category straight on `categories`, never via the
   store-category update route), a changed name → row `stale`, both cache keys cleared
   (invariant 2), and a renamed out-of-stock option's NEW `nameAR` **added** to
   `store.outOfStockExtras` (old name kept). Never route it through `POST /api/admin/product/update`
   (whole-document `$set`, last writer wins). A dismissed or accepted text is not re-raised.
18. **A TASTE PROFILE FILTERS ONLY THROUGH `avoid`; EVERYTHING ELSE IN IT ONLY WEIGHTS — AND
   WITHOUT ONE NOTHING CHANGES** (`avoid.js`, `suggest.js` `applyProfile`, `docs/ai-helper.md`;
   detail reference §7f). `POST /api/for-you/suggest` reads the caller's `shoofi.tasteProfiles`
   doc (customer token, else the `device-id` header) in `loadProfile`; a failed read is "no
   profile", never a failed reply.
   - **`avoid` runs on the candidates BEFORE both the rules and Claude**
     (`filterByAvoid(found, …)` in `suggest-service.js`; `aiChatTurn` only picks from that list).
     Only `GUARANTEED_AVOID = ["vegetarian", "no_seafood"]` are promises the data can keep:
     `vegetarian` keeps a product only when its TRUSTED label says `vegetarian === true`
     (unlabelled is dropped); `no_seafood` keeps a product only when its trusted label names a
     protein that is not fish/seafood (unlabelled — `protein` null — is dropped too), and also drops
     the sushi/fish dish types (and any type key naming fish or seafood) and seafood words in the
     name. `vegan`, `lactose_free`, `gluten_free`,
     `nut_allergy` are BEST EFFORT: there is no allergen or dairy data anywhere, so they drop only
     what labels, dish types and names reveal, and the app stars them with a "we can't guarantee"
     note (its own `GUARANTEED_AVOID` in `stores/ai-helper/index.ts` must equal the server's).
     Never present a best-effort key as safe; promoting one needs new label fields and a forced
     relabel (cost: invariant 12). When `avoid` removed candidates and the rules path is left
     with no card, the reply is `avoid_no_match` (`replyAfterAvoid`), never an opener over an
     empty row; a named closed store keeps `store_closed`. Nothing the app SAYS about avoid is
     absolute ("we'll try to avoid it"); the chat shows the active filter line and, after
     `avoid_no_match`, an "edit my taste" step (app `components/for-you/context-chips.ts`).
   - **The last check, at serve time** (`dropAtServe` in `suggest-service.js`): every card that
     survived `applyLiveMenu`, on both paths, is checked again against `avoid` and the message's
     exclusions using the index labels with the dish's LIVE name — a dish renamed "… shrimp" since
     the index was built never reaches a no-seafood customer. A catch is logged (`card dropped at
     serve time`): it means an earlier filter missed it.
   - **Everything else is a ranking signal, never a filter.** `applyProfile` puts `_bias`
     (`profileBias`: stated cuisine, spice, budget against the dish type's median price) on every
     candidate, and every popularity sort uses `qty30d × _bias`. Stated cuisines also widen the
     index query and add `you_like` cards (`params.dishType`; what the customer said needs no
     order evidence) — with no orders the opener then answers `opener_stated`. `onboarded: true`
     (the first opener after the onboarding) answers `opener_onboarded`.
   - **A fact the customer rejected is never claimed again** (`rejectedFacts`):
     `usual:<appName>: false` → that store's products say `ordered_before`, never `usual`;
     `liked_type:<key>: false` → that type is never offered as a liked type. Both paths: the
     Claude chat gets the PROFILE-APPLIED taste (`applyProfile` before `aiChatTurn` in
     `suggest-service.js`), so `cardForDoc` never tags `usual` at a rejected store and
     `tasteSummary` leaves rejected types out of "Likes" (and adds "Told us they like").
   - **No profile = exactly the old ranking and reply codes.** `applyProfile` returns docs and
     taste untouched (`_bias ?? 1`, no `stated`, no `rejected`) — pinned by the test "with no
     profile the reply is exactly as before" (`test/integration/ai-helper.js`). Keep it green.
   - Four more platform flags in `SHOOFI_CONFIG_PUBLIC_FIELDS`, all default off:
     `isAiHelperEnabled`, `isAiHelperForAll` (off = Shoofi employees only),
     `isAiHelperOnboardingEnabled`, `isChatOrderingEnabled`. All sit UNDER the For-you master
     switch (invariant 21). The persona shows on home when For you is on for the customer AND
     `isAiHelperEnabled && (isAiHelperForAll || isShoofiEmployee)` (`screens/explore.tsx`), and
     while it shows the For-you home entry is hidden. The server enforces the same rule on
     `routes/ai-helper.js` (`access.js`): switched off, reads answer empty and `PUT /profile` /
     `POST /merge` answer 403 — no profile is created or merged.
   - **The onboarding saves only what the customer answered.** The budget (a sub-question on the
     meal-times step) is never pre-selected and is saved only once tapped
     (`AiHelperOnboardingScreen.tsx` `budgetChosen`); before 2026-10-19 the pre-selected «₪₪» was
     saved whenever a meal time was picked and weighted the ranking. A first local profile starts
     from `UNKNOWN_STATED`, never the screens' `EMPTY_STATED` defaults, so a skip stores no spice,
     meal time or budget the customer never gave. `budget: null` is neutral, like `budget: 2`.
   - **Ordering for a family member: `forPerson` swaps WHOSE taste, never the rules.**
     `POST /api/for-you/suggest` with `forPerson: <id from people[]>` (`suggest-service.js`,
     `suggest.js` `personMode`, `docs/ai-helper.md` › Ordering for a family member): that person's
     `avoid` REPLACES the customer's — the same keys, the same guaranteed/best-effort split, the
     same last check at serve time — and the customer's own taste is dropped (`EMPTY_TASTE`), so
     "for Mom" never shows the customer's usual. Their tagged dishes come first (most ordered,
     then most recent; fetched by id in `candidateQuery` even when not popular), then popular;
     `for_person` / `for_person_new`. Typed text stays text mode (with their avoid list). An
     unknown id is the customer's own reply, never an error. Tags count only after an order goes
     through (app `takePersonDishes` on `order_submit_success`); the onboarding's family step and
     the chat's once-a-week offer feed `people` (app `helpers/family.ts`). Pinned in
     `test/integration/for-you-family.js` and `for-you-seen.js`.
   - **The persona's peek is seen, or not shown at all.** On a cold start the home mounts UNDER the
     launch splash; the peek (once per session: no profile yet, or a meal window) and the persona's
     `ai_helper_fab` / `ai_helper_peek` impressions wait for `helpers/splash-state.ts` (App.tsx marks
     it when the splash's fade ends), then for home in front and the persona visible. Fired earlier,
     the peek played unseen, used up the session's one peek and inflated the funnel's "seen"
     (invariant 22).
19. **THE CHAT ADDS TO THE EXISTING CART EXACTLY AS THE MENU WOULD — AND NEVER LEAVES THE CHAT BY ITSELF**
   (`suggest.js`, `suggest-service.js`, `utils/extras-required.js`; app `hooks/useChatAddToCart.ts`,
   `helpers/chat-cart-line.ts`; reference §7f).
   - Modes `drink`, `sweet`, `cross_sell` take `cart: { appName, productIds }` and never suggest a
     product already in it; within one chat they prefer one not shown yet, never at the cost of an
     empty reply (invariant 23). With a cart, all three offer the cart's store ONLY (no per-store cap
     there) — a drink "that goes with your order" from another store would ask to empty the cart on
     "+". Nothing there → `drink_unavailable_store` / `sweet_unavailable_store` with
     `replyParams.stores` (the reply names the store); without a cart, every open store at ≤ 2 each
     and `drink_unavailable` / `sweet_unavailable`. `cross_sell`: drinks, sides and sauces, and
     nothing when that store is not open. Their index clauses (`modeClauses`) are
     served by `{ appName: 1, course: 1 }`, created by `ensureIndexes` in `index-builder.js`. The
     app (`isChatOrderingEnabled`) sends `drink` / `sweet` from its cart chips and `cross_sell`
     once per store per chat right after a chat add (an empty reply is dropped, `dropIfEmpty`);
     its cards render as compact pills. The chat places no order — "complete the order" opens the
     normal cart.
   - **`product.hasRequiredOptions` is on every card**, rules and Claude paths alike
     (`applyLiveMenu`, which projects `extras` + `soldByWeight` for it): `true` for
     `soldByWeight === true` or any non-header `single` or `weight` extra. `required` is ignored
     (a dead field, reference §4) and a `defaultOptionId` does not exempt a `single` — the flag
     means "the product sheet has a choice to show", a superset of what blocks add-to-cart (Known
     status). It is only a HINT: the app opens its options sheet at once when it is `true`; what
     happens is decided on the full menu product (next bullet).
   - **The quick add (the "+" on a card or a cross-sell pill) builds the line the menu would.**
     `useChatAddToCart` loads the dish's store with the FETCH-ONLY `getStoreDataFromServer(appName)`
     and `getMenuFromServer(appName, false)` (explicit `app-name`) — never `getMenu`, `getStoreData`
     or `setStoreDBName`, which overwrite the browsed store other screens read — and finds the
     product in `menu.menu[].products`. `chatSheetMode`: `single` / `multi` only → the sheet's own
     chips; `soldByWeight`, a `weight` (or legacy `categoryId: "weight"`) extra, `pizza-topping`,
     `counter`, a group header with `freeCount > 0` → the MENU'S OWN `ExtrasSection` inside the
     chat's sheet (controlled by the sheet's selections; its out-of-stock reads see the DISH's
     store's list through a `menuStore` view — `Object.create(menuStore, { outOfStockExtras })` —
     never the browsed store's) plus a weight stepper in place of the quantity; such a dish always
     shows its controls, never a straight add. Only a combo (`comboStore` is the menu's) or an
     unknown type is "store" — and that, twin orders, a school cart, an age-checked store or a
     failed load make the chat SAY why (`open_store_page` / `_twin` / `_school` / `_age` / `_failed`,
     or `order_open_store` with the options) and offer «افتح المحل» (`open_store:<cardId>`); the store
     opens only when that is tapped. A tap on a card opens the chat's sheet too (`quickAdd(card,
     { show: true })`: never a straight add) — with `isChatOrderingEnabled` off it still opens the
     store, the only way to order then. Found 2026-11-01: 4.7% of prod sales (counters 1.5%, pizza
     1.3%, free-count 1.1%, weight 0.7%, combos 0) and every card tap left the chat. `priceLine` is `screens/meal/index2.tsx`'s formula and the server's
     (`utils/order-pricing.js`): `price = base + (d > 0 ? Math.round(extras × (1 − d/100)) :
     extras)` — change one, change all three. Straight into the cart only with no defaults and
     nothing to choose; otherwise the sheet, defaults pre-selected (out-of-stock defaults cleared,
     `withoutOutOfStock`), never added silently. The line goes in through
     `cartStore.addProductToCartForStore` (orders domain), and a cart of another store is never
     mixed or silently emptied — the chat asks.
   - **ONE MESSAGE WITH ITS OPTIONS ADDS DIRECTLY — ONLY WHEN NOTHING IS LEFT TO GUESS** (product
     owner, 2026-11-01; server `option-request.js`, app `helpers/chat-order.ts` +
     `useChatAddToCart.ts startFromReply`, `docs/for-you.md`). «بدي شاورما مع حمص وسلطة»: the server
     searches the dish part only and matches each card's options at the live re-check
     (`optionMatch`: matched / ambiguous / missing / outOfStock / deselect / noteWithout, on `nameAR`
     and `nameHE`, the store's `outOfStockExtras` by exact Arabic name). The app then ASKS what is
     not decided — which store, which dish (all of that store's, `store` input lifts the per-store
     cap), which option of several («أي سلطة؟»; the same option in two groups is asked, never both)
     — and adds ONLY when every word resolved to an available option within its cap and every
     mandatory `single` is answered; a mandatory choice nobody named opens the sheet prefilled. The
     add is said, not silent: «ضفت … مع …» with «تراجع / عدّل», and every missing / out-of-stock /
     over-cap word is said; «بدون X» with no
     option to act on goes in the line's note. The app re-resolves every option against the menu
     it loaded (by extra + position, id, then name — legacy blank ids) and is the final authority.
     Only replies whose cards MATCH start it (`text_results`, `without_results`, `ai_reply`) — never a
     fallback. Behind `isChatOrderingEnabled`, like every chat add. A dish of the menu's own kind of
     choices (`chatSheetMode` "menu") opens the sheet with them and `order_pick_in_sheet` names the
     options to pick — the words are not matched onto counters / pizza halves; a "store" dish says
     `order_open_store` and offers the page.
   - **THE "+" ON A CARD THAT CARRIES `optionMatch` ADDS WHAT WAS ASKED FOR — AND EVERY CHAT ADD CAN
     BE CHANGED IN PLACE** (shoofi-app `fix/for-you-group-and-options`, 2026-12-15; owner's phone
     test: «شاورما مع حمص» → "+" on shawerma-alarz «باجيت شوارما حبش» ₪60 went in WITHOUT the hummus,
     silently — the server had matched it; the "+" ignored `optionMatch`). The "+" now runs the same
     order flow for that card (`hasOptionsToApply` → `chooseProduct`); a tap on the card opens the
     sheet with the matched options ticked; a group bundle's lines carry the match too
     (`resolveLines`, an option to ask about makes the line `choose`). EVERY chat add (the plain "+"
     too) is said («ضفت X ✅») with «تراجع / عدّل» acting on THAT line, found by the cart's own merge
     identity (`findAddedLine` → `findMergeableLineIndex`), not "the last line of the product".
     «عدّل» opens that cart line in the chat's sheet with its choices and quantity and saves it IN
     PLACE (`cartStore.updateCartProduct(index, …)`, note kept, «حفظ») — never a second line, never
     the store question; a line no longer in the cart is said (`order_edit_gone`). The cart dock's
     body asks which line to change (`askWhichLine`, a chip per line, ≤ 6); its order button still
     opens the cart.
   - **`GET /api/ai-helper/cuisines?lat=&lng=`** — the onboarding's tiles, from the central index
     only: ACTIVE `meal` dish types, most stores first, ≤ 9. Rows come from ALL the area's stores,
     open AND closed — the answers are a standing taste profile, not an order for now, so a cuisine
     is never hidden because its stores are closed at this hour (the chat's cards stay open-only).
     With fewer than 4 types it widens to the whole catalog (one aggregation, best seller per
     type × store). Image = the type's `img` on its
     `shoofi.dishTaxonomy` doc, else the best seller's in the tier used; no image = left out.
     Nothing in the API writes `dishTaxonomy.img` yet. Bad location → 400; any other failure →
     `200 { cuisines: [] }`.
20. **THE CHAT CAN MINIMIZE INTO A FLOATING BUBBLE — FLAG OFF IS EXACTLY THE OLD CHAT, AND CLOSING
   NEVER TOUCHES THE CART** (app only: `components/for-you/bubble-math.ts`, `ChatBubbleOverlay.tsx`,
   `stores/for-you`, `screens/for-you/ForYouScreen.tsx`; reference §7g).
   - **Gate:** For you on for the customer (invariant 21) AND
     `isChatMinimizeEnabled && (isChatMinimizeForAll || isShoofiEmployee)` (`isChatMinimizeOn`). Both
     flags are in `SHOOFI_CONFIG_PUBLIC_FIELDS` (`routes/store.js`, right after the four AI-helper
     flags; pinned by `test/integration/config-home-layout-flags.js`), default off, and no server
     endpoint reads them.
   - **Another person on the phone gets nothing of it:** logout, account delete and a forced
     sign-out call `forYouStore.resetForAccountChange()` (`stores/auth`) — conversation, bubble and
     home picks all go ("your usual" cards are personal).
   - **Flag OFF = the old lifecycle, unchanged:** no chevron, no header swipe, no bubble, and the chat
     `reset()`s on mount and on unmount — a fresh conversation every time. Flag ON: the conversation
     (messages, draft, scroll) lives in `forYouStore` and continues across minimize, close and reopen
     until the app restarts (memory only, nothing persisted); a new onboarding starts fresh.
   - **Never over money, order or identity screens.** `overlayVisible` hides the bubble while the
     keyboard is open and on every route in `BUBBLE_HIDDEN_ROUTES`: `for-you`, `checkout-screen`,
     `pick-time-screen`, `credit-cards`, `add-credit-card`, `order-submitted`, `active-orders`,
     `order-tracking` (it covered the tracking sheet's WhatsApp / call buttons, 2026-12-15), `login`,
     `verify-code`, `insert-customer-name`, `ai-helper-onboarding`, `product-preview`. It matches
     ROUTE NAMES, so a new screen in those flows must be added to the list.
   - **Back minimizes only what is worth coming back to, and never blocks the app's own
     navigation.** Back and the edge swipe minimize a chat with a turn of the customer's own or
     items in the cart, and close an unused one (`leaveAction`). The `beforeRemove` listener acts
     ONLY on `GO_BACK` / `POP` (`isUserBack`): a reset after an order, a replace or a navigate must
     always go through — catching those would strand the customer after checkout.
   - **Closing closes the window only.** Dropping the bubble on the × calls `forYouStore.close()`,
     which changes `chatUi` and nothing else: the conversation stays and the cart is never touched
     (the bubble only reads the cart count); a "رجّع" toast undoes it. Expanding pops back to a chat
     still in the stack (`StackActions.popTo("for-you")`) — never a second copy — else navigates with
     `{ restore: true }`.
21. **FOR YOU IS GATED ON THE SERVER, AND EVERY REPLY IS LOGGED** (`services/ordering-intelligence/
   access.js`, `served-log.js`, `routes/for-you.js`; app `helpers/for-you-access.ts`,
   `helpers/for-you-attribution.ts`; `docs/for-you.md`).
   - **One rule, both sides:** `chat = isChatSuggestEnabled && (isChatSuggestForAll || employee)` is
     the MASTER switch; the AI helper, its onboarding, ordering in the chat and the bubble all need
     it. "Employee" is `!!customer.isShoofiEmployee`, read the way `routes/customer.js` gives it to the
     app, so the two never disagree on who is in the pilot. `POST /api/for-you/suggest` checks it
     before any work and answers the usual `200 unavailable` when it says no — no index read, no
     Claude call. A gate that cannot read its switches stays shut. The proactive nudges and saved
     carts (invariant 38) have their OWN flags; the app puts them under this master switch. On the
     server only the proactive PUSHES also need it (invariant 38); the in-app routes do not.
   - **Every reply is served with a `suggestionId`** and leaves, without delaying the reply, one
     `[for-you] served` log line (path rules · ai · ai_fallback · off · error with the fallback
     reason, reply code, counts before/after avoid, cards dropped by the live and the last check,
     the `seen` ids applied and the `seenTopUp` cards (invariant 23), `ms` per stage, Claude's
     model/tokens/cost) and one `shoofi.forYouServed` audit row (TTL 30
     days on `createdAt`; masked text, avoid keys, Claude's masked reply, and per card the labels that
     let it through). `deleteCustomerServed` removes a customer's rows (wiring it into account
     delete is customers-domain HIGH-RISK work — customers CORE Known status). Never log the raw
     device id or unmasked text.
   - **Attribution stays on the phone:** the app notes dishes added from the chat or from a store a
     card opened (24 h) and adds `for_you_lines` / `for_you_suggestion_ids` to the
     `order_submit_success` analytics event. The order API, cart lines and `getCartData` are untouched.

22. **FOR YOU QUALITY: THE REVIEWER PROPOSES, PEOPLE DECIDE** (`services/for-you-quality/`,
   `routes/admin/for-you-quality.js`, `utils/crons/for-you-review-cron.js`; delivery-web
   `views/admin/for-you-quality/`; `docs/for-you-quality.md`; reference §7h).
   - **The funnel reads its own copy of the events.** `POST /api/app-logs/insert` copies the For-you /
     AI-helper events and the checkout events into `shoofi.forYouEvents` — customer app only, 90-day
     TTL, **no customer id** (the funnel counts phones by `device-id`), fire-and-forget. `apps-logs`
     is indexed only by `{userId, created}`: never query it by date for this. **An insert never
     waits for its indexes** (one shared build per db, retried on failure) — awaiting them dropped
     the first burst of events after the collection was created; the served audit row follows the
     same rule. The event names, `for_you_lines` and the onboarding question order
     (`ONBOARDING_FLOWS` ↔ app `onboarding-logic.ts`) are a contract: rename one and a funnel step
     silently reads zero — change `funnel.js` in the same PR.
   - **The nightly reviewer only proposes.** 05:30 Israel, Redis-locked, reviews yesterday's
     conversations (the app's `conversationId`; home-box loads, `surface: "home"`, are not
     conversations). Free exact checks first — an avoid conflict and an ignored "not X" are
     `critical`. Then a judge: Claude on the **paid API** (`MODELS.review`, `backend: "api"`, feature
     `for-you-review`) under its own daily budget (`forYouReviewDailyBudgetUsd`, default $3; with
     `forYouReviewMaxPerDay` and `forYouReviewSampleRate` — server-only fields on the platform config,
     Settings → Shoofi). Without a key the checks still run (`judgeSkipped: "no-api-key"`).
   - **A person's decision is never overwritten.** A re-run `$set`s only the machine's part (turns,
     outcome, checks, severity, priority) — `status` is `$setOnInsert`, `human` is written only by a
     decision — and the judge is not called (or paid) again for a conversation the same
     `PROMPT_VERSION` judged with the same turns. Decisions (agree · disagree
     with a verdict · fixed · dismiss · add_to_tests → `in_tests` + a `forYouGoldenCases` row) carry
     the actor from the token. Calibration = how often the judge's verdict matched a person's.
   - **No customer id in what outlives the audit:** `forYouReviews` (90 days) keeps the owner only as
     a one-way hash, golden cases keep none — so account deletion does not need them.
   - **"Not right?" — an employee's flag is believed, and goes first.** Employees see «مش مزبوط؟»
     under every chat reply (app `components/for-you/ReplyFeedback.tsx`); it is an analytics event
     (`button_clicked` `for_you_feedback`, the reply's `suggestionId`, reasons, a note) — no new
     endpoint. When the event copy sees one, `recordFeedback` queues that whole conversation at once
     with `flags` and `priority: -1` (above every critical; no judge call). A flag counts only on a
     conversation whose audit row belongs to a customer with `isShoofiEmployee` — `app-logs/insert`
     takes anyone's events. `flags` are always derived from the events, and one newer than a
     person's decision reopens the review.
   - **Targets are code** (`targets.js`): changed in a reviewed PR; the funnel ones are first guesses
     (2026-10-18), to be reset from pilot data. The API and the screen are `master|admin` only.

23. **A QUICK REPLY PREFERS WHAT THE CHAT HAS NOT SHOWN — AND NEVER GOES EMPTY BECAUSE OF IT**
   (`routes/for-you.js` `sanitizeSeen`, `suggest.js` `SEEN_MODES` / `modeCaps` / `topUpWithSeen`,
   `suggest-service.js` `topUpSeen`; `docs/for-you.md`; reference §7). Found while recording the
   marketing video: «فاجئني» re-served a dish the opener had just shown, and «الأكثر طلباً» repeated
   both of the opener's dishes.
   - **The contract:** `POST /api/for-you/suggest` takes `seen`, the card ids
     (`"<appName>:<productId>"`, newest first) the conversation already showed. `sanitizeSeen` keeps
     strings of ≤ 120 chars, deduplicated, the newest 40; anything else is ignored, never a 400.
   - **Who uses it:** `popular`, `surprise`, `new`, `drink`, `sweet`, `cross_sell` — never `usual`
     (repeats are its point), the opener (the first turn) or typed text (a dish matching what they
     typed is relevant again; the Claude path is text-only, so it never sees `seen`) — EXCEPT a
     typed "more" follow-up («اشي ثاني», «עוד», "something else»; invariant 37): since shoofi-server
     `feat/for-you-chat-freestyle` the same filters answer from the dishes not in `seen`, `more_none`
     when none is left, and the served line counts `seen` for it (`appliesSeen(mode, text) || moreMode`).
   - **How:** the same mode, every rule of it, runs on the unseen candidates — after `avoid`, with the
     profile weights computed once over all of them — so evidence tags, caps and the cart's-store rule
     hold by construction. That can change the answer, not only the order: `popular` with every
     popular dish already shown answers its own fallback, `opener_ideas`, over the rest. The normal
     reply rides along as `seenTopUp`.
   - **The top-up is decided AFTER `applyLiveMenu` and `dropAtServe`:** when fewer than
     `RULES.MIN_UNSEEN_CARDS` (2) unseen cards survive, the normal reply's other cards fill the reply
     in their normal order, through the same two checks, within the mode's caps (2 per store; surprise
     1 per store and 4 cards; with a cart the cart's store, uncapped). With nothing unseen left the
     reply code is the normal one (`drink_ideas`, not `drink_unavailable_store`). Deciding before the
     checks lets a sold-out unseen dish leave a one-card reply (test "top-up is decided AFTER the live
     re-check", `test/integration/for-you-seen.js`). The `[for-you] served` line carries `seen` (ids
     applied, 0 when the mode ignores them) and `seenTopUp` (cards the top-up added).
   - **The app** (`stores/for-you` `SEEN_MODES`, `seenCardIds`) sends the ids of every card the
     conversation showed, newest first, at most 40, for these six modes — and, since shoofi-app
     `feat/for-you-chat-freestyle`, with every typed message too (the server reads it only for a
     "more" follow-up, never for a new ask); the list is the
     chat's own messages, so `reset()` (closing the chat, logout) starts it empty. The two
     `SEEN_MODES` lists — app and server — change together.

18. **PROMOTIONS ANNOTATE THE MENU; THEY NEVER CHANGE A PRICE** (`services/menu/promotions.js`).
    `applyMenuPromotions` stamps `menuData.promotions[]` and `product.promotions[]` (the
    "הנחה" badge) BEFORE the cache write, in both `GET /api/menu` and `POST /api/menu/refresh`
    — omitting it from refresh wipes every running deal until the TTL lapses. A deal's value
    depends on the whole cart, so `price`/`originalPrice` are untouched. Promotion writes
    (`routes/promotion.js`) clear BOTH cache keys (invariant 2). Nothing fires at `endDate`: a
    stale badge can sit up to 5 min, but every quote and order creation re-checks. Promotions
    live in the STORE db (they reference that store's product/category ids).
    **The deal sheet** (`GET /api/promotions/active`, `routes/promotion.js`) lists each deal's
    products at the MENU's price: `applyProductDiscount` over the visible, non-school categories,
    `originalPrice` + `discountPercent` only when one applies; never the deal's own discount. Those
    rows carry no `extras`/`combo`, so the app never adds from them: a tap in `PromotionSheet` closes
    it and `PromotionBanner` opens `MealModal` with the loaded menu's product of the same `_id`, only
    after `onModalHide` (iOS can't present a modal while another dismisses). Sold out or not on the
    loaded menu: dimmed, not tappable. **The mark** («خصم» / «הנחה») is on the menu rows, the quick-add
    cards, the product page (`components/promotions/DealPill.tsx`, one mark per card by `productMark`)
    and the search's dish cards (reference §7o).
    **The one price a deal may show: `product.dealPrice` + `dealPercent` + `dealPromotionId`**
    (server `stampDealPrices` / `guaranteedDealPrice`, shoofi-server `docs/promotions.md`; the
    search dishes carry the same fields). DISPLAY ONLY: `price` / `originalPrice` stay as they are
    and nothing on the server reads them back. Stamped only when every cart with the product gets
    that saving: one matching items deal, `percent_off_above` with no cap, use limit or
    `minPreviousOrders` (orders CORE invariant 13), all three
    receipt methods, the product alone meets the minimum, not a combo, not by weight, no
    extra that lowers the price, the same price on the menu and at checkout. The app then draws the
    product like a category discount (menu, product page, cart line, search). The deal itself is
    still one row in the totals, from the quote: never add `dealPrice` lines up to a total.
    **The store CARD outside the store** learns of a deal only through `storeCardPromotion`
    (same file): the home's `GET /api/shoofiAdmin/explore/categories-with-stores-v2` (in
    `storesMap`), v1 of it, `POST /api/shoofiAdmin/available-stores` and `POST /api/menu/search`
    put the newest running deal on each store as `store.activePromotion`
    `{_id,type,kind,titleHE,titleAR}` (null when none), plus `percent` when that deal is a percent
    deal with no condition beyond a ₪1 minimum (the card then says "up to N%"). The app card
    (`screens/stores/components/item.tsx`) shows a GENERIC "offer" badge for it — "عروض" /
    "מבצעים" (`promotion-store-tag`), never the title, because a store can run several deals at
    once — after a coupon, before the category-discount badge. **The home "حملات"/"מבצעים" row** is a different thing:
    a platform category (`shoofi.categories {isCampaign:true}`) whose membership
    `lib/campaign-category-sync.js` writes into `shoofi.stores.categoryIds` — an active PUBLIC
    coupon for the store (`getActivelyCouponedAppNames` skips `isCustomerSpecific` and
    `isPurchasedCoupon`: a support compensation for one phone put cacao in everybody's row while
    its card showed nothing, 2026-10-26), OR (`storeHasCampaignTrigger`) a per-store category with `discountPercent>0`
    / `isCampaign`, OR a promotion matching `buildActiveQuery()` right now. Promotion writes call
    `syncCampaignCategoryForStore`; a deal's start/end edge is picked up by the 10-minute
    reconcile cron (`utils/crons/coupon-campaign-category-cron.js`), and the explore cache is
    busted only on a real membership change. Before 2026-10-26 neither path knew about deals,
    so a deal-only store's offers showed only inside the store (support report, master-burger).
    **The "public coupon" test exists in THREE shapes and they stay in their own files.** The
    حملات row's is the two literals above (`$nin: [true, 'true']` on `isCustomerSpecific` and
    `isPurchasedCoupon`). The customer coupon page's `isPromotableCoupon`
    (`services/coupons/public-coupon.js`) is strictly STRICTER — it also drops
    `onlyForOneCustomer` and `claimedByUserId`. `GET /api/coupons/active` (`routes/coupon.js`) is
    a third, differently-shaped one: `$ne: true` (so it misses the string `'true'`) plus
    `isForNewUser` and a required `isAutoApply`. A shared `EVERYONE_COUPON_FILTER` was tried and
    reverted on 2026-10-31 (shoofi-server `CLAUDE.md` says the same): one name hides that the
    rules differ, so the next tidy-up silently changes which stores appear in the row. The assert
    pin greps those literals in `lib/campaign-category-sync.js` precisely to catch that — if you
    ever do share them, re-pin first.

24. **CODE THAT WRITES A TRANSLATION ROW GOES THROUGH `writeOwnedTranslation` — NEVER THE PANEL
    ROUTES, NEVER A SHARED KEY** (`services/translations/owned-translations.js`; reference §2
    `translations`). `shoofi.translations` is one flat key space read by all three apps, so an
    overwrite of `free-delivery` changes that label everywhere at once.
    - **Never call or copy `POST /api/translations/{add,update}` from code.** They pick the DB from
      the `app-name` header (a store's app-name writes where nobody reads), `add` inserts a second
      row for an existing key without checking, `update` has no upsert and touches one row of a
      duplicated key, and none of the four routes has auth.
    - **`writeOwnedTranslation(shoofiDb, { key, ar, he, owner: { type, id } })`** writes the central
      `shoofi` DB only. It creates with `$setOnInsert` (upsert on `key`), and a later write
      `$set`s only rows whose `owner.type`/`owner.id` match. A key someone else holds throws
      `TRANSLATION_KEY_COLLISION` (the coupon-drafts approval answers 409). It never overwrites.
      Rows carry `seededBy: 'owned-translations'` and `owner`.
    - **Generated keys get their own namespace, built from an id and checked by a regex before
      any write.** Coupon labels: `coupon.<draftId>.<surface>`, with surface
      `checkout|store|store-sub|store-tag`, enforced by `LABEL_KEY_RE` in
      `services/coupons/coupon-drafts.js`. Use the id, not a coupon code: codes are typed, editable
      and reused. Dots are safe; `:` is not, because i18next reads it as a namespace. Keep
      `{{` and `$t(` out of generated values.
    - **Write the rows BEFORE the thing that shows them goes live.** A missing key renders as its
      raw slug in every app. There is no server cache to clear. The partner and driver apps fetch
      translations at boot (and on reconnect) only, so a session already open shows the slug until
      it restarts. The customer app also refetches when it returns to the front and when home's
      coupon list brings an unknown tag key, and its store card prints a generic offer word rather
      than a key (reference §2 `translations`); a session can still miss a new key for up to a
      minute, so writing first still matters.
    - There is **no unique index on `key`** (8 duplicate keys locally), so the `$setOnInsert`
      upsert is not race-proof against a concurrent insert of the same key. Generated keys are
      per-entity, which keeps that window theoretical. Don't add a unique index without
      de-duplicating first.

25. **A STORE IS "NEW" ONLY BY ITS `launchDate`, AND THE SERVER DECIDES** (`utils/store-launch.js`,
    `docs/store-launch-date.md`).
    - **Where it lives.** `launchDate` is on the registry `shoofi.stores[<appName>]`, written by the
      admin store form ("تاريخ الافتتاح": `store/add`, `store/update/:id`,
      `create-from-mock` via `newStoreData.launchDate`). That registry is also what every store list
      reads (`RestaurantAvailabilityService.getAvailableStores`, `POST /api/menu/search`). So,
      unlike the three-document flags, nothing propagates it to `<appName>.store`. The value is a
      Date at Israel midnight of the chosen day. `''` clears it, and a request that omits the field keeps it.
    - **No inference.** No `launchDate` = not new. Never derive it from `createdAt` or the first
      order: the owner sets it. A future date is not new yet ("coming soon" is `isNew: false` for now).
    - **The window** is `shoofi.store {id:1}.newStoreWindowDays` (admin Settings → Shoofi →
      "New Stores", a whole number from 1 to 365, validated on `POST /api/shoofiAdmin/store/update`),
      default 30. New while `launchDate <= now < launchDate + N` calendar days.
    - **`store.isNew` is computed per request** on explore v1/v2, `available-stores`, `menu/search`
      and `store/all-stores`. On explore it is applied to the response **after** the cache read,
      never stored in the cache. Otherwise a changed N or a passing day would be served stale.
      Clients never compute it, so the window changes without an app release.
    - **Listing:** `GET /api/shoofiAdmin/store/all-stores?isNew=true` returns the new stores
      (visible, non-template), newest first, with `newUntil`. For the marketing agent and the
      Campaign hub. Like the plain list, it takes an admin token with any dashboard role
      (`utils/admin-token-routes.js`, since 2026-10-29).
    - **The app card** (`screens/stores/components/item.tsx`) shows "جديد"/"חדש"
      (`store-new-tag` + `defaultValue`, `StoreBadge` variant `new`). At most two badges, in the
      order offer, new, status. When all three apply, "new" is dropped.

26. **EVERY PRODUCT ROUTE CARRIES ITS GATE ON THE ROUTE; A PARTNER WRITES ONLY ITS OWN STORE**
    (`services/catalog/product-access.js`, reference §7 / §8). Until 2026-10-30, 23 routes in
    `routes/product.js` had no auth. Given only a store's `app-name`, anyone could insert, edit,
    hide, re-stock, re-order or delete that store's products, or upload images into it.
    - **`PRODUCT_ADMIN`** is `auth.required` + `checkAdminRole(DASHBOARD_ROLES)` (from
      `utils/analytics-access.js`), so any dashboard role, `viewer` and `accountant` included.
      It is for the routes only the admin web calls. Prod's audit log has product adds, updates
      and deletes by viewer-only accounts, so a narrower list locks out real menu editors.
    - **`PRODUCT_ADMIN_OR_OWN_STORE`** is a dashboard role, OR `app-type: shoofi-partner` whose
      token's `shoofi.storeUsers` doc has `appName === req.headers['app-name']`. It is for the
      routes the partner app calls: `insert`, `update`, `delete`,
      `update/{isInStore,isInStore/byCategory,quantity,isHidden,activeTastes,order}`, `GET extras`,
      `POST /api/admin/images/upload`, `POST /api/images`. The two image routes and `GET extras`
      have no live caller (a commented-out menu item, unrendered components), but the partner's
      `stores/menu/index.ts` still calls them. Prod had 0 `images` docs across all 262 store DBs
      on 2026-10-30.
      One partner token is one store (`switch-store` re-mints it; the master-login token is
      minted onto that store's doc), so another store's `app-name` is a 403. The handlers keep
      reading `app-name`, which the gate has just proven to be the token's store.
    - **Never put a role-only gate on an own-store route.** Partner tokens carry no `roles`, and
      the 403 is silent in the app. Grep shoofi-partner (`stores/menu/index.ts`) before moving a
      route between the two lists.
    - A new route in `routes/product.js` must take one of the two. Every route there is gated;
      `test/integration/product-admin-auth.js` fails for a route without `auth.required` first, or
      one missing from its `IN_SCOPE` list (the two bulk-price routes keep their own
      `BULK_PRICE_ROLES` and are listed apart).
    - The gate changes nothing about the menu cache. Each route clears exactly the keys it
      cleared before. Six still clear only the regular key, not `_schoolProject`, which breaks
      invariant 2 and predates the gate: `update/activeTastes`, `update/order`,
      `update/order-per-category`, `bulk-reorder`, `reset-order/:categoryId`, `migrate-orders`.
    - **`POST /api/store/out-of-stock-extras`** (`routes/store.js`, the sold-out options list)
      takes `PRODUCT_ADMIN_OR_OWN_STORE` too. It had no auth until 2026-11-08. Its only caller is
      shoofi-partner `stores/menu` `updateOutOfStockExtras` (`Token`). Two bodies
      (`services/catalog/out-of-stock-extras.js`): the whole list
      `{ outOfStockExtras: [...] }`, which installed partner builds send and is `$set` as sent
      (last writer wins between tablets), or one option `{ name: "<nameAR>", outOfStock: bool }`,
      which does `$addToSet` / `$pull` so concurrent toggles all land. Both clear both cache keys.
      Tests: `test/integration/out-of-stock-extras-auth.js`. Detail: reference §7.

27. **CATEGORY AND EXPLORE ADMIN ROUTES ARE DASHBOARD-ONLY. THE HOME'S READS STAY PUBLIC, AND NO
    PUBLIC STORE LIST SENDS A STORE'S SECRETS** (`services/catalog/category-access.js`, `services/catalog/public-store.js`,
    reference §2 / §7 / §8). Until 2026-10-30 none of these routes had auth. With only an
    `app-name`, anyone could add, rename, re-discount, re-order or delete any store's categories
    and tiles, edit or delete the platform categories, or wipe the explore cache.
    - **`CATALOG_ADMIN`** is `auth.required` + `checkAdminRole(DASHBOARD_ROLES)`. It sits on the
      route, before multer, on: `/api/category/general/{add, update/:id, :id DELETE, all/by-store,
      update-order}`, `GET /api/category/by-general/:id`, `/api/store-category/{all, add,
      update/:id, update-order, :id DELETE}`, `/api/shoofiAdmin/category/{GET list, add, GET :id,
      update/:id, update-order, :id DELETE}` and `/api/shoofiAdmin/explore/{clear-cache,
      clear-cache-keys, cache-stats, debug-area}`. The admin web is the only caller (all five
      clients greped 2026-10-30). Prod's audit log has category writes by viewer-only accounts,
      so the list is every dashboard role. These routes have no own-store branch. The partner app's
      one category write, hide/show (since 2026-12-20, shoofi-partner#147), is a separate route,
      `POST /api/admin/category/update/isHidden` in `routes/store.js`, gated
      `PRODUCT_ADMIN_OR_OWN_STORE` like the product toggles (invariant 39). Add an own-store gate
      (product-access's `ownStoreGate`) before a mobile app calls any other route here, because a
      role-only gate 403s it silently.
    - **Public on purpose**, because the customer app calls them before login:
      `GET /api/category/general/all` (home tiles; the partner and shoofir copies of
      `screens/explore.tsx` too), `POST /api/shoofiAdmin/category/list` (`App.tsx` boot in
      shoofi-app and shoofi-partner), and `GET /api/shoofiAdmin/explore/categories-with-stores-v2`
      (the home). v1 is the same data and stays public for older binaries; it has no caller on
      main. The GET form of `category/list` returns the same documents as the public POST. It is
      gated only because nothing but the admin web calls it.
    - **A public store card carries no secrets.** The customer-facing store lists spread the whole
      `shoofi.stores` doc into each card. On prod (2026-10-30) 22 visible stores carry
      `accounting.bankAccount` (bank, branch, account number, company id) and
      `accounting.contract` (commission tiers). `toPublicStore` drops `PRIVATE_STORE_FIELDS`
      (`accounting`, `hyp`, `credentials`, `fraudConfig`, the secret half of `routes/store.js`
      `SENSITIVE_STORE_FIELDS`, which since 2026-11-28 is `NON_PUBLIC_STORE_FIELDS` exported from
      the same file, so an order's store copy is checked against it — orders invariant 40) at the
      route response, on explore v1/v2 (cache hits and fresh
      builds), `POST /api/shoofiAdmin/available-stores`, `POST /api/menu/search`,
      `POST /api/twin-order/eligible-stores` and every `POST /api/for-you/suggest` card's `store`.
      `available-stores` also strips each `deliveryCompanies[].company`: on prod 138
      `delivery-company.store` docs carry `hyp` OAuth tokens (`access_token`, `refresh_token`,
      `api_key`) and 180 carry `accounting`, and the apps read only the company's `price` and
      `eta`. The stripping happens at the route response, never in `getAvailableStores`, so an
      in-process reader of its result still sees the whole doc (twin eligibility read
      `businessType` there until its VAT check was removed on 2026-11-02). `eligible-stores`
      strips after `filterEligibleStores`. Since 2026-11-02 no registry doc carries
      `accounting` (the stale copies were unset); the strip stays so a copy that comes back
      does not leak. The explore cache (Redis) still holds
      the raw docs, and For you reads it, so a card is safe only once its route has stripped it.
      Any new public read that returns a store or company doc must go through `toPublicStore`, or
      build its card from a positive projection that never selects the four keys — which is what
      the public coupon page's `eligibleStores` (`services/coupons/public-coupon.js`) does.
    - **`GET /api/store/get/:appName` is `CATALOG_ADMIN`.** It returns the whole per-store
      document: `hyp` payment credentials, `accounting`, `fraudConfig.appSecret`. It had no auth.
      Only the admin web calls it, and its accounting, store-data and settings screens read those
      fields, so it is gated rather than stripped. Never call **this route** from the server over
      HTTP. The billing-contacts GET and PUT (`routes/shoofi-admin.js`) read `db.store` directly.
      Before, they called it with no token, and a copy without `accounting` written back by the
      PUT would wipe the bank details and contract. Only the *read* is direct: the PUT still
      writes over HTTP, to `POST /api/store/update`, forwarding the caller's `authorization` +
      `app-type` (invariant 28). `POST /api/store` needs nothing new: non-admin callers
      get `sanitizeStoreForPublic`, and the partner's echoed save is cut to `PARTNER_STORE_FIELDS`
      (shoofi-server #354).
    - `GET /api/admin/categories/:page?` is `CATALOG_ADMIN` (2026-11-11, HQ #710d32). delivery-web
      `src/apis/admin/category/get-categories.ts` (`StoreForm.tsx`) moved from plain `axios` to
      `axiosInstance` in the same change; ship the web no later than the server.
    - **The catalog worklists** (2026-11-11, HQ #710d32). `routes/admin/menu-import-issues.js`
      (all four routes; they had NO auth) and `GET /api/admin/catalog-lint/summary` are
      `CATALOG_ADMIN`. `routes/admin/issues.js` reads + "run now" are `RAIL_READERS` (same list,
      `DASHBOARD_ROLES`); `price-align` keeps `PRICE_EDIT_ROLES`. `POST /api/admin/catalog-lint/run`
      is `LINT_RUNNERS` (master/admin/manager): no screen calls it, and with no `appName` it lints
      every store. Do not narrow the rail or the importer's list to master/admin/manager: the
      IssuesRail is mounted for every admin user (`layouts/Admin.js`) and turns a 403 into "0
      issues", most of the team is `viewer`, and the importer's product writes are already
      `PRODUCT_ADMIN`, so a narrower list silently loses a viewer's import record.
      `auth.required` alone is NOT an admin gate: customer, partner and driver tokens share the
      JWT secret and pass it. Tests: `test/integration/catalog-worklist-admin-auth.js`.
    - `test/integration/catalog-admin-auth.js` fails for any route under these prefixes with no
      decided audience, for a gated route without `auth.required` first, and for any public store
      list above whose body holds one of the four keys or their values. It also checks that twin
      eligibility still drops a store of the other VAT status. The legacy expressCart `GET /category/:cat/:pageNum?` is removed.
      It searched the dead lunr `productsIndex` and never answered.

28. **A STORE DOCUMENT IS SAVED BY STAFF, OR BY ITS OWN PARTNER FOR THE FIELDS ITS SCREENS EDIT**
    (`POST /api/store/update`, `routes/store.js` → `services/catalog/store-update-access.js`). The
    route `$set`s each top-level key it receives into `<app-name>.store` and keeps every other key.
    Until 2026-10-30 it had no auth, so anyone with an `app-name` could set `coinsSettings`
    (`earnPercent: 100`), `accounting` (bank account, commission tiers) or `hyp` on any store.
    - **Who:** `...STORE_UPDATE_ACCESS` = `auth.required` + `storeUpdateGate`. Any
      `DASHBOARD_ROLES` role may save any field of any store. Prod's audit log has 2,539 saves
      (2026-03-22..10-29) by admin, master and viewer-only accounts, so staff roles are not
      narrowed. A partner token (`app-type: shoofi-partner`) passes only when its
      `shoofi.storeUsers` doc's `appName` equals the `app-name` header. Customer and driver
      tokens get 403, and no token gets 401. The own-store check is a copy of `ownStoreGate` in
      `services/catalog/product-access.js` (shoofi-server #346); fold the two together once both
      have merged.
    - **What a partner writes:** only `PARTNER_STORE_FIELDS`: `isStoreClose`, `isOpen`, `isBusy`, `busyUntil`, `prepExtra` (invariant 30),
      `closedUntil`, `closedDays` (invariant 31; `closedDaysApplied` is the cron's, never a client's),
      `openHours`, `creditcard_support`, `cash_support`, `takeaway_support`,
      `delivery_support`, `isOrderLaterSupport`, `drive_in_support`, `invoicePrintCount`,
      `ramadanSettings`, `prepTimeSuggestion`. Those are exactly the controls of the partner app's
      store-management screen and header (`screens/admin/store-managment`, `components/layout/header`). The
      app posts its WHOLE copy of `POST /api/store` on every save, wrapped as `{ data }`. Each
      key outside the list is left out of the write, so it keeps its stored value; nothing the
      owner can edit is lost. **Add a key only when a partner screen edits it, never because the
      app sends it.**
    - **Why the list is the fix, not a loss.** The partner's copy is often stale. In prod
      (`store-update-history`, 2026-05-27..10-30), 13,173 of 13,240 partner saves changed only
      listed fields or values `POST /api/store` computes. Each of the other 67 wrote a stale copy
      back. Admin-enabled coins were switched off (shnetzel-classic 2026-09-28; at least three stores the
      evening after a 2026-04-17 enable script). A store an admin had hidden was shown again
      (tweaky-taybe 2026-10-21). A description was wiped, older cover images came back, and
      sold-out extras went back on sale. Before 2026-06-10, when `POST /api/store` started
      stripping `hyp` and `accounting`, the same echo also rewrote HYP credentials and bank
      details. A missing `coinsSettings` is "off" to `coins-service` (`!!coinsSettings?.enabled`),
      so a store without one keeps none after a partner save. A dropped key whose value differs
      from the stored one is logged as
      `store update: partner write left out fields the partner app cannot edit`.
    - **`prepTimeSuggestion`** (added 2026-11-07, shoofi-partner #47): the switch for the v3
      new-order screen's pre-selected prep time (the last time picked on that device today, else
      `defaultMinutes`; it never accepts by itself). The partner reads
      `storeData.prepTimeSuggestion` from `POST /api/store` (it passes `sanitizeStoreForPublic`,
      no allowlist) and treats anything but `enabled === false` as ON, so a store without the key
      has it on. `POST /api/store/update` stores it as `{ enabled: boolean, defaultMinutes?: slot }`
      for EVERY caller via `normalizePrepTimeSuggestion` (`services/catalog/prep-time-suggestion.js`,
      `PREP_TIME_SLOTS` = 10 15 20 25 30 35 40 45 60, the partner's slots): a `defaultMinutes` off
      the slots and any other key are left out; a value without a boolean `enabled` is not written
      at all (the stored one stays, logged `store update: invalid prepTimeSuggestion not written`).
      No admin-web control; the admin form re-posts the loaded document, so it keeps the value.
    - **Status change** compares only keys the request writes (`writes(key)`), because a partner
      write never carries `business_visible` and the rest. The explore cache is cleared and the
      closed/busy SMS sent only for a real change.
    - **Self-call:** `PUT /api/shoofiAdmin/stores/:storeId/billing-contacts` posts here over HTTP
      and forwards the caller's `authorization` + `app-type`. Without them the write is refused
      and that route answers 500.
    - **Customer app and shoofir** carry the same `updateStoreData` in their copied
      `screens/admin/store-managment` (legacy; CLAUDE.md "Legacy"). Prod history (30,622 rows since
      2025-12-19) has no customer-app or shoofir caller: every iOS row is `ShoofiPartners`. Their
      tokens get 403.
    - **Next to it, but not this gate.** Both were open when this one was written and neither is
      now. `POST /api/admin/store/:appName/coins-settings` (`routes/shoofi-admin.js`) also writes
      `coinsSettings`; it carries its own `COINS_SETTINGS_ADMIN`, and no client calls it.
      `GET /api/store/get/:appName` returns the raw store document, `hyp` and `accounting`
      included, and is `CATALOG_ADMIN` (`routes/store.js`, invariant 27).
    - **Who saved it** is on each `store-update-history` row since 2026-11 (invariant 36):
      `callerKind` (`req.storeUpdateCaller.kind`), the actor read from `req.auth`, and the app
      headers. Older rows have none; the route used to read `req.user`, which nothing sets.

29. **OPTION ICONS COME FROM ONE PUBLISHED MAP, KEYED EXACTLY AS THE APP KEYS A NAME; A MACHINE
    MAY ONLY APPLY A CONFIDENT MATCH TO A KEY THAT EXISTS** (`docs/extras-icons.md`, reference §2
    and §7i). The customer app reads `extras-icons/v1/map.json` from the `shoofi-spaces` CDN and
    looks each option up by `extraIconKey(nameAR, nameHE)`. Nothing about icons is in the menu
    response or the menu cache, so invariant 2 does not apply.
    - **Where the app draws it.** A 24pt picture directly before the option's name (from the
      right: indicator, picture, name, price at the far end) in checkbox, radio, counter and
      pizza-topping rows. A "without" option (`|w`) is the same picture faded with a red strike.
      No match draws nothing, except in a group where another option has a picture: then an
      empty 24pt slot keeps the names in one column. The lookup is by the Arabic name; a
      `he:` key is used only when the option has no Arabic name at all.
    - **The key is a byte-for-byte contract.** `utils/extras-icons/normalize.js` must equal
      shoofi-app `utils/extras-icons.ts` (strip harakat/tatweel, fold أإآٱ→ا ى→ي ة→ه, strip
      Hebrew points, keep only 0-9 A-Z a-z ء–ي ٠–٩ א–ת %, collapse spaces, lower-case; Arabic
      wins, else `he:<hebrew>`). Change both together. `test/integration/extras-icons.js` holds a
      verbatim copy of the app's functions and fuzzes both against each other.
    - **Central, by design.** `shoofi.extras-catalog` (one per key, `_id` = stable snake_case key,
      never renamed; `parent` is the icon fallback; `iconFile`), `shoofi.extras-catalog-aliases`
      (one per name key: `kind` ingredient or a non-ingredient kind, `key`, `modifier`
      none|without|extra|on_side, `source`), `shoofi.extras-catalog-queue` (unknown names),
      `shoofi.extras-catalog-runs`. The alias table is the matcher: a name is known when it has a
      row there. Store DBs are only read (the nightly scan); no product is ever written.
    - **The save hook never touches the save.** `routes/product.js` insert, update (only when
      `extras` is sent) and create-from-mock call `extrasCatalog.noteProductExtrasInBackground`
      after the write and the cache clears. It is not awaited and catches everything, and a central
      db without `collection()` is a no-op. Never `await` it, and never let it refuse a product.
    - **Who may write an alias.** Seed (`$setOnInsert`), the deterministic rule ("بدون X" / "בלי X" /
      "اضافة X" over a known plain ingredient), Claude Haiku (`MODELS.fast`, no `effort`) ONLY via
      `classify.decide`: verdict `match`, a key already in the catalog, confidence ≥
      `AUTO_CONFIDENCE` (0.9), and `without` agreeing with a negation word in the text. Machine
      writes are insert-only. New ingredients, not-food, unsure and anything else go to the queue
      (`review`) for a person; `POST /api/admin/extras-catalog/queue/resolve` is the only path that
      overwrites an alias.
    - **Spaces: `map.json` is the only object ever overwritten; a PNG never is.** PNGs are served
      `immutable` for a year, so `putIcon` HEADs first and refuses an existing object, and only an
      entry with `iconFile: null` may get one. Publishing refuses a map that lost > 10% of the last
      publish's names (`MIN_KEEP_RATIO`; < 1,000 names with no publish on record), and `force`
      never bypasses that.
    - **The nightly sync is off by default.** 04:45 Asia/Jerusalem, lock `cron:extras-icons-sync`,
      and on top of `ENABLE_CRONS` it runs only when `shoofi.store {id:1}.isExtrasIconsSyncEnabled
      === true`. `extrasIconsSyncDryRun === true` makes it a dry run that calls the model but writes
      only its run record. Both fields are server-only, not in `SHOOFI_CONFIG_PUBLIC_FIELDS`.

30. **A TIMED BUSY ENDS BY ITSELF; EXTRA PREP TIME KEEPS THE STORE OPEN AND RAISES ONLY WHAT
    CUSTOMERS SEE** (`services/catalog/store-timed-status.js`, `utils/crons/store-timed-status-cron.js`,
    `docs/store-timed-status.md`; added 2026-11-07 for the partner's v3 header status sheet,
    shoofi-partner `helpers/store/store-status.ts`). Two fields on `<appName>.store {id:1}`, both in
    `PARTNER_STORE_FIELDS` (invariant 28):
    - **`busyUntil`** — ISO string, stored as UTC `toISOString()`, or null. With `isBusy: true` the
      pause ends at that instant. Busy still means **no ordering now** (the customer app treats it
      like closed). The partner offers 30 min, 1 h and "until back".
      **A BUSY NEVER OUTLASTS THE STORE'S HOURS** (Sari, 2026-12-12: "outside the store's hours the
      store status must be closed"; shoofi-server `fix/busy-ends-at-close`). "Open now" is the store
      page's own check, `storeService.isStoreOpenNow(openHours)` (Israel time, overnight windows
      like 11:00 → 01:00 included), wrapped by `openWindowAt`, which also takes the close of the
      current window (`closesAt`, returned by `isStoreOpenNow` when open). On write
      (`capBusyAtClose`, inside `normalizeTimedStatusWrite`, every caller, only for a write that
      carries busy — `isBusy: true`, or a `busyUntil` on a store already busy): outside the hours →
      `isBusy: false, busyUntil: null` (note `outside-hours`); inside → `busyUntil` = min(the
      pause's end, the close), and no end ("until back", the old untimed admin busy) becomes the
      close (note `until-close`). In the cron (`timedStatusExpiry` → `isBusyOutsideHours`): a store
      still busy outside its hours → `isBusy: false, busyUntil: null`, history stamped at the
      sweep, which also ends older untimed busy docs. **Hours unknown** (no `openHours` object, or
      hours `isStoreOpenNow` throws on, e.g. a weekday key missing) → busy left as it is, so
      null/absent `busyUntil` survives only there. Only the weekly hours count: `isStoreClose`,
      `closedUntil`, `closedDays` play no part, and there is no `isAlwaysOpen` on store docs (that
      flag is the delivery company's).
      **The admin never writes a busy without an end** (shoofi-delivery-web `StoreData.tsx` +
      `utils/store-busy-until.ts`, 2026-12-10): ticking busy picks "until the store's close by its
      hours" (default; 1 h when outside the hours), 30 min, 1 h or 2 h, and the save sends
      `busyUntil`; a stored end still ahead is kept. Why: the store's close/open by its hours
      changes no flag, so an untimed admin busy set at night ran into the next day (rebucks-kq,
      2026-12-09, 00:26 → cleared by support 13:19). The server now caps every busy at the close
      (above), so the client choice is belt and braces; the partner's "until back" is stored as
      "until the close".
      **The partner shows busy BEFORE closed** (`activeBusy` in shoofi-partner
      `helpers/store/store-status.ts`; the v3 pill/sheet, the old dropdown, `board-store-state.ts`
      and the v3 settings label), matching the customer store page, which checks busy first. Outside
      the hours, "open" on a busy store writes only `isBusy: false, busyUntil: null` (the store
      stays closed by its hours) and then shows the out-of-hours notice; before, it saved nothing.
    - **`prepExtra`** — `{ minutes: 10 | 20, until: ISO }` or null (`PREP_EXTRA_MINUTES`). While
      `until` is ahead the store stays open, `POST /api/store` raises `minReady`/`maxReady` by
      `minutes` for customer-facing callers, and the partner's v3 new-order screen adds them to its
      suggested prep time (`suggestPrepMinutes` `busyExtra`, `activePrepExtra`).
    - **Writes** (`POST /api/store/update`, EVERY caller — partner and the admin StoreData form both
      post their whole copy): `normalizeTimedStatusWrite` runs after `currentStore` is read and
      before the status-change check. `busyUntil` must be null or an ISO date-time at most 24 h
      ahead, `prepExtra.until` in (now, now + 4 h], each +5 min clock skew (`CLOCK_SKEW_MS`); junk is
      **not written** (stored value stays, `warn` "store update: timed status value not written as
      sent"). A `busyUntil` already past in a write that carries `isBusy: true` is a stale copy of an
      ended pause and becomes `isBusy: false, busyUntil: null` (`info`), so an echo never switches
      busy back on; an ended `prepExtra` is not written. `isBusy` written as anything but true also
      writes `busyUntil: null` when one exists; a future `busyUntil` on a store not busy after the
      write is not written. Then the hours rule (`capBusyAtClose`, above). `ended`,
      `outside-hours` and `until-close` notes log at `info` (`NOTE_INFO_REASONS`), the rest `warn`.
      No key is added to a store that never had one, except `busyUntil` on a busy write.
    - **Reads** (`POST /api/store`): `effectiveTimedStatus` for every caller (an ended pause reads
      `isBusy: false, busyUntil: null`, ended/malformed `prepExtra` reads null), then
      `withPrepExtraReadyRange` ONLY when the caller is not a verified admin and not
      `app-type: shoofi-partner` (`isCustomerFacing`). **Never raise the range for the admin or the
      partner:** both post their copy back, and a raised `minReady`/`maxReady` written back would stay
      raised for good. (The admin form loads `GET /api/store/get/:appName`, raw.) Every ready range
      the customer app shows reads `storeData.minReady/maxReady` (+ the delivery area's
      `minETA/maxETA`), and the order snapshot's `storeData.maxReady` drives the order timer, so the
      raised range needs no app change. **Twin orders** (orders domain, `routes/twin-order.js`)
      read the per-store docs raw and add the extra minutes themselves: `/quote`'s
      `twinPrepRange` adds each side's `activePrepExtraMinutes` to that side's range, and
      `/place` + `/digital-place-pending` embed `withPrepExtraReadyRange(store)` as each order's
      `storeData` (orders reference §4). Twin dispatch sequencing (`avgPrepTime`) is a measured
      average and does not include them.
    - **Expiry is a cron, not a read check in every reader.** `isBusy` is read raw by explore
      ranking (and its cache), twin eligibility, For you `open-stores.js`, the public coupon page,
      the store-status report and `RestaurantAvailabilityService`. The cron clears the stored flag
      so all of them stay right: every minute (`* * * * *`, lock `cron:store-timed-status`, TTL 55 s,
      `ENABLE_CRONS`), each `shoofi.stores` entry → `timedStatusExpiry`: an ended pause →
      `isBusy: false, busyUntil: null`; busy outside the hours → the same (`outsideHours`, filter
      `busyUntil: null` also matches an absent key); a `busyUntil` on a store not busy → null; ended/malformed
      `prepExtra` → null. The `$set` filters on the values it read (`busyUntil`, `prepExtra.minutes`,
      `prepExtra.until` — dotted, because whole-subdocument equality is field-order-sensitive), so
      an owner who extended the pause in between wins. Per changed store: a `store-update-history`
      row (`source: "store-timed-status-cron"`, stamped at `busyUntil` so `busy-time.js` closes the
      interval at the real end; an outside-hours end at the sweep), `clearExploreCacheForStore` when busy ended, `store_refresh` to
      customers and `store_updated` to the store's partner tablets (both refetch `POST /api/store`).
      Side effects are swallowed and logged. Worst case for raw readers: ~1 minute after
      `busyUntil`, plus the home's v2 explore cache TTL (5 min), which `clearExploreCacheForStore`
      does not reach — the same as any status change.

31. **A PLANNED CLOSURE IS THE MANUAL-CLOSE SWITCH, FLIPPED BY THE CRON; CUSTOMERS SEE ONLY
    `isStoreClose` + `closedUntil`** (`services/catalog/store-timed-status.js`,
    `utils/crons/store-timed-status-cron.js`, `docs/store-timed-status.md` "Special hours"; added
    2026-11-08, partner redesign item 14: "closed until a time" and "closed on these dates", not
    different hours on a date). Fields on `<appName>.store {id:1}`:
    - **`closedUntil`** — ISO (UTC) or null; meaningful only with `isStoreClose: true`, the closure
      ends at that instant; null/absent = closed until reopened (the old behaviour). Partner field.
    - **`closedDays`** — `["YYYY-MM-DD"]`, Israel business dates; unique, sorted, today..+365, ≤ 60.
      Partner field.
    - **`closedDaysApplied`** — `"YYYY-MM-DD"`, the latest planned date the cron applied (a
      high-water mark). **Server-owned: removed from every write**, stripped from every non-admin
      read.
    - **Why `isStoreClose`:** every open-now reader already honours it (`POST /api/store` `isOpen`,
      `RestaurantAvailabilityService`, `public-coupon.js`, the support agent's `find-store`, the
      admin-issues competitor check, the open reminder). Do not add a parallel "closed" flag that
      each of them would have to learn.
    - **Writes** (`normalizeClosureWrite`, inside `normalizeTimedStatusWrite`, every caller): the
      busyUntil rules with `isStoreClose` (≤ 60 days ahead +5 min skew; an echo of the stored value
      is kept at any distance; reopening writes `closedUntil: null`; a future end on a store not
      closed is not written). A past `closedUntil` with `isStoreClose: true` is a stale copy and
      becomes open — **unless the store is closed now under a newer setting**, then the write
      changes neither field. `closedDays`: any malformed date, > +365 or > 60 dates → not written;
      dates before the store's current business day are dropped (`info`).
    - **Reads:** `effectiveTimedStatus` reads a closure past `closedUntil` as open and the computed
      `isOpen` uses `isClosedNow`. `withoutClosurePlan`: customers get no `closedDays`, the partner
      gets them, only the admin gets `closedDaysApplied`. Store cards
      (`getAvailableStores` → explore v1/v2 `storesMap`, `available-stores`, twin eligible stores,
      For you open stores) carry `store.closedUntil` = `activeClosedUntil` (end of a closure in
      force, else null). Explore v2 caches cards 5 min: a past `closedUntil` there means "no end".
    - **The cron** (same sweep and lock as invariant 30, after busy/prep, `closureTransition`):
      reopen at `closedUntil`; a planned day is **due** when it is the store's current business day
      or, once that day's hours have ended, the next one, and is after `closedDaysApplied`. Due +
      open → `isStoreClose: true, closedUntil: reopenAfter(...)` (the next opening by the hours that
      is not itself planned, in that date's own UTC offset); due + closed with an earlier end →
      extended; due + closed with no end or a later one → unchanged; always
      `closedDaysApplied: <latest due>`. Past planned dates are `$pull`ed. The `$set` filters on
      `isStoreClose`, `closedUntil`, `closedDaysApplied` and the due day in `closedDays`. Side
      effects for reopen/close/extend only: history row (`isStatusChanging`), explore clear,
      `store_refresh` + `store_updated`. **No SMS** (the manual route's "store closed" text is not
      sent for a plan). An owner who reopens is not closed again that day (high-water mark).
    - **Business day:** `currentBusinessDay` = `getBusinessDateKey` (`utils/store-service.js`, from
      the queried instant and the store's own hours, closed gaps snapped) — NOT `routes/order.js`
      `getBusinessDayBoundaries`, which picks the overnight branch from the wall clock — plus a
      guard: while the day before's window is still open, it is still the day before (the snapped
      key alone calls 00:30 "today" when today is off by the hours after an overnight night).
      Malformed hours → `utils/business-day.js` `businessDayKey` (07:00). Pinned by
      `test/integration/store-closed-until.js`.
    - **`holidayDates` is dead.** `POST /api/store/holiday/add|delete` had no auth, no reader and
      no client caller ever; removed 2026-11-08. Never revive them for planned days.
32. **KOPA'S PRODUCT AND EXTRAS STATS COUNT A SALE EXACTLY AS `aggregateSoldItems` DOES, AND PRICE
    A FREE TOPPING EXACTLY AS THE SERVER PRICER DOES** (`services/kopa/products.js`,
    `routes/kopa/products.js`; reference §7j; added 2026-11-11 for the Kopa back-office).
    `GET /api/kopa/products/stats` and `GET /api/kopa/extras/stats` repeat
    `services/store-analytics/product-performance.js` `aggregateSoldItems`' `$match`
    (COMPLETED_STATUSES, the window, `isSchoolProject: { $ne: true }`), `$unwind` and `$convert`
    rules for `qty`/`price`, because those are not exported. The extras pass copies
    `utils/order-pricing.js` `freePizzaToppings` (not exported, orders domain). Two tests in
    `test/integration/kopa/products.js` pin both copies: the captured pipelines must be equal, and a
    line's extras revenue must equal `calculateExtrasPrice`. **Change the sale definition or the
    free-topping rule, and change the Kopa copy in the same PR**, or that test goes red. Both routes
    are read-only, gated by `KOPA_REPORTS` (`services/kopa/access.js`), and read the store from
    `req.storeMembership.appName`, never from the header.
33. **KOPA WRITES THE MENU ONLY THE WAY THE ADMIN ALREADY DOES, AND KEEPS ITS OWN STATE OUT OF THE
    MENU** (added 2026-11-11; reference §7k, §7l). The apps must see nothing new from a Kopa write.
    All routes read the store from `req.storeMembership.appName` (the gate's proof), and check every
    id against THAT store's DB (404 otherwise).
    - **Kopa phase 2 — categories** (`routes/kopa/menu-write.js`, `services/kopa/menu-write.js`;
      `KOPA_OWNER`). `POST /api/kopa/categories` writes the admin `store-category/add` document key for
      key, flags at the admin defaults (`discountPercent: 0`, `isCampaign`/`isSchoolProject: false`,
      `supportedGeneralCategoryIds: []`). `PATCH /api/kopa/categories/:id` `$set`s ONLY the sent fields
      among `nameAR`/`nameHE`/`img`/`isHidden` (+ `updatedAt`); any other field is a 400. That is the
      targeted write the Known status asks for. Kopa is no longer the only `isHidden` writer: since
      2026-12-20 the partner/admin `POST /api/admin/category/update/isHidden` and the admin
      store-category add/update write it too (invariant 39).
      `POST /api/kopa/categories/reorder { ids }` writes `order` = position. Every write clears BOTH
      cache keys (invariant 2); create/update also run `syncCampaignCategoryForStore` like the admin.
      **Promotions from Kopa** (`/api/kopa/promotions`, `PATCH
      /:id`, `POST /:id/active`) build every doc with the admin's own `sanitizePromotion` +
      `validatePromotion`, exported by `routes/promotion.js` for this. Never copy them. Updates
      re-sanitise the stored doc with the sent fields over it. The clears and campaign sync are the
      admin's (invariant 18).
    - **Kopa phase 7a — products** (`routes/kopa/products-write.js`; reference §7k).
      `POST /api/kopa/products/{insert,update,is-in-store,is-hidden,delete}` mount the admin routes'
      OWN handlers (`require("../product").handlers`, plus `productImageUpload` before insert/update)
      behind `KOPA_OWNER` + `sameStoreAsGate`, because a Kopa session cannot pass `auth.required`.
      Never copy a product handler for Kopa: a change to the admin write must reach Kopa through the
      same function. These handlers read `app-name` (the one exception to the line above);
      `sameStoreAsGate` 403s unless it equals `req.storeMembership.appName` AND the role doc
      (`req.storeMembership.me`) is that store's, so another store's owner who is only a cashier here
      cannot write with their own store's partner Token. `update/order` and `update/quantity` have
      no Kopa mount.
    - **Kopa phase 3 — till-only details** (`routes/kopa/menu-meta.js`, `services/kopa/menu-meta.js`).
      `kopaItemMeta` / `kopaCategoryMeta` / `kopaKitchens` (store DB) hold prep time, kitchen
      instructions, English names, kitchen routing and till visibility. Nothing writes
      `products`/`categories` and nothing in the customer menu reads these, so no cache clear. Meta is
      keyed by the product/category id STRING as `_id` (unique by construction); `kitchenIds` must be
      kitchens of the store; a kitchen in use cannot be deleted (409). `tillOnly`/`showInTill` do NOT
      hide anything from customers. Indexes come from `ensureIndexes` and are never awaited before a
      write (pinned with a failing-`createIndex` proxy).
    - **Not built, because they change customer-app behaviour:** the extras `required` / `freeCount`
      fixes, deal days/hours in the app, a shared ingredient library in the product schema, and
      per-channel visibility in the customer menu (the QR menu, invariant 34, gets its QR-only items
      from `isHidden` + a Kopa rule instead, so the customer menu is untouched).

34. **THE QR MENU SHARES THE APP MENU; IT ONLY ADDS QR RULES, AND NEVER WRITES `products` /
    `categories`** (Kopa, product decision 2026-11-13. It replaced the first separate-catalog design
    before any store used it. See reference §7m and server `docs/kopa.md` "Phase 8".)
    - **What it reads:** the view-only table menu at `<store>.kopa.shoofi.app/qr-menu` is built LIVE
      from the store's `categories` / `products`. Names, images, order and stock are shared: `isInStore`,
      which `outOfStoreUntil` drives, and `outOfStockExtras` by option `nameAR`.
    - **What differs**, in `kopaQrProductRules` / `kopaQrCategoryRules` (store DB, `_id` = the
      product / category id string):
      - `qrOnly`: shown on the QR while HIDDEN in the app. It can only be set while `isHidden: true`,
        else 409 `PRODUCT_VISIBLE_IN_APP` / `CATEGORY_VISIBLE_IN_APP`. That is why the customer
        menu, search, For you and the chat need no change: they already drop hidden items
        (invariant 11).
      - `hiddenOnQr`.
      - `qrPrice` (products only): replaces the BASE `price`; extras keep the app's prices. The
        category discount still applies (invariant 3). It must be > 0 (invariant 8).
    - **What the QR shows** (`buildQrMenu`, pure):
      - Categories: not school, not `hiddenOnQr`, and app-visible or `qrOnly`.
      - Products: not `hiddenOnQr`, app-visible or `qrOnly`, price > 0, in EVERY shown category of
        `supportedCategoryIds`, in the app's order.
    - **`products` / `categories` are only READ.** No menu cache key is cleared (the customer menu
      cannot change), and the customer app never reads the rule collections. Pinned by a spy in
      `test/integration/kopa/qr-menu.js` that throws on any write to either collection.
    - **The public read** (`GET /api/kopa/public/qr-menu/:store`, no auth):
      - It looks `:store` up in `shoofi.stores` BEFORE opening any store DB, and answers one
        identical 404 for every miss.
      - It returns an allowlist (`buildPublicMenu`): ids are product / category ids. Never the app
        price, the rules, staff or timestamps.
      - It is cached 20 s per store in memory, and every owner write invalidates it
        (`qr-menu-cache.js`). An app-side change shows within 20 s.
    - **Table ordering** (Kopa table orders, orders CORE invariant 31):
      - When the store's `tableOrdering` is on, public items also carry `orderable` and `choices`
        (`tableChoicesOf`).
      - Every `single` group is a required choice of one in-stock option. `multi`, `counter` and
        `pizza-topping` are not offered at the table.
      - Combos, by-weight products, `weight` extras, unknown extra types and malformed options
        make a product not orderable.
      - A line is priced `qrPriceOf` + the option prices (not discounted).
    - **Known risks:**
      - The partner app can un-hide a QR-only product, which puts it in the customer app.
      - Order creation accepts hidden ids (orders domain).
      - The zero-price cron hides a product priced 0.

35. **A MENU COPY IS THE WHOLE MENU UNDER NEW IDS; IT RESETS AVAILABILITY AND DISCOUNTS, AND NEVER
    COPIES A STORE'S PROMOTIONS OR STORE DOCUMENT** (`services/catalog/menu-copy.js`,
    `routes/admin/menu-copy.js`, server `docs/menu-copy.md`, reference §7n; the owner's decisions,
    2026-11-17). `POST /api/admin/menu/copy` copies one store's menu into another.
    - **Whole menu only.** All of the source's `general-categories`, `categories` and `products`,
      never part of them, so a combo always lands with its components (invariant 10). Images are
      shared by URI, with no S3 copy. The source's `shoofi.productLabels` rows move onto the new
      product ids with the same `contentHash`, so the weekly paid run does not label them again
      (invariant 12).
    - **Never copied:** promotions, coupons, the `store` document (hours, credentials, delivery,
      `outOfStockExtras`), central `shoofi.stores.categoryIds`, competitor links,
      `menu-import-issues`, Kopa meta and QR rules. The one store-level write is
      `hasGeneralCategories: true` on the target's `store` doc and `shoofi.stores`, when the source
      uses tiles.
    - **New ObjectId for every document, and a full remap** that keeps each id's type (string ids stay
      strings, invariant 5):
      - `categories.supportedGeneralCategoryIds`;
      - `products.supportedCategoryIds`, and the KEYS of `categoryOrders`;
      - the legacy `categoryId` / `subCategoryId`, only when the value is a source category id
        (old codes like `"2"` are kept);
      - `combo.sections[].options[].productId`.

      `mockStoreAppName` / `mockProductId` / `mockType` are removed, and
      `copiedFrom: { appName, id, runId, at }` is stamped. **A new reference field on products or
      categories must be added to `planCopy`**, or a copy points into the source store.
      `clone-from-template.js` is the opposite design (it keeps the template's `_id`), so it is not
      used here.
    - **Reset in the copy:**
      - every product is `isInStore: true`, with `outOfStoreUntil` and `outOfStockByQuantity` removed;
      - a stock-managed TARGET starts every product at `quantity: 0`, `isInStore: false`,
        `outOfStockByQuantity: true` (invariant 4);
      - categories get `discountPercent: 0` and `isCampaign: false`;
      - products get `hasDiscount: false`, `discountQuantity: 0` and `discountPrice: 0`;
      - `isHidden` is kept, except that a product priced 0 (invariant 8) and a combo that fails
        `validateComboReferences` in the target are hidden.
    - **Writes:**
      - Redis lock `menu-copy:<target>` (409 `COPY_IN_PROGRESS`).
      - A target with any menu document is 409 `TARGET_HAS_MENU`, unless `mode: "replace"` AND
        `confirm === targetAppName` (else 400 `CONFIRM_MISMATCH`).
      - Replace snapshots the target into `shoofi.menu-copy-backups` (TTL `expiresAt`, 7 days)
        BEFORE inserting, and deletes the old documents (by the snapshotted ids) only after the
        inserts.
      - A failure undoes itself and answers 500 `COPY_FAILED`, never success.
      - Then BOTH of the target's cache keys are cleared (invariant 2), `menu_refresh` is sent,
        `syncCampaignCategoryForStore` and `lintStore` run. These are logged, never failing the copy.
    - **Rollback** (`POST /api/admin/menu/copy/:runId/rollback`): the newest run into that target
      only, within 7 days. It restores the snapshot first, then deletes the `copiedFrom.runId`
      documents, the flag and the copied labels.
    - **Gate:** `auth.required` + `checkAdminRole(PRICE_EDIT_ROLES)` (`services/catalog/bulk-price-update.js`):
      master, admin, manager, senior, operator, editor, viewer. That is every dashboard role EXCEPT
      `accountant`: a whole-menu replace is a bulk destructive write, and accountant-only seats are not
      on the menu screens. It is the same list as the bulk price file and copy-arabic-products, and the
      admin web's `MENU_COPY_ROLES`. Master passes through `hasAdminRole`. Do not widen it to
      `DASHBOARD_ROLES` / `PRODUCT_ADMIN` without the owner. There is no partner path. The only caller
      is the admin web "העתקת תפריט" screen (`shoofi-delivery-web` `src/apis/admin/menu-copy.ts`).

36. **EVERY PRODUCT OR STORE CHANGE A STORE OWNER CAN ASK ABOUT IS IN A TRAIL WITH WHO, WHEN, WHICH
    APP AND OLD → NEW; A TRAIL WRITE NEVER FAILS THE REQUEST, AND NEVER HOLDS A TOKEN, A PHONE OR AN
    IMAGE** (`services/audit/actor.js`, `services/audit/product-update-history.js`,
    `middleware/admin-audit-middleware.js`, reference §2). Support answers "who marked this out of
    stock" or "who changed my price / my hours" from three places:
    - **`<store>.product-update-history`** (`db.productUpdateHistory`, else
      `db.collection("product-update-history")`; no index). One row per product whose tracked field
      changed: `price`, `nameAR`, `nameHE`, `extras`, `isInStore`, `outOfStoreUntil`, `quantity`,
      `outOfStockByQuantity`, `isHidden` (`TRACKED_FIELDS`) as `changes: { <field>: { old, new } }`.
      Written by `POST /api/admin/product/update` (`source: "update"`), `update/isInStore`,
      `update/quantity`, `update/isHidden` (one `findOne` with a projection before the write) and
      `update/isInStore/byCategory` (one row per product that changed, at most 500, with
      `categoryId`). `POST /api/admin/product/delete` writes one `source: "delete"`, `deleted: true`
      row per deleted product (id + name, who, when). The Kopa mounts of the same handlers write it too. `img` is never tracked; a
      `data:` string or a Buffer becomes `"[BINARY_OMITTED]"`, a value over 20 KB of JSON
      `{ _truncated, size }`. No product matched = no row. A failed old-value read still writes
      the row with `old: null` and `oldUnknown: true`. Every function there swallows and logs.
    - **`<store>.store-update-history`** (`POST /api/store/update`): `callerKind` (`admin` /
      `partner`) plus the actor fields below. The `req.user` branch it had was dead.
    - **`shoofi.adminAuditLog`**: the middleware now takes `app-type: shoofi-partner` as well as
      `shoofi-admin`. A partner row is `actorType: "storeUser"`, `storeUserId` = the token's
      `storeUsers` id, `adminUserId: null`, `adminPhone: null`, `adminName` = that doc's `fullName`
      (else `"Store user"`), and is written only when `auth.required` verified the token
      (`req.auth`); an unverified partner token is never `jwt.decode`d. Admin rows keep their shape,
      plus `actorType: "admin"`. Customer (`shoofi-shopping`), driver (`shoofi-shoofir`) and every
      other app type are still skipped. `getAuditAdmins` leaves out rows with no `adminUserId`, so
      store users are not in the admin filter. `requestBody` keeps `sanitizeBody`'s scrubbing.
      A partner's routes in the `orders` category (`/api/order/update` and the rest) are skipped:
      they are already in `shoofi.orderFlowEvents` with the actor, the device and every refusal
      (orders CORE invariant 36), and a row here would add a `storeUsers` read per accept.
    - **Actor fields** (`describeActor`, all three trails): `actorType` (`admin` / `storeUser` /
      `other` / null), `adminUserId`, `storeUserId`, `actorName` (admin token `fullName`, or the
      store user's `fullName`, capped at 100). **App fields** (`clientInfo`): `appType`,
      `appVersion`, `deviceId` from the `app-type`, `app-version` and `device-id` headers, capped at
      40 / 40 / 100 characters, `null` when missing. Partner builds before `device-id` send none.
    - **The audit map** (`services/audit/admin-audit-routes.js`) has every partner product toggle:
      `update/isInStore`, `update/quantity` (`update_product_quantity`), `update/isHidden`
      (`toggle_product_hidden`), `update/isInStore/byCategory` (`toggle_category_availability`,
      resource = `categoryId`), `store/out-of-stock-extras`, and the four
      `/api/admin/calander/{disable/hour/insert[/multi], enable/hour[/multi]}` writes
      (`disable_calendar_hour(s)` / `enable_calendar_hour(s)`), and the category hide
      `/api/admin/category/update/isHidden` (`toggle_category_hidden`, resource = `categoryId`;
      invariant 39 — a category is not in `product-update-history`, so this row is its trail). A new
      partner write route needs an entry here, or it leaves no audit row.
    - **No match = 404** (since shoofi-server fix/HIGH-RISK-order-route-findings, 2026-11-28):
      `update/isInStore`, `update/quantity` and `update/isHidden` (and the Kopa
      `/api/kopa/products/is-in-store` / `is-hidden` that reuse them) answer
      `404 {message: "product not found"}` when no product matched the id, and then clear no cache,
      send no frame and write no history row. They used to answer 200, so the tablet showed an
      unsaved change as saved. The partner `menuStore` wrappers must let a failure reject (they
      used to wrap the call in a promise that never settled on a failure, so the spinner stayed up;
      shoofi-partner fix/menu-update-wrappers-settle).
    - **Calendar `enable/hour` and `enable/hour/multi`** (`routes/calander.js`) answer 500 on an
      error; they used to log and send nothing, so the tablet waited for its 60 s timeout.
    - Tests: `test/integration/partner-action-trail.js` (each map entry through `matchRoute`, the
      middleware audiences, both history collections, and a failing history write still 200).

37. **THE CHAT READS WHAT A MESSAGE IS BEFORE IT SEARCHES; FREE-STYLE TURNS ARE RULES-ONLY AND SAY
    WHAT THEY WERE CHOSEN BY** (`chat-intent.js`, `chat-turn.js`, `chat-filters.js`, `bundle.js`,
    `grocery.js`, `reorder.js`; `docs/for-you.md` › "What a message is" + "Free-style messages";
    reference §7q). shoofi-server `fix/for-you-chat-real-prompts` (open) + `feat/for-you-chat-freestyle`
    (open, stacked), shoofi-app `fix/for-you-chat-help-topics` + `feat/for-you-chat-freestyle`
    (open, stacked), 2026-12-15. All behind the For-you gate (invariant 21); no new flag.
    - **A non-food question is answered as one, before any search:** `replyCode: "help_topic"`,
      `replyParams: { topic: order_status | human | refund | delivery_fee | thanks }`, no cards, no
      index read, no Claude call (`helpTopic`, narrow phrases; «وين طلبيتي؟» used to find «طبق كباب
      البيت»). The app renders `for_you_reply_help_topic_<topic>` and a chip to the screen that
      answers it. A food question never lands here. An older server never sends the code.
    - **A message with nothing to search for gets the opener** (`isContentFree`): «مرحبا», «جوعان»,
      «شو في اكل؟», «מה יש לאכול?». «מה יש לאכול?» is never an `extras_question` (`EAT_WORDS` in
      `option-request.js`). Food emoji are words (`expandEmoji`). Generic words are fillers
      (`FILLER_WORDS`); an adjective («عربي», «ביתי») never names a store on its own
      (`GENERIC_WORDS`); a loose near-spelling of a DIFFERENT dish type is never a match («سوشي» ≠
      «فريرو روشي»).
    - **Order in `suggestForCustomer`:** help topic → reorder → (option split, extras question) →
      groceries → the conversation's conditions → store scope → content-free → candidates →
      group / budget / normal ranking. What a turn reads is taken OUT of the text («30», «شيكل»,
      «اشخاص» are never searched as dish names). Claude (`isChatAiEnabled`) never sees a budget, a
      group, a follow-up or a refine.
    - **`understood` is the conversation's state, round-tripped by the app:** every text/refine reply
      with a condition carries `understood: { filters, chips[{ key, label_ar, label_he,
      filtersWithout }] }`; the app sends the newest `filters` back with every message (opaque to it)
      and ✕ on a chip sends `{ refine: true, filters: chip.filtersWithout }` with no text. The route
      only keeps known keys and shapes (`sanitizeFilters`) — never a 400. A help topic, greeting,
      reorder or grocery reply hands the incoming filters back with `chips: []`.
    - **Budget, group, more:** prices are the LIVE ones after `applyLiveMenu` (invariant 11), never
      the index's; add-ons under 35 % of their type's median are not meals (`withoutAddOns`). A group
      bundle is ONE store (the cart is single-store).
    - **A group with nothing named to eat ASKS before it searches** (`needsGroupAsk`, shoofi-server +
      shoofi-app `fix/for-you-group-and-options`, 2026-12-15; owner: "ask me — one product for 5, or
      5 products, one for each — then lead me to pick for each"). `people ≥ 2` and no text / dish /
      attribute / exclusion / store → `group_ask { people }`, no cards. «نفس الأكلة للكل» re-sends the
      filters with `group: "same"` (sanitized only beside `people`; kept by a follow-up, dropped by a
      new dish and by ✕ on the people chip) → the bundle. «كل واحد إشي إله» is the APP's walk
      (`hooks/useChatGroupOrder.ts`, `helpers/chat-group.ts`, state `forYouStore.group` — tied to
      its conversation, empty after `reset()`, no server state): person 1..N, each person's search
      keeps only the group's budget (never `people`), the first dish added fixes the store and every
      later request carries `store` (a card of another store is refused, said); no cross-sell or
      «لمين هاد؟» mid-walk; the end lists each person's line still in the cart with the total and
      «روح للسلة». With one store in play `popular` drops the 2-per-store cap (`popularMode`,
      `modeCaps`). Ordering verbs («اوصي», «اطلب», «תזמין», "order") are `FILLER_WORDS`: «اوصي ل 5»
      searched «اوصي» as a dish. So are the "I feel like" words («جاي عبالي», «نفسي ب», «מתחשק»):
      «جاي عبالي اشي حلو» said no sweets were open while 20 dessert stores were.
      «غير هدول / محلات ثانية» (`OTHERS_WORDS`) is "more" even with a dish named (the stores already
      shown leave too when a store word is in it). A typed search returns up to 12 cards
      (`SEARCH_LIMIT`, still ≤ 2 per store; openers and quick modes 6) and `hasMore`; «عرض المزيد»
      pages it (`page` + `shown`, stateless, appended to the same row) until `page_end`. «مين عليه تقييم اعلى؟» (`BEST_WORDS`) is one dish
      per store under the same conditions, best-rated stores first (`byRating`: weighted by count,
      so 4.7/24 does not beat 4.5/938), each card «⭐ rating · count» — `best_rated`. This is the
      first place customers see store ratings (owner's decision, 2026-12-15).
    - **Groceries read only `storeKind: "grocery"` rows** (invariant 11): an errand, a list with no
      meal in it, or a single word that matched no food. The avoid list is NOT applied (the customer
      named each item). Spelling pairs are folded both ways (`VARIANT_PAIRS`: رز/أرز, بندورة/طماطم,
      بطاطا/بطاطس). The match bar is set ACROSS the open grocery stores, per item (`matchByStore`):
      when any store has a name that STARTS with the word (`headMatch`), names that only mention it
      are not that item anywhere («ورق خبز» is not bread); else when any has it as a WHOLE word
      (`wholeWord`), a substring is not it («بيضاء» is not «بيض», «חלבה» is not «חלב»).
    - **Reorder sends the stored lines; the APP decides availability.** `reorder_last { kind }` +
      `reorder: { kind: last|favorite|weekly, orders[{ id, appName, store, created, total, items }] }`,
      no cards. `last` reads the newest 15 `customers.orders[]` snapshot entries and checks each in its
      STORE db against `COMPLETED_STATUSES` (the snapshot has no status — orders CORE invariant 5);
      `favorite`/`weekly` read `shoofi.savedCarts` (invariant 38). The app's `ChatLinesCard`
      (`helpers/chat-lines.ts`, `hooks/useChatLines.ts`) resolves every line against today's menu
      with the order-history reorder resolver and SHOWS each as ok / changed / choose / missing /
      not_found before anything reaches the cart — a removed or disabled item is reported, never
      dropped silently. Same cart rules as invariant 19 (fetch-only store/menu, never mixes or
      empties another store's cart without asking). A guest gets `reorder_none { login: true }`.
    - **The served log adds flags only** (`refine`, `filterKeys`, `budget`, `people`, `more`,
      `grocery` counts, `reorder` kind, `helpTopic`, `contentFree`) — never the text, the items or
      the order contents.

38. **PROACTIVE NUDGES AND SAVED CARTS: CUSTOMER-APP TOKEN ONLY, OWN FLAGS (OFF), AND A PUSH PASSES
    EVERY CAP OR IS NOT SENT** (`services/proactive/`, `routes/nudges.js`,
    `utils/crons/proactive-nudges-cron.js`, `docs/proactive-nudges.md`; `services/saved-carts/`,
    `routes/saved-carts.js`, `docs/saved-carts.md`; reference §7r, §7s). shoofi-server
    `feat/proactive-nudges` + `feat/saved-carts` (#849, #850 merged 2026-12-15); app #206 merged; push
    gate on the chat switch: `fix/proactive-push-needs-chat`.
    - **Flags** on `shoofi.store {id:1}`, all public (`SHOOFI_CONFIG_PUBLIC_FIELDS`), all off:
      `isProactiveEnabled`, `isProactiveForAll` (off = employees, `access.js isEmployee` — exported
      for this), `isProactivePushEnabled` (needs `isProactiveEnabled`); `isSavedCartsEnabled`,
      `isSavedCartsForAll`. Numbers in `proactiveNudgeConfig` (NOT public; each value bounded, a bad
      value falls back to its default so a typo never lifts a cap). A gate that cannot read its
      switches stays shut. **Pushes follow the For-you master switch on the server**
      (`push.js runPushTick`, Sari 2026-12-15): chat off → the tick stops after store tracking
      (`skipped: "chat_off"`); `isChatSuggestForAll` off → pushes to employees only, even with
      `isProactiveForAll` on. `loadProactiveConfig` reads the two chat flags from the same document.
      The in-app `GET /api/nudges` and the saved-carts routes do NOT read them; the app hides those
      (`helpers/for-you-access.ts` `proactive` / `savedCarts` need `chat`).
    - **Routes are `auth.required` + customer `app-type` (absent or `shoofi-shopping`) only**; partner
      / driver tokens get 403. The customer is always `req.auth.id`; another customer's nudge or
      saved cart is a 404.
    - **Push caps (defaults):** 1 per customer per Israel day, 3 per rolling 7 days, none 21:30–09:00,
      none with an order in flight or any order in the last 6 h, none to `marketingPushOptOut` EXCEPT
      `weekly_cart` (the customer asked for it; it obeys the cart's own `remind`), a kind whose last 2
      pushes were unopened is paused 30 days, one push per nudge id ever (claimed first, a failed send
      never retried). Every decision — sent or skipped with a reason — is a `shoofi.proactivePushes`
      row (TTL 120 d). These pushes call `notificationService.sendNotification` directly, so the
      campaign opt-out/cap of customers CORE invariant 12 does not apply — the proactive code
      carries its own. `E2E_SANDBOX` decides and logs, never sends.
    - **Crons** (`NODE_ENV=production` + `ENABLE_CRONS`, Redis-locked): habits 04:40 Israel (rebuilds
      `shoofi.customerHabits` from COMPLETED store-db orders of 60 days — one query per store DB —
      runs whatever the flags say), push tick every 10 min (records `proactiveStoreStates`; does
      nothing while `isProactiveEnabled` is off).
    - **Saved carts copy a COMPLETED order of THIS customer** from its store db, lines exactly as
      stored; one weekly cart per store (unique partial index), ≤ 10 favourites; nothing here writes
      an order. The weekly offer needs a grocery store (`store-kind.js`, same test as invariant 11).
      `shoofi.savedCarts` is a contract: `reorder.js` (invariant 37) and the `weekly_cart` nudge read it.
    - **Account delete** removes both features' data (customers CORE invariant 9): `customerHabits`,
      `proactiveNudgeStates`, `proactiveNudgePrefs`, `proactivePushes` (`deleteCustomerNudgeData`)
      and `savedCarts` + `savedCartOffers` (`deleteCustomerSavedCarts`). The app clears
      `nudgesStore` on logout / delete / forced sign-out (`stores/auth`).

39. **A CATEGORY'S HOURS ARE APPLIED PER REQUEST, AFTER THE MENU CACHE; HIDE/HOURS ARE WRITTEN ONLY
    WHEN SENT** (`services/catalog/category-hours.js`, `routes/store.js`, `routes/menu.js`; server
    `docs/category-hide-and-hours.md`; reference §2 `categories`, §6, §7). shoofi-server
    `feat/category-hide-and-hours` + shoofi-partner#147 + shoofi-delivery-web#584 (open),
    2026-12-20. Support asked to hide Pizza Bella Vita's «وجبة غداء من (11:00-14:00)» offer meals;
    until then only Kopa wrote `categories.isHidden`.
    - **`activeHours: { from: "HH:mm", to: "HH:mm" }`**, Israel time (`toIsrael`,
      `utils/business-day.js`), the same window every day. `to` is exclusive (11:00-14:00 shows at
      13:59, not 14:00); `from > to` is overnight (22:00-02:00); no field, `from === to` or a
      malformed value = always on (a bad stored value never hides a category).
    - **The clock never reaches the cache.** `GET /api/menu` projects `activeHours` and caches the
      full menu; `filterMenuByCategoryHours` runs AFTER the cache read (and after a fresh build),
      for customer app types only, through `withCategoryHours(...)` around the `stripCombos` call. It
      drops a category outside its window and a general-category tile it emptied, and never mutates
      the cached object. `POST /api/menu/refresh` projects `activeHours` too (it writes the same key)
      and filters its response the same way. Partner/admin are never filtered and get `activeHours`.
      Never move the window into the aggregation or the cache key: the lunch menu would be served
      at dinner for the TTL.
    - **Other customer reads:** search's `onMenu` (`services/search/dish-fields.js`) and the For-you
      live re-check (`suggest-service.js`) treat a category outside its window as not visible; their
      discount map keeps it, as the cached menu does. NOT applied: the For-you index build
      (`index-builder.js`, built ahead; the live re-check covers it), `GET /api/menu/mock`, and the
      Kopa QR menu (its own rules, invariant 34). **Order creation does not refuse a product from a
      category outside its hours** (follow-up, orders domain).
    - **`POST /api/admin/category/update/isHidden`** `{ categoryId, isHidden }` (JSON), gate
      `PRODUCT_ADMIN_OR_OWN_STORE`, in `routes/store.js`. `$set`s ONLY `isHidden`; a non-boolean
      (`"true"` included) is 400; no category with that id in the `app-name` store (or a malformed /
      missing id) is `404 {message: "category not found"}` with no cache clear and no frames. On
      success: both cache keys (invariant 2), `category_updated` `{action: "isHidden_updated",
      categoryId, isHidden}` to the store's `shoofi-partner` tablets, `menu_refresh` `{action:
      "category_hidden_updated", categoryId, isHidden, appName}` to customers, 200 `{message:
      "category isHidden updated"}`. Audited in the admin audit log (`toggle_category_hidden`,
      invariant 36). Caller: the partner app's products list (`ProductsListV3` «إخفاء» / «إظهار»,
      `menuStore.updateCategoryIsHidden`; `menu.v3.tsx` refreshes on `category_updated`). The same
      screen's combo-row hide toggle uses the product `update/isHidden`.
    - **`POST /api/store-category/{add, update/:id}`** (admin web `StoreCategoryForm`, multipart,
      `CATALOG_ADMIN`) take `isHidden` and `activeHours` **only when the body has the key** (the
      import screen sends neither and must not un-hide or clear hours). Multipart strings are parsed:
      `isHidden` `true`/`false` or `"true"`/`"false"`; `activeHours` an object, a JSON string, or
      `null` / `"null"` / `""` to clear (`$unset`). Anything else is 400 before any image upload.
      Both routes clear both cache keys (`clearStoreMenuCaches`, swallow + log). The admin form
      (shoofi-delivery-web#584) has a «hidden» checkbox and from/to hours and sends both on every
      save. Tests: `test/integration/category-hide-and-hours.js`.

## Catalog text — what you are actually searching
Before writing anything that matches on a name, know what the corpus looks like. Verified
against production (`shoofi.stores`, 255 docs; ~59k products across ~165 store DBs):
- **There is NO text index and NO Atlas Search.** `shoofi.stores` and every store's
  `products` carry only `_id`. Nothing in `services/database/DatabaseInitializationService.js`
  or `utils/create-indexes.js` creates one on a name or description field. Every name search
  is a collection scan — so `$text` is not available to you, and neither is `$search`.
- **The catalog disagrees with itself about spelling.** Production holds `شوارما` *and*
  `شاورما`, `بيتسا` *and* `بيتزا`, `שווארמה` *and* `שוארמה`, `שניצל` *and* `שנצל`. These are
  store owners typing, not user typos, so **exact or anchored matching on catalog text is
  wrong by construction** — a customer who types one spelling perfectly still misses every
  store written the other way.
- **`name_he` is usually a TRANSLITERATION of `name_ar`, not a translation**
  ("شوارما السلطان" / "שווארמה אלסולטאן"). Searching only the UI language's field throws
  away half the corpus for nothing; search both, always.
- **There is no English anywhere.** Stores have `name_ar`/`name_he` only; `appName` (the slug,
  `shawarma-alsultan`) is the sole Latin text a store carries, and products have none at all.
  A Latin query reaches products only if you transliterate it into the two scripts.
- The definite article is glued on (`السلطان`, `אלסולטאנ`) — users type the bare noun.
- Matching + ranking live in `services/search/text-search.js` (pure, unit-tested); the
  endpoint is `POST /api/menu/search` in `routes/menu.js`. See `docs/menu-search.md`.
- Each search dish also carries its photo and its **displayed** price (invariant 3: the category
  discount applied, `originalPrice` + `discountPercent` only when on sale), `soldByWeight`,
  `hasRequiredOptions` and `onMenu`, filled after ranking by `services/search/dish-fields.js` for the
  returned dishes only. Additive: it never changes which dishes come back (orphans included,
  `onMenu: false`). The app shows them only under the platform flag `isSearchDishPhotosEnabled`
  (default off). Reference §7o.
- `routes/global-search.js` is **dead and broken**: it filters `shoofi.stores` on
  `nameAR`/`nameHE`/`name`, none of which exist (the fields are `name_ar`/`name_he`), so it
  returns `[]` for every input, and it has no caller in any app. Don't cite it as prior art.

## Known status (human-confirmed — do NOT "fix")
- **BY DESIGN:** translations resolve to the **central** DB — UI labels are global/platform-wide,
  not per-store. Do **not** re-route them to `app-name`.
- **FACT (not a bug):** `supportedCategoryIds` are strings (invariant 5).
- **FACT:** the customer app treats EVERY non-header `single` as mandatory
  (`shoofi-app/stores/extras validateWith`: `if (extra.type === "single" && !val) return false`;
  `helpers/extras-groups.ts isMandatoryExtra`). That is why `SINGLE_WITHOUT_OPTIONS` and
  `REQUIRED_GROUP_ALL_OUT_OF_STOCK` are critical: the add-to-cart button never enables.
- **FACT:** out-of-stock extras are matched by option `nameAR`, exactly, no trim
  (`menuStore.outOfStockExtras.includes(opt.nameAR)`, RadioGroup/CheckboxGroup/PizzaToppingGroup).
  So renaming an option's `nameAR` silently puts it back on sale unless the list is updated too
  (the spellcheck accept does — invariant 17).
- **FACT:** `POST /api/store-category/update/:id` overwrites `order`, `discountPercent`,
  `isSchoolProject` and `isCampaign` from the body and clears **no** menu cache — a names-only
  call zeroes the discount. Write category names with a targeted `$set`.
  (Verified still true 2026-11-11. Kopa's `PATCH /api/kopa/categories/:id` is that targeted
  `$set`, invariant 33.) *Update 2026-12-20 (shoofi-server feat/category-hide-and-hours, approved
  by the owner): the route now clears BOTH menu cache keys, and writes `isHidden` / `activeHours`
  only when the body has them (invariant 39). The overwrite of `order`, `discountPercent`,
  `isSchoolProject` and `isCampaign` from the body is unchanged, so the rest of this verdict stands.*
- **FACT:** `maxCount: 0` on a `multi` means "no limit" to the app (`max && …`); the lint reports
  `< 1` as `MAX_COUNT_INVALID` (warning, not repaired). The partner editor (since shoofi-partner#130)
  saves an empty limit as **no key** and refuses 0; before it, opening and saving a multi rewrote a
  missing/0 `maxCount` to 1 ("any number" → "pick 1").
- **Backlog (confirmed, safe to act on when asked):**
  1. `GET /api/menu` and `POST /api/menu/refresh` build the menu **differently** — `refresh` is a
     real admin-triggered action that re-caches under the same key, so clicking it degrades the
     live menu. Fix by extracting **one shared menu-builder** both call.
  2. Remove the dead lunr index (`lib/indexing.js` + its `indexProducts` call sites) — it indexes
     fields the schema doesn't have and runs on every product write. Touches product-write paths;
     test after.
- **Recorded risk, not yours to fix:** order **creation** still charges the client-sent total;
  `utils/order-pricing.js` (orders domain) recomputes it in **shadow mode** and records
  `serverPricing.driftDetected` on the order, and the **amend** flow reprices authoritatively.
  Flipping creation to server-authoritative lives in the order-create path — hand off.

## Recipe — add/modify a product field
1. Server: accept + persist it in the product insert/update handlers (`routes/product.js`).
2. **Expose it** in the `$project` blocks of the menu aggregation (`routes/menu.js`) or the client
   will never see it.
3. **Clear both cache keys** on every write path you touched (invariant 2).
4. Client (if needed): partner edit UI, customer display. Worked example across all four
   repos: the `soldByWeight` flag (`docs/sold-by-weight.md`).
5. Verify: `npm run lint` (0 errors), `npm run routes:check` if routes moved, tests via the
   `shoofi-testing` cover-changes skill.

## Recipe — "why can't customers add product X?"
`GET /api/admin/menu-import-issues` with `app-name: <store>` and look at `phase: "lint"` rows
(or the dashboard badge from `GET /api/admin/catalog-lint/summary`).
`POST /api/admin/catalog-lint/run { appName }` runs the lint now. `BLOCKED_ADD_TO_CART` rows
are the customers' side of the same story (7-day window on `shoofi.apps-logs`
`add_to_cart_blocked`). A `lint` row means the product IS in the catalog and is defective —
re-importing fixes nothing; edit the product (or run the repair script, reference §4).

## Definition of done
Inherit `_shared-guardrails.md` §7. Here specifically: name every write path you touched and
confirm each clears both cache keys; never claim `smoke` passed without infra; fix the doc +
`context/assert/menu-catalog.assert.json` in the same PR if you find drift.
