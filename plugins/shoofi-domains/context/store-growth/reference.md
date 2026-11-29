# Store Growth — Domain Reference (read on demand)

> Depth for `CORE.md`. Read CORE first. The server contract is shoofi-server
> `docs/partner-messages.md`, which wins over this file if the two disagree (then fix this file).
> Verified against shoofi-server#722 c19424c6, shoofi-partner#129 e3c844a and
> shoofi-delivery-web#470 f1b9ea0e (all drafts, 2026-11-29).

## 1. Routes (shoofi-server `routes/partner-messages.js`, mounted at `/` in `app.js`)

Errors are `{ message, code? }`. Success bodies are bare JSON (no `{data}` envelope). Every id
that is not a 24-hex ObjectId, or that the store cannot see, returns 404.

### Partner: `auth.required` + `requireStoreMembership()`. The store is the `app-name` header.

| Route | Body → response |
|---|---|
| `GET /api/partner-messages?limit=50&before=<sentAt ISO>` | `{ messages: PartnerMessageView[], unreadCount }`. Newest first by `sentAt`, `limit` 1–100 (default 50). A bad `before` is 400 |
| `GET /api/partner-messages/unread-count` | `{ unreadCount, pendingQuestions, pinned: PartnerMessageView \| null }` |
| `GET /api/partner-messages/:id` | one `PartnerMessageView`, or 404 when it is not visible to this store (used by a push tap on a message the tablet has not loaded) |
| `POST /api/partner-messages/:id/seen` | `{ ok: true }`. Writes a receipt for every appName of the caller's membership that is in `resolvedAppNames` |
| `POST /api/partner-messages/:id/dismiss` | `{ ok: true }`. Same scope as seen. Sets `dismissedAt`, and `seenAt` if it is missing |
| `POST /api/partner-messages/:id/answer` `{ optionId }` | `{ ok: true }`. This store only. 400 `NOT_A_QUESTION` / `UNKNOWN_OPTION`, 409 `QUESTION_CLOSED`, 404 when not visible |

`PartnerMessageView` = `{ _id, kind, title, body, media, cta, pinned, question, sentAt,
expiresAt, receipt: { seenAt, dismissedAt, answer, answeredAt } | null, questionOpen }`.
Both languages are returned and the tablet picks one.
- `pinned` in the unread summary is the newest pinned message that is visible and was neither
  seen nor dismissed.
- `pendingQuestions` counts the open questions this store has not answered.
- The summary scans at most 500 visible messages (`VISIBLE_SCAN_MAX`). Expiry bounds the
  visible set anyway: 30 days by default.

### Admin: `auth.required` + `checkAdminRole(["admin", "manager"])`. `master` passes too.

| Route | Response |
|---|---|
| `GET /api/admin/partner-messages?status=draft\|sent\|archived` | messages, newest `createdAt` first (≤300), each with `counts: { targeted, seen, answers: { optionId: n } }` |
| `POST /api/admin/partner-messages` | 201 with the draft (`source: "admin"`, `createdBy` from the token) |
| `POST /api/admin/partner-messages/audience-preview` `{ audience }` | `{ stores, devices, storesWithoutDevice }` (devices deduped by token) |
| `GET /api/admin/partner-messages/stores` | `[{ appName, name: { ar, he }, town? }]`, sorted by Arabic name. "all" is exactly this list |
| `GET /api/admin/partner-messages/:id` | the message with `counts` |
| `PATCH /api/admin/partner-messages/:id` | the message. Drafts only (409 `NOT_DRAFT`). The stored draft is merged with the patch and validated whole. Changing `kind` away from `question` drops `question` |
| `DELETE /api/admin/partner-messages/:id` | `{ ok: true }`. Drafts only (409 `NOT_DRAFT`) |
| `POST /api/admin/partner-messages/:id/archive` | the message (idempotent) |
| `POST /api/admin/partner-messages/:id/send` | `{ targeted, devices, pushSent, pushFailed }`. Drafts only (409 `NOT_DRAFT`). 400 `NO_AUDIENCE` / `DEADLINE_PASSED` / `EXPIRED` |
| `GET /api/admin/partner-messages/:id/results` | `[{ appName, storeName, seenAt, seenBy, answer, answeredAt, answeredBy, remindersSent, lastRemindedAt }]`, one row per resolved store (a store with no receipt still gets a row). `storeName` is Hebrew first |

