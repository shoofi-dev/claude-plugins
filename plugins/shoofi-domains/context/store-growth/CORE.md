---
domain: store-growth
last-verified: shoofi-server@origin/main 02425135 / 2026-12-18 (Planned: a cover / logo suggestion points to the creator's gate); shoofi-server@main 57f9403a (#722 merged) + shoofi-partner@main 46bf4755 (#129 merged) + shoofi-delivery-web@main c0848284 (#470 merged) / 2026-11-29 (the partner inbox «رسائل شوفي», invariants 1-13, the owner's decisions of 2026-11-29 incl. the reminder / envelope / read-per-owner answers; all three code PRs merged 2026-11-29)
scope: full-stack (shoofi-server + shoofi-partner + shoofi-delivery-web)
reference: ./reference.md   # route shapes, files per repo, admin roles, partner entry points
---

# Store Growth — CORE (always read)

**Helping the stores on Shoofi grow, and everything Shoofi says to them.** The owner set the
domain up on 2026-11-29. Its first piece is the **partner inbox «رسائل شوفي»**: Shoofi writes
messages to its stores, and the stores read them (and answer yes/no questions) on the partner
tablet. A growth agent that suggests what each store should do comes later, and its suggestions
will go out through the same inbox (see **Planned** at the end).

> **Status (2026-11-29): code built, nothing merged.** shoofi-server#722, shoofi-partner#129
> and shoofi-delivery-web#470 are drafts. Until they merge, `main` of each repo has none of
> this. Check the branch you are on before you trust a path below.

The server contract is shoofi-server `docs/partner-messages.md`. Read it before changing a route.

## Scope
**Yours:**
- shoofi-server: `routes/partner-messages.js` and `services/partner-messages/`
  (`validation.js`, `audience.js`, `receipts.js`, `push.js`, `indexes.js`,
  `message-service.js`). Also the `partnerMessages` / `partnerMessageReceipts` handles and the
  index kick in `DatabaseInitializationService.js`, and the test
  `test/integration/partner-messages.js`.
- shoofi-partner: `helpers/partner-inbox/`, `stores/partner-inbox/`, `components/partner-inbox/`,
  `components/global/PartnerInboxGlobal.tsx` and `screens/partner-inbox/`. Also the inbox's
  slices of shared files: the envelope in `components/layout/header/header.tsx`, the pinned card
  and the tile in `components/dashboard-v3/DashboardV3.tsx` + `screens/admin/dashboard/main/index.v3.tsx`,
  the `partner_message` branch of `decideNotificationTap`, and the `params` on a tap intent.
- shoofi-delivery-web: `src/views/admin/partner-messages/`, `src/apis/admin/partner-messages.ts`,
  `PARTNER_MESSAGES_ROLES` and the «הודעות לעסקים» sidebar entry.

**Not yours (hand off):**
- **`customers`** owns `shoofi.storeUsers`, partner login, tokens and the push-token
  registration (`POST /api/customer/update-notification-token`, which mirrors an owner's token
  onto every store-users doc of that phone). You only READ `notificationToken`. You also rely on
  `requireStoreMembership()` (`utils/store-membership.js`) as it is.
- **`orders`** owns every order push, the new-order alarm and its sounds, the header bell, and
  the tap rules for the order types (`ORDER_WAITING_NOTIFICATION_TYPES`, the multi-store switch,
  the startup-redirect intent). Your tap branch sits in front of theirs. Do not change theirs.
- **Customer-facing marketing** (banners, stories, popups, customer pushes, coupons, social
  posts): the code is `customers`, and the content is `shoofi-operators:marketing-manager`. A
  partner message is not a marketing campaign and does not go through the marketing hub.
- Store money (settlement, invoices, commission) is `accountant`.

## Data model: central `shoofi` DB
- **`partner-messages`** (`db.partnerMessages`) holds one row per message.
  - Content: `kind` news|alert|tip|question, `title {ar, he?}` (≤120),
    `body {ar: Block[] ≥1, he?: Block[]}`, `media` null|{video|image|link, https url, thumbUrl?},
    `cta` null|{url|whatsapp-support, label {ar, he?}, url?}, and `question` null|{options 2–4,
    deadline}.
  - Audience: `audience {mode: all|stores, appNames?}`, and `resolvedAppNames` (`[]` while a
    draft, frozen at send).
  - Flags and life: `pinned`, `push`, `status` draft|sent|archived, `source` admin|growth-agent|ad-packages,
    `sentAt`, `expiresAt`, `archivedAt`.
  - Who and what happened: `createdBy`, `sentBy`, `createdAt`, `updatedAt`, `pushStats`
    null|{tokens, sent, failed, skippedSandbox}, and `reminderLog` (the last 10 reminder runs:
    {at, stores, tokens, sent, failed, skippedSandbox}).
