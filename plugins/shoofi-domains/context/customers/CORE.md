---
domain: customers
last-verified: shoofi-server@fix/push-real-delivery-count + shoofi-delivery-web@fix/push-real-delivery-count / 2027-01-01 (invariant 12: push campaigns count sent, rejected and no-token customers apart); shoofi-server@feat/marketing-hierarchy / 2026-12-19 (one store's delivery offer = store_delivery; the set judge's verdict on each vote, trust.judgeRowOf); shoofi-server@fix/marketing-approver-only-refusal + shoofi-delivery-web@fix/editor-create-places / 2026-12-19 (draft roles, found in a real browser run: approver routes answer senior / editor with approver_only via approverTier; «צור» offers them every place - allowedPlaces / channelsOfSubject); shoofi-server@feat/marketing-draft-roles + shoofi-delivery-web@feat/marketing-draft-roles / 2026-12-18 (invariants 11, 16, 17: senior / editor make and save marketing drafts, never approve / publish / put live / pay - utils/marketing-roles.js MARKETING_DRAFT_ROLES vs MARKETING_APPROVE_ROLES, the in-route refusals approver_only / paid_needs_approver, services/marketing/draft-guard.js; the admin hides or disables the approver's controls - utils/marketing-approval.ts canApproveMarketing); shoofi-server@feat/proactive-nudges + feat/saved-carts (open) / 2026-12-15 (invariant 9: customer delete also removes the proactive-nudge data and the saved carts; invariant 12: proactive pushes carry their own opt-out and caps, outside executeCampaign); shoofi-server@fix/live-campaign-save-past-start + shoofi-delivery-web@fix/live-row-stop-button / 2026-12-13 (invariant 17: a creation set whose campaign went out keeps its passed start - keptStartOf / setWentOut, only a new start must be ahead; the set's end moves a live banner endDate / story+popup expiresAt / note endDate - moveLiveEnd, saved[place].end, never brings back a stopped one; «הפסק להציג» on the hub rows - StopRowAction in hub/ItemRow.tsx); shoofi-server@fix/admin-refresh-token + shoofi-delivery-web@fix/admin-refresh-token / 2026-12-11 (invariant 25: 12-hour idle logout - client activity clock + 12 h server idle; admin sessions - stored refresh token rotated on use, 60-min access token bound to the session by sid, logout / password changes revoke, the jwt.decode refresh removed; the dashboard renews ahead of expiry and on a 401, one refresh at a time); shoofi-server@fix/ig-find-run-shared + shoofi-delivery-web@fix/ig-find-run-interrupted / 2026-12-11 (invariant 17: the find-all run's state lives in the database, one for all server copies; aliveAt / RUN_STALE_MS; stopped interrupted); shoofi-server@fix/ig-find-stuck-searching + shoofi-delivery-web@fix/ig-find-buttons-clearer / 2026-12-11 (invariant 17: find-all picks stores by the shown igFind state, so «חפש שוב» takes a search a restart left `searching`; «היוצר» shows find-all and scan-all as two separate steps); shoofi-server#773 (feat/store-sort-data) / 2026-12-06 (scope + reference 5l: the public store rating, orderRating only, threshold 10, 30-min cache); shoofi-server@feat/creator-phase0-phase1 + shoofi-delivery-web@feat/creator-phase0-phase1 / 2026-12-06 (creator labels + jobs finish); shoofi-server@feat/video-lively-motion + shoofi-bridge@feat/clip-frames / 2026-12-05 (invariant 17: «הפוך לסרטון» AI motion - Kling 4.0, 1,375, three shots with hard cuts planned from the picture, the clip checked from clip-frames frames, a failed check = the free zoom, no second render); shoofi-server@feat/campaign-calendar + shoofi-delivery-web@feat/campaign-calendar / 2026-12-04 (invariant 17 + reference 5k: the קידום page's «לוח» - a creation set for one date (ownTiming), each item-view channel's setId, PUT …/items/:id/places/:channel/:docId/time moves one place as its own time); shoofi-server + shoofi-delivery-web @feat/social-publish-retry-alerts / 2026-12-04 (invariant 17 + reference 5e: a failed Facebook/Instagram target is classified transient or lasting, a transient one retried at 2/5/15 min with the row still failed + nextRetryAt, never a published/interrupted/archived one; a final failure is an urgent HQ item social:pub-<id>-<target>; media warmed before Meta; an Instagram feed picture outside 4:5..1.91:1 padded, instagramImageUrl; the קידום row/page chip + retry, the workspace's padded preview and note); shoofi-delivery-web@fix/promo-live-after-push / 2026-12-04 (invariant 17: a sent push / published post never keeps a קידום «באוויר» - channelDone / channelWaiting in hub/item-model.ts; valid-before legs on the two new item-model asserts); shoofi-server@feat/paid-story-first + shoofi-app@feat/paid-story-first + shoofi-delivery-web@feat/paid-story-first / 2026-12-04 (invariant 11: the story bar order - shoofi-stories, paid groups (paidFirst), the rest; the admin switch; the app keeps the tiers); shoofi-server@fix/partner-switch-unregistered-store + shoofi-partner@fix/partner-boot-stuck-on-failed-store / 2026-12-02 (invariant 4: a membership needs a shoofi.stores record - memberships list, switch-store 404, OTP primary doc, POST /api/store 404/500 instead of hanging; partner bootstrap always clears the splash, a failed switch rolls back); shoofi-server@feat/otp-channel 8156c45d + shoofi-shoofir@feat/otp-channel / 2026-11-14 (Known status: OTP channel choice - courier app only, WhatsApp-only has no SMS fallback pending Sari; provider error logs carry the code, known, not fixed); shoofi-server@feat/partner-inbox c19424c6 (#722, draft) / 2026-11-29 (reference Push tokens: a push to several stores dedupes by token because of the mirror - the partner inbox, domain store-growth); shoofi-server@feat/partner-action-trail / 2026-11-28 (invariant 7 + reference: routes/store.js history now reads req.auth; the audit middleware also logs partner-app writes as actorType storeUser; uncommitted worktree); shoofi-server@fix/alarm-sound-when-locked / 2026-11-20 (reference Push tokens: update-notification-token also stores the partner tablet's alarmSound + alarmRepeat, mirrored with the token); shoofi-server@feat/create-upload-own / 2026-11-18 (invariant 17: «אעלה בעצמי» - a set place takes the person's own uploaded files, nothing drawn; a new picture reaches an approved / live banner, story or popup on save); shoofi-server@feat/igfind-resume / 2026-11-27 (invariant 17: Meta's rate limit pauses find-all an hour and it carries on from the same store - usage().run with done/total, pausedUntil, stopped; at most 10 username guesses per store); shoofi-server@feat/instagram-find-by-town / 2026-11-17 (invariant 17: list rows carry town; find-all appNames - search one town or one store); shoofi-server@feat/instagram-finder / 2026-11-17 (invariant 17: «חפש אינסטגרם» - a page found on the web is a suggestion in instagramSearch, never the handle; the scan waits for «אשר»; rejected pages never offered again; Brave searches counted per month); shoofi-delivery-web@main cf232134 (#404) / 2026-11-17 (CORE invariant 17: the approval queue is «קידומים» status pending, /admin/marketing?tab=promos&status=pending; /admin/marketing/drafts and ?tab=approve forward there; pin accepts the new forward); shoofi-server@feat/story-video-upfront / 2026-11-15 (invariant 17: the story as a video chosen up front - storyVideo on a creation set, started by the server once the story picture is ready, once, never a voice or Shadi); shoofi-server@feat/edit-opens-workspace / 2026-11-15 (invariant 17: «עריכה» opens a made picture in the creation workspace - POST …/sets/for-job/:jobId, the set that made it or a new one around the job, no drawing); shoofi-server@fix/placement-dish-photos / 2026-11-15 (invariant 16: the placement check judges wrong food against the dish photos, the menu name only a label); shoofi-server@feat/sets-by-item-archive-reuse / 2026-11-15 (invariant 17: a creation set can join an existing item - itemId, attached, never moves the item's timing; a set place can take a «יצירות» file - media, no job; item views carry setId; «יצירות» rows keep the reviewer score + latest vote); shoofi-server@feat/creation-sets / 2026-11-14 (invariants 16 + 17: creation sets - one «צור N יצירות» = one director plan, a draft per place through each place's own writer, the item's own approve; pickModel and targetForLink moved to services, unchanged); shoofi-server@feat/kopa-store-enabled / 2026-11-13 (invariant 22: Kopa per-store switch - shoofi.kopaStores, gate first on /api/kopa, same store name as each route, 403 KOPA_NOT_ENABLED / QR 404, fail closed; cacao ON); shoofi-server@feat/kopa-phase6 eb6ae840 / 2026-11-12 (reference 5h: Kopa customer profiles never read shoofi.customers - no by-phone name hint, no centralCustomerId); shoofi-server@feat/kopa-phase1 / 2026-11-11 (invariant 21 + reference 5g/5h: Kopa phase 4a own sessions and PINs - 6-digit code, 15 failed verifies per phone+store per 24h, 20 requests per IP per hour, verifyManagerPin always limited, never writing storeUsers; phase 6 per-store customer profiles, central record read-only); shoofi-server@feat/kopa-phase1 / 2026-11-11 (scope + reference 5f: Kopa read-only customers and staff routes, gates, spend definition, no-token staff projection); shoofi-server@fix/current-location-addresses + shoofi-app@fix/current-location-flow / 2026-11-10 (invariant 19: no saved address is a current-location pin - guard, confirm, default endpoint, support's fix, cleanup rules; scripts applied 2026-11-10; the app's pin is session-only for everyone); shoofi-server@fix/address-scripts-real-confirmed-city-conflict / 2026-11-10 (invariant 19: backfill confirms real addresses only, dedupe skips a city-text conflict); shoofi-server@feat/address-note-apartment-entrance / 2026-11-10 (invariant 20: saved-address notes / floor / apartment / entrance / street number cleaned on add and update, add keeps apartment + entrance, the note snapshots onto order.order.address.notes); shoofi-server@feat/confirmed-delivery-address / 2026-11-07 (invariant 19: the confirmed delivery address, the requireSavedDeliveryAddress guard, the first-address push saves only real addresses, the address cleanup / backfill / dedupe scripts); shoofi-delivery-web@feat/one-editor-for-places + shoofi-server@feat/coupon-by-id / 2026-11-07 (invariant 16: add/edit a place through the wizard step, ?stepContent= on edit); shoofi-server@feat/marketing-suggestions + shoofi-delivery-web@feat/marketing-suggestions / 2026-11-07 (invariant 11: «הצעות» GET /api/admin/marketing/suggestions); shoofi-delivery-web@feat/marketing-ux-easy / 2026-11-07 (invariants 11 + 17: marketing glossary - one name per place / subject / action, הפסק להציג, the קידומים tab, a stopped place reads ended on the קידום page); shoofi-server@feat/marketing-end-remove + shoofi-delivery-web@feat/marketing-end-remove / 2026-11-03 (invariants 11 + 17: end through the channel's own field, remove = archive, nothing hard-deleted); shoofi-server@fix/delete-stuck-push + shoofi-delivery-web@fix/delete-stuck-push / 2026-11-02 (invariants 11 + 17: a push stuck sending is flagged on one rule and can be deleted); shoofi-server@feat/marketing-image-models + shoofi-delivery-web@feat/marketing-image-models + shoofi-bridge@feat/render-models / 2026-11-02 (invariant 16: the store logo + dishes as references, the model choice, two renders at once); shoofi-server@fix/push-approve-background-send + shoofi-delivery-web@fix/push-approve-background-send / 2026-11-01 (invariant 12: a click sends in the background, several at a time; invariant 17 push approve); shoofi-server@feat/marketing-approval + shoofi-delivery-web@feat/marketing-approval / 2026-10-30 (invariant 17 marketing approval); shoofi-server@feat/marketing-active + shoofi-delivery-web@feat/marketing-active / 2026-10-30 (invariant 11 active list); shoofi-server@feat/marketing-generate / 2026-10-30 (invariant 16 marketing content generation); shoofi-server@feat/coupon-detail-link + shoofi-app@feat/coupon-detail-link / 2026-10-30 (invariant 11 coupon page); shoofi-server@fix/customer-search-auth / 2026-10-30 (invariant 15 OTP code check, search and by-id gates); shoofi-server@fix/schools-auth / 2026-10-30 (invariant 14 school, teacher and admin-create gates); shoofi-server@feat/campaign-impact / 2026-10-29 (invariant 11 campaign impact); shoofi-server@feat/marketing-attribution + shoofi-app@feat/marketing-attribution / 2026-10-28 (invariant 11); shoofi-server@7185913e (feat/marketing-links) + shoofi-app@b31028da (feat/marketing-links) / 2026-10-28; shoofi-server@c1e495a8 (feat/push-cap-optout) / 2026-10-28; shoofi-server@30f1ce81 (feat/campaign-holdout) / 2026-10-28
scope: full-stack (shoofi-server + all four apps)
reference: ./reference.md   # endpoint tables, data model, referrals, per-repo client detail
---

# Customers / Identity / Auth — CORE (always read)

Accounts, phone+OTP login, tokens & sessions, profiles, addresses, referrals.

> **Identity guardrail area.** `routes/auth.js`, `routes/customer.js` and
> `utils/admin-auth-service.js` are CLAUDE.md do-not-touch: work via **draft PRs flagged
> HIGH-RISK**, minimal diffs. **Never print or log an OTP code, token, or secret.**
> A mistake here logs every user out — or lets the wrong person in.

## Scope
Server: `routes/{auth,customer,customer-referrals,customer-campaigns,customer-feedback,
shoofi-admin-users}.js`, `utils/{auth-service,admin-auth-service,app-name-helper}.js`,
`controllers/customerAddressController.js`. Clients: login/OTP/profile in all four apps.
Also yours: the **confirmed delivery address** and the saved-address guard
(`services/customer/confirmed-address.js`), which saved row support's location fix may move
(`services/customer/support-location-fix.js`), and the near-duplicate address rules
(`services/customer/address-dedupe.js`, used by `scripts/dedupe-customer-addresses.js`) —
invariant 19. The hook sits inside order creation, which is `orders`' file: keep it one
fire-and-forget call.
Also yours: **who a push campaign may reach**: the customer's marketing-push opt-out
(`routes/customer-marketing-preferences.js`), the frequency cap
(`services/customer-campaigns/marketing-push-policy.js`), and the campaign send and schedule
path (`controllers/customerCampaignController.js`, `utils/crons/scheduled-campaigns-cron.js`).
See invariant 12 and reference §5b. Also the campaign **holdout** and the per-customer
**audience record** `shoofi.marketingPushAudience` (`services/customer-campaigns/{holdout,
push-audience}.js`, invariant 13). Measuring lift FROM that record is `orders`' (per-checkout
order facts); the record itself, and its exactness, is yours.
**Not yours:** order history content (`orders`), coins/rewards (growth), driver coverage
fields (`delivery`) — you own the identity record they hang off.
Also yours: the **Kopa** (store till back-office) customers and staff reads
(`routes/kopa/customers.js`, `services/kopa/customers.js`) — reference §5f. Read-only, partner
token, `KOPA_REPORTS` / `KOPA_OWNER` gates from `services/kopa/access.js`. A store's customer is
built from its completed, non-school `orders` (invariant 5), and the staff list is an explicit
projection of `storeUsers` that never carries `token` / `authCode`.
Also yours: **Kopa staff sessions and PINs** (`routes/kopa/auth.js`, `services/kopa/{auth,pins}.js`,
the `kopaSession()` step in `services/kopa/access.js`) — reference §5g, invariant 21 — and the
**per-store customer profiles** (`routes/kopa/customer-profiles.js`,
`services/kopa/customer-profiles.js`, store DB `kopaCustomerProfiles`) — reference §5h.
Also yours: the school-project enrollment (`services/customer/school-project-enrollment.js`)
and the Google-Form registration sync (`services/school-registrations/`) — reference §4.
**School registrations never auto-create schools or classes, never guess a class section, and
the sheet id (a public link to students' names and phones) never goes on a publicly readable
doc** (`store{id:1}` / `/api/admin/school-settings`).
Also yours: **who owns an AI-helper taste profile** (`shoofi.tasteProfiles`) and how it moves
across login, logout and deletion — the owner/merge helpers in
`services/ordering-intelligence/taste-profile.js`, `routes/ai-helper.js`, and the app hooks in
`screens/verify-code` + `stores/auth` (invariant 9, reference §5a). What a profile *does* to
suggestions is menu-catalog's (shoofi-server `docs/ai-helper.md`).
Also yours: the **public store rating** built from `customers-feedback`
(`services/store-analytics/store-rating.js`): average `orderRating` only — never
`deliveryRating` — and nothing below `MIN_RATINGS_FOR_STORE_RATING` (10) rated orders. Shown to
customers in one place only: the For-you chat's «مين عليه تقييم اعلى؟» answer (owner's decision
2026-12-15; menu-catalog §7q `best`). Store lists still don't show it (reference §5l).

## The model — ONE auth, FOUR audiences, routed by `app-type`
Everyone logs in with **phone + 4-digit OTP** (admins use a password). **The `app-type` header
— not `app-name` — decides which DB+collection the identity lives in:**

| `app-type` | app | DB | collection |
|---|---|---|---|
| `shoofi-shopping` (or absent) | customer | `shoofi` | `customers` |
| `shoofi-partner` | partner | `shoofi` | **`storeUsers`** |
| `shoofi-shoofir` | driver | **`delivery-company`** | `customers` |
| `shoofi-admin` | admin web | `shoofi` | **`shoofiAdminUsers`** (password) |

⚠️ A missing/wrong `app-type` silently falls through to `shoofi.customers` — a common
"user not found" cause. **Identity routing is by `app-type` throughout this domain**; an
`app-name` on an identity call is usually inert (and sometimes misleading — see Known status).

## Invariants — never weaken
1. **Customers are CENTRAL.** `getCustomerAppName` (`utils/app-name-helper.js`) **always**
   returns the `shoofi` DB, ignoring `appName`. **Intentional — do NOT "fix" it** to use the
   store DB; that would fragment identity per store. Per-store DBs matter only for orders.
2. **Stored-token equality:** customer/partner/driver auth requires the request token to equal
   the token stored on the user doc (`routes/auth.js`), which is what makes **logout actually
   invalidate a session**. Keep it.

   **The scheme prefix is load-bearing on that branch, and only there.** Once the
   stored-token check passes, `getTokenFromHeaders` only *returns* the token when the
   `Authorization` header starts with the literal **`Token `**
   (`authorization.split(" ")[0] === "Token"`, `routes/auth.js`) — or when `req.body.token`
   is set, which a GET never has. A `Bearer ` header falls off the end of that `if / else if`
   and the function returns `undefined`, so `auth.required` answers a bare **401 with no
   error body** even though the JWT is valid, the user exists and the stored token matches.
   All three RN apps send `Token ` (`shoofi-app/utils/http-interceptor/index.ts` and its
   partner/driver twins); only `shoofi-delivery-web` sends `Bearer`. The
   `app-type: shoofi-admin` branch returns *before* that block, so `Bearer` works for admin
   routes and nowhere else — which is why an admin-token integration test copied as a
   template 401s the moment it is pointed at a customer route. **Do not "fix" this by
   accepting both from an unrelated ticket** — every real client already sends the right one.

   **So the stored `token` IS the credential, and it never leaves in a reply about someone
   else.** Whoever reads a user doc's `token` is that user until their next login (partner
   tokens live 1500 days). `authCode` is the pending OTP and `notificationToken` addresses the
   device. Only the login (`validateAuthCode`) and `switch-store` replies carry a token, and
   only to its owner. Every admin reply about other people goes through
   `services/customer/identity-response.js`, and that holds for admin callers too.
   **The partner-account routes are dashboard-only** (shoofi-server `fix/store-users-auth`,
   2026-10-30). `/api/customer/store-users/:appName[/:userId]` (GET, GET one, POST, PUT,
   DELETE), `POST new-customers` and `POST get-customers` carry `...identityListAdmin` =
   `[auth.required, checkAdminRole(DASHBOARD_ROLES)]`. Before that all seven were open: the
   GETs returned every store owner's live `token`, and the POST let anyone add their own phone
   to any store with `isAdmin: true, roles: ["all"]`. The admin web is the only caller, and
   the partner app has no staff screen, so a partner token gets 403 on its own store as well.
   Every dashboard role is accepted, because viewer-only staff create and delete store users
   in prod. A future partner self-management screen needs a per-audience rule (own `appName`
   from the token, no granting roles the caller lacks), never a role-only gate. Pinned by
   `test/integration/store-users-admin-auth.js`.