Express route order: `/api/partner-messages/unread-count` is registered before
`/api/partner-messages/:id`, and `/api/admin/partner-messages/stores` (and `audience-preview`)
before `/api/admin/partner-messages/:id`.

### Validation (`services/partner-messages/validation.js`, pure)
- `kind`: news | alert | tip | question.
- `title.ar`: required, ≤120. `he` is optional, and when empty it is stored as absent.
- CTA and option labels: ≤60, with `ar` required.
- `body.ar`: at least one block after `normaliseBlocks`. Any image block needs an https `src`.
- `media.type`: video | image | link, with https `url` and optional https `thumbUrl`.
- `cta.kind`: `url` (needs an https `url`) or `whatsapp-support` (no URL: the tablet uses its
  own `partnerWASupportPhone`).
- `audience`: `{ mode: "all" }`, or `{ mode: "stores", appNames: [1..2000] }` (trimmed, deduped).
- `question`: required when `kind === "question"`, refused on any other kind. It has 2–4
  options, each id `/^[a-z0-9_-]{1,32}$/i` and unique, and a valid `deadline`.
- `expiresAt` is optional and must not be before the question's deadline (400).
- At send: `expiresAt` defaults to `sentAt + 30 days` (`DEFAULT_EXPIRY_DAYS`). It is raised to
  the deadline when the default would end before an open question closes.