- **`partner-message-receipts`** (`db.partnerMessageReceipts`) holds one row per
  `(messageId, appName)`, with a **unique** index on the pair. The row holds `seenAt`,
  `seenBy {storeUserId, name}`, `dismissedAt`, `answer`, `answeredAt` and `answeredBy`, plus
  `remindersSent` (0–3) and `lastRemindedAt` from the daily question reminder.
- The body is the How-Tos block format (`services/how-tos/blocks.js` `normaliseBlocks`). Push
  text comes from `blocksToPlainText`.
- **Visible** to a store means `status: "sent"`, its appName is in `resolvedAppNames`, and
  `expiresAt > now`. **Unread** means visible, with no `seenAt` on that store's receipt.

## Invariants — never weaken
1. **The audience is frozen at send.** `send` resolves the audience, then makes ONE conditional
   update (`{_id, status: "draft"}` → `status: "sent"`, `resolvedAppNames`, `sentAt`,
   `expiresAt`, `sentBy`). Visibility reads only `resolvedAppNames`. So a store hidden after the
   send keeps the message, and a store that joins later does not get it. Two presses of send
   produce one send and one 409 `NOT_DRAFT`.
2. **"Live" stores = `shoofi.stores` with `business_visible: true` and `isMockStore != true`**
   (`STORE_FILTER` in `audience.js`). This is the targetable list, and audience `all` is exactly
   this list.
   - `business_visible` is the customer app's own store-list filter
     (`RestaurantAvailabilityService.getAvailableStores`): a store customers can see is trading
     on Shoofi.
   - `isMockStore` marks the templates that new stores are cloned from. They have store-users
     docs but no owner.
   - The per-store `<appName>.store` trading state (open hours, `isStoreClose`, `isBusy`) is
     **deliberately not used**. A store closed this afternoon still needs to hear "the app
     changes on Sunday". `shoofi.store {id:1}` holds platform switches and is not used either.
     (Store flags live in three documents. This list reads the registry on purpose.)
   - A picked appName that is not live is **dropped** from the frozen list. A send whose audience
     reaches no live store is 400 `NO_AUDIENCE`.
3. **Seen and dismiss span the owner's stores. An answer is one store's.** Seen / dismiss write a
   receipt for every appName of the caller's membership that is in `resolvedAppNames`
   (`ownerScope`): an owner of three stores reads once. An answer writes only the `app-name`
   store (`recordAnswer(db, m._id, membership.appName, …)`). Every route first checks that the
   message is visible to the header store (404 otherwise).