3. **Impersonation** (`imp:true`) bypasses that check by design — it is **`master`-role only and
   audited**. Never loosen the gate or drop the audit.
4. **The partner `switch-store` flow** re-mints a **per-store token** and sets
   `@storage_storeDB`; that's how later requests get scoped to the right store. Don't bypass it.

   **A membership is a `storeUsers` doc whose `appName` HAS a `shoofi.stores` record**
   (shoofi-server `fix/partner-switch-unregistered-store`, 2026-12-02). A `storeUsers` doc can
   outlive or predate its store, and no database is ever initialised for an `appName` without
   that record (`getOrInitializeDb`, `lib/db.js`, answers null). Prod 2026-12-02: a partner had
   a doc on `grocery`, a 2025 test template with no store record; the switcher listed it,
   `switch-store` minted a token for it, `POST /api/store` for it never answered, and the
   partner app stayed on its splash on every launch until reinstalled. So, on the server:
   - `getPartnerStoreMembershipsByPhone` (`routes/customer.js`, the `stores[]` of
     `validateAuthCode`, `GET /api/customer/details` and `switch-store`) lists only stores
     that exist; the entry shape is unchanged.
   - `switch-store` answers **404 `error_code: "STORE_NOT_FOUND"`** for a target with no store
     record, after the membership 403 and before any token is minted.
   - `validateAuthCode` (partner) picks its primary doc among the docs whose store exists
     (header `app-name` first, else the newest `created`); only when none has a store does
     the old choice stand, so the login itself never fails on this.
   - `POST /api/store` (`routes/store.js`) resolves the database with `getOrInitializeDb` and
     answers **404 `STORE_NOT_FOUND`** for an `app-name` that resolves to none (or no
     `app-name`), and **500** on any other failure. It used to read `req.app.db[app-name]`
     directly and throw inside an un-caught async Express 4 handler, so the request hung.
     Every resolvable `app-name` (a store, `shoofi`, `delivery-company`) reads as before.
   On the partner app (`fix/partner-boot-stuck-on-failed-store`): `storeDataStore.getStoreData`
   **rejects** on a failed load and keeps the store data it had (it threw a TypeError on
   `res[0]`); `doSwitchStore` puts the previous store name and token back (same order: store
   name, then token, still inside `isSwitchingStore`) when the new store's user details or
   store data fail to load, then rethrows; and the `App.tsx` bootstrap always clears the
   splash (`.catch` + `.finally` on the logged-in chain, a `.catch` on the platform-data
   chain, `.finally` on the driver chain). When the token's own store fails to load and is not
   in the membership list, the bootstrap moves the session to the first membership
   (`recoverFromFailedStoreLoad`, never while impersonating or mid-switch). Pinned by
   shoofi-server `test/integration/partner-switch-unregistered-store.js` and shoofi-partner
   `stores/__tests__/switch-store-failed-load.test.ts`.
5. **`customers.orders[]` is a snapshot with NO status** — join the store `orders` collection;
   reuse `getSuccessfulOrdersByCustomerIds`. **Two "how many orders has this customer placed"
   definitions coexist and legitimately disagree.** Customer-facing surfaces — the app's own
   profile count (`GET /api/customer/details`) and the admin profile badge
   (`POST /api/customer/orders`) — count everything **except** status `"0"` and `4/5/7/8/9`, so
   **in-flight orders (1/6/13/14/15) count**. Every revenue/report path instead uses
   `COMPLETED_STATUSES = ["2","3","10","11","12"]` (`utils/customer-orders.js`). The same
   customer therefore shows a *higher* number on their profile than in the reports — that gap is
   intended, **do not "fix" it**. Bucket with `summarizeOrderStatuses`
   (`utils/customer-orders.js`), which returns the disjoint valid / failed-payment / cancelled
   split. Status `"0"` is the one to watch: an order document is inserted at `"0"` *before* its
   card is charged and is written straight back to `"0"` and **kept** when the charge fails, so
   a customer who retried a declined card leaves a permanent order document per attempt.

   **The two `created` fields on a customer doc are different TYPES, and mixing them
   matches nothing.** `customers.created` is a real BSON `Date` (`new Date()`,
   `routes/customer.js`), while `customers.orders[].created` — and the store
   `orders.created` it snapshots — is an **ISO string carrying Israel's local offset**,
   `"2026-08-05T14:23:11+03:00"` (`moment(new Date()).utcOffset(offsetHours).format()`,
   `routes/order.js`). A Mongo range predicate compares a Date to a Date and a string to a
   string; cross them and you get **zero rows and no error**. Build each bound to match the
   field: `new Date(x)` for `customers.created`, `momentTZ.tz(x, 'Asia/Jerusalem').format()`
   for anything inside `orders[]`. (`lib/churn-360/compute.js` carries the same warning
   in-line, and `utils/business-day.js` returns both representations under separate names for
   exactly this reason — neither is asserted here, so treat them as pointers, not proof.) **Never build a string bound with `.toISOString()`** — a `Z` string
   and a `+03:00` string share a `YYYY-MM-DDTHH:` prefix, so the range silently drops the
   evening hours instead of failing loudly.
6. **Never log OTPs, tokens, or secrets** — including in debug output added "temporarily".
7. **The authenticated user is `req.auth`, NEVER `req.user`.** `auth.required` is
   **express-jwt v8** (`package.json`) configured with `userProperty: "auth"`
   (`routes/auth.js`), so the verified payload lands on `req.auth` —
   `{ id, fullName, phoneNumber, roles, type, sid }` for admins (`sid` since 2026-12, invariant 25), minted by `generateAccessToken`
   (`utils/admin-auth-service.js`). **Nothing in the codebase ever assigns `req.user`** (v8
   dropped the v5 default), so every `req.user?.…` read is permanently `undefined` and silently
   falls through to its default: `routes/shoofi-admin.js` writes the literal `'admin'` for
   `createdBy`/`approvedBy`, `routes/customer.js` writes `'Admin'` for `createdByName`,
   `routes/delivery/company.js` skips its `if (req.user)` history-attribution block entirely
   (`routes/store.js` had one too; since 2026-11 its `store-update-history` row reads the actor
   from `req.auth`, menu-catalog CORE invariant 36), and `routes/notifications.js` falls back to a **client-supplied
   `user-id` header**. Those sites are pre-existing and out of scope unless the task names them
   — but **do not copy them**. `req.auth.id` is the 24-char hex **string** (`jwt.sign`
   serialises the ObjectId), so compare with `String(...)` or cast via `getId`
   (`lib/common.js`). Any new `createdBy`-style provenance must be read from `req.auth` and
   never from the request body; `routes/team-tasks.js` is the reference implementation.
8. **`deletedAt` is the deletion marker, NOT `isDeleted`.** Account deletion is soft:
   `POST /api/customer/delete` writes `{isDeleted: true, deletedAt: new Date()}`
   (`routes/customer.js`) and nothing ever purges the document. But the **OTP-*request***
   handler rewrites the whole customer doc with
   `$set: {...customer, authCode, token: null, isDeleted: false, language}` — **before any
   code is verified** — so merely typing a phone into a login screen clears `isDeleted`
   while `deletedAt` is left in place (it is never unset). Consequences:
   - `isDeleted: false` does **not** mean "never asked to be deleted". Reading it alone
     reports a deleted customer who touched a login screen as a clean active account.
   - The deletion states are a **pair**, not a ternary: `(isBlocked, deletedAt, isDeleted)`
     gives active / blocked / deleted / blocked+deleted / **active-after-deletion** /
     blocked-after-deletion. A `isDeleted ? … : isBlocked ? … : 'active'` chain cannot
     express a combination — blocking and deletion are independent flags. Both admin
     surfaces derive from the pair: `deriveCustomerAccountStatus`
     (`shoofi-delivery-web src/utils/customer-account-status.ts`) and `triedToLoginAgain`
     (`services/customer-deletion/deletion-cases.js`).
   - Records predating `deletedAt` carry only the flag, so `isDeleted: true` must still be
     enough to read as deleted. Don't require `deletedAt` to reach that branch.
   - The login checks that would reject a deleted account are **commented out**
     (`routes/customer.js`) — deletion is a *request* a human works, not an enforced state.
   Anything that reports deletion must carry **both** fields end to end.
   (`GET /api/customer/:customerId` gained `deletedAt` in shoofi-server
   `fix/HIGH-RISK-churn-360-account-status`; add the matching assert once that merges.)
9. **An AI-helper taste profile (`shoofi.tasteProfiles`) has ONE owner — a customer OR a
   device — and only a customer-app token is a customer.** `ownerFromRequest`
   (`services/ordering-intelligence/taste-profile.js`) takes `req.auth.id` only when `app-type`
   is absent or `shoofi-shopping` — the same guard as `routes/for-you.js`, because
   `auth.optional` also resolves partner and driver tokens and their ids are not customers'.
   Anything else falls to the **`device-id` header**: the one the fraud checks, stories and
   app-logs already read, now also the identity key of a *visitor* profile. It is a
   client-generated string, so whoever sends it reads and writes that profile — **accepted
   risk**: a visitor profile holds food preferences only, and nothing account-derived is ever
   returned for a device owner. Never let a device id unlock anything account-shaped, and never
   take the device id, `owner` or `inferred` from a request body (`PUT` whitelists `stated`,
   `confirmed`, `onboardedAt`, `skippedAt`, `people`, `family` — `routes/ai-helper.js` copies
   exactly these into the update; a field missing there is silently never saved, and the
   reply's default then wipes the app's copy: found 2026-10-25 for `people`, pinned by a route
   test in `test/integration/ai-helper.js`). One profile per owner: unique partial indexes on
   `owner.customerId` and `owner.deviceId` — **partial on `$type: "string"`, so every owner query
   states `$type: "string"` too** (`ownerFilter`); plain equality cannot use a partial index and
   scanned the whole collection on every suggestion (IXSCAN pinned in `test/integration/ai-helper.js`).
   - **The routes are gated on the server** (`services/ordering-intelligence/access.js`): For you
     on for the caller (`isChatSuggestEnabled`, employees only until `isChatSuggestForAll`) and
     `isAiHelperEnabled` (employees only until `isAiHelperForAll`). Off: reads answer empty,
     `PUT /profile` and `POST /merge` answer 403 — no profile is created or merged. "Employee" is
     `!!customer.isShoofiEmployee`, exactly as `GET /api/customer/details` hands it to the app.
   - **Merge is an explicit client call after login, NOT part of OTP verification.**
     `POST /api/ai-helper/merge` is `auth.required` (customer token only) and reads the device id
     from the header; `validateAuthCode` knows nothing about it — keep it that way. The account's
     non-empty `stated` wins field by field, `confirmed` is unioned, the earliest `onboardedAt`
     is kept, the account's `people` (the family members it orders for) win when it has any,
     else the device's, and its `family` answer when answered, else the device's — and the
     **device profile is DELETED**, so the next person to log in on a shared
     phone does not inherit it. Idempotent: no device profile → no-op.
   - The customer app drops its cached copy — and the For-you conversation, minimized bubble and
     home picks (`forYouStore.resetForAccountChange()`) — on `logOut`, `deleteAccount` and a
     forced sign-out (`resetAppState`). `POST /api/customer/delete` (customer-app branch only)
     deletes the account's profile and its For-you served-audit rows AFTER the reply
     (`deleteCustomerProfile`, `deleteCustomerServed`) — and, since shoofi-server
     `feat/proactive-nudges` / `feat/saved-carts` (open 2026-12-15), the proactive-nudge data
     (`services/proactive/delete.js` `deleteCustomerNudgeData`: `customerHabits`,
     `proactiveNudgeStates`, `proactiveNudgePrefs`, `proactivePushes`) and the saved carts
     (`services/saved-carts/saved-carts.js` `deleteCustomerSavedCarts`: `savedCarts`,
     `savedCartOffers`), all keyed by the customer id STRING, in the same `Promise.all`
     (menu-catalog CORE invariant 38), and the retention dry run's decisions
     (`services/retention-plays/collections.js` `deleteCustomerDecisions`:
     `retentionPlayDecisions`, branch open 2026-12-27). A failure there is logged and never fails
     the delete. A new per-customer collection belongs in that `Promise.all`; partner and driver
     deletes never reach it. The customer document itself stays soft-deleted (invariant 8), so a customer who
     logs in again starts with no taste profile. The For-you quality collections need nothing
     there: the event copy (`forYouEvents`) carries no customer id, the reviews (`forYouReviews`)
     only a one-way hash, and golden cases none (menu-catalog CORE invariant 22).
10. **Push campaigns are owner-tier admin only.** Every `routes/customer-campaigns.js` route
   carries `...adminOnly` = `[auth.required, checkAdminRole(CAMPAIGN_ROLES)]`, with
   `CAMPAIGN_ROLES = ["master", "admin", "manager"]` (2026-10-28). Before that they were
   `auth.required` only, and a plain customer token passes `auth.required` (invariant 7's
   shared secret): it could search customers, preview audiences and push to all of them. The
   only caller is the admin's קמפייני פוש screen. (`master` is named, though since 2026-11-02
   `checkAdminRole` lets master through every gate anyway — `utils/admin-role.js` `hasAdminRole`.) The frequency-cap config (`GET/PUT /push-cap-config`) and
   `POST /:id/unschedule` sit behind the same `...adminOnly` (2026-10-28). They are declared
   **before** `/:id`, which would otherwise read `push-cap-config` as a campaign id. Pinned by `test/integration/marketing-routes-auth.js`, which also covers the
   other marketing write paths (ads, stories, notes, `notifications/send*`, coupon campaigns,
   admin coupons) — those files have no domain owner yet.