### Indexes (`services/partner-messages/indexes.js`)
- `partner-messages`: `{ resolvedAppNames: 1, status: 1, sentAt: -1 }` (the tablet's inbox) and
  `{ status: 1, createdAt: -1 }` (the admin list).
- `partner-message-receipts`: `{ messageId: 1, appName: 1 }` **unique**.
- The build starts at boot and is kicked by the writers, never awaited (CORE invariant 11).

### Stores list `town`
Best effort, for the admin picker only. The store's `location` is matched with `$geoIntersects`
against `delivery-company.cities` (a pickup ZONE). The zone is mapped to its town through
`parent-cities.cityIds`, Hebrew name first. Any failure means "no town" and never fails the list.

## 2. Files per repo

### shoofi-server (#722)
- `routes/partner-messages.js`: both gates, the routes, and the error mapper (`err.status < 500`
  → `{ message, code }`, else 500 + log).
- `services/partner-messages/`:
  - `message-service.js`: views, visibility, list / summary / one, seen / dismiss / answer
    scopes, admin CRUD, `send`, `results`.
  - `validation.js`: `validateMessage`, `validateAudience`, `isHttpsUrl`, `SOURCES`, `KINDS`.
  - `audience.js`: `STORE_FILTER`, `listTargetableStores`, `resolveAudience`, `devicesFor`.
  - `receipts.js`: `markSeen`, `markDismissed`, `recordAnswer`.
  - `push.js`: `sendPartnerMessagePush` (`{ reminder: true }` for the reminder), `pushTextFor`,
    `reminderTextFor`, `deadlineText`, `PUSH_TYPE`.
  - `reminders.js`: `runQuestionReminders`, `dueAppNames`, `REMINDER_MAX` (CORE invariant 13).
  - `indexes.js`: `ensurePartnerMessageIndexes`.
- `services/database/DatabaseInitializationService.js`: the `db.partnerMessages` /
  `db.partnerMessageReceipts` handles, and the boot kick of the index build.
- `app.js`: `app.use("/", partnerMessagesRoutes)`, and the reminder cron start.
- `utils/crons/partner-question-reminders-cron.js`: 11:00 Asia/Jerusalem, Redis lock.
- `docs/partner-messages.md` (the contract), `docs/routes-baseline.txt` (16 new routes), and
  `CLAUDE.md` (a section plus the agent row).
- `test/integration/partner-messages.js` (ava + supertest over `test/helpers/fake-mongo`):
  validation, both gates, the live-store filter, visibility, seen scope, first-seen kept,
  answers, 409s, concurrent send, push dedupe / no appName / sandbox / stalled chunk, and the
  failing `createIndex`.

### shoofi-partner (#129)
- `helpers/partner-inbox/inbox.ts`: pure rules, table-tested. It has the types, `messageLang` /
  `pickText` / `pickBlocks`, `previewText`, `isPendingQuestion`, `kindChip`, `relativeDate`,
  `answerFailure` / `fetchFailure` (the error → UI mapping), `safeHttpsUrl`, `withSeen` /
  `withAnswer`, and `unwrap`.
- `helpers/partner-inbox/routes.ts`: `PARTNER_INBOX_ROUTE = "partner-inbox"`,
  `PARTNER_MESSAGE_ROUTE = "partner-message"` (params `{ messageId }`),
  `PARTNER_INBOX_WEB_ROUTE = "partner-inbox-web"` (params `{ url, title }`),
  `INBOX_BUTTON_HIDDEN_ROUTES`, and `showInboxButton`.
- `stores/partner-inbox/store.ts`: `PartnerInboxStore` (MobX).
  - It holds `unreadCount`, `pendingQuestions`, `pinned`, `messages` and the list flags.
  - `refreshCount(force)` keeps a 20s gap (`INBOX_MIN_GAP_MS`). `loadList`, `fetchOne(id)`.
  - `markSeen` and `dismiss` update the screen first. `answer` waits for the server's ok before
    it shows «سجّلنا ردك».
  - `stores/partner-inbox/index.ts` is the single instance on the app's axios.
- `components/global/PartnerInboxGlobal.tsx`: draws nothing. It resets and refreshes on an
  appName / login change, on foreground, on a received `partner_message`, and every 5 minutes
  (`INBOX_POLL_MS`). It is mounted in `App.tsx` before `NewOrderTakeoverGlobal`.
- `components/partner-inbox/`: `InboxListV3`, `MessageDetailV3`, `MessageBlocks` (the block
  renderer), `QuestionBox`, `PinnedMessageCard`, and `InboxIcons`.
- `screens/partner-inbox/`: `index.tsx` (the list, refetched on focus), `message.tsx` (one
  message: fetched by id when it is not in the store, marks seen once, answers, opens CTA /
  WhatsApp support), and `web.tsx` (the WebView for a video or link, https only, OTA-safe:
  react-native-webview is already in the binary).
- `navigation/MainStackNavigator.tsx`: the three stack screens.
- Shared files the inbox touches: `components/layout/header/header.tsx` (the envelope
  `header-inbox` and its `header-inbox-badge`), `components/dashboard-v3/DashboardV3.tsx` (the
  `inbox` prop, the pinned card, the `partner-inbox` tile with an unread chip),
  `screens/admin/dashboard/main/index.v3.tsx` (wiring, refresh on focus),
  `utils/cross-store-alerts.ts` (`PARTNER_MESSAGE_NOTIFICATION_TYPE`, the `open-message` action),
  `components/global/CrossStoreOrdersGlobal.tsx` (`openMessageFromTap`),
  `utils/notification-tap-intent.ts` (`requestRouteFromTap`, `takeTapTarget`, params on an
  intent), `screens/home/home.tsx` (the startup flush passes params), and
  `components/orders-v3/labels.ts` (`partner-v3.inbox-*`, ar + he).
- Tests: `helpers/partner-inbox/__tests__/inbox.test.ts`,
  `stores/partner-inbox/__tests__/store.test.ts`, `components/partner-inbox/__tests__/*`,
  `components/dashboard-v3/__tests__/dashboard-v3.test.tsx`, and in `utils/__tests__/`:
  `cross-store-alerts`, `notification-tap-intent`, and `in-app-alarm-sound` ("partner_message
  never rings").

### shoofi-delivery-web (#470)
- `src/apis/admin/partner-messages.ts`: the types and one function per admin route. Paths are
  `/admin/partner-messages…` (the axios base adds `/api`). `partnerMessageErrorText` shows the
  server's message.
- `src/views/admin/partner-messages/`:
  - `PartnerMessagesList.tsx`: `?status=sent|draft|archived`.
  - `PartnerMessageComposer.tsx`: `/new` and `/:id/edit`, drafts only. Sending needs the
    in-page confirm, then save the draft, then `POST /:id/send`.
  - `PartnerMessageResults.tsx`: `/:id`, with filters, KPIs, export, and the «תזכורות» column
    (`reminderCountLabel`, «2 מתוך 3»). On a question, one button per answer that has stores,
    «צור קופון ל-n החנויות שענו «…»», opens
    `/admin/coupons/drafts?stores=<appNames>&message=<id>&option=<optionId>`
    (`couponDraftLinkForAnswer`): a snapshot of who gave that answer. The coupon-drafts screen
    (accountant domain) starts the draft with those stores.
  - `StorePicker.tsx`: stores grouped by town.
  - `TabletPreview.tsx`: a device frame with `theme-light-island`.
  - `logic.ts`: pure. `validateDraft`, `draftHints`, `buildMessagePayload`, `draftFromMessage`,
    `groupStoresByTown`, `resultsKpis`, `filterResults`, `resultsExportRows`, and
    `MESSAGE_BLOCK_KINDS`.
  - Tests: `__tests__/logic.test.ts` and `__tests__/PartnerMessageComposer.test.tsx`.
- `src/views/admin/how-tos/HowToBlockEditor.tsx`: `articleId` became optional (without it there
  is no upload, and an image is a URL), and a new `kinds` prop limits the block kinds offered.
- `src/index.tsx` (four routes), `src/components/Sidebar/menu-access.ts`
  (`PARTNER_MESSAGES_ROLES`), `menu-sections.ts` (the «הודעות לעסקים» entry, plus
  `ADDED_TO_SIDEBAR` dated 2026-11-29), `tailwind.config.js` (`theme-light-island`), and
  `CLAUDE.md`.

## 3. Admin roles
| Who | Admin routes | Sidebar / screens |
|---|---|---|
| `master` | yes (`hasAdminRole`) | yes |
| `admin`, `manager` | yes | yes (`PARTNER_MESSAGES_ROLES`) |
| `viewer`, `accountant`, any other admin role | 403 | hidden, `RoleBasedAccess` fallback |
| a partner / customer / driver token | 403 | not applicable |

## 4. Partner entry points (v3 shell only)
1. **The envelope** in the one top row (`header.tsx`, `testID="header-inbox"`) opens
   `partner-inbox`. Its red badge shows the unread count (99+). It is hidden on
   `admin-new-orders` only; it shows on the orders board (`admin-orders`).
2. **The DashboardV3 pinned card** sits at the top. It is dark, shows «شاهد الآن» for a video or
   «اقرأ الرسالة» otherwise, and has a ✕ (dismiss). Opening it goes to `partner-message`. It stays
   until the message is seen or dismissed.
3. **The DashboardV3 tile «رسائل شوفي»** opens `partner-inbox`, with a red «n جديدة» chip while
   something is unread, else «n بانتظار ردك» while a question waits for this store's answer
   (`inboxTileChip`, `pendingQuestions` from `/unread-count`).
4. **A push tap**: `{ type: "partner_message", messageId }` → `decideNotificationTap` →
   `open-message` → a tap intent to `partner-message` with `{ messageId }`. It never switches
   store (CORE Traps).
- **The list** has two tabs, «الكل» and «بانتظار ردك · n» (`filterMessages`). A red dot marks an
  unread message, and each row has a kind chip and a relative date.
- **The message screen** shows media, then the blocks, then the CTA and the question box. The
  question box shows the deadline, the answer, «يمكنك تغيير ردك حتى …», or closed. Errors are a
  line in the box, never a pop-up. There is also «عندي سؤال · واتساب الدعم», shown when the store
  has a `partnerWASupportPhone`.

## 5. How an inbox push differs from an order push
| | Order push (orders) | Partner message (this domain) |
|---|---|---|
| Sender | `notificationService` / `persistent-alerts`, one recipient per call | `push.js`, one message to N tokens, chunked |
| Tokens | the store user's doc token | `storeUsers.notificationToken` of the resolved stores, deduped |
| Data | `type` (new_order_alert, order_reminder, …), often `appName` | `{ type: "partner_message", messageId }` (+ `reminder: true` on the daily question reminder), never `appName` |
| Sound | the store alarm sound (store.wav / the tablet's choice) | `"default"` |
| Tap | new-orders list, or a store switch | the message, never a switch |
| Rings in-app (iOS foreground) | the waiting-order types (`IN_APP_ALARM_TYPES` = `ORDER_WAITING_NOTIFICATION_TYPES` + `alarm_preview`) | never |
| `notifications` row | yes | no |
| `E2E_SANDBOX` | sends nothing | sends nothing, `skippedSandbox: true` |