4. **Receipts are upserts on the pair, and the first stamp is kept.** `ensureRow` (an upsert
   that swallows a lost race's 11000) runs first, then `setIfMissing` (`{[field]: {$exists: false}}`).
   A second tablet opening the message does not move `seenAt` or change `seenBy`. The answer is
   the only field that is replaced, so the last answer before the deadline counts. Dismiss and
   answer also set `seenAt` when it is missing.
5. **The push is deduped by token, carries no `appName`, and is never an alarm.**
   - Tokens are the `storeUsers.notificationToken` values of the resolved stores, put in a
     `Set` (`devicesFor`). An owner's token is mirrored onto all their store-users docs, so
     without the Set it would be counted, and pushed, once per store.
   - The data is `{ type: "partner_message", messageId }`, with no `appName`: on the partner app
     a payload with an appName can switch store. The sound is `"default"`.
   - On the tablet, `partner_message` is in neither `IN_APP_ALARM_TYPES` (`utils/in-app-alarm-sound.ts`)
     nor `ORDER_WAITING_NOTIFICATION_TYPES`, so it never rings and never opens the new-orders list.
   - Only Expo tokens are sent. Any other token is counted as failed.
6. **A push problem never fails the send.** The message is already live when the push starts,
   and the tablets poll. Each Expo chunk has a deadline (`PUSH_SEND_TIMEOUT_MS`, default 10s). A
   chunk that times out or errors is counted as failed and is not retried.
   `sendPartnerMessagePush` never throws, and `send` also wraps it.
7. **`E2E_SANDBOX` sends nothing.** `push.js` returns `skippedSandbox: true` before any Expo
   call, the same way `notification-service.js` does. Any new push path in this domain must do
   the same: a local server without it pushes to real store tablets.
8. **Images and links are https only.**
   - `media.url`, `media.thumbUrl` and `cta.url` must be https (`isHttpsUrl`).
   - A body image block must have an https `src`. A How-Tos `fileId` image is **refused with
     400**, not dropped: it lives in `how-to-files`, which only an admin token can download, so
     it would show broken on a tablet.
   - The admin composer offers no upload for this reason (`HowToBlockEditor` without
     `articleId`). The tablet opens links and videos only through `safeHttpsUrl`, in a WebView
     with `originWhitelist={["https://*"]}`.
9. **Only a draft can be edited or deleted.** PATCH and DELETE check `status === "draft"` and
   repeat it in the write filter, so a race also ends in 409 `NOT_DRAFT`. PATCH merges the stored
   draft with the patch and validates the whole result, so a PATCH can never leave a shape that
   create would have refused. Archive is idempotent and takes the message off every tablet.
10. **`source` and `createdBy` come from the caller, never from the body.** The admin routes
    create with `source: "admin"` and `createdBy` from `req.auth`. `growth-agent` and `ad-packages`
    are set only when the service is called directly (`createDraft(db, body, auth, { source })`).
    `ad-packages` (since 2026-12-21): a package's end report, drafted by the packages cron to the one
    store (no `createdBy`) and sent only when a person approves it (ad-packages CORE invariant 8). There are no billing or plan fields.
11. **The index build never gates a write.** `ensurePartnerMessageIndexes(db)` starts at boot
    (`DatabaseInitializationService`) and is kicked, never awaited, by every writer. There is ONE
    shared promise per db (a WeakMap). A failed build is forgotten (`builds.delete(db)`), logged,
    and retried on the next write. A test makes `createIndex` fail and checks that every insert
    and upsert still lands. This is the 2026-10-18 For-you write loss (shoofi-server#306): there,
    concurrent first writes awaited `createIndex` and were dropped when it failed.
12. **The two gates are on the route lines.**
    - Partner routes: `auth.required` + `requireStoreMembership()`. The store is the `app-name`
      header, trusted only after membership is proven. Any store user passes (no
      `requireStoreRole`).
    - Admin routes: `auth.required` + `checkAdminRole(["admin", "manager"])`, with `master`
      passing through `hasAdminRole`. `viewer`, `accountant` and mobile tokens get 403.
    - The admin web mirrors this with `PARTNER_MESSAGES_ROLES = ["admin", "manager"]`.
    - Route order matters: `/unread-count` is registered before `/:id`, and `/stores` before
      `/:id`.
13. **An unanswered question is reminded once a day, at most 3 times** (Sari, 2026-11-29).
    - `services/partner-messages/reminders.js` `runQuestionReminders`, run by
      `utils/crons/partner-question-reminders-cron.js` at 11:00 Asia/Jerusalem (production crons
      only, Redis lock `cron:partner-question-reminders`).
    - Who: every store in `resolvedAppNames` whose receipt has no `answer`, opened or not. Only
      while `status: "sent"`, the deadline and `expiresAt` are ahead, and the message was sent
      with `push: true`.
    - Limits: at most 3 per store per question (`remindersSent`), none within 20 h of the last
      (`lastRemindedAt`), none within 12 h of the send.
    - Each store is CLAIMED with one conditional receipt update before anything is sent, so a
      retry or a second server never doubles a day. A reminder never sets `seenAt`.
    - The push is the send push plus `reminder: true` in the data, title «تذكير: <title.ar>»,
      body «لم يصلنا ردك بعد. آخر موعد للرد: DD/MM HH:mm» (Israel time, `ltr()`). Same token
      dedupe, no `appName`, `E2E_SANDBOX` sends nothing but still counts the day.
    - The admin results show «תזכורות» per store; the tablet tile shows «n بانتظار ردك».

## Owner decisions (Sari, 2026-11-29 — do not re-ask)
- **Any tablet logged in to the store may answer a question.** The answering store user is
  recorded (`answeredBy`). A store can change its answer until the deadline, and the last answer
  counts. After the deadline an answer is 409 `QUESTION_CLOSED`.
- **Arabic is required and Hebrew is optional.**
  - Title, body, CTA label and option labels all need `ar`. An empty `he` is stored as absent.
  - The admin screen nudges for Hebrew (`draftHints`) but never blocks a send without it.
  - The tablet shows Hebrew only when the tablet is in Hebrew AND the message has a Hebrew title
    and body (`messageLang`). Otherwise the whole message is in Arabic, never half and half.
- **The push goes out when the admin presses send.** Nothing holds it back during rush hour.
  The composer saves the draft, and only after the in-page confirm («כן, לשלוח») calls `send`.
- **The partner UI is v3 only** (the redesign has been on in production since partner#128).
  - The entry points are the envelope in ShellBarV3 and the pinned card + «رسائل شوفي» tile on
    DashboardV3. `PartnerInboxGlobal` polls only under `FEATURE_FLAGS.HEADER_V3`.
  - Under the kill switch (the old screens) the inbox has no entry point. The owner accepted that.
- **No pop-ups. The envelope shows on the orders board, never on the new-orders screen.**
  `INBOX_BUTTON_HIDDEN_ROUTES = ["admin-new-orders"]` (Sari, 2026-11-29, reversing the first
  build, which also hid it on `admin-orders`). The pinned card is on the dashboard only, and the
  new-order takeover still covers everything.
- **Remind about an unanswered question once a day, for 3 days** (invariant 13). Until it is
  answered, the dashboard tile shows «n بانتظار ردك» once nothing is unread (`inboxTileChip`).
- **One "read" per owner, one answer per store.** Seen / dismiss cover every store of the
  owner's membership that the message went to; an answer is for the `app-name` store only.
  Confirmed by Sari after the first run (2026-11-29).
- **A question's answers can start a coupon** (Sari, 2026-11-29): the results page links each
  answer to a new coupon draft with exactly the stores that gave it (reference §2 web). The coupon
  itself, its funding and its stores rules belong to the accountant domain; this domain only hands
  over the list of appNames, a snapshot at the click.
- **The infra is ready to be sold as a service later**, through `source`. There are no billing
  fields now.

## Traps
- **The partner bell is orders-only, and tapping it marks everything read.**
  `handleBellClick` in `header.tsx` calls `markAllAsRead()` and then opens `admin-new-orders`.
  Its badge is `totalUnreadCount` from `useNotifications` (orders' domain;
  `helpers/orders/header-bell.ts` calls it the waiting-orders count). The inbox has its own envelope and
  count (`partnerInboxStore.unreadCount`, from `GET /api/partner-messages/unread-count`). **Never
  put partner messages into the notifications list or the bell.** A bell tap would mark them read
  unseen, and they would compete with a waiting order.
- **On a multi-store tablet, a tap with an `appName` switches store.**
  - That is the orders rule for order pushes (`decideNotificationTap` → `switch-store` →
    `goToStore`), and a switch re-mints the session.
  - So the inbox push has no appName, and the `partner_message` branch runs FIRST and returns
    `open-message` even when a payload names a store.
  - The message opens through the same tap intent as the new-orders list
    (`requestRouteFromTap(PARTNER_MESSAGE_ROUTE, now, { messageId })`, then `takeTapTarget`). A
    cold-start tap still waits for the home screen's startup redirect, and home's flush now
    passes the params (`takeTapIntent(…, { withParams: true })`).
- **A tap opens the message even when it went to another of the owner's stores.**
  - `GET /api/partner-messages/:id` (`getForMember`) answers when the message went to ANY store
    of the caller's membership. It returns `forAppNames` (the caller's stores it went to), and
    `receipt: null` when the `app-name` store was not targeted.
  - An owner of A and B on A, for a message sent only to B: the tablet shows «هذه الرسالة لمحل:
    <B>». For a question it also shows «انتقل إلى <B> للرد», which calls `authStore.switchStore`
    and then replaces the screen with the same message on B.
  - Seen, dismiss and answer still check the `app-name` store, so reading it on A marks nothing.
    It stays unread on B until it is opened there.
  - «هذه الرسالة لم تعد متوفرة» shows only on a 404, when none of the owner's stores can see it
    (expired or archived).
  - The tap itself never switches store (above). The other-store screen has not been checked on
    a device, because a simulator cannot receive a push.
- **`INBOX_API` is relative to the axios baseURL.** `utils/http-interceptor` sets
  `baseURL: BASE_URL + "/"`, and `BASE_URL` already ends in `/api`. So the constant is
  `"partner-messages"`. `"api/partner-messages"` requested `/api/api/…`, and every inbox call
  404'd silently: the envelope had no badge and the dashboard had no pinned card. The store's
  unit tests compare against the constant, so they cannot catch this. `store.test.ts` pins the
  literal (found and fixed on the first simulator run, 2026-11-29).
- **The inbox state belongs to the active store.** `PartnerInboxGlobal` calls
  `partnerInboxStore.reset()` on every appName change and on sign-out, then refreshes.
  - Refreshes: on mount, on foreground (throttled to one per 20s), on a received
    `partner_message` push, every 5 minutes, and when the dashboard gets focus.
  - The polls send `background: true`, so a failed poll opens no dialog.
- **The index build never gates an insert** (invariant 11). The same pattern is in
  `indexes.js`. Copy it, not a module-level `await ensureIndexes()`, for any new collection here.
- **`body.ar` image blocks from the How-Tos editor.** The shared editor uploads into
  `how-to-files` when it has an `articleId`. The inbox composer passes none, and its
  `MESSAGE_BLOCK_KINDS` also leaves out `copy` and `table`. The server still accepts `copy` and
  `table` blocks, because they come from the How-Tos format.

## Recipe: change what a message can carry
1. Server first: add the field to `validateMessage` and `EDITABLE_FIELDS` (`validation.js`), and
   to `partnerView` (`message-service.js`) if the tablet needs it. Refuse unknown or unsafe
   values with 400. Never pass a field through unvalidated.
2. Update `docs/partner-messages.md` and the test.
3. Admin web: `buildMessagePayload` / `validateDraft` / `draftFromMessage` in `logic.ts`, and the
   composer.
4. Partner: the `PartnerMessage` type and the rendering in `helpers/partner-inbox/inbox.ts` /
   `components/partner-inbox/`. An old tablet ignores a field it does not know, so roll out the
   server first.
5. Fix this doc and `context/assert/store-growth.assert.json` in the same change.

## The store card (server branch `feat/store-growth-days`, 2026-12-28; not on main until it merges)
The numbers the growth agent reads. Code: shoofi-server `services/store-growth/days.js`; the definition of every
field is `docs/store-growth-days.md`.
- `shoofi.store-growth-days`: one row per store per business day (07:00 → 07:00), `_id` = `<appName>:<date>`:
  `visits`, `cartAdds`, `orders`, `revenue`, `cancelled`, `customers {total,new,returning}`, `lapsed`, `ratings`,
  `menu`. `store-growth-runs` says which days are complete.
- **The code counts, the agent explains.** Never recompute these numbers in a run.
- **Unknown is not zero**: `visits` is `null` before 2026-02-10, and `menu` is absent on a backfilled day.
- `customers.total` is per day; days added up are not a period's distinct customers.
- The job sends nothing, and no customer id, name or phone is in a row.

## Planned (not built)
The owner decided this on 2026-11-29. None of it exists in code yet, so do not describe it as
built and do not invent its details.
- **A growth operator agent.** It reads a per-store data snapshot (orders, revenue, new
  customers, repeat customers: a "360" view of the store) and drafts growth suggestions for
  that store.
- **The Shoofi team approves** each suggestion, and it is sent to the store **through this
  inbox**. Such messages will carry `source: "growth-agent"` (invariant 10).
- **First step (Sari, 2026-12-28): on request only, nothing goes to a store.** The owner picks a store and asks for
  a recommendation, reads it in the admin, and decides from there. No schedule, no draft in the inbox, no send.
- **Never put another store's name or numbers in anything a store may read.**
- **Free for now, sold to stores as a service later.** `source` exists for that split.
- **A suggestion about a store's cover, product photos or logo points to the creator** (verified on shoofi-server
  main 2026-12-18): a new cover is «צור בעזרת AI» on the admin's store screen, which needs a logo AND ≥ 10 sellable
  products with a real photo (`services/catalog/image-generate.js`, 409 `not_ready`; menu-catalog reference §7p) — a
  store below that gate is told to add its logo / dish photos first. The logo itself is never drawn (an AI clean-up of
  the real logo is an open server PR, not on main). Any marketing picture is «צור»'s — shoofi-operators
  marketing-manager CORE §4g.

## Definition of done
Follow `_shared-guardrails.md` §7.
- Name the repos you touched. A contract change moves the server and both clients together.
- Confirm `E2E_SANDBOX` on any push you added, and that `partner_message` is still not an
  alarm type.
- For partner UI, check a screenshot under the RTL rules (text on the right, no `row-reverse`).
- If the doc drifted, fix it and the assert manifest in the same PR.