11. **Every marketing surface opens ONE `link` shape, and it points at something real.** The
   home banner (ads), stories and launch popups, the home note banner and push campaigns carry
   `link` = `none | store{appName} | product{appName,productId} | deal{appName,promotionId} |
   coupon{couponId, appName?} | page{page ∈ LINK_PAGES}` (`utils/marketing-link.js`, 2026-10-28).
   - Writes go through `linkFromRequest` → `resolveLink`, which 400s a coupon / deal / product /
     store that doesn't exist. Marketing promotes existing offers only (Sari, 2026-10-28); never
     add a "create the coupon from here" path. A coupon scoped to exactly one store gets that
     `appName` filled in. Builds before feat/coupon-detail-link open that store with it (any other
     coupon: "my coupons", which lists only personal coupons, so a public multi-store coupon was a
     dead end).
   - **Every `coupon` link opens the coupon page** (shoofi-app `coupon-detail`,
     `screens/coupon-detail`, 2026-10-30), single-store coupons included. The page reads
     `GET /api/coupons/:id/public` (payments CORE, "What a marketing coupon link shows") and says
     what the coupon gives, its dates, the code with a copy button or "applied automatically at
     checkout", and where it works: "all stores", or the eligible stores, each opening through
     `openStoreAtProduct`. It never touches the cart and never claims or applies the coupon. The
     tap event is unchanged: every caller still calls `trackMarketingTap` / `trackPushOpen` before
     `openMarketingLink`, and only the router's `coupon` case changed. A phone sees this after
     `eas update`.
   - Older app builds never read `link`: writers keep an ad's `appName`/`pageName`
     (`legacyAdFields`) and a story's `target` (`targetForLink`) in step, and reads fill `link` in
     for items saved before it (`withLink`). An admin form that sends no `link` must not flatten a
     saved one (`unchangedOrLegacyLink`). An announcement (`storeAppName: "shoofi-stories"`) has
     no menu, so its legacy default is `none`, never `store`.
   - **A story's media is per language** (2026-11-12, shoofi-server `docs/stories.md`,
     `services/marketing/story-media.js`; same for a launch popup). Besides the shared `media`
     (+ `thumbnail`) a story may hold `mediaAR` / `mediaHE` `{uri, size, mimetype}` and
     `thumbnailAR` / `thumbnailHE` `{uri}` — the words and voice are baked into the file, like a
     banner's `imageAR` / `imageHE`. Multipart fields on `POST /api/stories/add` and
     `/update/:id`: `media`, `thumbnail`, `mediaAR`, `thumbnailAR`, `mediaHE`, `thumbnailHE`;
     update also `removeMedia=1` / `removeMediaAR=1` / `removeMediaHE=1`.
     - At least one file (400 `MEDIA_REQUIRED`), every file the same `mediaType` (400
       `MEDIA_TYPE_MISMATCH`), both checked before any upload; `mediaType` comes from the files.
     - **Legacy fill:** older app builds read only `media`. With no shared file, `media` /
       `thumbnail` are COPIES of the Arabic file's objects (else the Hebrew): the same key, never a
       second upload — an old build shows Arabic to everyone (owner, 2026-11-12). "A copy" = same
       `uri`; there is no flag. Update keeps it in step: a replaced Arabic file is copied again, a
       removed one hands `media` to the Hebrew file; objects nothing points at any more are deleted
       AFTER the write. A request with no file and no remove flag leaves every media field alone.
     - The app (`components/stories/media.ts`): `storyMedia` / `storyThumbnail` = the reader's
       `languageStore.selectedLang` file, else the shared one, in the viewer AND the bar's card
       (still, video, its prefetch). Over a language file the caption is not printed (its words
       are in it); a story with no language file prints its caption as before. A language file's
       still is its own `thumbnailAR/HE`, never the shared one.
     - The admin (`AddEditStory.tsx`): three slots — לשתי השפות / ערבית / עברית; on edit a
       `media` with the same uri as a language file shows as an EMPTY shared slot.
   - **The story bar's order, and the paid-story switch** (owner, 2026-12-04; shoofi-server
     `docs/stories.md`, `services/marketing/story-bar-order.js`). `GET /api/stories/valid` answers
     groups `{storeAppName, storeName, storeLogo, paidFirst, stories}` in three tiers:
     `shoofi-stories` first, then groups with a visible story carrying `paidFirst: true`, then the
     rest; inside each tier `shoofi.storyStoreOrder` (nulls last), then appName. A draft, inactive
     or expired paid story lifts nothing.
     - `paidFirst` is an **explicit switch, never automatic**: a free קידום made for a store stays
       in the normal order. Only the admin story form writes it (`POST /api/stories/add` /
       `/update/:id`, multipart `paidFirst=true|false`, owner tier like every story write — a
       customer token is 403). An update without the field keeps it; on a live story it takes
       effect at once, still live (`planOnUpdate` never re-drafts a published item). A creation
       set's story place creates it `false` and never writes it again.
     - The app (`components/stories/order.ts` `orderStoryGroups`, used by `StoriesBar.tsx`) keeps
       the same tiers and re-sorts only INSIDE each: unseen before seen, a video first story
       before a still, then the server order. So the server order alone never lifts a still; an
       app build without the field (before `eas update`) ignores `paidFirst`.
     - The admin: the «ממומן — ראשון בשורת הסטוריז» checkbox in `AddEditStory.tsx` (section
       «מתי ואיפה», hidden for `shoofi-stories`), the one form every story edit opens — ניהול
       סטוריז, the קידום page and a saved creation set's «עריכה». `StoriesList.tsx` shows a «ממומן»
       chip.
   - A push campaign's `link` rides in the push `data` next to `campaignId`; the customer app's
     push-tap router (`hooks/use-notifications.ts` → `utils/marketing-link.ts`) opens it, store
     opens via `openStoreAtProduct` (twin-order guard).
   - Views / taps / push opens go to `POST /api/marketing/events` (`routes/marketing-events.js`):
     `auth.optional`, the customer comes from the token (never the body, and never an admin
     token), guests by `device-id`; `sanitizeEvent` drops junk, future (>5 min) and >7-day-old
     events; batches cap at 50; it always answers 200. `marketingEvents` has a 180-day TTL and its
     indexes are requested in the background, never awaited on the write. Results:
     `GET /api/admin/marketing/results` (every dashboard role).
   - **Banner picture test** (`services/marketing/banner-ab.js`, 2026-12-05): ONE banner, picture A or B per
     person. `GET /api/ads/valid` runs `auth.optional` and swaps in `ads.abTest.b`'s images for the B arm,
     `holdoutBucket(adId, viewerKey) < 5000` (push holdout's hash). `viewerKey` is computed exactly like the
     events route's (customer id from a `Token …` customer token, else `device:<device-id>`), so the app is
     unchanged and results re-hash each viewerKey from `marketingEvents`. `abTest` never reaches the app.
     Start `POST /api/ads/ab/:id`, end `POST /api/ads/ab/:id/end {keep}`, read `GET /api/ads/ab/:id/results`
     (master/admin/manager). Changing how the events route keys a viewer breaks this split's results.
   - **The handle must be registered.** `db.marketingEvents = db.collection('marketingEvents')`
     in `DatabaseInitializationService`. The route catches everything and answers
     `accepted: 0`, so a missing registration drops EVERY event silently. It shipped that way
     in #333; the tests' Proxy handle hid it.
   - **Events → facts → rollups** (shoofi-server `docs/marketing-attribution.md`).
     - Which orders a tap led to is the SERVER's join. After each checkout,
       `services/marketing/order-facts.js` reads this customer's AND this device's
       `tap`/`push_open` events from the 7 days before it into one fact per checkout
       (orders CORE invariant 16). `order.marketingTouch` is only the fallback for an event
       that never arrived.
     - The device key is `deviceViewerKey(header)` (`services/marketing/viewer-key.js`). The
       events route writes `viewerKey` with it and the facts look guests up with it, both
       truncated to 64 characters: the app's `@storage_deviceId` runs longer than that. It is
       the `device-id` HEADER, never `orders.deviceId`. So a guest's taps
       (`viewerKey: "device:<id>"`) are credited after they log in.
     - **Impersonation.** An event posted with an `imp: true` token (master-minted "open as
       customer") is still stored, with `impersonated: true` and the customer's `viewerKey`.
       The touch lookup never uses it (`impersonated: { $ne: true }`) and the daily funnel
       skips it. A checkout placed under such a token is recorded with `isImpersonated` +
       `excludeFromReports`. `GET /api/admin/marketing/results` still counts impersonated
       events, so it doesn't match the rollup there.
     - A touch counts for an order only if it happened before the order (orders CORE
       invariant 16, the touch-precedence rule).
     - `shoofi.marketingDailyStats` (per Israel date × placement × itemId, kept forever)
       holds funnel + orders under last/first/any. Reports:
       `GET /api/admin/marketing/{performance, order-facts, daily}` (the same roles as
       results; a fact never holds a phone or a name).
     - **`/performance` lists push campaigns even with no events.** With `placement=push` or
       no placement, it includes every customer-app push campaign (`customer-campaigns`,
       `appType` absent or `shoofi-app`, `channels.push` not false) whose
       `execution.startedAt` is in `[from, to]`, plus every requested itemId that is one.
       Each gets funnel zeros, attributed orders and the holdout lift (`pushCampaignsFor`,
       `services/marketing/performance.js`). A push nobody opened still has a lift, and for
       a push the lift is THE number. Partner/driver campaigns are not customer pushes.
     - Push items carry `funnel.pushSent` (`execution.totalUsers`, the treated group once a
       holdout runs, else the treated audience count), `funnel.openRate`
       (= `pushOpens / pushSent`) and a `campaign` block. Every item carries a
       server-resolved `name`: ad / note `titleHE` (else `titleAR`), story/popup
       "<store> · <caption>" ("שופי" for an announcement), or the campaign name.
     - `funnel.tapperDays` (and the rollup's `tappers`) = distinct people per day who tapped
       OR opened. A push item only ever has `push_open` (the route enforces
       `push_open ⇔ push`), so for a push it means openers. This matches `tappers` in
       `/results`. `viewerDays` is a sum of daily distinct viewers, not distinct people.
     - **Every push gets a before/after impact, once** (`services/marketing/campaign-impact.js`,
       `shoofi.marketingCampaignImpact`, `_id` = campaignId). The marketing cron (hourly at
       :20) computes it when the 24h window has closed plus 2h, up to 4 per run, newest first,
       back 180 days. It counts the recipients' placed/completed checkouts (twin = one, any
       store) in the 24h after `execution.startedAt`, against the same 24h one to four weeks
       earlier. `noiseBand = max(2·sd, 2·√mean)`. `verdict` is up/down only past it, and
       `too_small` under 200 recipients or a usual of < 5 orders.
       - Recipients are the audience's `treated` rows, else `shoofi.notifications` by
         `data.campaignId`. That collection has no index on `data.campaignId` in prod (5.3M rows), so the query
         MUST be bounded by an `_id` time range around the run.
       - It cannot tell the push from the day or an overlapping push (`overlaps` names them).
         With a holdout, the holdout lift is the causal number.
       - A run with any unreadable store DB writes nothing and retries.
       - Served as `impact` on `/performance` push items and by
         `GET /api/admin/marketing/campaign-impact` (same roles; the admin's
         "השפעת קמפייני פוש" card). Not on `/api/analytics/growth/*`, which
         carries a narrower master/admin gate (reference C4).
   - **The app's queue survives a kill and is flushed before every order.**
     - `shoofi-app/services/marketing-events.ts` mirrors the queue to AsyncStorage
       (`@marketing_event_queue`, ≤200 events, 7-day age-out, taps first, one retry).
     - All three submits (`stores/cart` `submitOrder`, `stores/twin-order` place,
       `screens/checkout` digital-place-pending) call `prepareMarketingForOrder()`. It gives
       the queue ≤1.5s, never throws, then returns the touch for the body.
     - Never send anything beyond `marketingTouch` on `/api/order/create`: the route spreads
       `...parsedBodey` onto the order, so an extra field lands unsanitized.
   - **The active list is read-only and keeps each channel's OWN rule** (2026-10-30).
     `GET /api/admin/marketing/active` (`services/marketing/active.js`, in
     `routes/marketing-performance.js`) lists every banner, story, launch popup, note,
     customer-app push, coupon campaign (`couponCampaigns`), social publication and automatic
     card badge (deal, "new") that is live, scheduled, waiting for approval or ended in the last
     7 days, as `{channel, id, title{he,ar}, name, subject{kind,id,appName?,label,key}|null,
     status: live|scheduled|draft|ended_recently, startsAt, endsAt, targeting{everyone,areas,
     store,segment,summary}, createdBy, createdAt, updatedAt, editPath, marketingItemId,
     automatic, results{views,taps,orders}|null, warnings[]}`, plus `collisions` (pushes within
     24h to overlapping `cityAreaId`s; >1 live banner per subject — drafts collide with nothing),
     `warningLabels`, `platform` and `sourceErrors`. Shape and rules: shoofi-server
     `docs/marketing-attribution.md` "The active list".
     - **The approval record decides first** (2026-11-01, `withApproval`): a piece whose
       `approval.status` is `draft` is `draft` whatever its dates say (customers see nothing —
       before this it read "live"), and an approved one whose `approval.publishAt` is ahead is
       `scheduled` from that time. No record = grandfathered, the channel's own status. Push
       drafts (`status: "draft"` + a draft record) and a קידום's social drafts are listed; a
       legacy push `draft` with no record is not. A קידום's social post takes its subject from
       its `link`.
     - **Gate: `ACTIVE_ROLES` = the marketing draft roles** (master/admin/manager + senior/editor
       since 2026-12-18, `utils/marketing-roles.js`; `auth.required` + `checkAdminRole` on the
       route), narrower than `RESULTS_ROLES`: it names creators and links to edit forms. Read only;
       the channel forms it links to keep their own admin/manager gates. The admin's מרכז שיווק
       (`/admin/marketing`) has the same sidebar roles (web `MARKETING_DRAFT_ROLES`).
     - **It writes nothing** (no collection, no index build) and never reads
       `shoofi.notifications`; push campaigns never project `execution.results`. Results come from
       `performance.getPerformance` in batches of ≤200 item ids (a story sums its story + popup
       placements; a push's views are `pushSent`).
     - **Status = what the customer app experiences; a disagreement is a `warnings` code, never a
       different status.** Banners use `/ads/valid`'s STRING compare (prod stores `YYYY-MM-DD`, so
       a banner disappears at 00:00 UTC of its end date: `banner_end_day_excluded`); stories need
       `business_visible: true` on the store (`story_store_hidden`) and a 50-year expiry reads as
       none (`story_never_expires`); notes are live on `isActive` alone because `/notes/valid`
       ignores their dates, and only the newest is shown; a push `in_progress` with no start and
       no `execution.progress` for an hour is `push_stuck_in_progress`
       (`services/customer-campaigns/stuck-sending.js` — the send died; see invariant 17 delete). Badges are computed, never written (menu-catalog invariant 18):
       the card shows the newest running deal and a public coupon beats it. Never "fix" a status
       here to match the stored dates; fix the channel, then this follows.
   - **«הצעות» = what exists now and nobody promotes; read-only, same gate** (2026-11-07, owner:
     "a tab that shows me existing coupons or deals or new stores/products that it's suggested
     to promote"). `GET /api/admin/marketing/suggestions` (`services/marketing/suggestions.js`,
     `ACTIVE_ROLES`, 5-minute in-memory cache, `?refresh=1`) → `groups{coupon, deal, store_new,
     product}` of `{kind, id, appName, code, key, title, store, why, whyInStore?, score, signals, wizard}`
     plus `alreadyPromoted` and `sourceErrors`. `wizard` is what web `marketingNewPath` takes;
     `whyInStore` (dishes) is the reason without the store — the tab groups dishes per store.
     - **Only offers that already exist, only ones anyone may use:** coupons = `liveFilter` minus
       `generate/facts.js isPersonalCoupon` (personal, gift card, one-customer, claimed), value-0
       tags, used-up ones and handed-out codes (`isAutoApply` off with `usageLimit` 1–49 —
       `OPEN_CODE_LIMIT`); deals = `isRunning`; new stores = `launchState` (or launching within 7
       days; no launchDate = never); dishes = `createdAt` ≤ 14 days, visible, in stock, not in a
       new store, none from a store with > `BULK_MENU` (15) at once (a clone / import), one per name.
       Stores: `business_visible === true`, not `isMockStore` / `isCouponStore` / `shoofi-stories`.
     - **"Already promoted" = a non-badge active-list row, live / scheduled / draft, on the same
       `subject.key`.** The automatic deal and "new" badges are NOT promotions (every running deal
       and new store has one). A store_new row is keyed `store:<app>:<app>` — the wizard's
       store_new links the store. Never count the subject-less `marketingItems` an abandoned
       wizard leaves; the active list already counts channels.
   Pinned by `test/integration/marketing-links.js`, `test/integration/marketing-attribution.js`,
   `test/integration/marketing-active.js` and `test/integration/marketing-suggestions.js` (server), `__tests__/services/marketing-events-queue.test.ts` (app).

12. **Marketing pushes: opt-out and frequency cap apply inside `executeCampaign` ONLY, to
    customer-app audiences ONLY.** Every other push (order status, `feedback_request`,
    delivery, partner and driver alerts) calls `notificationService.sendNotification`
    directly. That function knows neither rule, so a customer who turned offers off still hears
    about their order. Keep it that way: never move either rule into `sendNotification`.
    - **Proactive nudge pushes** (shoofi-server `feat/proactive-nudges`, open 2026-12-15;
      menu-catalog CORE invariant 38) are customer pushes OUTSIDE `executeCampaign`. They carry
      their own rules in `services/proactive/push.js`: `marketingPushOptOut` is honoured for every
      kind except `weekly_cart` (the customer asked for that reminder; the cart's `remind` switch
      governs it), plus their own caps (1/day, 3/7 days, quiet 21:30–09:00, unopened backoff),
      logged per decision in `shoofi.proactivePushes`. They do not count against
      `marketingPushCap` (no `data.campaignId`).
    - **Retention plays are a DRY RUN and send nothing** (`services/retention-plays/`,
      `routes/admin/retention-plays.js`, `utils/crons/retention-plays-cron.js`; branch open
      2026-12-27, server `docs/retention-plays.md`). The second-order play writes whom it WOULD
      message into `shoofi.retentionPlayDecisions` (one row per play and customer): off by default,
      switched on **per coverage region** (`regions.js`; `regions.<cityAreaId>` on the settings doc; region =
      `customers.cityAreaId`, else the ordering store's; daily limits per region),
      no live flag, and a test fails if a file there names a sender. An unreadable fact is a stop.
      `would_send` is never a sent push: do not count these rows in a cap or a result. The agent
      counts campaign pushes and nudges together before it proposes: at most 1 a day and 3 in 7 days
      (owner, 2026-12-27). One way only: campaigns and nudges do not look at the agent.
      A second play, `bad_experience` (`recovery.js`, action `recovery_call`), puts one CALL per customer in the
      same queue for an order of the last 2 working days with a low rating, a badly ended chat or 20+ late minutes; one
      row per order (`episode`), every group is called, no credit is offered.
      Who deleted the app: `services/notification/push-reach.js` reads Expo's receipts into
      `shoofi.customerPushGone` (hash of the token; valid only while the customer still has it). Records only.
      Last app open: `shoofi.customerLastOpen` `{_id: customerId, at}` (`services/customer/last-open.js`): any
      signed-in customer-app request, plus a one-time fill from `apps-logs`. No row = unknown. No rule reads it.
      Its numbers are edited by master / admin (`settings.js`, `POST …/retention-plays/settings`), stored
      on `marketing-config {type: "retention-plays"}`; changing a proposing rule raises `settingsRev`,
      which restarts the approval month.
      A representative approves or rejects every action (`approvals.js`; `queue` / `actions/:id/*`, support
      roles). A call is taken first (`claim`, one owner, 4 h by default); a message is one click. Nothing leaves
      the queue unmarked: a late decision is accepted but counts as missed. Each representative has a daily
      quota (`workday.js`, `shoofi.retentionQueueDays`; `calendar.js`: the agent stops on Friday, Saturday, both Eids and `daysOff`; Ramadan = half the work, messages after iftar). In a call, master / admin may give 1–3 free deliveries: `POST /api/admin/retention-coupons` with `actionId` (`free-delivery.js`; the same coupon, budget and quota as the customer card, one per call, ledger `actionId` + `context: "agent_call"`), which closes the call as `free_delivery`; `needs_compensation` is refused until a compensation exists on the order. `decision` with `take: true` claims and decides a call in one press; `POST …/actions/:id/undo { at }` takes back one's own mark of the same day (never a given coupon, nor a call a colleague holds). A type may be PROPOSED for automation only after a month on the same version with > 90%
      approved, ≥ 100 decisions and ≥ 90% decided in time. Passing switches nothing on.
    - **Opt-out** = `shoofi.customers.marketingPushOptOut: true`. Unset means opted in, which is
      every customer before 2026-10-28. The customer sets it through
      `GET/PUT /api/customer/marketing-preferences` (`auth.required`, customer app-type only).
      The route writes **`req.auth.id`'s own doc, never an id from a header, body or URL**.
      `routes/notifications.js` reads a client `user-id` header, which is a known IDOR and must
      not be copied (invariant 7). The router is mounted above `routes/customer.js`, whose
      catch-all `GET /api/customer/:customerId` would otherwise answer it.
    - **Cap** = `shoofi.store {id:1}.marketingPushCap {enabled, maxPushes, windowDays}`. It means
      "at most N campaign pushes per customer per D days". **Off until an admin turns it on**
      (`DEFAULTS.enabled: false`), and edited from the קמפייני פוש screen. It counts the
      customer's existing `shoofi.notifications` records **that carry `data.campaignId`** since
      the cutoff. `sendNotification` writes one record per recipient and only a campaign send
      sets `data.campaignId`, so transactional records never count. There is no separate send log.
    - Both are filtered **before** the per-user send loop (`userIds = policy.userIds`), and the
      result records `execution.skippedOptOut` / `skippedCapped` / `pushCap`.
    - **A campaign is claimed atomically**: `claimCampaign` is one `findOneAndUpdate` to
      `in_progress`. It used to read the status and then write. The cron claims only a due
      `scheduled` campaign that is published (invariant 17). A lost claim throws `code: 'CAMPAIGN_NOT_CLAIMABLE'`, and the cron
      skips it without marking it failed, because that would overwrite a run that is sending.
      The admin's `PUT /:id` refuses an `in_progress` campaign (409) for the same reason.
    - **A click sends in the background; the cron waits.** Approve "now" (both approve routes)
      and `POST /:id/execute` call `startCampaign`: the claim is awaited, so a lost claim still
      answers the click, then `sendClaimed` runs on after the response. Never await the whole
      send inside a request: one recipient at a time took ~200ms, a 10,145-customer push ran 33
      minutes (2026-11-01), the gateway dropped the request with no body, and the admin read
      "האישור נכשל" for a push every customer got. The cron still awaits `executeCampaign`
      (claim + `sendClaimed`). The loop runs `CAMPAIGN_SEND_CONCURRENCY` recipients at a time
      (default 20; the Expo SDK itself caps at 6 HTTP requests in flight), keeps
      `execution.results` in recipient order, and writes `execution.progress {total, sent,
      failed, noToken}` at the start, every 250 sends and at the end. `sendNotification` does not
      throw for a missing token or a rejected push, so each recipient's outcome is read from what
      it returns (`services/customer-campaigns/push-outcome.js`): `successCount` = the push provider
      accepted it (not proof the phone showed it), `failureCount` = rejected / errored / customer
      gone, `noTokenCount` = no push token; they add up to `totalUsers`. A campaign with no
      `noTokenCount` was sent before this and its `successCount` is everyone it tried. A failed background send marks the
      campaign `failed` and is logged; it never rejects unhandled. A restart mid-send leaves it
      `in_progress` (as it always did for the cron). The list (`GET /api/customer-campaigns`)
      never returns `execution.results`.
    - **A package push (ad-packages slice D) is the same campaign with two server-only fields.**
      `packageId` and `deliverableId` are set only by `services/ad-packages/run.js` through `createCampaign(data, req, pkg)`'s third
      argument; the create body drops them and the admin `PUT` (refuseInProgress) strips them —
      and `marketingItemId` too, for every campaign: the form PUTs the whole doc back as JSON, so
      the link would come back a string and the item (matched by ObjectId) would lose its push
      (2026-12-20, a package push vanished from its item after a text edit). At
      send, its audience is `buildCityAreaFilter(campaign.cityAreaId)`, the whole region, like any
      regional push (2026-12-30; an older campaign's `packageAudience` is ignored);
      the opt-out, the cap and the holdout apply as for any push. Before any of that, a hidden /
      template store or one closed by its `isStoreClose` switch → the campaign is `cancelled` with
      `execution.skippedReason` `store_hidden` / `store_closed` and NOTHING is sent
      (`packageStoreBlocked`). The ad-packages CORE owns the rule; this doc owns the sender.
    - **`scheduling.scheduledDate` is a Date.** A wall-clock string without an offset is read in
      the campaign's timezone (`Asia/Jerusalem`). The cron queries `$lte: <Date>`, and a stored
      string never matches it. That is why no scheduled campaign ever sent before 2026-10-28,
      along with the cron never being started.

13. **A held-out customer gets NOTHING from that campaign, and the audience record says exactly
    who got what.** `campaign.holdout = { pct }`, 0–50, **default 0 = off** (a campaign saved
    before 2026-10-28 has no `holdout` and reads as 0). Customer-app audiences only.
    - **Order:** opt-out, then cap (invariant 12), THEN holdout. `assignHoldout`
      (`services/customer-campaigns/holdout.js`) draws only from `policy.userIds` (who would
      really have been sent) and the send loop gets `holdout.treatedIds`. A held-out customer
      gets no `sendNotification` call at all: no push, no websocket, no `shoofi.notifications`
      record, so **no cap count**. Never move the holdout ahead of the opt-out or the cap, and
      never move it into `sendNotification`.
    - **Deterministic:** `holdoutBucket` = sha256(`campaignId:customerId`), first 8 hex, mod
      10000; held out when `< pct × 100`. No randomness, no stored state: a retried execution
      puts everyone in the same group, and another campaign draws a different slice.
    - **Too small to measure:** fewer than `MIN_AUDIENCE` (200) eligible customers (after
      opt-out and cap) → no holdout, `execution.holdoutSkippedReason: "audience_below_minimum"`.
      A partner/driver campaign with a pct records `"not_customer_audience"` and writes no rows.
    - **The record is a contract the orders domain's lift reporting reads. Keep it exact:**
      `shoofi.marketingPushAudience` (that exact Mongo name, via `shoofiDb.collection(...)`),
      one row per (campaign, customer):
      `{ campaignId: string, customerId: string, group: "treated"|"holdout"|"capped"|"opted_out", at: Date }`.
      It is an **assignment** record (intention to treat): `treated` = sent to, even if that
      push then failed for a missing device token; `at` = the run's assignment instant, the same
      for every row of the run (not each push's send time). Indexes: unique
      `{campaignId, customerId}`, `{campaignId, group}`, `{customerId, at: -1}`, TTL 400 days on
      `{at}` (`RETENTION_DAYS`).
    - **Never in the send's way:** `recordAudience` runs alongside the send loop, in unordered
      1000-row `bulkWrite` chunks, and **never throws**. A failure is logged and counted
      (`execution.audienceRecordErrors` / `audienceRecorded` / `audienceRecordError`); the send
      goes on, once. The indexes are built once per db in the background and **never awaited by
      a write** (`ensureIndexesOnce`; shoofi-server#306: a write gated on a failing build on a
      NEW collection was lost).
    - **A retried execution never doubles a row:** rows are **upserts** on (campaignId,
      customerId), which is correct even before the unique index finishes building on first
      deploy. Non-treated groups are `$setOnInsert` (the first run stands); **`treated` wins**
      (a pipeline update; an existing treated row keeps its first `at`), so no `holdout` row ever
      belongs to a customer the campaign pushed, even if the pct was edited between runs. Don't
      "simplify" this to insertMany-and-ignore-duplicates.
    - **On `execution`:** `holdoutCount`, `holdoutPct` (what was APPLIED, 0 when skipped; the
      stored `holdout.pct` can be edited afterwards, so analysis reads this one),
      `holdoutSkippedReason`. `totalUsers` = the treated count (who was sent to).
    - Edited with the campaign (`POST /`, `PUT /:id`, the same `...adminOnly` roles; 400 outside
      0–50, never clamped), from the admin form's "קבוצת ביקורת %" field (`HoldoutField.tsx`).

14. **The school-project routes, the teacher routes and `admin-create` are gated on each route**
    (2026-10-30, `services/customer/admin-access.js`). Before that none had auth: anyone could
    create a customer by phone, upload a class list that creates customers, delete every student
    of a school, or create teachers.
    - **`SCHOOL_ADMIN`** = `auth.required` + `SCHOOL_SECTION_ROLES` (master/admin/manager/viewer,
      the admin web's schools sidebar) on `/api/admin/schools*`, `POST /api/admin/school-settings`
      and the `/api/customer/` school and student routes (reference §4). Only the admin web calls
      them. The list copies `routes/admin/school-registrations.js`, which can't be required there
      because it opens Redis. A test fails if the two lists drift.
    - **`ADMIN_CREATE`** on `POST /api/customer/admin-create` takes a dashboard role, OR a mobile
      token whose own record (looked up by `app-type`, as in `routes/auth.js`) has `isAdmin`. The
      three RN login screens call it in place of `customer/create` when `userDetailsStore.isAdmin()`
      is true. Their tokens carry no roles, so **never make this gate role-only.** In prod, 1
      customer, every storeUser (394) and 0 drivers carry `isAdmin`. The handler stores only
      `{phone, created}`. Never let it copy more of the body: the body must not be able to give
      an account a role or a flag.
      It also refuses a non-string `phone` (400) and looks the existing customer up by the
      sanitized value: an object such as `{"$ne": null}` used to answer with an arbitrary
      customer's phone, name and id, and every partner token passes this gate.
    - `DASHBOARD_ADMIN` on `/api/admin/teacher/*` (no caller, no `teachers` data in prod).
    - **Open on purpose:** `GET /api/admin/school-settings` (the customer cart; the values are
      already public on `GET /api/store/get/shoofi`) and `GET /api/admin/check-order-time-valid`.
      **Still unscoped:** `POST /api/customer/get-students-by-ids`.
    Pinned by shoofi-server `test/integration/school-admin-auth.js`.
15. **The OTP login needs a real code, and the pending code is shown to staff only**
    (shoofi-server `fix/customer-search-auth`, 2026-10-30).
    - **`validateAuthCode` compares only when BOTH the stored and the sent code are present**
      (`isCode`: not null, undefined or ""). A successful login stores `authCode: null`
      (the v3 driver writes `undefined` as null), and `null == undefined` is true. Until this
      fix, a request carrying only a phone logged into any customer, partner or driver account
      and overwrote the owner's session. Never compare a possibly-empty code with bare `==`.
      This is not the planned hardening (expiry, attempts, lockout). That is still open.
    - **`POST /create` never echoes the code it just sent.** It used to, for a new phone, so
      anyone could register a number they don't own.
    - **`search-customer` is dashboard-only**, and `status.authCode` (the pending OTP, shown to
      support on purpose) is included only for a dashboard role (`mayReadPendingCode`). Never
      `token`. OTPs never expire, so a readable code is a login. The RN apps' legacy screens
      are refused: they have mapped an object as an array since 2025-06 and never worked. Fix
      that screen and give it a code-free answer before opening the route to a mobile token.
    - **`GET /:customerId`, `/status`, `/whatsapp-summary` and
      `POST /:customerId/update-address-to-current-location` are dashboard-only.** Their only
      caller is the admin web, so a customer token is refused even for its own id.
    - Flagged for a human: the Known-status `search-customer` line and its place in the
      "to handle later" list describe the state before this change.
    Pinned by shoofi-server `test/integration/customer-search-admin-auth.js` and
    `test/integration/otp-verify-requires-code.js`.
16. **Generated marketing text states only the subject's facts, loaded from the DB.**
    `POST /api/admin/marketing/generate` (`routes/marketing-generate.js`, shoofi-server
    `feat/marketing-generate`, 2026-10-30) writes the AR + HE text for a banner / story / note /
    push, or draws a banner or story image, for the admin wizard's "תוכן" step. Shoofi-server
    `docs/marketing-generate.md` has the detail. With the creative engine on, an image goes
    through the creator — a «צור» creation set of the form's one place (`createSet`), with the
    same pins and people look — so a picture follows the same place rules wherever it is asked
    from (2026-12-18, shoofi-server `feat/form-ai-through-creator`); the facts rule is the same.
    - **Gate:** `[auth.required, checkAdminRole(GENERATE_ROLES)]`, `GENERATE_ROLES =
      MARKETING_DRAFT_ROLES` (master / admin / manager + senior / editor, 2026-12-18 —
      `utils/marketing-roles.js`), on every route (the POST, `GET /:jobId`,
      `GET /:jobId/images/:imageId`, `POST /:jobId/revise`, `POST /:jobId/versions/:id/restore`).
      The daily image limit (`checkBudget`) is every role's. Pinned in
      `test/integration/marketing-routes-auth.js` (`DRAFT_TIER`) with the other marketing paths
      (invariant 10).
    - **The body names the subject, nothing else.** `loadSubjectFacts(req.app.db, body.subject)`
      (`services/marketing/generate/facts.js`) reads the coupon, deal, product, store, "new"
      window (`launchState`) or app page itself. Never add a fact field to the request. A
      subject customers can't use now is refused with a 409 `code` before any AI call:
      `personal` (the same rule as the wizard's `isPromotableCoupon`), `inactive`, `expired`,
      `hidden`, `not_new`. This is invariant 11's "promote existing offers only" at the content
      layer.
    - **The guard is the control, not the prompt.** `guard.js checkText` rejects any generated
      percentage, ₪ amount, other number, date, time, code (a Latin token with digits, or one
      after "code" / "קוד" / "كود" — plain Latin words and names are NOT checked since 2026-11-18:
      "GTA VI" was refused when the note said "gta 6"), month or weekday
      name, "today only" / "tomorrow", "free" or "discount" (also English, whole words) that the facts do not allow
      (Arabic-Indic digits normalised first). One bad field drops the whole AR + HE idea; the
      retry is told why; none left → 422 `no_valid_copy`. Never "repair" a rejected token. The
      image job runs the same guard on its headline / caption before anything renders. It
      cannot read the picture back: a generator may still draw an extra word on a banner.
    - **Limits** (`copy.js CHANNEL_LIMITS`): push and note title ≤ 40 / body ≤ 120; banner
      title ≤ 30 / body ≤ 60; story caption ≤ 80, no title; social caption ≤ 280, no title
      (the form uses the Arabic only — posts stay Arabic).
    - **Images:** banner 16:9, TWO renders (Arabic headline, Hebrew headline), because the app
      shows no text over a banner and picks `imageAR` / `imageHE` by language. Story 9:16 on the one-shot path, ONE
      render with NO text (the creative engine below makes an Arabic and a Hebrew one): it goes to the story's SHARED slot (`media`) and the viewer prints
      `caption.ar` / `caption.he` over it. A story can also hold a file per language (invariant
      11, `mediaAR` / `mediaHE`); the admin puts a job's lang-tagged pictures (`idAr` / `idHe`) and
      a reel made in both languages (a lang-tagged `video` LIST, web `PrefillVideos`) there. Social (2026-10-31, a marketing item's Facebook / Instagram
      post, invariant 17) **4:5** (1:1 until 2026-12-05), ONE render with NO text and the story's layout — the caption
      goes under it. **Social story** (`social_story`, «סטורי לאינסטגרם ופייסבוק», 2026-12-05): 9:16, the words
      ON the picture (a story has no caption), Arabic only, safe area 14% / 20% / 6%; a set saves it as a
      `socialPublications` draft with `format: "story"`; the weekly plan's story slot is made in it. Instagram
      and Facebook share their sizes, so one creation serves both. A model with no 4:5 (GPT Image 2,
      Seedream 5 — `image-models.drawAspect`) draws 3:4 and `renders.finish` cuts it to 4:5 (`asset.frame`).
    - **The creative engine** (2026-11-12, shoofi-server `services/marketing/creative/`,
      `docs/creative-engine.md`) draws banner / story / social pictures whenever a bridge
      heartbeats `compose` and `shoofi.store {id:1}.marketingCreativeEngine !== false` — else the
      one-shot path above, never silently (2026-12-18): such a job carries `fallback: "no_engine"`
      (job, set place and set answer `fallback {code, message_he}`), and a creation set whose places
      need the compositor (people look, a design chip, words on the post, a logo chip, `paidStory`)
      is refused 503 `no_engine` «המעצב לא זמין כרגע — נסו שוב בעוד כמה דקות». **Variant places**
      (`channels.js VARIANTS`): `reel` (the people reel's stills, bands 14% / 20% / 6%) and
      `paid_story` (a Meta story ad, bottom 35%; a set's `paidStory: true`) are drawn on the
      `social_story` canvas (`job.channel`) by their own rules (`job.seenAs`). Its rules:
      - The background is TEXT-FREE and drawn from the **dishes only** — a store's logo is NOT sent
        to the model; the compositor places the real file. Default model GPT Image 2.6 (group 669).
      - **Shoofi's own logo is the exception** (`creative/own-brand.js`, 2026-11-18): a קידום with NO
        store (a coupon for all stores, an occasion) is Shoofi's, so `references.chosenReferences`
        gives it Shoofi's real logo (`assets/brand/logo/shoofi-logo.png`, uploaded once, reference id
        `shoofi-logo`). The compositor sets it beside the words AND the generator gets it — only as
        the print on Shoofi's packaging, in Shoofi's colours (lime #87EA5C, dark green #15330D),
        "never invent another Shoofi mark". Before, such a picture had no logo reference and an
        asked-for "Shoofi logo on the bag" came out as a made-up red "S" (WTS1LYMY). The picture
        check answers `logoOk` for these jobs: a made-up logo rejects the picture even with the
        text rule off (only «חופשי» lets it through). `references.logo: false` still drops it.
      - The layout is picked in code (`layouts.js`), **never one of the store's last two** for that
        channel (`marketingStoreProfiles.recent`).
      - The words on the picture (`kicker` / `tag` / `head` / `sub` per language) go through the
        same guard (`engine.js validateWords` → `checkText`) as every generated text.
      - A vision check (`placement.js`, API backend — images cannot ride the bridge queue) puts the
        words where the picture is actually free and **rejects** stray lettering, wrong food or
        props out of scale. Wrong food is judged against the store's dish **photos** (the
        `subject` references), the menu name only as a label — a loose name («קוקיז קינדר» is a
        drizzled slice) must not reject a faithful picture. A subject with NO dish (a Shoofi-wide
        coupon / page) may have no food at all — only food that is shown is judged (`foodLine`;
        before 2026-11-18 every such picture failed "no food is visible"). Rejected: drawn once more (counts against `marketingImageDailyLimit`), then
        the job fails `picture_rejected`.
      - The words are composed per language by the bridge's Chromium (`compose` task,
        `queue.js`), so a STORY now gets an Arabic and a Hebrew picture too (`mediaAR` /
        `mediaHE`, docs/stories.md). The text-free background of a banner / story is not
        archived.
      - «עוד אפשרות» = a new layout, the same words (`revision.keepWords`); «ערוך טקסט»
        (`POST …/generate/:jobId/words`, owner tier) recomposes without a render.
      - A store's look lives in `marketingStoreProfiles` (character, colours from the logo,
        fonts, text style); a person's edit (`PUT /api/admin/marketing/creative/profile/:appName`,
        owner tier) is never overwritten by the automatic pass (`edited[]`).
      - **«חפש אינסטגרם»** (`instagram-finder.js`): Brave web search + username guesses
        (`<name>.kq`…), each checked with Business Discovery, find a store's page as a
        SUGGESTION in `marketingStoreProfiles.instagramSearch` — never `instagram.handle`. The
        scan only reads the handle, so nothing is scanned until a person's «אשר» (approve →
        `setHandle`), a typed handle or the store's connected Instagram sets it. «לא זה» is
        remembered (`rejected[]`) and never offered again. Rows and the knowledge model carry
        `igFind`; list rows also carry `town` (the delivery map's town around the pin, cached), and
        `find-all` takes `appNames` — the admin searches only its filtered list (e.g. one town). Meta's
        Business Discovery limit (~200 calls an hour) does NOT end a `find-all`: it waits an hour
        (`find-usage` → `run.pausedUntil`, shown «נעצר — ממשיך ב-HH:MM») and goes on from the same
        store, up to 24 waits; Brave's credit / no key ends it (`run.stopped`). ONE run for the whole
        platform, its state in the DATABASE (`marketingInstagramSearchUsage` _id `find-all-run`), not
        a server's memory: prod runs 2–4 copies, and in memory the screen's `find-usage` (any copy)
        read "not running" while it ran and the button could start a second run elsewhere (12-11).
        A press claims it only if none is alive (else 409 `find_running`). The loop still runs in the
        copy that started it, so a restart or deploy ends it: `aliveAt` moves on after every store and
        to `pausedUntil` while waiting; not moved on for 10 min (`RUN_STALE_MS`) → `run.stopped`
        `interrupted` («השרת עלה מחדש»), and pressing again starts a new run (done stores are
        skipped). The store being searched at that moment stays saved as `searching`; after 10 min
        (`SEARCH_STALE_MS`) the row shows `failed`, and `find-all` picks stores by that SHOWN state,
        so «חפש שוב» takes it (prod 12-11: fresh-cafe sat `searching` from 11-29, skipped by both
        buttons). On «היוצר» the two Instagram actions are separate boxes: «שלב 1: מציאת דף
        אינסטגרם» (`find-all`, the only one that fills «עוד לא חיפשנו») and «שלב 2: קריאת הדפים
        המאושרים» (`scan-all`, reads stores that already have a handle, counts every store, not the
        filter) — they were mixed up (12-11). At most 10 username guesses per store, since each one is a Meta call. Brave costs money ($5 per 1,000, $5 free a month, no monthly cap): every search
        is counted in `marketingInstagramSearchUsage` per month; `BRAVE_SEARCH_API_KEY` is never
        logged or returned.
      - **«הפוך לסרטון»** (`video.js`, `marketingCreativeVideos`): a finished engine STORY →
        one 6 s MP4 per language. Free zoom, or AI motion (Kling 4.0, 1,375: three shots with hard
        cuts planned from the picture — `motion.js`; the bridge's `clip-frames` frames are checked
        and a clip with a fault a customer would notice — food that changes, broken physics, a
        wrong hand, an arm without its person, a threatening figure, a still shot — is NOT used, the
        free zoom instead, no second render; small things are notes on the row; the shots follow
        what is promoted (a store its range, a delivery the courier handing over the order); no
        `creative-clip-frames` bridge → AI motion refused); the store's music; a voice line
        (Eleven v4); Shadi lip-synced (Wan 2.7, 800 per language). Switching an option on is the
        owner's approval of its estimate; every paid step carries `maxCredits` and the recorded
        credits are capped at it. The cap is applied in `steps.js`, the step runner `video.js` and `reel.js` share. The voice is transcribed and compared with the script's
        numbers before use: re-voiced once with the numbers spelled out, then dropped (with
        Shadi) and said on the row. The video model never draws the words — the browser's
        overlay is laid over the motion.
      - **«מעבדת עיצוב» (design lab, shoofi-server#568)**: the owner changes the design from the hub
        without a deploy — layouts in `marketingLayouts` (switch off / edit / add, every edit
        versioned, a switched-off layout is never picked, a job keeps a snapshot of its layout),
        design settings in `marketingDesign` (bounded multipliers, versioned, previewed with the exact
        page before saving). **👍 / 👎** on a picture (`POST …/generate/:jobId/feedback`, owner tier):
        one reason → the cheapest fix (free re-composition, or one redraw counted against the daily
        limit), and — unless `remember: null` — what is remembered: per-store layout scores (−4 drops
        the layout for that store), a stronger shade, or a lesson (`marketingLessons`) the next brief
        or placement check follows. Lessons are listed and switchable («מה למדנו»). A note the
        person TYPED with the 👎 goes to that picture's redraw, but is stored only as a lesson
        suggestion (`proposed: true`, `enabled: false`, the reviewer's lesson from it too) until a
        person turns it on; the reason's own fixed sentence is the lesson that is on (2026-12-04 —
        a typed request had become a lesson for every store's banners).
      - **Labels** (2026-12-06, `creative/labels.js`, `shoofi.creativeLabels`): every yes / no on a
        picture VERSION (`assetId` = the background / first render, new on each redraw) in one
        collection, with its `source`: `score` (the weekly «היוצר» → «דרגו תמונות», 1–5 → (n−3)/2,
        free reason chips), `vote` (👍/👎), and — read from what people already do, never thrown
        into that flow — `saved` +0.5 / `approved` +1 (creation-sets `saveSet`), `published` +1
        (publication-service, found by the picture's CDN url), `another_option` −0.5 («צור שוב» on a
        place that had a picture of ours, not an upload), `words_edited` +0.25. One person + source +
        version = one row. `GET/POST /api/admin/marketing/creative/labels(/round|/stats)`, owner
        tier. Nothing reads them yet — they are the data for the reviewer's calibration and the
        creator's memory.
      - **Jobs finish** (2026-12-06, `creative/job-health.js`): a render that failed on a passing
        limit (a Claude session limit, a 429, a drawing whose link never came) goes back to the
        queue after a wait (`notBefore`, up to 3 times; a lost link is fetched again by its
        generation id — `resumeGenerationId` — never drawn and paid twice); `.avif` / `.heic`
        references go to Artlist as a JPEG copy on our CDN; an expired Artlist sign-in fails the job
        `artlist_auth` with ONE admin notice per 6 hours. A job held for an idea nobody picked in 7
        days, or whose place got an upload, is closed `failed` with `errorCode: abandoned` /
        `replaced` (a late pick brings `abandoned` back) and is left out of the finish-rate measure.
        Every creator reaper runs every 15 minutes (`utils/crons/creative-health-cron.js`), not only
        when someone opens the job.
    - **References: the store's logo and dishes** (2026-11-02, `services/marketing/generate/references.js`).
      Every subject with ONE store (store, new store, deal, product, a single-store coupon) sends
      the store's logo (`stores.storeLogo`, `{uri}` or a bare path) as a `logo` reference and up
      to 3 dishes as `subject` references — the product alone; else the deal's `scope`, the best
      sellers (`services/menu/best-sellers.js`), the menu order; drinks / sides / desserts and
      repeats (same photo, or "חצי X" after "X") skipped. The admin may drop the logo or pick up
      to 4 dishes, but sends **product IDs only** (`references: {logo, productIds}`); the server
      rebuilds the URLs from the DB (sellable dishes only) — never accept a URL from the body.
      `GET /api/admin/marketing/generate/options` lists the models, the logo and the dishes.
      A store COVER (menu-catalog reference §7p) calls `candidates(..., { keepDesserts })`: a store
      that `mostlyDesserts` keeps its desserts, which the banner picks skip.
    - **The model is a choice, never a silent swap** (`image-models.js`): Nano Banana 2
      (default, 130 credits), GPT Image 2 (the ChatGPT model, resold by Artlist — no OpenAI key,
      150), Seedream 5 (100); all Artlist, all through the bridge. Claude draws nothing. The other
      two are offered only while a bridge heartbeats `render-models`; asking for one otherwise
      is 409 `model_unavailable` (`pickModel`, the one rule the generate route and the creation sets
      call). The bridge reports the group it drew with; the render records
      `renderedModel` (absent = Nano Banana 2) and logs that model's credits.
    - **Renders reuse the bridge's social loop** (the claim also carries `modelGroupId`,
      `settings`, `maxReferences`; the bridge runs `RENDER_CONCURRENCY` = 2 at once, so a
      banner's two languages draw side by side; the bytes are stored as a JPEG ≤ 2048 px,
      `renders.js compress`). `render-service.js claimOnce` hands out a
      `shoofi.marketingGenerations` render (same job shape, `postId` = the job) when no social
      render is queued, and `finishRender` routes a non-social id to
      `services/marketing/generate/renders.js`. Social renders go first. The Spaces key stays on
      the server. No `renders` bridge → the job fails `no_renderer`, never a silent queue.
      `marketingGenerations` has a 30-day TTL and must stay registered in
      `DatabaseInitializationService` (`social-posts-collections.js` scans the folder).
    - **Every call is logged and priced** (menu-catalog invariant 16): `MODELS.marketing`
      (`claude-opus-5-5`), features `marketing copy` / `marketing image brief`; each finished
      render is a `marketing image render` row (model `artlist:<id>`, backend `artlist`,
      `costUsd: 0`, `meta.credits` = that model's credits). The exception is a free background cut
      (asset `tool: "cut"`, menu-catalog reference §7p): no row, and not in the image limit. A daily guard (`budget.js`) refuses with 429 past
      `shoofi.store {id:1}.marketingAiDailyBudgetUsd` (default $3) or
      `marketingImageDailyLimit` (default 20 renders). Both are set in the admin, «היוצר» → «מכסה יומית»
      (`GET/PUT /api/admin/marketing/creative/limits`, `budget.js todayUsage / saveLimits`; PUT is master /
      admin only; images 1–500, $0.5–50). Prod was raised to 100 pictures on 2026-11-18.
    - **Revising a picture keeps every guarantee** (2026-10-31). `POST /:jobId/revise` with no
      notes ("עוד אפשרות") re-renders the same brief and words (`image.js rerender`, no Claude
      call) — with `model` ("צייר שוב עם…", 2026-11-02), drawn by that model, same references; with notes ("בקש שינוי") Claude gets the previous brief, its words and the fenced
      notes (`revisionBlock`, "the rules win") and the new words go through the SAME guard —
      notes asking for "50% off" fail the job `no_valid_copy`, they never render. The facts are
      reloaded (an expired coupon is a 409 here too), the renders count against
      `marketingImageDailyLimit` (`renderCount` / `lastQueuedAt`), and the replaced result is
      kept in `versions` (newest 8; `restore` swaps one back). Only from `ready` / `failed`
      (409 `busy`), scoped to the state read.
    - **A revise note about the LOGO is done by code, never drawn** (2026-12-10,
      `creative/change-note.js`). The image model draws no logo, so «הוסף את הלוגו של החנות» sent to
      it came back without one. On an engine (`v2`) job, a note naming the logo (לוגו / شعار / logo)
      is read first by one `MODELS.fast` call → `job.logoMark {which: store|shoofi|both|none, urls[],
      scale 0.5–2}`. Logo only → composed again, free (no render, no `renderCount`), answer
      `change: {logo, said, free: true}`; the rest of the note is drawn as before. No store logo →
      422 `no_store_logo`. A text-free social post gets a logo ONLY when asked (owner, 2026-12-10):
      a `composed` asset with `stamp: true` (top-right logo tiles, `composeStampHtml`), which
      `engine.shownAssets` shows, saves and publishes; `none` removes it. The «מה לא טוב? → אחר» typed
      note goes through the same reader (`logoFromNote` in routes/marketing-generate.js, 2026-12-10:
      «הלוגו קטן מדי» typed there had gone to the drawing twice and the logo never grew).
    - **«העיצוב של האינסטגרם שלהם» — the store's own design, exactly** (2026-12-11, `creative/own-design.js`).
      The Instagram scan also reads the page's TEXT design (`instagram.style.design`: logo place/shape,
      headline place/colour/font, label and price boxes, a bottom strip with address/phone, shade),
      checked by `validateDesign`. The `design: instagram` chip is EXCLUSIVE and offered only when that
      design exists: chosen, every other chip is dropped, every rule is off, `useInstagram` + the
      `store_page` scene are forced, the post carries words, and each job is composed by
      `composeDesignHtml` (the strip's address/phone from `<appName>.store`, never the model). The
      words guard stays. A scan from before 2026-12-11 (no `design` key) gets its design on first use
      (`instagram.readDesign`): one vision call over the pictures the scan already copied to our CDN —
      never Instagram, so Meta's rate limit does not block it — saved once (`null` = no words, not read
      again). A rescan that FAILS keeps a store's finished style (`ready`, the error kept) instead of
      switching it off. The drawing leaves the design's word band empty (`own-design.designLayout`,
      one layout instead of the catalogue's), and a composed picture that fails in a FIXED design
      (own or Shoofi's) draws the background again within the job's one budget (3 draws) — the free fixes
      (shade / move words) change nothing there. The chip keeps two rules on (`calmArea`, `safeZones`:
      the band must stay empty); the banner band is 42%; both reviewers judge THAT band, never a calm
      side, and the composed check expects only the words the design shows (no kicker).
    - **Their setting, per dish** (2026-12-11, `instagram.settingsFor`). With the store's Instagram style,
      the setting photos are picked for the picture's dishes: the scan keeps `style.postLooks` (what each
      stored picture shows and on what surface; older scans get it on first use with the design), and one
      short text call picks their picture of the SAME item first, else the same kind of food — never two
      surfaces. The brief and the prompt put the food on THAT surface. Fallback: the scan's
      `settingPosts`. The background reviewer is told every setting of their page is right (never
      `off_plan` for using one of theirs).
    - **«העיצוב של שופי» — Shoofi's own brand** (2026-12-11, `creative/shoofi-design.js`). A second option
      of the exclusive `design` chip, always offered and the one chip the people look keeps: the words in
      Shoofi's brand (lime / neon / dark green, the SHOOFI wordmark — on a store's banner / in-app story the store's name instead, `engine.shopNames`, server
      `fix/shoofi-design-cut` — rounded diamonds, the app's chips),
      rules stay on, the post carries words. Eleven layouts, one per picture and stable per job
      (`job.shoofiLayout`, kept on a redraw while still open): diamond, full photo, cut-out and pop-out
      (the dish's menu photo cut by `logo-cut.cutOf`, only when it cut cleanly), people (the presenters'
      photo); and, since 2026-12-17 (owner: "mix our design and real photos"), corners, tint, frame and
      card — which show the store's REAL menu photo when it is a real scene (it did not cut out), else
      the drawn picture; card needs a store logo — menu (3–4 dish photos in a diamond grid) and pick
      (people look + a dish photo). The people look picks among people, diamond and full — `pick` left
      the rotation 2026-12-20 (owner: a person beside a floating dish reads as pasted; a job given it
      keeps it). **Compose only** (`creative/compose-only.js`, 2026-12-20): a page in this design put
      straight on the compositor's queue from real photos + given words — nothing drawn, nothing paid;
      counts in the layout rotation (ad packages' Instagram stories use it). A new
      picture takes the open layout the past creations used least (`engine.pastLayouts`: the last 12
      in Shoofi's design + the store's last 6, counting double, newer heavier; a tie by the job's id).
    - **The logo stands on the picture without its box** (2026-12-10, `creative/logo-cut.js`): a store
      logo on a plain square is cut out ONCE per URL (our CDN only) to a transparent PNG
      (`marketing-generate/logos/<sha1>.png`, `creativeLogoCuts`) and set bare with a shadow
      (`.logo.cut`); a photo logo, a dark mark or a failed cut keeps the white tile. Never throws.
      A story VIDEO dresses its words the same way (2026-12-12, `engine.lookOf` / `composeFor` in
      video.js `assemble`): the cut-out logo, the people look; their Instagram design and Shoofi's design
      move the finished picture itself (no words laid over it). Before, the video's words were always the
      plain look with the logo on a tile.
    - **The price in seven designs** (owner, 2026-12-12, `creative/price-design.js`): tag, ring, ribbon,
      big number on a brush line (with the words); hang tag, round badge with burst lines, starburst
      (alone in a corner). ONE per promotion (hash of the creation set's id) so its places match; a
      person's `priceStyle` wins. A corner design needs a lone price ("₪40") and a free corner —
      `placement.priceCorner` from the same vision call — else it stays with the words. The upscale panel,
      the people look and the framed designs (theirs, Shoofi's) keep their own price.
    - **The chips before drawing replace the idea cards** (owner, 2026-12-10, `creative/pins.js`). The
      creation chat asks «מה עוד חשוב לכם בתמונה?»: `dishes` one|several, `logo`
      store|shoofi|both|none, `bag` yes|no, `text` yes|no (the post). Each group optional (untouched =
      the creator decides). Since 2026-12-12 the chat is the simple one (web `SimpleChat`): every answer
      has a default, the chips sit in ONE row «איך ייראה» for the whole promotion (owner: people and design
      "once for all"; picture or video stays per place, on each place's card), and «עם אנשים» is a chip of
      the `design` row there — alone in the row when the subject has no chips. With people the other groups go, their Instagram design is greyed (only
      «העיצוב של שופי» goes with people); their Instagram design greys «עם אנשים»; untouched or
      «שהיוצר יחליט» = no people; an option the subject lacks is not offered and is refused (400
      `pin_unavailable`). Every chip is kept by CODE, not only told to the director: dishes cut to one
      in the plan, `logoMark` on every job, «no bag» drops Shoofi's logo reference, `text` → `postWords`;
      the director gets MUST lines and the plan's criteria get one per chip, which the reviewer checks.
    - **A failed review redraws by itself, within ONE budget per job** (2026-12-18, `creative/picture-facts.js`
      `MAX_DRAWS` = 3, `drawsLeft(job)`; it replaced the reviewer's own 2 + placement's 2): every draw — the
      first, the people check's retry, the reviewer's fix, a fixed design's redraw, the set judge's repair —
      counts. A reviewer fix is pre-checked first (`guardFix`: against the cast, the job's geometry and a
      decided choice — `geometry.js`, `authority.js`). When the last draw is refused by the check, the best
      earlier draw that passed is kept (`engine.keepBestDraw`, `job.keptDraw`) instead of failing the job.
      Still failing review → kept and shown with its score, but the create workspace shows NO problems list
      and no «תקן» for a picture that did not pass. **Redraw or keep** (2026-12-18, `review.keepAsNote`, brand
      book «Redraw or keep»): a `redraw` whose every problem is cosmetic (the reviewer's `minor`, or its score ≥
      the code's `KEEP_AT`) is KEPT as `pass` with `kept: "cosmetic"`, its problems as notes; never for the
      `REDRAW_CODES` (wrong dish, invented food, fake text, wrong mark, bad hands…). A group's head count is
      said first and last in the prompt, and a head-count refusal on a redraw keeps a good earlier draw
      (reviewer score ≥ 70, `engine.goodEarlierDraw`). The bag is put where the geometry allows
      (`geometry.bagLine`: held at the chest / on the table edge, inside its band). **Round 3** (2026-12-19,
      shoofi-server feat/creator-round3): a FAMILY on a story sits in depth at the table (`layouts.GROUP`,
      `geometry.group`: parents' heads 40–46%, children's 46–55%, table from 58%, the meal on its near half, the
      bag on its FAR half beside a parent) — not for a reel's shot; a family's clothes are named person by person
      (`own-brand.wardrobeOf`, from the set's id: one parent + at most one child in lime, the rest named neutrals);
      two dishes on a story use `story_pair` (one table, each once — `story_stack` needs three) and any background
      with 2+ dishes carries `ONE_PHOTO` (never a collage); an offer for ALL / SOME stores
      (`facts.storeScopeOf`) is told to the brief, director, reviewer and set judge as Shoofi's world only — never
      one store's food, logo or packaging (a false claim for the judge); a story whose calm area is too small puts
      its words in a free strip above/below the food or on their own opaque band (`placement.tallFallback`,
      `placement.solid`), never on the food, and the composed free fix moves words before shading them. A brief with "no people" is never a courier
      scene (`engine.hasCourier`: a parked scooter alone no longer pulls in `DELIVERY_LINE`).
      **A DELIVERY coupon or deal for ONE store** (2026-12-19, shoofi-server feat/marketing-hierarchy; brand book, coupon
      card) is `focus.kindOf` → `store_delivery` (`storeScopeOf` "one": `facts.scope`, `appName`, or one "Valid only
      in:" line): THAT store's real food arriving — its dishes in or just out of a Shoofi bag at the door or on the
      table; a courier optional, never required. One text, `focus.STORE_DELIVERY_RULE` (the judges'
      `STORE_DELIVERY_JUDGE`), reaches the director (`MUST_SHOW`), the brief (`focus.block`; the people look attaches
      up to 3 of the store's dishes), the reviewer (`noCourierLine`; `SUBJECT_READS.store_delivery` = delivery | food |
      goods, never "order") and the set judge (`judgeFacts` keep `kind` + `appName`). All / some stores keep the courier
      and Shoofi's world. Each 👍/👎 keeps the set judge's verdict (`marketingFeedback.judge`, `feedback.judgeSnapshot`),
      and `trust.judgeRowOf` compares them — the creative-director's HQ weekly check of the rubric it owns.
      Then the whole set / reel is judged once
      (`creative/set-judge.js`, the creative-director rubric; shoofi-server docs/creative-engine.md).
    - **How long a picture took** (2026-12-13, `creative/timing.js`): `job.timing` keeps `startedAt`
      (runBrief's claim; a revision starts a new clock), one `draws[]` entry per background drawn
      (`renders.finish` — a redraw overwrites the asset's own stamps) and `endedAt` (`renders.settle`; since
      2026-12-18 also a run that fails after its draws). Every job since 12-15 has one `draws[]` entry per draw.
      **The picture early** (2026-12-18): a working place's set view carries `preview` (the drawing as it is,
      then the composed picture while the judge runs), `redraw: {draw, of}` and `eta` (`timing.etaOf`, the
      measured stage medians) — «צור» shows «מוכן כמעט — בודקים את התמונה». The coins page always carries the
      code-drawn coin graphic (`graphics.js` `coins`); a dark cut logo on a dark text area goes back on its tile.
      `timingOf(job)` → stages plan / write / wait / draw / check / compose / final + each draw and why it
      was drawn again; it is `timing` on the job the admin reads (inspector «כמה זמן לקח») and ONE log line
      per finished picture, `creative: picture timing`. Measured 30 days: ~3 min median, one drawing ~1 min,
      and the time is redraws (51 of 96 jobs). Shoofi's design: the after-words check is told the SHOOFI
      wordmark is the design (all 5 of its redraws called it «an extra word»), and a story keeps its words
      out of the app's covered top 14% / bottom 20%.
    - **No town in any text** (owner, 2026-12-22): pushes, notes, story lines and captions never name the
      store's town or say it is new there; a new store is new ON SHOOFI («חנות חדשה בשופי»). The copy prompt
      no longer carries the town and `generate/copy.js` `townWords` rejects an idea that names it (a store's
      own name, a person's own words and a note that asks for the town are left alone).
    - **No town on the picture** (2026-12-10): the store's town stays in the facts (`facts.town`), but the brief forbids it in the words on a picture and
      `engine.withoutTown` cuts it (with «•» / «ב» / «في» before it) from the creator's words; a person's
      own words are left as typed.
    - **The design guidelines are the social brand direction** (`socialPostsDirection`,
      `services/social-posts/brand-direction.js`): a banner uses `photography` + `bannerLayout`,
      a story `photography` + `storyLayout`. Style only — the canvas, the bands the app covers,
      "the words EXACTLY as written" (banner) / "No text of any kind" (story), the palette, the
      logo rule and the exclusions stay in `composeRenderPrompt`. Never move one of those into a
      direction field. The admin edits them from the picture (web
      `components/admin/image-generation/`, the one revision bar every generated picture uses,
      social posts included) or the "הנחיות ויזואליות" screen.
    - **Nothing is published here.** The wizard opens the channel's own form prefilled
      (`?prefill=` gains `image: {jobId, id|idAr|idHe, url…}`; the form fetches the bytes
      through `GET …/images/:imageId` and attaches them as an upload), and the person saves it
      through the channel's own route — which still runs invariant 11's `resolveLink`.
    - **The same step lives inside every channel form** ("✨ צור עם AI" at the top of the
      banner, story, note and push forms — on create AND on edit, and on a form opened from a
      marketing item's "הוסף ערוץ", which skips the wizard; web `FormGenerate`). Its subject
      is the form's own "מה נפתח בלחיצה" link (`subjectFromLink`); a form with no link yet has
      the button disabled, and a sent push or the saved-draft prompt shows none. "מלא בטופס"
      REPLACES the form's text fields and picture; nothing is saved until the form is.
    - **Adding or editing a place of a קידום goes through the wizard's step too** (owner
      2026-11-07: "new and edit should look the same"). The item page's «+ <place>» opens
      `/admin/marketing/new?…&item=&channel=&add=1` (step bar: תמונה / טקסט → שמירה) and «ערוך»
      opens the same step with `&edit=<docId>`, started from what is SAVED (banner pictures, the
      story's picture or video and captions, a push/note's texts as «הטקסט השמור», the social
      post). A coupon subject without a code loads by id (`GET /api/admin/coupon/by-id/:id`,
      couponReaders). Popups and subject-less items keep their direct form links.
    - **`?prefill=` stays create-only** (`useCreatePrefill`); an edit form takes the step's result
      only through **`?stepContent=`** (`useEditStepContent`, web utils/marketing-prefill.ts):
      edit routes only, copy / image / video only — never the link, store, areas, dates or a
      push's campaign name — applied once after the saved record loads, only the fields present,
      and never to a push or post already sent. «בלי שינוי — לטופס העריכה» opens the form with
      nothing.
    - ⚠️ **The Hebrew voice is pending the owner's sign-off** (`voice.js HEBREW_VOICE`, a
      written spec; nothing was measured for Hebrew). The Arabic is the social `VOICE`.
    Pinned by shoofi-server `test/integration/marketing-generate.js` and `test/integration/marketing-creative.js`.

17. **Every in-app marketing item is a draft until someone approves it; the draft itself says
    when it goes out (פרסם עכשיו or תזמן), and approving only approves and then follows that;
    an item saved before drafts existed is published** (owner's decisions 2026-10-30, "draft
    then approve, like the coupons prompt" and "the publish-now / schedule is defined in the
    draft, approve only marks it approved"; shoofi-server
    `services/marketing/approval.js`, `feat/marketing-approval`). It covers home banners
    (`shoofi.ads`), stories and launch popups (`shoofi.stories`; a popup is a `shoofi-stories`
    story), the home note banner (`shoofi.notes`) and push campaigns
    (`shoofi["customer-campaigns"]`, handle `customerCampaigns`), and since 2026-10-31 a
    marketing item's social post (`shoofi.socialPublications`, `source: "marketing"`).
    - **One record per doc, written by the server only:** `approval: {status: draft|published,
      when: now|schedule, createdBy, createdAt, approvedBy, approvedAt, publishAt, revertedBy,
      revertedAt}`. The ids come from `req.auth.id` (invariant 7). The ads, stories and notes
      writers copy named fields only, and their edits never `$set` the record whole (an
      approval landing mid-edit would be undone): they move only the plan (`planSet`). The
      campaign create drops `approval`, and the PUT drops `approval`, `approval.*` and `status`
      (`withoutApprovalKeys`). Never let a create or update copy the record or the status from
      a request.
    - **The plan is the draft's.** Banner/story/popup/note forms send `publishWhen: now|schedule`
      and `publishAt` on add and update (`planFromBody`); none sent (an older admin build) =
      "now". A schedule must be future and within a year, checked **on save** (400). An edit
      applies a new plan to a draft, moves a scheduled item to its new time ("now" = live at
      once), and is ignored on a live item. **A push keeps its plan in its own `scheduling`**
      (immediate | scheduled + `scheduledDate`), mirrored to `approval.when`; a scheduled push
      needs a future time on create and on every edit before it is sent.
    - **Marketing items** (owner 2026-10-30, "a marketing item and its channels";
      `services/marketing/items.js`, `routes/marketing-items.js`). `shoofi.marketingItems`
      `{subject, link, title, plan, createdBy, …}` is one thing being marketed; each channel
      points at it with `marketingItemId` (no list on the item, no index).
      - The item's `plan` is the channels' default timing; `approval.ownPlan: true` = the
        channel overrides it. `PUT /api/admin/marketing/items/:id/plan` moves the following
        draft/scheduled channels (an armed push only to a future time). A plan from a
        following channel's form without `ownPlan` IS the item's timing.
      - A channel created without `marketingItemId` gets a one-channel item
        (`attachOnCreate`): approval is always per item. Joining after the item's time
        passed = "now".
      - `POST …/items/:id/approve` approves every draft channel; if any scheduled time has
        passed, nothing is approved (409 `PUBLISH_AT_PAST`). A channel added after the item
        went out waits for its own approval (state `partial`); on the item's timing a passed
        time then means now (`lateAsNowFor`), an override's is refused.
      - `/revert` = every published channel (a sent push stays). `DELETE` only with no
        channels left (`HAS_CHANNELS`). Audited `*_marketing_item*`.
      - **Creation sets** (shoofi-server `feat/creation-sets`, 2026-11-14;
        `services/marketing/creation-sets.js`, `routes/marketing-creation-sets.js`, the draft roles
        — + senior / editor, with the refusals of "Draft-only roles" below,
        audited `*_marketing_creation_set`): one «צור N יצירות» makes every place with ONE director
        plan and keeps the work in `shoofi.marketingCreationSets` (NO TTL). Its save creates ONE
        item (timing = the set's, asked once) and one DRAFT per ready place through the place's
        OWN writer with `marketingItemId` — `services/marketing/channel-writers.js`
        (`createBanner` / `createStory` / `createNote`, the same functions the ads / stories / notes
        add routes call), the campaign controller's `createCampaign`, social.js `createSocial` —
        so the states are exactly the forms'. Link = the subject; areas = the store's areas, else
        everyone. Saving again updates the same item and draft docs. An approved / live one keeps
        its timing, link and areas, but a NEW picture of a banner, story or popup reaches it (the
        picture fields + a banner's title/description only, every story slot rewritten, no new
        approval — what their own forms allow; the app is told `ads_updated` / `stories_updated`;
        the place answers `replaced: true`, `replaceLivePicture`). A sent push (`in_progress` /
        `completed`) is never changed or sent again and, when something was changed for it, answers
        `note_he` (`LIVE_LOCKED_HE`). An approved push **not sent yet takes the new words** (owner,
        2026-12-14: "the goal is never to re-push one that went out"; `updateArmedPush` →
        `updateCampaign(…, { refuseInProgress })`; its time, audience and approval stay; `updated: true`). **A post or story already on Facebook /
        Instagram that changed is REPLACED** (owner, 2026-12-14 — «מבצע השבוע» went up 3× as a post and
        2× as a story: «מחק» only hid it, each re-save posted a copy; `replaceSentSocial`): the old one is
        taken down on Meta (`publication-service takeDown`), its row archived with `replacedAt`, a new row
        is approved at once (`lateAsNow`) and sent now (`sendDueNow`) — on plain «שמור» too. A **post**
        goes up again only where the old one came down (never two of the same post); a **story** goes up
        everywhere (Meta documents no delete for a Facebook page story — it ends in 24h; the note says so).
        Changed = a new picture / story video, or a feed post's caption. An approved post not yet out is
        still locked.
        **Store opening — «פרסום פתיחת חנות»** (owner, 2026-12-22; `services/marketing/store-opening.js`,
        the admin's store page `StoreOpeningPromo.tsx`): ONE per store, a row in
        `shoofi.marketingStoreOpenings` (`_id` = appName). The click saves the store's `launchDate` and
        makes a `store_new` set of exactly `push` + `social_story` + `story` with `storeOpening: true`
        (an option of `createSet`, never read from a body). Its save (`openingRules`, whichever screen
        saves it): the in-app story ends 7 days after its start, the story goes to Instagram only, the
        push needs exactly ONE area, else 409 `push_area` (no area = everyone). A place that fails to
        save holds the others back as drafts (`place_failed`). A set's save also takes `places` (save
        only these); with `approve`, a draft of an unpicked place in the same item is 409 `other_drafts`.
        **A live campaign past its start** (support, 2026-12-13: every date edit and a new picture on a
        live campaign were refused `timing_past`): once any place of the set is not a draft
        (`setWentOut`), its passed scheduled start is KEPT (`keptStartOf` → `parseTiming(…, {
        keptStart })` in `PUT /sets/:id`; `saveSet` builds the plan from it, skips `itemPlanOf`'s
        ahead-check and never moves the item). Only a NEW start must be ahead; a draft's passed start
        is refused as before. **The set's end reaches a live place** (`moveLiveEnd`: banner `endDate`,
        story / popup `expiresAt`, note `endDate` + `isActive`; the app told; `endMoved: true` +
        `note_he`). Each save records `saved[place].end`; a live place moves only when the set's end
        changed since (a place saved before that: unless it has `endedAt`), so a re-save never brings
        back one stopped with הפסק להציג. An end in the past ends it now (`endedAt`); a later end
        shows a stopped one again. A live place's start, link and areas never move;
        `approve: true` is the item's own approve (`item-approve.js approveItemNow`, also
        behind `POST …/items/:id/approve`). Never fork a place's validation into the set.
        - **A redraw gets what a new picture would** (2026-11-18, `syncJobWithSet` before the revise and
          👎-fix redraws): the set's current `rules`, `occasionMarks`, «חופשי» prompt, and a missing logo
          reference (Shoofi's own for a Shoofi-wide קידום) + `logoUrl`. Before it, a redraw kept what the
          picture was made with — the generator invented a "Shoofi" logo with nothing to copy.
        - **«צור שוב את כולם» plans again** (2026-11-18): `PUT …/sets/:id` `{ retry, replan: true }` runs
          the director first with the set's CURRENT note, rules and occasion (`planFor`, which also learns
          the occasion), then the retried places. A plain `retry` keeps the plan. Before this, a note or a
          rule changed after «צור» never reached the picture. A redraw never throws a picture away: the
          place's current picture goes to `places[].history` (≤ 12; the view shows the ready ones) and
          `PUT {pick: {place, id}}` («השתמש בזו») swaps one back (404 `pick_bad`). The admin's «או רק:»
          makes one place again.
        - **Joining an item** (2026-11-15): `POST …/sets` with `itemId` attaches the set to a קידום
          made elsewhere (`attached: true`): the subject is the ITEM's (a different one is 400
          `item_subject`), the timing starts as the item's (`items.freshPlan`), and save adds the
          places to that item and **never moves its timing** (`!set.attached` guards
          `setItemPlan`). Every item view (`GET …/items`, `…/items/:id`) carries `setId` — the newest
          set with that `itemId` (`setsOfItems`, index `{itemId, updatedAt}`).
        - **A set for ONE date — the קידום page's «לוח»** (2026-12-04, owner: "a calendar per campaign … so
          I can create from it"): `POST …/sets` with `itemId` + `ownTiming: true` keeps the `timing` sent (the
          day + hour picked on the calendar, not the item's) and saves every place as that place's OWN timing
          (`approval.ownPlan`, a push's own `scheduling`; `ctx.ownPlan` → the writers' `plan` + body `ownPlan`),
          again on every later save of its drafts. The item's timing never moves. Such a set is never the item's
          `setId` (`setsOfItems` skips `ownTiming`), so «+ מקום» keeps the main set; every channel of an item view
          carries its OWN `setId` (`setsOfPlaces`: the set whose `saved` holds that doc) and «ערוך» opens that
          one. A set has one document per place, so each dated post is its own set — never add a second post to
          the main set. Web: `/admin/marketing/create?item=<id>&add=<place>&at=<ISO>` (`workspaceAddAtPath`,
          `create-url.ts at`) skips the "open the item's set" redirect and sends `ownTiming`; a place the
          workspace can't make (a story with no store) opens its form with `?item=&at=` (`ItemTimingField
          atFromSearch`: «תזמון נפרד» on, at that time). Nothing is approved by it — drafts, as always.
        - **«העבר» one place** (2026-12-04): `PUT /api/admin/marketing/items/:id/places/:channel/:docId/time
          {publishAt}` (`services/marketing/place-time.js movePlace`, `DRAFT_ROLES`, audited
          `move_marketing_item_place`) — that place's OWN time, through its channel's own plan logic
          (`planOnUpdate` with `ownPlan`; a push via the controller's `updateCampaign` + `scheduling`; an
          approved post's `scheduledAt` moves with it). Only a place not gone out (draft / scheduled): live,
          ended, a push sending / sent / failed, a post Meta took or that failed → 409 `NOT_MOVABLE`. The time:
          ahead (`PUBLISH_AT_PAST`), ≤ 1 year (`PUBLISH_AT_FAR`), a post ≤ 90 days (`PUBLISH_AT_SOCIAL_FAR`). A
          banner / story / popup / note moves as a whole (`windowShift`: start field pulled in when later, end
          moved by as much as the visible start — never earlier than now — each field in its stored format, a
          banner's `YYYY-MM-DD` stays a day). Atomic on the approval status (a post: its status) → 409
          `PLACE_CHANGED`. Not the channel forms' PUTs: those rewrite the whole form (the ads update 400s without
          every text field; the notes update would blank its titles).
        - **A file from «יצירות»** (2026-11-15): `media: { place: mediaId }` — a chosen banner /
          story / popup / social place takes an archive picture instead of a job (banner ← banner
          file; story / popup ← story; post ← post or story; a banner's / story's language pair
          comes as one). No picture job, no budget. Words = the source job's while it is kept, else
          written for the place (`copies[place]`); a banner waits for them. Saving goes through the
          same writers and counts each file as used. «יצירות» rows also keep `review { score,
          verdict, vote }` (media-archive `withReviews`), copied from the job while it is kept.
        - **A general קידום — the occasion** (2026-11-18, owner: "Black Friday, November sales, a
          GTA 6 release — search the internet and learn about the promotion if it's not a store or
          a meal"): a set whose subject is NOT a store / store_new / product, with a note, searches
          the note on Brave first (`creative/occasion.js learnOccasion`, the finder's `braveSearch`
          — same key, same monthly count) and gives the director the top titles + descriptions as
          THE OCCASION section — context, never facts for the words. Kept on the set (`occasion`,
          public: query + titles + urls + error). Never blocks: no key / no answer → planned from
          the note. With NO dishes the set prompt says the occasion is the idea (knowledge.md "An
          offer for all stores": no food, or takeaway in Shoofi's own packaging with the logo only from
          the reference image — see "Shoofi's own logo" above; no other brand / logo / character / face). The words may name the occasion's Latin words and plain numbers the person typed
          (`facts.allowOccasion`, applied at create / update and on later edits via
          `factsForJob`); prices, percents and dates stay the subject's facts only. The Latin words of the
          occasion's search result titles are allowed too (`allowOccasionNames`: "GTA VI" when the note said
          "gta 6") — never their numbers. By default the
          occasion's OWN marks (logo / title art, characters, signature look) are wanted in the picture
          (job `occasionMarks`; the picture check and the reviewer allow them, no other brand's); the
          set's `brandSafe: true` («זהירות משפטית») turns them off — owner's call, 2026-11-18.
        - **«ערוך כללים»** (2026-11-18, `creative/rules.js`): `rules: { off, free, modelWords }` on a set —
          12 switchable rules (faces, hands, text, brands, realDish, tooPerfect, photoReal, scale,
          duplicates, alcoholPork, calmArea, safeZones) told to every AI step and dropped from the fixed
          prompt lines / picture-check rejects; `free` = the note is the prompt as written (no director,
          no reviewer; note required); `modelWords` = the model draws each language into the scene,
          read back (`readWords`) and checked against the words asked for (`afterModelWords`, one
          redraw, then `words_drawn_wrong`). **The words guard is never a switch.**
          Since 2026-12-04 `faces` is «פרצופים טבעיים»: people are allowed by default and the rule
          checks a face looks natural (it was «בלי פרצופים», no faces at all). The house rules
          (`creative/knowledge.md` «What wins with our customers») follow a study of local Instagram
          posts: no «one hero dish, close» rule; food in its real place and in use.
          Every hand has its arm (from the camera side or a visible body). Since 2026-12-05 the
          director picks a **scene** (`creative/scenes.js`: real_place, kitchen, served, sharing,
          takeaway, store_page) from those code opens: never one of the store's last two
          (`plan.scene`), no `sharing` for the pizza field, and the scene bounds `shot.hands` in code.
          `store_page` = the look of the store's own Instagram page (needs its scan); the person's
          `useInstagram` switch forces it. The store's words/logo layout is NOT copied yet.
          A banner never has a hand (code). A layout (`layouts.js`) gives only WHERE things sit, never the
          place — `real_life`, `story_window`, `social_life` named a window/café table and caused "table by a window".
          A store whose profile `kind` is grocery/flowers/gifts/toys/other gets "product photography" in the
          image prompt (`engine.PRODUCT_KINDS`), not "food photography"; the picture follows the dish photo's
          angle (`SAME_ANGLE` + the brief: the model keeps the photo's angle, so a top-down photo means a
          top-down picture), and the reviewer redraws a pasted-in subject. The independent
          read (`review.SUBJECT_READS`) accepts `food` OR `goods` for product/store/deal (and also `delivery` for one
          store's delivery offer, `store_delivery`) — with `food` only, a
          serum or a can was forced to redraw after a pass.
          A store's delivery bag is Shoofi's (owner 2026-12-05, every place): Shoofi's logo joins a store's
          references with role `bag` (`own-brand.bagReference`, never `logo`), dropped when the brief's scene
          has no bag; the bag is drawn per the brand guide (lime, dark-green logo, rounded-diamond pattern band).
        - **«אעלה בעצמי» — the person's own picture** (2026-11-18): `POST
          /api/admin/marketing/media/upload` (multipart `file` + `place` banner|story|popup|social +
          `lang` + the subject; `services/marketing/media-upload.js`, marketing roles) puts a JPEG /
          PNG / WebP (≤ 15MB) on the CDN under `marketing-uploads/<channel>/` and adds a «יצירות» row
          `source.type: "upload"`. The answer says the place's size (`SIZES`: banner 1920×1080, story
          / popup 1080×1920, post 1080×1080 — the creator's own) and `fit: fits|crop`, `small`; a
          shape is warned about, never refused. A set takes it as `media: { place: { ar?, he?, all? }
          }` on POST or PUT (`uploadPick`): the place is `uploaded: true`, nothing drawn, reviewed or
          budgeted, and **a set with nothing to draw makes no director call**. Words without writing
          any (`uploadCopy`): a banner's title + description = the subject's name (the app draws no
          words over a banner that has both); a story / popup has no caption; a post's caption IS
          written (a post must have one). An uploaded story is never auto-made a video. `PUT retry`
          on an uploaded place draws it again. In the admin: «התמונות» in the brief
          (`create/PlaceUploads.tsx`), «היוצר יצור / אעלה בעצמי» per picture place.
        - **«עריכה» opens the workspace** (2026-11-15): `POST …/sets/for-job/:jobId` (`openForJob`)
          → `{ setId, place }`. A job a set made → that set (`job.creationSet`); any other v2
          picture → a NEW set around it (one place = the existing job, `plan: null`, `fromJob`, no
          drawing, no director call) and the job is stamped `creationSet` (a conditional write — a
          second click opens the same set). 404 `job_gone` past the 30-day TTL, 400 `job_old_engine`.
          The admin's «ערוך» outside a form goes there; inside a form it keeps the window.
        - **The story as a video, chosen up front** (2026-11-15): `storyVideo: { motion: free|ai,
          music }` on `POST …/sets` / `PUT`. Once the story picture is READY, the server starts the video
          itself (`startStoryVideo` → `creative/video.createVideo`, the same call as «הפוך לסרטון»).
          - **Triggers:** the job-ready hook `afterJobSettled` (queue.js `finishCompose` and review.js
            `afterCompose`), with the set poll as a fallback.
          - **Both stories** (2026-12-05, server feat/social-story-video-ask): the one `storyVideo` choice
            covers the in-app `story` AND the Instagram / Facebook `social_story`; the guided chat asks
            «הסטורי: תמונה או סרטון?» (picture / video / video with AI motion) beside the post's question.
            Each story has its own run: `storyVideoRun`, `socialStoryVideoRun`; an uploaded story is
            `skipped` (code `uploaded`) while the other still makes its video.
          - **Once per picture:** the run is claimed on the set (`storyVideoRun`). The person's choice is the
            yes to AI motion's credits; a voice-over and Shadi are never started this way.
          - **Run states:** a picture the reviewer rejected is `skipped`; a refusal is `failed` with its code.
          - **Resets:** a new story job resets the run. A new choice clears a failed / skipped run; a started
            one is 409 `story_video_started`.
          - **Saving puts the ready video in the story** (owner, 2026-12-12; `readyStoryVideo` in
            `saveSet`): the in-app story gets each language's video (`mediaAR` / `mediaHE`, `video/mp4`,
            the picture as thumbnail, `durationMs` = the video's length); the Instagram / Facebook story is
            posted as the Arabic video (`format: "story"`). Not ready / failed / skipped → the picture, and
            the place's `note_he` says why; saving again once ready swaps it. The popup keeps the picture.
            Before this the video was never used by saving (the social story's could not be used at all).
    - **Create = draft**, whoever creates it. A new push is `status: "draft"` even if the form
      said send-now, so nothing is sent on create any more. Editing a published item saves
      directly (as a coupon does after approval). A push `in_progress`/`completed` can't be
      edited (409), and an armed one keeps a future send time (400).
    - **Approve** = `POST /api/admin/marketing/drafts/:channel/:id/approve` with **no body** (any
      timing sent is ignored). "now" publishes at the click, "schedule" at the draft's time; **a
      scheduled time that has passed is refused** (409 `PUBLISH_AT_PAST`, `publishTimeOf`) until
      the draft gets a new one, so nothing goes out late. The write is atomic on
      `approval.status: "draft"` AND the plan the approver read, so a double click publishes or
      sends once and an edit in between is a 409.
      - Banner/story/popup/note: `publishAt` = the click or the draft's instant. **The schedule lives
        on the record**, so every customer read adds the same `visibleQuery(now)`: no record, or
        published with `publishAt` null or ≤ now. Each channel's own `startDate` / `publishedAt`
        and end dates keep their old meaning. A note's reads ignore its dates, so a scheduled
        note is held back by this clause alone.
      - Push: an immediate draft is claimed and sent in the background (`startCampaign`,
        invariants 12–13 unchanged): the approve answers `sending: {started, startedAt}`, not
        the send's counts. A scheduled one runs the existing `scheduleCampaign` and cron for its
        `scheduledDate`, and goes back to draft if arming fails.
    - **Back to draft** = `POST …/:channel/:id/revert`. Customers stop seeing it on their next
      read, the draft keeps its plan, and a grandfathered item can be reverted too. A push reverts only while nothing was
      sent (not `in_progress`/`completed` and `execution.startedAt` unset). That check is in the
      atomic filter, and the push is disarmed to `status: "draft"` in the same write.
    - **End and remove** (owner, 2026-11-03: "remove them, or end them — but keep the history
      for tracking performance"). **Nothing marketed is hard-deleted any more.**
      - **End** = `POST …/:channel/:id/end` (banner, story, popup, note — `approval.end`).
        Customers stop seeing it now through the channel's OWN field: banner `endDate` = now ISO
        (the app compares strings), story/popup `expiresAt` = now, note `isActive: false`; plus
        `endedAt`/`endedBy`. It stays listed as ended with its results (an ended note shows as
        `ended_recently` for 7 days). A draft is 409 `NOT_PUBLISHED`, one already over 409
        `ALREADY_ENDED`, a push or social post 400 `NOT_ENDABLE`.
      - **Stories are never deleted by the database** (shoofi-server fix/stories-no-ttl-delete,
        2026-12-11). Until then `routes/stories.js` `ensureIndexes` built a TTL index on
        `stories.expiresAt` (`expiresAt_1`, `expireAfterSeconds: 86400`, present in prod), so
        Mongo hard-deleted every story — ended with הפסק להציג or given a real end date — a day
        after `expiresAt`, results and all. Only the "never" default (+50 years) kept 150 of 152
        prod stories alive. `ensureIndexes` now drops that TTL where it exists
        (`dropStoriesTtlIndex`) and never builds it. Until that deploy, do NOT set a real
        `expiresAt` on a story you need to keep.
      - **Remove** = `POST …/:channel/:id/archive` AND every channel's `DELETE` route (ads,
        stories, notes, customer-campaigns, marketing/social): `archivedAt`/`archivedBy`, images
        kept. `visibleQuery` (every customer read), the admin lists, the active list, the drafts
        queue, HQ's inbox and a marketing item's channels (`PIECE_FILTER`) skip it; performance,
        campaign impact and templates still read it, so results keep their names. Any action on
        it is 404 (`loadItem`, `loadItemDoc`). An emptied marketing item is archived too.
      - **Push:** not while sending (409 `CAMPAIGN_SENDING`; a send running in this process always
        counts), but one **stuck "sending"** can go — `in_progress` with no start and no progress
        for an hour (`stuck-sending.js`; a restart before sends ran in the background left 11 in
        prod, May–Aug 2026, 0 recipients). An armed push is disarmed (`status: "draft"`) in the same
        write; the claim and the cron add `archivedAt: null`.
      - **Social:** unsent = withdrawn (`cancelled`, leaves its item); once it went to Meta it is
        **deleted on Facebook / Instagram** (owner, 2026-12-14; `takeDown` → meta-publisher
        `deleteFacebook` / `deleteInstagram`, `DELETE /{id}` — Instagram on `META_DELETE_GRAPH_VERSION`,
        default v27.0; the page token has `pages_manage_posts` + `instagram_manage_contents`), then
        archived. A target Meta refuses keeps `targets.<t>.removeError`; the answer is
        `{ archived, removed, kept, stillOnPage }` and the admin warns what stayed (`stillOnPageText`).
        Refused while sending (409 `PUBLISHING`).
      - Admin: the hub's «באוויר עכשיו» and «קידומים» rows (`hub/ItemRow.tsx` `StopRowAction`, 2026-12-13) have
        **הפסק להציג** beside «ערוך» while a banner / story / popup / note of the קידום still shows: one confirm ends
        each of them (`endMarketingItemApi`), never a push or a post. One `EndRemoveActions` control (**הפסק להציג** / מחק — "סיים" until 2026-11-07) on every
        channel form (`MarketingFormStatus`) and the קידום page; the confirm says the results stay. The קידום card
        says "מחק את כל הקידום" and keeps a visible legend of הפסק להציג / החזר לטיוטה / מחק. The server's item view
        keeps `state` from the approval record, so the card reads a place as ended from its own end field
        (`placeEnded` in `utils/marketing-approval.ts`: story `expiresAt`, banner `endDate`, note `isActive`) and an
        ended DRAFT warns that approving it shows nothing.
      - **A sent push or a published post never keeps a קידום «באוויר»** (owner, 2026-12-04). The
        server's channel `state` stays "live" for them (`stateOf` means "out, not a draft" and
        items.js relies on that; do not change it), and only banner / story / popup / note have an
        end date, so the hub reads a push's / post's own status (`channelDone` / `channelWaiting` in
        delivery-web `hub/item-model.ts`): `pushStatus` `completed` / `failed` and social `published` /
        `failed` = over; push `in_progress` and social `publishing` = live; push `scheduled` and social
        `approved` / `scheduled` = scheduled even after the approval time passed. `channelLive` adds
        both, so the row chip (`itemTone`), the status filter and its counts (`matchesStatus`,
        `statusCounts`), «היום»'s live list, «עד» (`liveUntil`), the calendar's place tone and
        «יצירות»'s «באוויר» all agree. A קידום is «באוויר» only while a banner / story / popup / note
        shows, a push sends or a post publishes; approved with nothing showing or waiting =
        «הסתיים» (a push-only one after its send too). The server's «פעיל עכשיו» (`active.js`)
        already used this rule. Before it, prod items with an ended banner + a sent push read
        «באוויר» forever. No `pushStatus` (an older server) = the old reading. A push stuck
        "sending" still reads live (the item view has no `execution`; «פעיל עכשיו» flags it).
    - **Grandfathering:** a doc with no `approval` (or `approval: null`) is published. In prod on
      2026-10-30, none of the 78 ads, 148 stories, 6 notes or 227 campaigns had the field. So the
      5 live banners, 86 live stories and 4 live popups stayed live, and no legacy campaign could
      still be claimed (216 completed, 11 in_progress).
    - **Customer reads filter with `visibleQuery()` and strip the record** (`publicItem`), so a
      published or grandfathered item keeps exactly its old shape. The reads and their callers:
      - `GET /ads/valid`: shoofi-app explore, shoofi-partner legacy explore;
      - `GET /ads/list`: shoofi-shoofir legacy explore. The admin list passes
        `includePending=true`; `activeOnly=false` is unfiltered;
      - `GET /api/stories/valid` and `/announcements`: shoofi-app;
      - `GET /api/notes/valid`: shoofi-app home and note-banner;
      - `GET /api/notes/latest`: no app caller on main.

      Admin reads return the record.
    - **Push send paths need `publishedQuery()`.** `claimCampaign` and `scheduleCampaign` carry
      it in their atomic filter and throw `CAMPAIGN_IS_DRAFT` (409 on `/:id/execute` and
      `/:id/schedule`). The cron's `dueFilter` carries it too, and it skips a draft claim without
      marking it failed.
    - **Roles (owner, 2026-12-18):** `APPROVE_ROLES = MARKETING_APPROVE_ROLES = ["master","admin","manager"]`
      approve, revert, end, remove, change what is approved or live, and pay. `DRAFT_ROLES =
      MARKETING_DRAFT_ROLES` adds `senior` and `editor`, who make and save drafts only. Both lists
      live in shoofi-server `utils/marketing-roles.js` (`routes/marketing-approval.js` re-exports
      them); every check is `hasAdminRole`, so master passes both. There's no reject.
      `GET /api/admin/marketing/drafts` (draft roles) lists every draft in one row shape, its
      `plan` included (`services/marketing/approval-queue.js`). Audited as
      `approve_marketing_draft` and `revert_marketing_to_draft`.
    - **Draft-only roles (senior / editor).** Open to them: the creation sets, generate, «יצירות»
      (media), the template list, the קידומים reads (drafts, items, active, suggestions), creating an
      item, the social channel's draft (GET / POST / PUT), the week's plan (read, «הצע שוב», ask,
      add / change / choose / skip / restore a slot, draw), creative reads (a store's style profile,
      «מה היוצר יודע», a video's options / status / files), a video with no paid option, a reel's
      stills (`POST …/creative/reels`, `…/shots/:n/redo`), the reel requests' reads / caption /
      used. **Refused inside those routes** (403 `{code, message_he, message_ar}`,
      `approverOnlyBody`): a set save with `approve: true` (`approver_only`); any set save once its
      קידום has a place that left draft (`draft-guard.js itemIsAllDraft` — a save moves that
      קידום's timing, swaps a live picture, re-posts a sent post); `storyVideo.motion: "ai"` or a
      redraw of a set an approver asked as an AI video (`paid_needs_approver`; only timing / note /
      copy / storyVideo / pick / media / brandSafe never draw); `POST …/creative/videos` with
      `video.estimate(options).max > 0`; `PUT …/items/:id/plan` unless every place is a draft;
      `PUT …/places/…/time` unless that place is (`placeIsDraft`); `PUT …/social/:id` unless the
      post is a draft; `PATCH …/social-plan/slots/:id` on an approved slot (`patchSlot`
      `draftsOnly`). **Approvers only** (gate `approverTier`, `utils/marketing-roles.js`: a senior / editor
      gets the same 403 `approver_only` body with Hebrew / Arabic, other roles a plain 403; the
      creator's daily limits `limitsTier` stay a plain 403): every approve / revert / end / archive / delete, the plan's
      slot approve and «אשר הכול», a reel's paid clips (`…/creative/reels/:id/approve`), ordering a
      reel (`POST /api/admin/marketing/reels`, `…/remake`), the templates' decisions and uploads,
      the creator's settings (profile PUT, layouts, design, limits, lessons, trust, labels, preview,
      recent, reset-learning), social watch, store social connections, ad packages and the channel
      forms. Unchanged: `social-media-ideas`, `social-posts`, `social-publications` (outside the
      hub). The admin (shoofi-delivery-web `utils/marketing-approval.ts canApproveMarketing`,
      `useCanApproveMarketing`, `components/admin/ApproverOnlyNote.tsx`) hides or disables each
      approver control with the reason in Hebrew and Arabic; «צור» offers them every place the subject
      fits (`create/CreateWorkspace.tsx allowedPlaces` → `channelsOfSubject`, not the single-channel
      screens' admin / manager roles, which left them «אין לך הרשאה לאף מקום פרסום» until 2026-12-19); and the hub hides «מה מפרסמים»,
      «היוצר», «תבניות» and «חבילות» from them. Pinned by shoofi-server
      `test/integration/marketing-draft-roles.js` and web
      `src/views/admin/marketing/__tests__/draft-roles.test.tsx`; detail in shoofi-server
      `docs/marketing-drafts.md` "Draft-only roles".
    - **Social channel** (owner 2026-10-31, "post on our social media pages also from here";
      shoofi-server `services/marketing/social.js`, `routes/marketing-social.js`,
      `feat/marketing-social`). A marketing item's Facebook / Instagram post is a
      `shoofi.socialPublications` row with `source: "marketing"`, `status: "draft"`,
      `marketingItemId`, `link` and the same `approval` record.
      - **A draft never reaches Meta:** the scheduling screen's list hides `draft`, `claimNow`
        refuses it, the publish cron only takes `scheduled`. Approving (the item, or
        `drafts/social/:id/approve`) moves it to `scheduled` at the publish time in the same
        atomic write (filter `status: "draft"`); "now" is also claimed and sent at once
        (`sendDueNow`, exclusive claim).
      - **A target not connected on the server refuses the WHOLE item** (409
        `SOCIAL_NOT_CONNECTED`, checked with `PUBLISH_AT_PAST` before anything is approved).
      - Once approved, **its state comes from its own status** (`stateOf` → `socialStateOf`):
        `approved`/future `scheduled` = scheduled, anything sent or failed = live. The item's
        timing moves its `scheduledAt` while it waits (`withSocialClock`). Back to draft, edit
        and delete only while nothing went out (`SOCIAL_UNSENT`); delete = `cancelled`, which
        leaves the item (`PIECE_FILTER`).
      - `mediaUrl` must be a file uploaded through `POST /api/admin/social-publications/media`
        (`manualMediaProblem`). The caption is Arabic (social-marketing CORE §1d). Pinned by
        shoofi-server `test/integration/marketing-social.js`.
      - **A send that fails** (owner 2026-12-04, after 12-03: Instagram answered "It takes too long
        to download the media" on a קידום's post, nothing retried, nobody told). Each failed target
        is `transient` or not (`classifyFailure`, `services/social-posts/meta-publisher.js`, from
        Meta's error tables + `is_transient`; unknown = not). A transient one keeps the row
        **`status: "failed"` with `nextRetryAt`** and the cron's `publishDue` takes it again at
        2, 5, 15 min (`AUTO_RETRY_DELAYS_MS`, `autoRetries`, history `auto-retry` `by: null`),
        sending only the transient targets. **Never automatic:** a target that went out, an
        interrupted row (`interrupted: true`), an archived row. A pending retry is deliberately
        NOT `scheduled` — `withSocialClock` moves a scheduled post's time with its item, and
        unschedule would drop it — so read `nextRetryAt` to tell "retrying" from "failed".
        No pending retry (or one >10 min overdue = no scheduler) = **final**: an urgent HQ item
        per publication + target, `social:pub-<id>-<target>`, «הפרסום נכשל באינסטגרם: <the
        קידום>», pushed once, resolved when it goes out (`services/hq/inbox-sources.js` `social`);
        the hub's `social_failed` warning waits the same way. Alert audience = the HQ push only
        (whether the קידום's creator is also told is an open owner question). Admin: the קידום row
        and page show «נכשל באינסטגרם / בפייסבוק» + «נסה שוב» (= `publish-now`; delivery-web
        `hub/SocialFailure.tsx`). Pinned by shoofi-server `test/integration/social-publish-retry.js`.
      - **The media Meta fetches**: GET by us first (`warmMedia`, best effort). An Instagram FEED
        image (`format: "post"`) outside 4:5 … 1.91:1 is **padded, never cropped**, to the
        nearest end in its own edge colour, JPEG q92, ≤ 1440 wide — once, `instagramImageUrl`
        (reused by retries; cleared when a marketing post's media changes). Facebook, stories and
        videos keep the original. The workspace's Instagram phone shows the padded picture
        (`igFeedFit`) with a note offering «צייר תמונה חדשה במקום».
    - **Not covered (owner to decide):** coupon-to-phones sends and raw
      `POST /api/notifications/send*`.

    Admin web: `src/utils/marketing-approval.ts` holds the same grandfathering and states. There
    is the approval queue — מרכז שיווק's "קידומים" tab (was "ממתין לאישור"; `/admin/marketing?tab=promos&status=pending`
    since the five-tab hub, delivery-web#404 — the old `?tab=approve[&show=all]` URL still forwards there via
    `legacyForward` in `hub/hub-url.ts`; pills ממתינים לאישור / כולם;
    `/admin/marketing/drafts` forwards there too), a פרסם עכשיו / תזמן choice in every
    channel's form, an approve confirmation that says what will happen, and chips plus אשר /
    החזר לטיוטה / מחק on every list and form. The «קידומים» list has a box on each row (2026-12-10,
    `hub/PromosTab.tsx`): «בחר הכל» picks the rows shown, «מחק (N)» asks once and removes each picked
    קידום with `removeWholeItemApi` (each place on its own route, then the קידום) — archived like the
    קידום page's «מחק», results kept; a failure is counted, the rest go on. Pinned by shoofi-server
    `test/integration/marketing-approval.js`: grandfathered shape, drafts hidden, publish now,
    a draft-scheduled item hidden-then-shown on every channel, a passed time refused, the plan
    checked atomically, push immediate/scheduled/revert, the body can't set the state, the
    8-role matrix and audit.

18. **Marketing templates are learned from PUBLISHED items, carry no facts, and are offered only
    after the owner approves them** (2026-10-31, shoofi-server `services/marketing/templates.js`,
    `docs/marketing-templates.md`). A daily cron (`utils/crons/marketing-templates-cron.js`,
    04:40 Israel, Redis lock) learns 3–4 reusable designs per channel. Banner and story get an
    AI design recipe; note and push get a wording pattern. The admin wizard offers them,
    optionally, on create.
    - **Sources = published only:** no `approval` or `approval.status: "published"` (inv 17); a
      push must be completed / in progress / scheduled. Last 60 days, ranked by tap-through from
      `marketingDailyStats` (≥ 50 impressions), else by recency. Never learn from a draft.
    - **The job only writes `suggested`.** `approved` comes from the owner via
      `POST /api/admin/marketing/templates/:id/approve` (master / admin / manager). Limits: ≤ 4
      approved per channel (409 `full`), ≤ 2 suggested. A match refreshes `examples` but never
      rewrites an approved template's `style`. Rejected templates are listed to the model as
      "never suggest again".
    - **No facts in a template:** `hasFacts` drops a `style` with a digit, `%`, `₪`, "NIS" or
      "shekel". A banner's example picture is never sent as a generator reference (an old
      headline is printed on it); a story's is, as `style`.
    - **Generation takes a template by id only.** `POST /api/admin/marketing/generate`
      `templateId` → `templateForGeneration`: approved + same channel, else 400 `template`. The
      style comes from the DB, never the request. The words still pass inv 16's guard. An image
      job snapshots `{id, name, style}`.
    - One Claude call per channel per day (pictures attached → API backend), feature
      `marketing templates`, which counts against the marketing daily budget. The run checks the
      budget before each channel.
    - **Pictures are read by their bytes** (`sniffImage`): the CDN serves uploads as
      `application/octet-stream`, so trusting the header dropped every banner and story picture
      (`too_few_images`) until 2026-11-06. They go to the model as ≤ 1024 px JPEGs.
    - **The owner can also give one picture** (2026-11-06,
      `POST /api/admin/marketing/templates/from-picture`, `learnFromPicture`): a design they like
      from anywhere → one Claude call → the same no-facts `style` → **`suggested`**, with
      `source {kind: "upload", by, note}` and the picture kept on the CDN as its example. Still
      only the owner's approve makes it offered; ≤ 6 suggested in all before another upload.
    - **Video templates** (`channel: "reel"`, 2026-11-06): a promo-reel **style** (`reelStyle`
      closeup / rush / number / table / inapp / shadi, `fits` store / dish / deal / coupon) with the
      example video the owner uploaded (`POST /api/admin/marketing/templates/video`, MP4 ≤ 60 MB →
      `suggested`, no model call). ≤ 8 approved / 8 suggested. The daily job never learns reels
      (`CHANNELS` excludes them; `LISTED_CHANNELS` lists them). The promo-reel skill uses only
      approved styles, rotated.
    Pinned by shoofi-server `test/integration/marketing-templates.js` and
    `marketing-routes-auth.js`.

19. **The confirmed delivery address is the saved address the LAST delivery order went to,
    stored on the ACCOUNT** (2026-11-07, shoofi-server `services/customer/confirmed-address.js`,
    `docs/confirmed-delivery-address.md`). `customers.confirmedAddressId` is the `String()` of an
    `addresses[]._id` (ObjectId on disk, string in an order body — always compared as strings).
    The customer app stops auto-opening the address picker while it is selected. That picker,
    opened on every delivery tap, is where the duplicate addresses came from.
    - **Set** by `rememberConfirmedAddress` from `/api/order/create` (right AFTER the customer
      `findOneAndUpdate` — that one `$set`s the whole doc from a snapshot read before the
      order, so an earlier write is clobbered) and from twin `/place` + `/digital-place-pending`.
      Only for a DELIVERY order whose `order.address._id` names a saved row that is a REAL
      address (`isRealAddress`: a street, a usable location, not a current-location pin). It
      reads the saved addresses and judges the SAVED row, not the order body; the "is it still
      saved" test is also IN the update filter (`"addresses._id": {$in: [ObjectId, string]}`).
      **Fire-and-forget: never awaited, never throws** — it must never fail or slow an order.
      Pickup, a town-only fallback (no `_id`), a current-location address, a foreign id, or a
      saved row that is not real (a pin, a street-less row) leave the previous value alone.
      **Before 2026-11-10 the update filter alone decided**, so a current-location order
      (`_id: "current-location"`) confirmed a leftover saved row of that same id when the
      customer had one; `rememberConfirmedAddress` now returns `current-location` /
      `not-a-real-address` for those.
    - **Unset** only by `deleteAddress` when the deleted id equals it (`forgetConfirmedAddress`).
      An edit keeps the `_id`, so it keeps the value.
    - **Read** by `GET /api/customer/details` as `data.confirmedAddressId` (string or `null`;
      `null` too when the id no longer names a saved REAL address — `resolveConfirmedAddressId`)
      — **customer app only**; partner and driver replies never carry the key.
    - **Guard, OFF by default:** `shoofi.store{id:1}.requireSavedDeliveryAddress === true` (a
      literal `true`; not in `SHOOFI_CONFIG_PUBLIC_FIELDS`, no admin UI) makes `/api/order/create`
      and twin `/place` answer **400 `code: "DELIVERY_ADDRESS_REQUIRED"`** for a DELIVERY order
      whose address is not saved, or is a current-location pin (the order's own `_id` /
      `isCurrentLocation`, or the saved row it names — a leftover saved
      `_id: "current-location"` row does not let the GPS card through; reason
      `current-location`) — before the lock, the group and any charge. **APPLEPAY and HYP
      (hosted page) on `/create`, and twin `/digital-place-pending`, are exempt**: their money has
      moved (or is moving) before the route runs, so a 400 there is a charge with no order. Never
      extend the guard to them. A lookup error fails open. Old bundles still send town-only
      addresses — the owner turns it on after the app update spreads.
    - **Only a real address is ever saved by order creation.** The "first address" push in
      `/api/order/create` (a customer with an empty `addresses[]`) goes through
      `addressToSaveFromOrder` (`services/customer/address-validity.js`): street + usable
      location + not GPS-only, else nothing is pushed; the row always gets an ObjectId `_id`
      (the order's own when valid). It used to push `order.address` as-is, leaving 185 prod
      customers with an `_id`-less town-only "saved address" (117 with nothing else). The
      non-address signature is an **empty street** — never a "منطقة"/"אזור" prefix on the
      street: "אזור תעשיה …" is a real street on 71 named, saved addresses. Two street texts
      are NOT the signature either way: the app form's unnamed-road placeholder
      (`t("street-has-no-name")`, «شارع بدون اسم» / «רחוב ללא שם») IS a street — the customer
      saved that pin on purpose — while support's old invented 'מיקום נוכחי'
      (`SUPPORT_PLACEHOLDER_STREET`) is NOT (2026-11-10).
    - **A current-location pin is never a saved address** (2026-11-10, shoofi-server
      `fix/current-location-addresses`, test `test/integration/current-location-addresses.js`).
      Server: the guard and the confirm above; `addressToSaveFromOrder` never saves one; add /
      update answer 400 to `isCurrentLocation: true`; `PATCH …/addresses/:addressId/default`
      validates the id (400 malformed, 404 unknown, 400 a current-location row) BEFORE it
      clears the other defaults — it used to clear them all, then throw on
      `ObjectId("current-location")`, leaving none (`PUT` likewise checks the id first).
      App (shoofi-app `fix/current-location-flow`): the current-location selection is
      **session-only for everyone** — guests too, a pin an older build stored is discarded on
      launch — the picker never lists a saved `_id: "current-location"` row, and the card is
      **hidden in the checkout delivery picker** (`components/address/index.tsx` passes
      `hideCurrentLocation` for delivery; already so before that PR). The sheet offers
      "save as an address", which opens the normal add-address form on the pin.
    - **Support's «update to current location»** (`POST /:customerId/update-address-to-current-location`,
      the row choice in `pickSupportFixTarget`, `services/customer/support-location-fix.js`):
      the order and the booking get the verified pin and `updatedBySupport: true`, and are
      **no longer** marked `isCurrentLocation: true` (that flag means only "the customer picked
      the card"). "Update the customer too" moves a saved row only when the order went to a
      real one (its `_id`, or — for an order with no id at all — a saved row at the exact
      coordinates); a current-location order never moves one. Otherwise **it saves nothing**
      (`customerAddressSkipped: "no-saved-address"`). It used to push a row named
      'מיקום נוכחי (עודכן ע"י תמיכה)' with the invented street 'מיקום נוכחי', the order's area
      text as city and `isDefault: true` without clearing the other defaults — a pin the customer
      never chose that `isRealAddress` counted as real. Saving the pin in the app form's
      no-name shape was rejected for the same reason: it would be confirmable without the
      customer choosing it. Moving a real saved row's pin (the admin box is ticked by default)
      is unchanged.
    - **Scripts** (dry-run default, `--apply`, JSON backup + compare-and-set, ids and counts
      only in the output), run in this order:
      `clean-invalid-customer-addresses.js` (removes no-street rows without an `_id` or with an
      area city; since 2026-11-10 also every saved current-location pin and every row with
      support's 'מיקום נוכחי' street; gives an `_id` to any remaining row without one; when a
      removed row was the default and none is left, the kept confirmed row, else the newest
      real row, becomes the default; unsets `confirmedAddressId` naming a removed row; keeps a
      street-less GPS pin the customer named), then
      `backfill-confirmed-address.js` (latest DELIVERY order per customer whose address is still
      saved AND real — `isRealAddress`, a street + usable location; a street-less saved GPS pin is
      NEVER confirmed, or the app would never ask for a proper address: reported
      `onlyStreetlessMatch`, left unset) and `dedupe-customer-addresses.js` (same place = ≤ 30 m
      complete-linkage AND same normalized street + number; keeper confirmed > default > named >
      most-used > newest; a group with two different non-empty names OR two different non-empty
      city texts skips the WHOLE customer — customers type directions into `city` («دار علي …»),
      so a merge must never drop one; an empty kept `city` is filled like the other fields).
      **Applied to prod 2026-11-10, ~15:15–15:30 UTC** (owner's OK), `raced: 0` on all three:
      cleanup 185 customers / 185 rows; backfill 11,582 set (150 already set, 5 street-less-only
      left unset); dedupe 1,323 customers / 2,411 rows (550 name-conflict + 81 city-conflict
      customers skipped). Afterwards no saved row lacks an `_id`; 11,734 customers have a
      `confirmedAddressId` (read-only count that evening). That first cleanup kept 10
      `_id`-bearing street-less rows: **7 were saved current-location pins** (all
      `_id: "current-location"`, named "Current location", one on 28 orders) and 3 are pins
      the customer named. The 2026-11-10 rules (shoofi-server `fix/current-location-addresses`)
      dry-run on prod: 15 customers / 21 rows — the 7 pins + the 14 support rows (8 customers;
      one customer had 7, all default, none ordered to; 12 of 14 never ordered to); 6 customers
      left with no saved address, 0 defaults promoted, 0 confirmed ids unset, the 3 named pins
      kept. **Not applied yet — needs the owner's OK**, after the server PR merges.
    Pinned by shoofi-server `test/integration/confirmed-delivery-address.js` and
    `test/integration/current-location-addresses.js`.
20. **A saved address's free-text fields are cleaned on add AND update** (2026-11-10,
    shoofi-server `services/customer/address-fields.js` → `cleanAddressFields`, called by
    `buildAddress` and `updateAddress` in `controllers/customerAddressController.js`).
    `notes` is the **courier landmark** («علامة مميزة للسائق»): trimmed, whitespace runs collapsed
    to one space, **≤ 200** chars. `floorNumber`, `apartmentNumber`, `entrance`, `streetNumber`:
    trimmed, **≤ 20** chars. A number is stringified; null / undefined pass through; a key that was
    not sent stays absent (an update never invents a field); an object / array is dropped. Add
    keeps `apartmentNumber` and `entrance` (it used to drop both) — only when sent. Plain text,
    no HTML handling. Every other field is unchanged (update still spreads the rest of the body).
    **The note reaches the courier as a snapshot:** checkout copies the selected address object
    onto the order as `order.order.address.notes` (also into `customers.orders[].address`), so
    editing a saved address never changes an order already placed. What the courier/partner
    screens do with that order field is `orders` / `delivery`'s.
    Pinned by shoofi-server `test/integration/customer-address-fields.js`.
21. **Kopa sessions never write `storeUsers.token`** (nor anything else on `storeUsers`;
    shoofi-server `feat/kopa-phase1`, phase 4a, 2026-11-11). A Kopa login is `POST
    /api/kopa/auth/request-code` + `verify`, which issues an opaque token stored only as its
    sha256 in `shoofi.kopaSessions`, several per staff member. It must never go through
    `customer/create` / `validateAuthCode` / `switch-store`: those rewrite the stored token and,
    by invariant 2, sign the same phone out of the partner tablet. Every `storeUsers` access in
    `services/kopa/{auth,pins}.js` is a `findOne` / `find`. The Kopa gate (`kopaSession()` in
    `services/kopa/access.js`) only handles `Authorization: Kopa …`; a `Token …` header falls
    through to `auth.required` untouched, so the partner token keeps working on every
    `/api/kopa/*` route. Membership and roles are still re-read from `storeUsers` per request,
    and a session is valid only for its own `appName` (403 otherwise). Do not make the Kopa token
    a JWT on the shared secret, and do not log or return the code, token, `tokenHash` or PIN.
    Reference §5g. Pinned by shoofi-server `test/integration/kopa/{auth,pins}.js` (guarded
    `storeUsers` fake that refuses every write).
22. **Kopa serves only stores switched ON** (shoofi-server `feat/kopa-store-enabled`,
    2026-11-13).
    - **Where it runs:** `routes/kopa/index.js` mounts `requireKopaStoreEnabled`
      (`services/kopa/enabled.js`) at `/api/kopa` BEFORE every router, so it runs before the
      login, the session gate and any store DB.
    - **What counts as ON:** only a document `{ _id: <appName>, enabled: true }` in
      `shoofi.kopaStores` (`CENTRAL.STORES`). Anything else is OFF.
    - **What an OFF store gets:** `403 { code: "KOPA_NOT_ENABLED" }`. The public QR menu answers
      its usual 404 instead. The answer is the same for a store that doesn't exist.
    - **Which name is checked:** the one the route itself uses.
      - Login: `body.appName || app-name`.
      - Public QR menu: the `:store` path segment.
      - Every other route: `app-name`.
      - `/auth/logout` is never checked.
    - **Cache and errors:** the answer is cached 30 s per store; a DB error fails closed (503).
    - **Turning a store on or off:** the admin web's "קופה" checkbox on the store page calls
      `GET/PUT /api/admin/kopa/stores/:appName` (`routes/kopa/admin-stores.js`, `auth.required` +
      `checkAdminRole(["admin"])`, master too). PUT takes `{ enabled: boolean }`, records
      `updatedBy` and drops this instance's cache; the route is not under `/api/kopa`. The other
      way is `scripts/kopa-store-enable.js` (a dry run without `--apply`). The first store ON is
      `cacao` (2026-11-13).
    - **Never** read this switch outside `/api/kopa/*`, and never turn a store on by
      default. Pinned by shoofi-server `test/integration/kopa/{store-enabled,admin-stores}.js`.

25. **An admin session lives in `shoofi.shoofi-admin-sessions`, and only a stored refresh
    token renews it** (shoofi-server + shoofi-delivery-web `fix/admin-refresh-token`, 2026-12-11).
    Admins are the one audience WITHOUT stored-token equality (invariant 2); this is what stands
    in for it.
    - **Login** (`POST /api/admin/users/login`) creates a session doc (`createSession`,
      `utils/admin-auth-service.js`) and returns `{ user, token, refreshToken }`. The access
      token is a JWT, **60 min** (`ACCESS_TOKEN_EXPIRY`), and carries the session's id as `sid`.
      The refresh token is opaque random bytes; only its sha256 (`tokenHash`) is stored.
    - **Refresh** (`POST /api/admin/users/refresh-token`, no auth middleware) takes
      `{ refreshToken }` only and **rotates** it (`refreshSession`): a compare-and-swap on
      `tokenHash`, the old hash kept as `prevTokenHash`. The user must still exist with non-empty
      `roles`, and the token in the reply carries the roles read from the DB then.
      - Two tabs share localStorage and can trade the same token at once. The loser presents a
        token rotated away less than `ROTATION_GRACE_MS` (60 s) ago and gets an access token
        with **no** `refreshToken`; the client keeps the stored one.
      - The same old token after the grace window means a copy exists: the whole session is
        revoked (`revokeReason: "refresh-token-reuse"`).
    - **Lifetime:** idle `SESSION_IDLE_MS` (**12 hours**, pushed forward by each refresh), hard
      cap `SESSION_MAX_MS` (90 days from login). `expiresAt` carries a TTL index.
    - **12-hour idle logout (owner's decision, 2026-12-11) has two halves.** An open dashboard
      polls in the background, so it refreshes at least hourly and the server never sees it
      idle. The dashboard therefore decides idleness from the *person*: the last click, key,
      wheel or touch in any tab (`@storage_adminLastActivity`, shared by the tabs; not
      `scroll`). After 12 hours it revokes the session, clears the tokens, and lands on login
      with a «12 שעות ללא פעילות» note. A request made while idle never leaves, so a poll can't
      keep the session alive. The server's 12-hour idle limit covers a closed browser or a
      sleeping laptop. A session with no activity timestamp yet starts its clock rather than
      being thrown out.
    - **Revocation:** logout revokes the caller's session (by `sid` or by the `refreshToken` in
      the body; the route is `auth.optional`, so an expired access token can still log out). A
      password change revokes the user's other sessions and keeps the caller's. Password reset,
      a master setting a password (`PUT /api/admin/users/:id`) and deleting the user revoke all.
      Emptying `roles` needs nothing: refresh and `routes/auth.js` both require roles.
    - **`routes/auth.js`** rejects an admin access token whose `sid` session is revoked or
      expired (`isSessionActive`), so logout takes effect at once. A token with no `sid` predates
      sessions and lives out its own expiry.
    - **Never** accept the old `{ token }` body again, and never read a token with `jwt.decode`
      to decide who someone is: until 2026-12 this route minted a real signed token for any
      forged one carrying an admin's `_id`, `master` included.
    - **The dashboard** (`shoofi-delivery-web/src/utils/admin-session.ts`) keeps the refresh
      token in `localStorage['@storage_adminRefreshToken']`. It renews a token in its last minute
      before the request leaves, and on a 401 it renews once and replays. Only one refresh runs
      at a time. A 401 on the replay is the route's own answer, not a logout (change-password
      says 401 for a wrong current password). Once a logout starts, the shared axios instance
      cancels every non-auth request until the page leaves, and a cancelled request is never
      sent as a client-error report (that report would be cancelled too and loop). New tokens
      clear the flag. A session with no stored refresh token falls back
      to `{ token }`, which only a pre-2026-12 server answers.
    - Do not log or return `tokenHash` or a refresh token. Pinned by shoofi-server
      `test/integration/admin-sessions.js` and shoofi-delivery-web
      `src/utils/__tests__/admin-session.test.ts`.

## Known status (human-confirmed — do NOT act without an explicit task)
All of these are **known and accepted for now**. They are scheduled work, not discoveries:
- **KNOWN — planned rotation:** the JWT secret is a hardcoded literal shared by customer, admin
  and impersonation tokens. **Changing it logs out every user on every app**, so it needs a
  planned migration. An SMS credential is likewise baked into `utils/sms.js`. Leave both alone.
- **KNOWN — hardening planned:** the OTP is a plaintext 4-digit code with no expiry, no attempt
  counter and no lockout; a rate limiter exists but is not wired up. **Planned direction (design
  toward it, don't implement unasked):** (a) a **max-retry limit on requesting a code**.
  (b) **choose WhatsApp vs SMS** is BUILT (owner's courier-redesign decision, 2026-11-10;
  shoofi-server#541, shoofi-shoofir#38): `POST /api/customer/create` takes
  `channel: "sms" | "whatsapp"` and sends on that one only
  (`services/customer/otp-channel.js` `otpChannels`). Absent or unknown means both, the old
  behaviour, so every installed build is unchanged. Only the courier app sends `channel`.
  The customer and partner apps send none and still get both. Each request mints a new code
  and overwrites `authCode`, so resending on the other channel invalidates the first code.
  **Choosing WhatsApp sends ONLY WhatsApp, and there is no SMS fallback when that send
  fails.** The WhatsApp call can throw, and the handler then records `API_FAILED`. It can
  also return nothing because WhatsApp is switched off or not configured
  (`utils/whatsapp.js` `sendWhatsAppTemplate`). Either way the handler still answers 200 and
  no code arrives. The same happens when delivery fails later (webhook) or the number has no
  WhatsApp. The courier's way out is the code screen's "send by SMS" link after the
  countdown. **Whether the server should fall back to SMS is a product decision pending Sari**:
  don't add the fallback unasked, and don't describe the choice as having one.
- **KNOWN — fix pending in shoofi-dev/shoofi-server#613 + shoofi-dev/shoofi-shoofir#48 (found
  2026-11-14 in the OTP-channel review, separate from it):** the OTP provider error paths log the
  whole axios error, and that error carries the request: the body with the **code**, plus the
  provider's auth header. The anchors are the `.catch` in `utils/sms.js` `sendSMS` (`"SMS catch"`
  and `'Error sending sms:'`), the two `'WhatsApp API error for existing customer:'` /
  `'... new customer:'` `console.error`s in `POST /api/customer/create`, and on the driver app
  the `onVerifyCode` `.catch` in `screens/verify-code` (`console.log(error)`, the typed code).
  The fix logs `safeProviderError(err, { secrets })` (`utils/safe-provider-error.js`: message /
  code / status / provider text, scrubbed of the code and any Basic/Bearer/Token credential) on
  the server and `safeLogError(error)` (`utils/safe-log-error.ts`: message / status / url without
  its query) in the driver app. Until both merge this breaks invariant 6. Don't copy the pattern:
  log a provider error through `safeProviderError`, never the error object.
- **KNOWN:** `search-customer` projects `token` + `authCode` and has no auth.
  Verified still true on 2026-10-30. The reply carries the pending OTP itself as
  `status.authCode`, and `isLoggedIn` is derived from the token. The token itself is not in
  the reply. All three RN apps and the admin web call it.
- **KNOWN — to handle later:** several identity-adjacent endpoints (address CRUD,
  `search-customer`, storeUsers CRUD, `cash-restrict`) take IDs from the URL/body with no auth.
  **Never widen this surface further.**
  Flagged for a human (2026-10-30): storeUsers CRUD is gated as of shoofi-server
  `fix/store-users-auth` (invariant 2), and `cash-restrict` already carries
  `auth.required` + `checkAdminRole` on main. This list may want trimming.
- **NOT a bug (verified):** the driver app sends `app-name: 'shoofi'` on push-token
  registration, but the server routes on **`app-type`**, so the token lands correctly on
  `delivery-company.customers`. (Leftovers: an unused `db` variable in that handler, and a
  misleading header that *would* become a bug if the handler ever routed on `app-name`.)

## Recipe — touching an auth or identity path
1. State **which of the four app-types** your change affects — they all share these endpoints.
   A taste-profile change also names whether it touches the visitor (`device-id`) owner
   (invariant 9).
2. Confirm you haven't weakened stored-token equality, the impersonation master-gate, or
   `getCustomerAppName`'s central-DB behavior.
3. Anything touching the JWT secret or token lifetime is a **planned migration with a
   logout blast-radius**, not a code fix — stop and ask.
4. Re-read the output you're adding: no OTP/token/secret may appear in logs or responses.

## Definition of done
Inherit `_shared-guardrails.md` §7, plus the four recipe points above.
