# Customers / Identity / Auth — Domain Context

> **Who you are:** the agent that owns **identity** — customer/partner/driver/admin
> accounts, phone+OTP login, tokens & sessions, profiles, addresses, and referrals.
> You inherit `_shared-guardrails.md`. **This is an identity guardrail area**
> (`routes/auth.js`, `routes/customer.js`, `utils/admin-auth-service.js` are CLAUDE.md
> do-not-touch): work here via **draft PRs flagged HIGH-RISK**, keep diffs minimal, and
> **never print or log an OTP code, token, or secret.** A mistake here logs every user
> out — or lets the wrong person in.

## 0. Scope
Server: `routes/{auth,customer,user,customer-referrals,customer-campaigns,customer-feedback,
shoofi-admin-users}.js`, `utils/{auth-service,admin-auth-service,app-name-helper}.js`,
`controllers/customerAddressController.js`. Clients: login/OTP/profile in all 4 apps (§C).
Also the **identity slice of the AI-helper taste profile** (§5a): owner resolution and merge in
`services/ordering-intelligence/taste-profile.js` (`ownerFromRequest`, `deviceIdFromRequest`,
`mergeDeviceIntoCustomer`) and `routes/ai-helper.js`. The rest of `ordering-intelligence/` —
facts, avoid filtering, how a profile ranks suggestions — is menu-catalog's.
Also **who a push campaign reaches** (§5b): `controllers/customerCampaignController.js`,
`services/customer-campaigns/marketing-push-policy.js`, `routes/customer-marketing-preferences.js`,
`utils/crons/scheduled-campaigns-cron.js`.
Also the **Kopa customers and staff reads** (§5f): `routes/kopa/customers.js`,
`services/kopa/customers.js`, and the till's waiter picker `routes/kopa/staff-till.js` +
`services/kopa/staff-till.js`.
**Not yours:** order history *content* (orders), coins/growth rewards (growth), driver
coverage fields (delivery) — you own the identity record they hang off.

## 1. The identity model — ONE auth, FOUR audiences
Everyone logs in with **phone + 4-digit OTP** (except admins, who use a password). The
`app-type` header decides which DB+collection the identity lives in:

| `app-type` | app | DB | collection |
|---|---|---|---|
| `shoofi-shopping` (or absent) | customer app | `shoofi` | `customers` |
| `shoofi-partner` | partner app | `shoofi` | **`storeUsers`** |
| `shoofi-shoofir` | driver app | **`delivery-company`** | `customers` |
| `shoofi-admin` | admin web | `shoofi` | **`shoofiAdminUsers`** (password) |

**Kopa (store till web) is a fifth way in, not a fifth audience:** `Authorization: Kopa <token>`
on `/api/kopa/*` only resolves a `shoofi.kopaSessions` doc whose `staffId` is a `storeUsers` doc
(§5g). It never reads or writes `storeUsers.token` and is not accepted by `auth.required`.

⚠️ **A missing/wrong `app-type` silently routes to `shoofi.customers`** — a common source of
"user not found" bugs. Every customer endpoint branches on it (`customer.js` create/validate/
details/update-notification-token/delete, `auth.js`).

**Customers are CENTRAL:** `utils/app-name-helper.js getCustomerAppName` **always** returns
`req.app.db['shoofi']`, ignoring `appName`. This is **intentional — do NOT "fix" it** to use
the store DB; that would fragment a customer's identity per store. Per-store DBs matter only
for **orders** (joined via `order.appName`).

## 2. Customer auth flow (phone + OTP)
1. **Request** — `POST /api/customer/create` (`customer.js`): generates a 4-digit
   `authCode`, upserts the identity, and sends the code. With no `channel` in the body (the
   customer and partner apps, and every older build), it goes on **both** SMS and WhatsApp
   (`user_verification` template). The courier app sends `channel: "sms" | "whatsapp"`, and
   then **only the chosen one** goes out (`services/customer/otp-channel.js` `otpChannels`,
   shoofi-server#541). WhatsApp-only has **no SMS fallback** when that send fails. That
   fallback is pending Sari's decision (CORE Known status).
   Test phones (`config/test-phones.js`) skip SMS and accept a fixed code. The reply never
   carries the code. Until 2026-10-30 the new-customer branch echoed the whole new doc, code
   included. The login screens read only `phone` and `isBlocked`.
2. **Verify** — `POST /api/customer/validateAuthCode` (`customer.js`): compares `authCode`,
   "clears" it on success, mints a JWT via `authService.toAuthJSON`. "Clears" means writing
   `authCode: undefined`, which the v3 driver stores as **null**. Prod 2026-10-30: null or missing
   on 16,899 customers, 370 store users and 255 drivers. The compare is loose (`==`, number
   stored vs string sent), so it runs only when **both** sides hold a code (`isCode`, CORE
   invariant 15). Without that check, `null == undefined` let a request carrying only a phone
   log in.
3. **Token** — `utils/auth-service.js generateJWT`: HS256 `jwt.sign({phone, id, exp})`,
   expiry ≈ **4 years**; the token is **persisted onto the user doc** (`token` field).
4. **Verification** — `routes/auth.js getTokenFromHeaders`: scheme `Authorization: Token <jwt>`;
   verifies signature, loads the user by app-type, and **enforces stored-token equality**
   (`customer.token !== token` → reject, `auth.js`). So `logout` (which nulls `token`)
   genuinely invalidates a session. Impersonation tokens (`imp:true`) bypass this check.
5. `auth.required` / `auth.optional` = `expressjwt`, `userProperty:"auth"` → handlers read `req.auth.id`.

Nothing else rides on verification. The AI-helper taste-profile merge is a **separate client
call after `updateUserToken`** (§5a) — `validateAuthCode` does not know it exists.

**`POST /api/customer/admin-create`** inserts `{phone, created}` into `shoofi.customers`
(via `getCustomerAppName`) and sends no code. For a phone that already exists, it returns that
customer's id, name, `isAdmin` and `isBlocked`.
- Callers: the three RN login screens, which call it in place of `customer/create` when
  `userDetailsStore.isAdmin()` is true. That is the monolith's "store admin orders for a
  customer" branch. The login screen opens only when `!authStore.isLoggedIn()`, so in practice it
  fires only from a stale `isAdmin` with no session. The partner's `deleteAccount` leaves that
  state, and the flow is already stuck there, because no code is sent. The admin web does not
  call it.
- Prod on 2026-10-30 had no customer doc in the last year that holds only `{_id, phone,
  created}`, which is what this route writes.
- Gate (CORE invariant 14): `ADMIN_CREATE` takes a dashboard role, OR a mobile token whose
  own record (routed by `app-type`) has `isAdmin`.

## 3. Admin auth (separate system)
`utils/admin-auth-service.js` + `routes/shoofi-admin-users.js`: `shoofiAdminUsers` with
**bcrypt password** (cost 10), `roles[]` (`master|admin|manager|operator|viewer|editor`),
access token **180m**, refresh **365d**, temp-reset **10m**. Endpoints: `login`,
`change-password`, `forgot-password` (6-digit code, 15-min expiry), `verify-reset-code`,
`reset-password`, `refresh-token`, `logout`. `checkAdminRole(roles)` reads `req.auth.roles`.
Unlike customers, admin verification **skips stored-token equality** (signature + user exists).

**Impersonation** — `POST /api/admin/impersonation/order-token` : **`master`-only**,
audited, mints a 15-min `imp:true` JWT to open the partner/driver/customer app as that user.
It does **not** overwrite the subject's stored token. **Keep the master gate + audit intact.**

## 4. Data model
- **`shoofi.customers`** — identity (`fullName`, `phone`, `email`, `language`), auth
  (`authCode`, `token`, `notificationToken`), `addresses[]`
  (`{_id,name,street,streetNumber,city,cityId,selectedCity,location{Point},floorNumber,
  apartmentNumber,entrance,notes,isDefault,isCurrentLocation,createdAt,updatedAt}` — `notes` is
  the courier landmark ≤ 200, the floor / apartment / entrance / street number ≤ 20, cleaned on
  add and update: CORE invariant 20), **`orders[]` snapshot**,
  referral (`referralCode`, `referral{clickId,inviterCustomerId,…}`), flags
  (`isBlocked`, `isDeleted`+`deletedAt`, `cashRestricted`), location (`cityId`, `cityAreaId`),
  `schoolProject{…}`, marketing (`marketingPushOptOut` + `marketingPushOptOutUpdatedAt`; unset
  = opted in, §5b), `confirmedAddressId` (string `addresses[]._id` of the last delivery order's
  saved address; unset = none — CORE invariant 19). **No `tokenExpiry` field** — expiry lives only inside the JWT.
- **`schoolProject{schoolId, classId, isActive, studentIds[]}`** (school-project / "مدارس"
  customers; all ids are strings). `isActive` alone puts the customer app into school mode
  (schools category, pickup-only cart, student card at checkout); the card / student picker
  (2+ students) is filled only from `studentIds` → `POST /api/customer/get-students-by-ids`,
  which joins `shoofi.students` (`isActive: true` only) → `schools` / `school-classes`
  (accessor `db.schoolClasses`) **per student**.
  - **`studentIds` is the sole source of enrollment.** Siblings in different classes or
    schools accumulate there: `create-school-project-batch` sends every existing customer
    through `enrollStudentOnCustomer` (`$addToSet` + `$set isActive: true`) whatever school /
    class they are in now; `add-student` also `$addToSet`s. Batch `action`: `added` (no
    `schoolProject` before) / `updated` / `unchanged`. Until shoofi-server#270 the batch
    *replaced* `schoolProject` when the uploaded class differed, unlinking the earlier sibling
    (10 prod customers; repair: `scripts/link-missing-sibling-students.js`, dry-run default).
  - **Customer-level `schoolId` / `classId` are vestigial**: set once (filled only when
    missing, never overwritten) and read by no app; the only server reads are dead maps in the
    `routes/order.js` school-orders report. Do not build on them.
  - **Invariant: `isActive` is false whenever no student is linked; re-adding a student
    re-activates.** The admin deletes (`delete-school-project-customer`,
    `delete-all-school-project-students`) pull the id and then call
    `deactivateCustomersWithoutStudentsSafely` (`services/customer/school-project-enrollment.js`;
    filter `studentIds.0 $exists:false`, so a concurrent re-add wins). **Being on an uploaded
    class list means active:** a re-upload deliberately overrides a manual toggle-off (decided
    2026-10-03), even when the id is already linked. Before this invariant, deletes left
    `isActive: true` with `studentIds: []` — an empty checkout student card;
    `scripts/deactivate-school-customers-without-students.js` (dry-run default) sweeps those.
  - **`toggle-school-project-active` is account-wide** (`toggleSchoolProjectActive`): the admin
    student list sends the *student* `_id` as `customerId`, so it resolves by customer `_id`
    first, then by `schoolProject.studentIds`; no school/class equality check. Toggling one
    child's row turns school mode off/on for the whole customer (every linked sibling).
  - **One enrollment path: `enrollStudentByPhone`** (`services/customer/school-project-enrollment.js`)
    — student by phone + school + class (found → reused; the batch upload refreshes its name
    and `isActive`, the registration sync does not), customer by phone (found →
    `enrollStudentOnCustomer`, else created with `schoolProject`). Both
    `create-school-project-batch` and the Google-Form sync call it.
- **School registrations (Google Form → students)** — `services/school-registrations/`
  (`normalize.js`, `sheet.js`, `registrations.js`), cron
  `utils/crons/school-registrations-sync-cron.js` (every 15 min, Asia/Jerusalem, Redis lock
  `cron:school-registrations-sync` shared with the admin's write buttons), admin API
  `routes/admin/school-registrations.js` (`/api/admin/school-registrations…`, `auth.required` +
  `checkAdminRole`, audited with `fullName`/`phone` omitted), admin screen "רישומי תלמידים"
  (delivery-web `src/views/admin/schools/SchoolRegistrations.tsx`).
  - **Source: the sheet's PUBLIC CSV export** (`/gviz/tq?tqx=out:csv&sheet=…`), no Google
    credentials — the product owner's choice. ⚠️ **Anyone with the link can read every
    student's name and phone.** The sheet id is therefore kept off the publicly readable
    `shoofi.store{id:1}` (returned whole by unauthenticated `GET /api/store/get/shoofi`) and
    off `/api/admin/school-settings` (no auth): it lives in
    **`shoofi.school-registration-settings{_id:"sync", enabled, sheetId, sheetName}`**, read and
    written only via `/api/admin/school-registrations/settings`. Never log names or phones.
  - **Kill switch:** nothing runs until a `sheetId` is saved; `enabled: false` stops the cron and
    "sync now". The cron is registered with the others (`ENABLE_CRONS`) but is inert in prod
    until configured.
  - **`shoofi.school-registrations`**, one doc per sheet row: `rowKey` (sha256 of canonical
    timestamp + raw phone + raw name; unique), `sheetRow` (display only), `raw{timestamp, name,
    school, class, phone, owner, classCode}` exactly as in the sheet (columns mapped **by header
    text**, a missing required column fails the run), `normalized{school, class, phone, name}`,
    `match{schoolId, classId, candidates{schools[], classes[]}}`, `status`, `issues[]`,
    `studentId`, `customerId`, `enrolledElsewhere`, `resolvedBy`, `history[]`,
    `createdAt/updatedAt/lastSeenAt`. Runs: **`school-registration-sync-runs`**
    (`startedAt/finishedAt/ok/error/counts`).
  - **Statuses:** `added` (new student) · `already_enrolled` (student existed for phone + school
    + class; linked if it was not) · `needs_review` · `invalid` (`invalid_phone`,
    `missing_name`) · `ignored` · `error` (enroll threw; retried every sync). Issue codes:
    `school_not_found`, `school_ambiguous`, `class_not_found`, `class_ambiguous`,
    `invalid_phone`, `missing_name`, `duplicate_row` (same phone + name on an earlier row: same
    class → auto-`ignored`, else review), `enrolled_other_class` (the same child — phone + name —
    already a student in another class: review, never a second student), `enroll_failed`.
  - **Re-sync rule:** `added` / `already_enrolled` / `ignored` and any `resolvedBy` row are
    final — only `lastSeenAt` moves. Unresolved rows are re-matched every sync (a new alias or
    class can resolve them; changed raw values are re-read). Writes are compare-and-set on
    `updatedAt`. A fetch / parse failure (HTTP ≠ 200, HTML instead of CSV — the sheet stopped
    being public —, missing columns) records a failed run and **changes no row**.
  - **Matching:** fold only safe differences (NFKC — prod class names are stored with a
    *decomposed* hamza, ا + U+0654 —, Arabic-Indic digits, أ/إ/آ→ا, ة→ه, ى→ي, quotes /
    parentheses / harakat, a leading "مدرسة" and trailing "الابتدائيه…", a leading "الصف", the
    leading "ال" of each word; built-in alias אלמנאר → المنار). **Auto-match only when exactly
    one school and exactly one class of it match.** A section-less grade ("الرابع") or a digit vs
    letter section ("الرابع 2" vs أ/ب) is **never guessed** → `class_ambiguous` with candidates.
    The class-code column is appended when the class text has no section.
  - **Aliases** (`shoofi.school-registration-aliases`, unique `(type, schoolId, key)`):
    `{type:"school", schoolId:null, key, targetId}` / `{type:"class", schoolId, key, targetId}`,
    written only when an admin resolves a row with "remember this spelling"; checked before the
    fold match.
  - **Never auto-create schools or classes.** The admin creates them in the schools screens,
    then resolves the row or presses retry.
  - **Roles on the schools section (decided 2026-10-04): `viewer` works it, and stays read-only
    everywhere else.**
    - Server: the registration routes take `SCHOOL_SECTION_ROLES` = master/admin/manager/viewer;
      the sync-settings **write** takes master/admin/manager only (`SYNC_SETTINGS_WRITE_ROLES`).
    - **The older school routes take the same list since 2026-10-30.** Before that they had
      no auth at all. The guard is `SCHOOL_ADMIN` from shoofi-server
      `services/customer/admin-access.js`, placed on each route. It covers:
      - `GET/POST /api/admin/schools`, `PUT/DELETE /api/admin/schools/:id`,
        `GET/POST /api/admin/schools/:schoolId/classes`, `PUT/DELETE …/classes/:classId`;
      - `POST /api/admin/school-settings` (hours **and** the #271 payment-methods deny-list);
      - `GET /api/customer/schools`, `POST /api/customer/{school-classes, school-students,
        add-student, create-school-project-batch, delete-school-project-customer,
        delete-all-school-project-students, toggle-school-project-active}`.

      `POST /api/payments/admin/school-students` is gated by shoofi-server#352.
    - Only the admin web calls those routes. Its interceptor sends `Bearer` + `app-type:
      shoofi-admin` and overwrites the `shoofi-shopping` that the add-student and upload calls
      set. `customer/schools` and `customer/school-classes` have had no caller since the admin
      web moved to `/api/admin/schools` (delivery-web 8221ddf). No customer-app build ever
      called them.
    - The list is a copy of the registration router's, because that router opens Redis when
      required. `test/integration/school-admin-auth.js` fails if the two drift. A token that is
      only `accountant`, `senior`, `operator` or `editor` is refused. Prod has one
      accountant-only account, and the sidebar never showed it the section.
    - **Still open, on purpose:** two customer-app reads. `GET /api/admin/school-settings` is
      read by the cart, and the same values are already public on `GET /api/store/get/shoofi`.
      The other is `GET /api/admin/check-order-time-valid`.
    - **Still open, not decided:** `POST /api/customer/get-students-by-ids`. School mode calls
      it with the customer's token, and it returns name and phone for any student id it is
      given. Scoping it to the caller's own `schoolProject.studentIds` is a separate change.
    - The teacher routes (`/api/admin/teacher/{create,get-list}`, `routes/teacher.js`) take
      every dashboard role (`DASHBOARD_ADMIN`). Nothing calls them, and prod has no `teachers`
      collection.
    - Client (delivery-web): the sidebar is the only role gate (`components/Sidebar/menu-access.ts`:
      `SCHOOLS_MENU_ITEMS` carry admin/manager/viewer); routes are not role-guarded except the
      accountant redirect. School settings are read-only for a viewer in the UI
      (`canEditSchoolSettings`) — client-side only for the hours / payment methods: the
      server's `POST /api/admin/school-settings` takes the whole section list, viewer included.
    - Audit: school writes are in the admin-audit map (`category: "schools"`), including the
      student routes in `routes/customer.js` (names, phones and the uploaded list omitted). The
      actor is the admin token's claims as **decoded, not verified** by the audit middleware.
      Since 2026-10-30 these routes also run `auth.required`, so a forged token is refused
      before the write; the audit row alone still proves nothing.
    - Roles are a free-form array on `shoofi.shoofiAdminUsers.roles`; the UI's list is
      admin/manager/senior/operator/viewer/editor/accountant (+ `master`, DB-only). There is no
      server-side canonical list. `checkAdminRole` is an OR over the list, except that `master`
      passes every gate (`hasAdminRole`, since 2026-11-02).
  - Prod read-only dry run: `scripts/school-registrations-dry-run.js --env <abs path>` (runs the
    real sync against an in-memory copy). 2026-10-04: 60 rows → 4 added, 29 already enrolled,
    21 review (17 `class_ambiguous`), 3 invalid phones, 3 duplicates ignored.
- **`shoofi.storeUsers`** (partners) — `phone`, `appName`, `roles[]`, `token`, `authCode`.
  ⚠️ **`storeUsers` is the accessor, not the collection.** `db.storeUsers` is bound to the
  collection literally named **`store-users`**
  (`services/database/DatabaseInitializationService.js:49`); same trick for
  `db.persistentAlerts` → `persistent-alerts`, `db.shoofiAdminUsers` → `shoofi-admin-users`,
  `db.customerCampaigns` → `customer-campaigns`, `db.deliveryConfig` → `delivery-config`.
  A mongosh query or a hand-written seed against `shoofi.storeUsers` therefore hits an empty
  collection and **fails silently** — zero memberships, `error_code: -7` on login, and no
  error anywhere saying why. The repo's own `find-test-users.js:37` has this bug and always
  reports "no store users found"; don't use it to check your work.
  One phone can map to **multiple** store docs → OTP is propagated with `updateMany`.
  The only code path that inserts one is `POST /api/customer/store-users/:appName` (admin web,
  §C4). Its `token` is the live session (CORE invariant 2), so no admin reply carries it.
- **`delivery-company.customers`** (drivers) — `role`, `isActive`, `companyId`,
  `personalSupportedAreas` (delivery-owned field).
- **`shoofi.shoofiAdminUsers`** — `phoneNumber`, `password`(bcrypt), `roles[]`, `refreshToken`,
  `resetCode`+`resetCodeExpiry`, `isFirstLogin`.
- **`shoofi.tasteProfiles`** (AI helper) — one doc per owner, `owner: {customerId}` **or**
  `owner: {deviceId}`; `stated`, `confirmed`, server-only `inferred`, `people` (≤ 8 family
  members the customer orders for: name, relation, what they don't eat, tagged dishes) and
  `family` (the onboarding's answer + the chat offer's dates and switch),
  `onboardedAt`/`skippedAt`/`createdAt`/`updatedAt`, `version: 1`. Not on the customer doc.
  Owner rules, merge and lifecycle: §5a.
- ⚠️ **`customers.orders[]` is a create-time snapshot with NO status** — never infer
  completion/revenue from it; join the store `orders` collection. Reuse
  `getSuccessfulOrdersByCustomerIds` (`utils/customer-orders.js`). See `docs/customer-orders-snapshot.md`.

## 5. Profile, addresses, notifications
Profile: `GET /api/customer/details` (joins store orders for a valid-order count),
`update`, `update-name`, `update-language`, `update-city-area` (resolves city from lat/lng
via `delivery-company.cities`). Addresses: `controllers/customerAddressController.js` —
add/get/update/delete/setDefault on the `addresses[]` subdoc. setDefault validates first — a
malformed id (`"current-location"`, junk) is 400, an unknown customer or address 404, a
current-location row 400 — and only then clears every default and sets the one (by the row's
stored `_id`, ObjectId or string). `PUT` also answers 400 to a malformed id before it clears
any default, and add / update answer 400 to `isCurrentLocation: true`: a current-location pin
is never a saved address (CORE invariant 19, 2026-11-10). Add and update both pass the body through `cleanAddressFields`
(`services/customer/address-fields.js`): `notes` trimmed + whitespace collapsed + ≤ 200;
`floorNumber` / `apartmentNumber` / `entrance` / `streetNumber` trimmed + ≤ 20; numbers
stringified; an unsent key stays unsent. Add builds an explicit field list (`buildAddress`) and
keeps `apartmentNumber` / `entrance` only when sent; update `$set`s every sent key on
`addresses.$` (minus `_id`). The customer app's add-address sheet sends the whole form, so all of
these arrive together. At checkout the app sends the selected address object, so the note lands
on the order as `order.order.address.notes` — a snapshot; a later edit doesn't touch past orders
(CORE invariant 20). `delete` also unsets `confirmedAddressId` when it named the deleted row; `update`
keeps the row's `_id` and so the confirmed address. `GET /details` returns `confirmedAddressId`
(string | null) to the customer app only. Order creation sets it (CORE invariant 19,
shoofi-server `docs/confirmed-delivery-address.md`). Order creation also seeds `addresses[]` for a
customer who has none — only with a real address (street + location, not GPS-only), always with
an ObjectId `_id` (`addressToSaveFromOrder`); a town-only order seeds nothing. Push tokens: `update-notification-token` — writes `notificationToken` on the
identity doc `req.auth.id` names, and **for a partner then mirrors it onto every sibling
`storeUsers` doc sharing that phone** (`updateMany`, self excluded). The mirror exists
because a new-order push is addressed to the token on the doc of *the store that got the
order*, while the app only ever registers the doc it is logged into — without it, a store
the owner hasn't opened on this device never pushes at all. Because of the mirror, a push to
*several* stores at once must dedupe by token, or an owner's tablet gets one copy per store.
The partner inbox push does this (`devicesFor` in shoofi-server
`services/partner-messages/audience.js`, domain `store-growth`). A partner registration may also carry the
tablet's alarm settings, `alarmSound` (one of the 8 bundled sound files) and `alarmRepeat`
(boolean): `alarmDeviceFields` (`utils/partner-alarm-device.js`) keeps only valid values,
they are `$set` next to the token on the same doc AND in the mirror (they belong to the
device, like the token), and an old app that sends neither leaves what is stored alone.
Other app types never store them. Readers: the new-order push sound and the late
reminders (orders reference, NOTIFICATIONS). A **courier** registration
(`app-type: shoofi-shoofir`, the `delivery-company.customers` doc) may carry
`taskAlarmSound`, the new-task sound the courier picked: `courierTaskSoundFields`
(`utils/courier-task-sound.js`) stores one of the 7 bundled `task_*.wav` names, stores
`null` when the body sends `null` (the courier went back to the default), and stores
nothing when the key is missing (an older courier app) or the value is anything else. It
is `$set` on the courier's own doc only (no mirror). Reader: the courier new-task push
(delivery CORE invariant 28). Only the token and those two fields are
shared; each doc keeps its own `_id`, `token` and `roles`, so the per-store `recipientId`
addressing is unchanged. Guarded on a truthy token (an empty registration can't wipe the
siblings) and on the phone read off the *authenticated* doc, never the request body; a
failure there is logged, never fails the registration.

**Support reads customers through five admin-only routes** (CORE invariant 15, 2026-10-30), all
`auth.required` + `checkAdminRole(CUSTOMER_ADMIN_ROLES)`:

| Route | Admin web caller | Reply |
|---|---|---|
| `POST search-customer` | `CustomerSearch.tsx`, the coupon/draft customer pickers | rows + `status.{isLoggedIn, isTryingToLogin, authCode}`; no `token` |
| `GET /:customerId` | `getCustomerDetailsApi`, `CouponForm` | name, phone, flags, `deletedAt`, addresses |
| `GET /:customerId/status` | `getCustomerStatusApi` | `badges` |
| `GET /:customerId/whatsapp-summary` | `getCustomerWhatsappSummaryApi` | the respond.io mirror's summary |
| `POST /:customerId/update-address-to-current-location` | support's location fix | writes the order and the booking (never `isCurrentLocation`); moves a saved row only when the order went to a real one, never adds one (`customerAddressSkipped`) — CORE invariant 19 |

- `status.authCode` is the customer's pending OTP. Support shows it on purpose ("מנסה להתחבר
  (code)"), so the reply includes it only for a dashboard role (`mayReadPendingCode`). Prod
  2026-10-30: 2,023 customers hold one. Of those with a WhatsApp send on record, 3 are under a
  day old and 1,048 are over 30 days old.
- The RN apps' legacy `search-customer` screens (`stores/admin-customer`) get 403. They
  `.map` the reply as an array, and it has been `{ customers, pagination }` since 2025-06, so
  they threw on every result already.
- No app reads a customer by id (checked in the three RN apps and the website at origin/main,
  2026-10-30). The customer app uses `GET /details` for itself, so a customer token gets 403
  for its own id too.
- `search-customer` is unaudited (a POST missing from `admin-audit-routes.js`). The address
  fix is audited: 277 since 2026-04-14, 51 of them by viewer-only staff.

⚠️ **`getCustomerAppName(req, appName)` ignores both arguments and always returns the
`shoofi` DB** (`utils/app-name-helper.js`) — it is a customer-only helper, so
`getCustomerAppName(...).customers` resolves the identity doc **only** for
`app-type: shoofi-shopping`. A partner's id belongs to `shoofi.storeUsers` and a driver's to
`delivery-company.customers`, so the same expression silently matches **no document** for
those two apps — a write no-ops and a read returns null, neither of them erroring. Resolve
identity by `app-type` the way `validateAuthCode`, `delete` and `update-notification-token`
do. `POST /api/customer/logout` was the live instance of this: it nulled `token` /
`notificationToken` on `shoofi.customers` unconditionally, so partner and driver sessions
were never revoked server-side (only the client dropped its local copy) and their push
tokens accumulated indefinitely — fixed in shoofi-server#47.

**Logout is phone-wide for partners.** One partner identity is one `storeUsers` doc *per
store*, and `switch-store` mints a token onto the target store's doc without clearing the
previous one — so clearing only `req.auth.id` leaves a valid ~4-year token on every store
the session visited. `logout` therefore also `updateMany`s `token` / `notificationToken` to
null across every `storeUsers` doc sharing the phone (guarded: a failure there is logged,
never fails the logout). Consequence for reasoning about sessions: a partner logging out on
one device ends that identity's sessions on **all** its stores and devices, and the push
token mirrored across the sibling docs above dies with it — the sweep is what keeps the
mirror from outliving the logout.

## 5b. Push campaigns — who a send reaches, scheduling, the cap (`shoofi.customer-campaigns`)
The admin's קמפייני פוש screen (shoofi-delivery-web `views/admin/customer-campaigns/`) creates
campaigns, and `executeCampaign` / `startCampaign` send them, one `sendNotification` per
recipient, `CAMPAIGN_SEND_CONCURRENCY` (default 20) at a time. CORE
invariants 10 and 11 hold the rules. This section has the depth.

| Route | Auth | What |
|---|---|---|
| `POST /api/customer-campaigns/:id/execute` | `...adminOnly` | claim (awaited) → answers `{started, startedAt}`; then in the background (`startCampaign` → `sendClaimed`): audience → opt-out + cap filter → holdout → audience record (alongside) + send loop (`execution.progress` every 250) → `completed` |
| `POST /api/customer-campaigns`, `PUT /:id` | `...adminOnly` | `holdout: { pct }` validated 0–50 (`normalizeHoldoutInput`), 400 outside, never clamped |
| `POST /api/customer-campaigns/:id/schedule` | `...adminOnly` | future-date check, then `status: 'scheduled'` + Date `scheduledDate` (never from `in_progress`/`completed`) |
| `POST /api/customer-campaigns/:id/unschedule` | `...adminOnly` | `scheduled` → `draft`, atomically; 400 once the cron has claimed it |
| `PUT /api/customer-campaigns/:id` | `...adminOnly` | 409 while `in_progress` (the form saves its whole state, status included) |
| `GET/PUT /api/customer-campaigns/push-cap-config` | `...adminOnly` | the cap; PUT validates (`LIMITS` maxPushes 1–50, windowDays 1–60, integers), no upsert, `updatedBy` from `req.auth.id` |
| `GET/PUT /api/customer/marketing-preferences` | `auth.required`, customer app-type only | the customer's own `marketingPushOptOut` (boolean only) |

**Scheduling, end to end.** In the admin form, status "פעיל" plus scheduling "מתוזמן" saves
the campaign and then calls `/:id/schedule`. Only that call sets `status: 'scheduled'`, and
before 2026-10-28 the admin never called it. The datetime-local value is sent as typed
(`"2026-10-28T21:30"`, Israel wall clock) and `toScheduledDate` reads it with
`moment.tz(value, 'Asia/Jerusalem')`. An ISO instant (what older clients sent, and what prod
stores: 4 `scheduled`-type campaigns, all strings like `"2026-10-27T20:01:00.000Z"`) is kept as
that instant. The cron (`*/5`, started in `app.js`'s `shouldRunCrons` block) takes the Redis
lock `cron:scheduled-campaigns` for 4 minutes, finds `status: 'scheduled'` with
`scheduledDate <= now`, and calls `executeCampaign` with that same filter as its claim. The
lock only stops two instances scanning at once. The claim is what prevents a double send, and
it still holds after the lock expires mid-run.

**Run length.** An all-customers campaign runs about 50 minutes (sequential sends to ~18.9k
customers, prod 2026-10-27), so it routinely outlives the lock. A deploy or crash mid-run
leaves the campaign `in_progress` for good, partly sent. Prod had 11 such campaigns on
2026-10-28, May–August 2026 plus one from 2025-10. Nothing resets them, and they can't be
re-executed. That is an observation, not a reviewed verdict, so ask before acting on it.

**The cap's count.** `countRecentMarketingPushes` makes ONE streamed scan:
`{createdAt >= cutoff, "data.campaignId": {$exists: true}}` with projection `recipientId`,
counted in memory against the audience set. It is served by a **partial index**,
`campaign_createdAt_partial` = `{createdAt: 1}` over `{"data.campaignId": {$exists: true}}`
(`CAMPAIGN_CREATED_AT_INDEX`), built in the background once per process by
`ensureNotificationIndexOnce` and never awaited, so the first run after a deploy may still scan.
Keep the `$exists` predicate in the query, or the planner can't use a partial index. Before
2026-10-29 `shoofi.notifications` had **only the `_id` index in prod** (5.3M rows), and every
campaign run read all of it. The other indexes in shoofi-server
`utils/migrations/create-notifications-collection.js` were never applied, so a per-customer
query (`recipientId`, e.g. `/api/notifications/stats`) is still a collection scan per call.
Prod volume: ~2.65M campaign records all-time, ~67k in a week. A failed count fails the campaign (`status: 'failed'`), so it never sends
uncapped.

**What counts as marketing.** Only `customer-campaigns` sends. The admin's raw
`/api/notifications/send*` and the coupon-campaign sends do not set `data.campaignId`: they
neither count toward the cap nor get capped or opt-out filtered. Partner and driver campaigns
(`appType` `shoofi-partner` / `shoofi-shoofir`) skip both rules (`isCustomerAudience`). The full list of sends outside the
opt-out, cap and holdout, and the missing SMS/WhatsApp opt-out: §5p.

**Preview ≠ reach.** `audience/preview` and `audience/users` still count the raw audience. The
skips appear only in the execution result (`execution.skippedOptOut`, `skippedCapped`,
`pushCap`, `holdoutCount`) and in the list's results column.

**Holdout and the audience record (CORE invariant 13).** Why: prod sent ~66.7k campaign pushes
to ~18.9k customers in the week to 2026-10-28, and last-touch attribution credits a push with
orders that would have happened anyway. A holdout gives the baseline.
- *Sizing (prod, read-only, 2026-10-28):* 216 executed campaigns, all `shoofi-app`; audience
  median 14.9k, p10 4.3k, max 18.9k; 176 `all`, 40 `all` + city area, 7 `selected`, 4 `rules`.
  The only campaigns under 2000 were 7 manual sends of < 50, hence `MIN_AUDIENCE = 200`: a 5%
  holdout of the smallest real campaign (4.3k) is still ~215 customers.
- *Assignment* is `assignHoldout(campaignId, policy.userIds, campaign, isCustomerAudience)` →
  `{treatedIds, holdoutIds, pct, requestedPct, skippedReason}`. `applyMarketingPushPolicy` also
  returns `optedOutIds` / `cappedIds` (the counts are their lengths), which become the
  `opted_out` / `capped` rows.
- *The write* is `recordAudience(shoofiDb, campaignId, {treated, holdout, capped, optedOut}, at)`
  → `{rows, errors, error}`; started before the send loop, awaited after it (and in the
  failure path), so it neither delays nor can fail the send. A duplicate-key write error is not
  counted as lost (`lostWrites`); any other row error is, and a chunk-level error (network)
  counts the whole chunk.
- *Retries:* the only re-execution path is a `failed` campaign (claimable again; an
  `in_progress` one stuck by a crash is not, see Run length). The second run re-sends to
  everyone eligible. That is #335's behaviour, not changed here, and the cap counts the first
  run's pushes. Row outcome: unchanged groups stay; capped/holdout → treated if this run pushed
  them; treated stays treated with its first `at`.
- *Storage:* ~67k rows a week, ~3.8M at the 400-day TTL steady state. No row is deleted with a
  customer account (it holds two ids, a group and a date; the soft-deleted customer doc and the
  campaign's `shoofi.notifications` records stay too). The TTL is what removes rows.
- *Admin:* "קבוצת ביקורת %" on the campaign form (shoofi-delivery-web
  `views/admin/customer-campaigns/HoldoutField.tsx`, `parseHoldoutPct` mirrors the 0–50 rule),
  and `קבוצת ביקורת: N` / `ללא קבוצת ביקורת (קהל קטן)` / audience-record errors in the list's
  results column.

## 5a. AI-helper taste profile — owner, merge, lifecycle (`shoofi.tasteProfiles`)
The customer app's floating persona **شوفي / שופי** runs a short taste onboarding and keeps
the answers server-side (design: shoofi-server `docs/ai-helper.md`). This domain owns **whose**
profile it is and how it moves across login, logout and deletion; what a profile does to
suggestions is menu-catalog's.

| Route (`routes/ai-helper.js`) | Auth | Owner / caller |
|---|---|---|
| `GET /api/ai-helper/profile` | `auth.optional` | customer token, else `device-id`; neither → `200 {profile: null, deliveredOrders: 0}` |
| `PUT /api/ai-helper/profile` | `auth.optional` | same; neither → `400` |
| `POST /api/ai-helper/merge` | `auth.required` | customer token only — no token `401`, partner/driver token `403` |
| `GET /api/ai-helper/facts` | `auth.required` | customer token only (`403` otherwise) |
| `GET /api/ai-helper/cuisines` | `auth.optional` | no owner — location only |

**Owner resolution** (`ownerFromRequest`, `services/ordering-intelligence/taste-profile.js`):
- **Customer** — `req.auth.id`, only when `app-type` is absent or `shoofi-shopping`, stored as
  `String(req.auth.id)`. Same guard as `routes/for-you.js`: `auth.optional` resolves partner
  (`storeUsers`) and driver (`delivery-company.customers`) tokens too, and their ids are not
  customers', so such a token counts as no login — it falls to the device id, and `merge` /
  `facts` answer `403`.
- **Visitor** — `deviceIdFromRequest`: the `device-id` **header only**, trimmed, 8–200 chars,
  else no owner. The customer app generates it once (`utils/http-interceptor`, AsyncStorage
  `@storage_deviceId`, `device_<id>_<ts>_<rand>` — not a UUID) and sends it on every request;
  nothing in the app clears it, logout included. The same header is already read by
  `routes/order-fraud-checks.js` (after the body's `deviceId` / `unique_hash`), `routes/stories.js`
  (the signed-out viewer key) and `routes/app-logs.js` (`user_visit_id`, orders CORE).
- **Accepted risk** (shoofi-server `docs/ai-helper.md`): the device id is a client string, so
  whoever sends it reads and writes that visitor profile. It is bounded by what a device owner
  can get: food preferences only, nothing account-derived — `GET /profile` returns
  `deliveredOrders: 0`, `facts` and `merge` need a customer token, and `publicProfile` returns
  `owner: {kind: "customer" | "device"}` (never the customer id or the device id) and never
  `inferred`.

**Storage.** Unique partial indexes on `owner.customerId` and `owner.deviceId`
(`partialFilterExpression: {$type: "string"}`), plus `updatedAt`; created lazily on first use
per process (`ensureIndexes`). ⚠️ `owner.customerId` is the 24-hex **string** of
`customers._id`, and every timestamp (`createdAt`, `updatedAt`, `onboardedAt`, `skippedAt`,
`inferred.computedAt`) is a UTC ISO **string** (`toISOString()`), not a BSON Date — join with
`String(_id)` and compare with ISO strings (cf. CORE invariant 5).

**Writes** (`saveProfile`). `PUT` builds its update from `stated`, `confirmed`, `onboardedAt`,
`skippedAt`, `people`, `family` only. `saveProfile` sanitises (`sanitizeStated`,
`sanitizeConfirmed`, `sanitizePeople`, `sanitizeFamily`), replaces `stated`, `people` and
`family` whole when sent, sets `confirmed.<key>` per key, and writes `owner` only through
`$setOnInsert` from the server-derived owner — `owner` and `inferred` are never read from the
body (test: "a client cannot set owner or inferred"). `inferred` is written only by
`refreshInferredIfStale`, for customer owners, lazily on `GET /profile` (details: the design doc).

**Merge** (`mergeDeviceIntoCustomer`, behind `POST /api/ai-helper/merge`):
- The device profile is found by the **header's** device id (`profiles.deviceIdFromRequest(req)`,
  never the body). No device profile, or no header → `{merged: false, profile: <the account's>}`,
  so a repeat call is a no-op (idempotent).
- `stated`: the account's wins field by field when non-empty (`mergeStated`; `null` and `[]`
  count as empty); no account profile yet → the device's.
- `confirmed`: the union; on a shared key the account's answer wins.
- `onboardedAt`: the earlier of the two; `skippedAt`: the account's if set, else the device's.
- `people`: the account's when it has any, else the device's; `family`: the account's when its
  `answer` is set, else the device's (never a union — two lists of "Mom" would duplicate her).
- Upserts the customer's doc, **then deletes the device doc** — the shared-phone guarantee: the
  next person to log in on that phone does not inherit it. The delete belongs to a successful
  merge only; if the call fails, the device profile stays on the server under that device id.
- **Not** inside `validateAuthCode`, and not on impersonation (below).

**App** (shoofi-app `stores/ai-helper`, `aiHelperStore`). Keeps a copy in AsyncStorage
`@storage_tasteProfile` for instant / offline routing.
- **Login:** `screens/verify-code` calls `aiHelperStore.mergeAfterLogin()` straight after
  `authStore.updateUserToken(...)` — **not awaited**, errors swallowed, so login never waits on
  it or fails because of it. It posts only when the cached profile's `owner.kind` is `"device"`,
  then refreshes from `GET /profile`. A failed merge is re-attempted only at a later login made
  while the cached copy is a device profile.
- **Impersonation:** `stores/auth/impersonation.ts` `consumeMasterLink` also calls
  `updateUserToken` but does **not** merge (verify-code is the only `mergeAfterLogin` caller), so
  a master operator's own visitor answers never land on the customer they open. Keep it so.
- **Logout / delete:** `stores/auth` `logOut` and `deleteAccount` call `aiHelperStore.clear()`
  (the in-memory profile and the cache key). `resetAppState` — the forced sign-out the
  general-server-error dialog runs on a 401 — does **not**; there the account's copy stays cached
  until the next `refresh()` replaces it with the device's profile (or null). The server keeps
  the account's profile across logout: it belongs to the account.
- **Deletion:** `POST /api/customer/delete` leaves the `tasteProfiles` doc in place — §7 item 10.

## 5c. Marketing content generation (`routes/marketing-generate.js`, CORE invariant 16)

| Endpoint | Gate | Notes |
|---|---|---|
| `POST /api/admin/marketing/generate` | master / admin / manager | `{subject:{kind,id,appName?}, channel, what: copy\|image, tone?, templateId?, model?, references?:{logo, productIds}}` (model: `nano-banana-2` default / `gpt-image-2` / `seedream-5`; 400 unknown, 409 `model_unavailable` when no bridge has `render-models`). copy → 200 `{variants, rejected, limits}`; image (banner / story / social only) → 202 the job. 400 bad channel, 404 no subject, 409 not promotable, 422 nothing passed the guard, 429 budget, 503 no AI backend |
| `GET /api/admin/marketing/generate/options?kind=&id=&appName=` | same | `{models[{id,label,maker,credits}], defaultModel, references:{logo:{url}\|null, dishes[{id,name,url}], menu[...]}}` — declared before `/:jobId` |
| `GET /api/admin/marketing/generate/:jobId` | same | `status` queued → generating → rendering → ready / failed (`errorCode`: `no_renderer`, `no_valid_copy`, `no_ai`); `copy`; `images[{id, lang ar\|he\|all, aspectRatio, status, url}]`. Reaps stale jobs and renders on read |
| `GET /api/admin/marketing/generate/:jobId/images/:imageId` | same | the bytes of a rendered image, fetched server-side from our CDN only (the CDN sends no CORS) |
| `POST /api/admin/marketing/generate/:jobId/revise` | same | `{notes?, model?}` ≤ 600; `model` without notes = the same brief drawn by another model. No notes = re-render the same brief and words; notes = a new brief told what to change, through the guard; a note about the logo sets `logoMark` by code (free when only the logo: 202 + `change {logo, said, free}`; 422 `no_store_logo`). 202 the job; 400 notes too long / not an image job; 409 `busy` or not promotable; 429 image limit |
| `POST /api/admin/marketing/generate/:jobId/versions/:versionId/restore` | same | 200 the job with that version current; the current result becomes a version. 404 no such version, 409 `busy` |
| `POST /api/admin/marketing/creative/sets` | same | creation set: `{subject, places[banner\|story\|social\|popup\|note\|push], timing{mode: now\|schedule, start?, end?}, note?, styleMode?, useInstagram?, useFieldStyle?, model?, references?}` → 202 `{data: Set}`; ONE director call, one picture job per banner/story/social (popup reuses the story's), copy for note/push. Refusals `{code, message_he}`: `places_empty`, `place_unknown`, `reel_from_story`, `story_needs_store`, `timing_bad\|past\|far\|end`, `note_too_long`, `budget` |
| `GET /api/admin/marketing/creative/sets/:id` | same | the poll: place `status` queued\|working\|ready\|failed + `stage_he`, derived from the jobs (no AI) |
| `PUT /api/admin/marketing/creative/sets/:id` | same | `{places?, timing?, note?, retry?, copy?, look?, choices?}` — a place added later uses the SAME plan; `copy` (note / push words) passes the guard. `look` (`"people"` \| null) and `choices` (the picture's pinned choices, `creative/choices.js`) take effect on the next picture made and are resolved again then; the people look is drawn for the set's `social` / `story` places; its other pictures (a banner, a popup of its own) are made WITHOUT people in the same idea (`isPlain`, `plainSide`, `plainPlanFor` → `plainPlan`), and `look_bad` is only a set with no post and no story. The set's public shape says `look`, `lookPlaces`, `choices`, `choicesPicked` |
| `GET /api/admin/marketing/creative/sets/pins` | same | «מה עוד חשוב לכם בתמונה» (2026-12-10, `creative/pins.js`): `?kind=&id=&appName=&places=a,b` → `{groups: [{id, he, ar, options: [{id, he, ar}]}]}` — only options the subject can have (store logo, ≥2 dishes); `text` only with the post. `POST …/sets {pins: {dishes?, logo?, bag?, text?}}` → `set.pins` + `set.logoMark`; 400 `pin_unavailable` \| `pins_bad`; ignored with the people look |
| `PUT /api/admin/marketing/creative/sets/:id` (ideas) | same | **The admin no longer asks for ideas** (2026-12-10: the idea cards were replaced by the chips above); the server path stays for a set left in `choosing`, which the admin finishes with «צייר עכשיו» = `{idea: "auto"}`. «רעיון לפני ציור»: `POST …/sets {ideasFirst: true}` plans 3 ideas (one director call per angle, `focus.ideaAngles`), draws nothing and parks the set in phase `choosing` with `ideas[{id, concept_he, why_he, words}]`; the picture jobs wait (`waitingForIdea`, skipped by `reapStaleJobs`). `{idea: id \| "auto", ideaChange?}` makes the set with that idea's plan and words (`presetWords`); `{moreIdeas: true}` plans another round. Refusals: 409 `not_choosing`, 400 `idea_unknown` \| `idea_change`; a retry while choosing is 409 `set_busy`. No usable idea → made the old way |
| `POST /api/admin/marketing/creative/sets` (post as a video) | same | `{postVideo: true}` (only with `social`; else 400 `post_video_bad`): the post is the presenters' reel — no picture job, `places[].reel / reelId`, started by `startReel` when the set is made (after the pick, with ideas first), caption by `runCopy`. The public place has `video: true` + `reel`; stage `approve` (status `queued`) while the stills wait for the person's yes; saved as a social post with `mediaType: "video"` (`copyVideoToManualMedia`) |
| `GET /api/admin/marketing/creative/sets/options` | same | what the ONE creation screen offers beyond a set's fields: `{looks, lookPlaces, choices: publicChoices()}`. Owner 2026-11-22: every screen that creates goes through the creation screen — the admin's «צור» and the weekly plan render the same picker (`create/ChoicesPicker.tsx`) |
| `POST /api/admin/marketing/creative/sets/:id/translate` | same | «תרגם מערבית» (2026-12-03): `{place: note\|push, ar: {title?, body}}` → `{place, he: {title?, body}}` — the Hebrew written from the Arabic now in the editor (`generate/copy.js` `translateCopy`, one AI call; facts only for Hebrew names). Nothing stored: the editor fills the Hebrew, `PUT …{copy}` checks and saves. Refusals: `copy_place`, `translate_bad`, `translate_failed` (502), `no_ai` (503) |
| `POST /api/admin/marketing/creative/sets/:id/save` | same | `{approve}` → `{itemId, places[{place, docId, editPath, state, error_he}], approved, approveError}`; idempotent; drafts via each place's own writer (CORE invariant 17) |

Data: `shoofi.marketingGenerations` `{what: "image", channel, subject, facts:{lines,name}, status,
copy, brief, assets[{id, lang, aspectRatio, status pending\|queued\|rendering\|rendered\|failed,
model, renderedModel, prompt, references, imageUrl, imageKey, bytes, renderBridgeId, renderClaimedAt, renderedAt, generationId}],
model,
rejected, backend, error, errorCode, revision:{notes, previousPrompt, previousCopy, by, at},
versions[{id, at, notes, copy, brief, model, assets}], renderCount, lastQueuedAt, createdBy, createdAt}`;
TTL 30 days on `createdAt`. The jobs' public shape adds `notes` and `versions` (newest first). Images:
`marketing-generate/<jobId>/<assetId>-<lang>-<ts>.<ext>` on the Spaces CDN.

Admin client: `shoofi-delivery-web` `src/apis/admin/marketing-generate.ts`,
`src/views/admin/marketing/components/ContentStep.tsx` (the step), `ImageSetup.tsx` (the model
picker and the logo / dish references, before a picture),
`src/components/admin/image-generation/` (`ImageRevision` — "עוד אפשרות" / "בקש שינוי" / earlier
versions — and `DesignGuidelines`, shared with the social posts screen), `content.ts` (what the form
gets; `subjectFromLink` = a form's link → the subject), `use-prefill-image.ts` (the banner /
story forms attach the image: the prefill, and `attachGeneratedImage` from the in-form bar),
`components/FormGenerate.tsx` (the step with `mode="form"`, rendered above each channel form's
`<form>` so Enter in it never submits the form). The prefill's
`copy` keys: `title_*` = push / note / banner title, `body_*` = push / note body, banner
description, story caption, social caption (`body_ar` only — posts are Arabic).

Channel `social` (2026-10-31): copy = body only, ≤ 280; image = ONE 1:1 render, no words, the
story's layout (`CANVAS` in `image.js`). No learned templates for it (the cron learns the in-app
channels only). The social post form (`views/admin/marketing/social/SocialPostForm.tsx`) uses a
story's 9:16 render when the post is a story.

## 5d. Marketing templates (`routes/marketing-templates.js`, CORE invariant 18)

| Endpoint | Gate | Notes |
|---|---|---|
| `GET /api/admin/marketing/templates?channel=&status=` | master / admin / manager | `{data: [{id, channel, status, name, summary, style, examples[{id, placement, imageUrl, words, rate}], uses, decidedBy, decidedAt}], limits}`; `status` is a comma list; 400 for an unknown channel |
| `POST /api/admin/marketing/templates/:id/approve` \| `reject` \| `retire` | same | suggested → approved / rejected, approved → retired; 409 `state` or `full` (4 approved) |
| `POST /api/admin/marketing/templates/run` | same | runs the daily job now; per-channel `{suggested, refreshed, dropped}` or `{skipped: too_few_sources \| too_few_images \| budget}`; 409 `locked` |
| `POST /api/admin/marketing/templates/from-picture` | same | multipart `image` (≤ 10 MB, type by its bytes) + `channel` banner\|story + `note`? → 201 a `suggested` template with `source.kind: "upload"`; 400 `channel` / `no_image` / `not_image`, 409 `full` (6 suggested), 422 `not_a_design` / `no_style` / `has_facts`, 429 `budget` |
| `POST /api/admin/marketing/templates/video` | same | multipart `video` (MP4 by its bytes, ≤ 60 MB) + `banner`? (its 16:9 version) + `reelStyle` + `name`? `summary`? `fits`? → 201 a `suggested` reel template `{reelStyle, fits, videoUrl, bannerUrl}`; 400 `style` / `no_video` / `not_video`, 409 `full` (8), 413. The list answers `reelStyles` and `limits.approvedReel` (8) |

Data: `shoofi.marketingTemplates {channel banner|story|note|push, status
suggested|approved|rejected|retired, name, summary (Hebrew), style (English), examples, uses,
createdAt, lastSeenAt, lastUsedAt, decidedBy, decidedAt, source? {kind: "upload", by, note}}`
(no `source` = learned); reel rows add `reelStyle, fits, video {url, bytes}, banner {url}?`, no TTL, no index. Uploaded pictures: `marketing-templates/<id>.jpg`. Admin client:
`src/apis/admin/marketing-templates.ts`, `views/admin/marketing/components/TemplatePicker.tsx`
("תבניות" in the "תוכן" step, which fetches nothing until clicked), and
`views/admin/marketing-templates/MarketingTemplates.tsx` — מרכז שיווק's "תבניות" tab
(`/admin/marketing?tab=templates`; `/admin/marketing/templates` forwards there).

## 5e. Marketing social channel (`routes/marketing-social.js`, CORE invariant 17)

| Endpoint | Gate | Notes |
|---|---|---|
| `GET /api/admin/marketing/social/config` | master / admin / manager | `{targets: {facebook, instagram: {ready, reason}}, maxCaption}` — the form warns before saving |
| `GET /api/admin/marketing/social/:id` | same | the post for its form (`publicSocial`: `source`, `status`, `state`, caption, format, targets[], results, media, link, marketingItemId, approval) |
| `POST /api/admin/marketing/social` | same | `{caption, format: post\|story, targets[], mediaType, mediaUrl, key?, mimetype?, bytes?, durationSec?, link?, marketingItemId?, ownPlan?, publishWhen?, publishAt?}` → 201 a draft. 400 `BAD_CAPTION` / `BAD_FORMAT` / `BAD_CONTENT` / `BAD_MEDIA` (not our manual-media CDN file) |
| `PUT /api/admin/marketing/social/:id` | same | same fields, while nothing went out (409 `ALREADY_SENT`); an approved one records `previousCaption` in `history` |
| `DELETE /api/admin/marketing/social/:id` | same | `status: "cancelled"` while nothing went out; it leaves the item. Once it went out: archived (`archivedAt`), off the hub and its item, still on the page |

Approve / revert are the item's and the drafts routes' (`channel = social`). Audited
`create_marketing_social_post`, `update_marketing_social_post`, `delete_marketing_social_post`.
Admin client: `shoofi-delivery-web` `src/apis/admin/marketing-social.ts`,
`src/views/admin/marketing/social/SocialPostForm.tsx`, the item card's social preview
(`MarketingItemCard.tsx`, `socialState` in `utils/marketing-approval.ts`).

**When a send fails** (2026-12-04, CORE invariant 17; shoofi-server `docs/social-posts.md`).
Row fields: `targets.<t>.{transient, errorCode, errorSubcode, failedAt}`, `nextRetryAt`,
`autoRetries`, `interrupted`, `instagramImageUrl`, `instagramFit: {from, to}`.

| Meta answer | Kind | Source |
|---|---|---|
| codes 1, 2 (unknown / service) · 4, 17, 341 (throttling) · 32, 80001, 80002, 613 (rate limits) | transient | Graph "Handling Errors", "Rate Limiting" |
| -1 / -2 with 2207001, 2207003 (*It takes too long to download the media*), 2207020, 2207032, 2207053 · 2207008 · 9007 / 2207027 · 9004 / 2207052 | transient | Instagram Platform "Error Codes" |
| `is_transient: true`, an HTTP 5xx with no Graph body, any non-Graph error (network, our CDN read), our own "still processing; try again" / container EXPIRED | transient | — |
| 190, 102, 10, 3, 200-299 (token, permission) · 368 policy · 506 duplicate · 100 invalid parameter · subcodes 2207004 / 005 / 006 / 009 / 010 / 023 / 026 / 028 / 042 (day's limit) / 050 / 051 / 057 · a container in ERROR · anything unknown | lasting | same tables |

Schedule: 2, 5, 15 minutes after each failure, then final. A person's «נסה שוב» (`publish-now`)
sends every unsent target and replaces a pending retry. `approval-queue.js` hands the item views
`social.nextRetryAt`; the admin reads a failure with `hub/social-failure.ts` (soft «ינסה שוב לבד»
chip while it is pending).

## 5f. Kopa: a store's customers and staff (`routes/kopa/customers.js`, read-only)

Kopa is the store till back-office web app (repo `shoofi-kopa`). It calls the server **like the
partner app**: a partner token (`Authorization: Token …`), `app-type: shoofi-partner`, the store
in `app-name` — or, since phase 4a, its own session (`Authorization: Kopa <token>`, §5g). Either
way the identity it proves is a `shoofi.storeUsers` doc. Logic is in
`services/kopa/customers.js`, tests in `test/integration/kopa/customers.js`, gates in
`services/kopa/access.js`. Nothing is written, and nothing is shared with an existing route.

| Method | Path | Gate | Reply |
|---|---|---|---|
| GET | `/api/kopa/customers?page&limit&q&sort=spend\|orders\|last&from&to` | `KOPA_REPORTS` | `{ customers: [{ customerId, name, phone, orderCount, totalSpend, firstOrderAt, lastOrderAt }], totalCount, page, hasMore }` |
| GET | `/api/kopa/customers/:customerId/orders` | `KOPA_REPORTS` | `{ customerId, orders: [{ _id, orderId, status, created, orderPrice, order: { receipt_method, payment_method } }], truncated }`, or **404** |
| GET | `/api/kopa/staff` | `KOPA_OWNER` | `{ staff: [{ _id, fullName, phone, isAdmin, roles, createdAt? }] }` |
| GET | `/api/kopa/staff/till` (phase 7c, `routes/kopa/staff-till.js`) | `KOPA_TILL` | `{ staff: [{ _id, fullName }] }` |

- **Gates.** `KOPA_REPORTS` = `auth.required` + `requireStoreMembership()` +
  `requireStoreRole("reports", "all")` (an owner holding `all` without `reports` passes);
  `KOPA_OWNER` is the same with `"all"` only (`utils/store-membership.js`).
  The store is `req.storeMembership.appName`, never the header again. A customer token with the
  customer `app-type` passes `auth.required` and is 403 at membership; with `app-type:
  shoofi-partner` it is a 401 (its id is not in `storeUsers`). `isAdmin` + a missing or empty
  `roles` array passes both gates (the legacy rule), and `"all"` is not a superset: an owner
  whose roles are `["all"]` only is 403 on the reports routes, as in the partner app.
- **Who is the store's customer.** Built from THIS store's `orders`, `COMPLETED_STATUSES` only,
  `isSchoolProject: {$ne: true}`, never from `customers.orders[]` (CORE invariant 5). Grouped on
  `String(customerId)`, so string and ObjectId ids are one row. Orders without a `customerId` are
  not counted. `from`/`to` (`YYYY-MM-DD`) are the store's business days
  (`getBusinessDayBoundariesForDateRange` on `store{id:1}.openHours`, as the payments screen and
  order history use); a bad date is a 400. First/last order are picked by instant, not by string.
- **`totalSpend` = Σ `orderPrice`** (the charged items price) over the counted orders, rounded to
  2 places. Not `total` (carries shipping, net of coupons and coins), not
  `originalOrderPrice`, and **no drive-in fee**: so it is lower than the payments screen's revenue
  for drive-in orders by design.
- **Identity join.** Only `fullName` and `phone` are projected from `shoofi.customers`. A customer
  with no central record still appears, named from the newest order's `customerDetails`
  (`name`/`phone`). `q` matches the name (case-insensitive) or the phone digits; search, sort and
  paging are on the server (limit max 200). Without `q`, only the page's rows are joined.
- **One customer's orders**: completed + cancelled, school-project and superseded Apple Pay
  placeholders excluded, newest first, capped at 500 (`truncated`). Both id forms are matched. No
  orders in this store is a 404 with the same body as an unknown or malformed id; nothing outside
  this store's `orders` is read, so the answer cannot say whether the person exists elsewhere.
- **Staff never carries a secret.** `shoofi.storeUsers.find({ appName }, { projection:
  STAFF_PROJECTION })` and then a field-by-field `toStaffRow`, so a `token`, `authCode`,
  `notificationToken` (or any field added later) cannot ride along. `roles` is `null` (not `[]`)
  for a doc with no roles array, because such an `isAdmin` doc passes every role gate.
  `createdAt` is the doc's `created` (the admin insert writes `created`), omitted when absent.
  The test asserts no `token` key with a fake that ignores projections.
- **The till's waiter picker (`GET /api/kopa/staff/till`, phase 7c).** A cashier assigns a waiter
  to a till order but cannot call the owner-only `/api/kopa/staff`, so this is a separate,
  narrower read; `/api/kopa/staff` keeps `KOPA_OWNER`. Gate `KOPA_TILL` = `requireStoreRole("cashier",
  "all")`, by partner `Token` or a Kopa session. It lists the store's `storeUsers` docs that would
  pass that gate themselves: `find({ appName, isAdmin: true })`, then
  `storeUserHasRole(doc, TILL_ROLES)` (`utils/store-membership.js`, the function the gate runs),
  so `isAdmin` + `cashier`/`all`, or the legacy no-roles / empty-roles admin. Reports-only,
  print-only and non-admin docs are not listed. The reply is `{ staff }` only, each row exactly
  `{ _id, fullName }`, sorted by name. `TILL_STAFF_PROJECTION` is `{ _id, fullName, isAdmin,
  roles }`: `isAdmin` and `roles` are read for the filter and dropped by `toTillStaffRow`;
  `phone`, `token`, `authCode` and `notificationToken` are never read. The test
  (`test/integration/kopa/staff-till.js`) pins that shape with a fake that ignores projections,
  and mounts the whole Kopa router to prove neither `/staff` path shadows the other (both are
  exact paths with no params). The list is narrower than what a till order accepts as `waiterId`
  (any `storeUsers` doc of the store, `services/kopa/till-orders.js`); it changes nothing there.

## 5g. Kopa phase 4a: staff sessions and PINs (`routes/kopa/auth.js`)

Kopa logs staff in **beside** the partner tablet, never through the partner flow. That flow
(`customer/create` → `validateAuthCode` → `switch-store`) rewrites `storeUsers.token`, and
stored-token equality (CORE invariant 2) then signs the same phone out of the tablet. Kopa keeps
its own sessions instead (CORE invariant 21). Logic: `services/kopa/auth.js` (code + sessions),
`services/kopa/pins.js` (PINs); gate: `services/kopa/access.js`; tests:
`test/integration/kopa/{auth,pins}.js`.

| Method | Path | Gate | Body → reply |
|---|---|---|---|
| POST | `/api/kopa/auth/request-code` | public | `{ phone, appName }` → 200 `{ message, expiresInSec: 300 }` (same for non-staff), 400 bad phone/appName, 429 `{ message, retryAfterSec }` (per phone or per IP, same shape) |
| POST | `/api/kopa/auth/verify` | public | `{ phone, appName, code: 6 digits }` → 200 `{ token, staff: { _id, fullName, phone, isAdmin, roles }, session: { _id, kind, expiresAt } }`, 401 for every miss |
| POST | `/api/kopa/auth/logout` | `Kopa` header | deletes THIS session only (idempotent 200); any other header 401 |
| PUT | `/api/kopa/auth/pin` | `KOPA_TILL` | `{ pin }` 4–6 digits → 200, 400, 409 (taken), 429 (too many 409s) |
| POST | `/api/kopa/auth/switch` | Kopa session + `requireStoreMembership()` | `{ pin }` → 200 `{ token, staff, session }` (`kind: "pin"`, 12 h), 401 `{ attemptsLeft }`, 429 `{ retryAfterSec }` |
| GET | `/api/kopa/auth/sessions` | `KOPA_OWNER` | `{ sessions: [{ _id, staffId, staffName, kind, createdAt, lastSeenAt, expiresAt, current }] }` |
| DELETE | `/api/kopa/auth/sessions/:id` | `KOPA_OWNER` | 200, or 404 (also for another store's session) |

- **Collections (central `shoofi`, `CENTRAL` in `services/kopa/store-data.js`).** `kopaSessions`
  `{ tokenHash, staffId, appName, phone, kind: "device"|"pin", deviceSessionId?, createdAt,
  lastSeenAt, expiresAt, pinFailures?, pinLockedUntil? }` (TTL on `expiresAt`, unique
  `tokenHash`); `kopaOtps` `{ phone, appName, staffId|null, codeHash|null, salt, attempts,
  createdAt, expiresAt, purgeAt, consumedAt, superseded? }` (TTL on `purgeAt`);
  `kopaStaffPins` `{ appName, staffId, hash, updatedAt, setConflicts?, setLockedUntil? }`
  (unique `appName + staffId`). Indexes are `ensureIndexes` background builds, never awaited.
- **The token** is 32 random bytes, base64url, **opaque — not a JWT** (the platform JWT secret
  is the shared literal; CORE Known status). Only `sha256(token)` is stored. A device session
  lives 30 days (fixed, no sliding), a PIN session 12 hours. `lastSeenAt` is written at most once
  a minute, fire-and-forget.
- **The login code**: **6 digits** from `crypto.randomInt` (the partner login keeps its own 4;
  a 4-digit code to Kopa is a 400), stored only as `sha256(salt:code)`, valid 5 minutes, 5 tries
  (each try is spent atomically before the compare), single use, and a new request closes every
  older open code for that phone + store. **For staff and non-staff alike** (a non-staff phone
  gets an OTP doc with `codeHash: null`, the same reply, the same limits, and no SMS):
  - request-code: 3 per phone per 10 minutes (counted on the OTP docs, across stores) and **20
    per `req.ip` per hour**. Both answer the same 429 `{ message, retryAfterSec }`.
  - verify: **at most 15 FAILED verifies per phone + store per 24 hours.** Each try takes a slot
    first, a success gives it back; past the cap every verify is the same 401 as a wrong code
    (the right code included, and the capped try never touches the OTP) until the window ends.
  - The two counters are fixed-window docs in `kopaOtps`, `{ _id: "requestIp|<ip>" |
    "verifyFail|<phone>|<appName>", kind: "limit", count, windowStart, purgeAt }`, chosen over an
    in-memory LRU so every server instance shares them. They have no `phone` / `createdAt`, so the
    OTP queries never match them, and the `purgeAt` TTL clears them. No index build is awaited.
  - **`req.ip` is spoofable here**: app.js has `app.enable("trust proxy")`, so `req.ip` is the
    left-most `X-Forwarded-For` entry, which a client can set unless the load balancer overwrites
    it. The per-IP limit is a cost brake, not a security boundary; the per-phone and per-phone +
    store limits are the ones a client cannot step around. The SMS is the
  partner login's (`utils/sms.js` `sendSMS` + `getVerifyCodeContent`), sent after the reply is
  decided and not awaited. No WhatsApp copy and **no test-phone bypass** (`config/test-phones.js`
  is not honoured). `setCodeSender` swaps the sender under `NODE_ENV=test` only.
- **The gate.** `KOPA_TILL` = `requireStoreRole("cashier", "all")`: **not `reports`**, so an
  accountant-only account cannot set a PIN, look up or create a customer profile, take payments
  or cancel at the till (same `isAdmin` + legacy no/empty-`roles` rule as every role gate).
  `kopaSession()` runs first in `KOPA_REPORTS` / `KOPA_OWNER` / `KOPA_TILL`.
  `Authorization: Kopa <token>` → the live session by hash (401 if none or expired), `app-name`
  required (400) and equal to the session's `appName` (403 "Session is for another store", even
  for a phone on both stores' staff), then `req.auth = { id: String(staffId), phone }` +
  `req.kopaSession`, and `auth.required` is skipped. Any other scheme (`Token …`) falls through
  to `auth.required` unchanged. `requireStoreMembership` / `requireStoreRole` then run as before,
  so membership and roles are re-read from `storeUsers` on every request: a removed staff member
  or a lost role takes effect at once. A Kopa token sent to a non-Kopa route is not a JWT:
  `auth.required` answers 401, `auth.optional` treats the request as anonymous. A session-lookup error is a 503, not a 401, so a DB blip does not log the till out.
- **PINs.** bcryptjs (10 rounds). Unique among the store's staff because the switch finds the
  staff member by PIN alone, so a 409 reveals that a colleague has that PIN: after 3 collisions
  in a row the caller's PIN setting is locked for an hour (429). The switch needs a Kopa session
  (a partner token is 401). Wrong PINs count on the DEVICE session (a `pin` session points at it
  via `deviceSessionId`): 5 wrong → 5 minutes locked, the right PIN included.
- **`verifyManagerPin({ shoofiDb, appName, pin, session?, callerStaffId? })`** → `{ ok, staffId,
  name }`. `ok` only for a live staff doc of `appName` that passes `storeUserHasRole(doc,
  ["all"])` (so a legacy `isAdmin` doc with no/empty `roles` passes, `isAdmin: false` never
  does). A non-manager's PIN answers exactly like nobody's. **Every call is limited:**
  - with `session` (the caller's `req.kopaSession`): the device lockout shared with the switch;
  - without one (a partner-token caller): `callerStaffId` (the caller's own `storeUsers._id`) is
    required, and 5 wrong manager PINs lock that caller in that store for 5 minutes. The counter
    is on the caller's `kopaStaffPins` doc (created with `hash: null` if the caller has no PIN; a
    hash-less doc never matches a PIN);
  - neither, or a `callerStaffId` that is not an id: `{ ok: false }` without reading any PIN.
  A locked caller gets `{ ok: false, locked: true, retryAfterSec }`, the right PIN included.

## 5h. Kopa phase 6: per-store customer profiles (`routes/kopa/customer-profiles.js`)

A store's own card for a customer it knows at the till. Store DB, `kopaCustomerProfiles`
(`STORE.CUSTOMER_PROFILES`), one doc per phone per store: `{ phone (0XXXXXXXXX, unique), name,
tags: [], idNumber, birthday ("YYYY-MM-DD"), email, notes,
standingDiscount: { type: "percent"|"fixed", value } | null, createdAt, updatedAt, createdBy,
updatedBy? }`. Logic `services/kopa/customer-profiles.js`, tests
`test/integration/kopa/customer-profiles.js`.

| Method | Path | Gate | Reply |
|---|---|---|---|
| GET | `/api/kopa/customer-profiles?q&tag&page` | `KOPA_REPORTS` | `{ profiles, totalCount, page, hasMore }` (50 a page, newest `updatedAt` first) |
| GET | `/api/kopa/customer-profiles/by-phone/:phone` | `KOPA_TILL` | `{ profile }`: this store's profile, else `{ profile: null }`. No `hint` field |
| POST | `/api/kopa/customer-profiles` | `KOPA_TILL` | `{ phone, name }` only → 201 `{ profile }`, 409 `{ profileId }` |
| PATCH | `/api/kopa/customer-profiles/:id` | `KOPA_OWNER` | any of name, phone, tags, idNumber, birthday, email, notes, standingDiscount → `{ profile }` |
| POST | `/api/kopa/customer-profiles/bulk` | `KOPA_OWNER` | `{ ids (≤ 500), set: { tags?, standingDiscount? } }` → `{ matchedCount, modifiedCount }` |

- **A store cannot look up a Shoofi customer by phone (owner decision, 2026-11-12).** These
  routes never read or write `shoofi.customers`; `profileByPhone`, `createProfile` and
  `updateProfile` take no central db handle at all. What a store sees is what it typed itself:
  - by-phone answers the same `{ profile: null }` for an unknown phone whether or not it has a
    Shoofi account, so it reveals neither a name nor that an account exists;
  - no profile stores or returns a central id. The `centralCustomerId` link (the first phase 6
    build) was dropped because nothing read it, and a non-null id in a reply said "this phone has
    a Shoofi account";
  - replies are built field by field (`toProfile`), so a stray field on a stored doc never rides
    along.

  The store's own app customers are named only in `GET /api/kopa/customers` (§5f), which joins
  `shoofi.customers` for ids in this store's own completed `orders`. Linking a profile to them
  later must go through those orders, never a central lookup by the typed phone. Pinned by
  `test/integration/kopa/customer-profiles.js`: `shoofi.customers` there is a spy that fails any
  call, and every reply is checked for central markers, `hint` and `centralCustomerId`.
- **Validation.** Phone: Israeli, normalised (`+972`, dashes, spaces). Name 1–80. Tags ≤ 20 of ≤
  30 chars, trimmed, de-duplicated, `set` replaces the array. `idNumber` ≤ 20 letters / digits /
  dashes. `birthday` a real past date ≥ 1900. Email ≤ 120. Notes ≤ 1000. Discount: percent 0–100,
  fixed 0–100000, rounded to 2 places. Unknown keys are a 400, so the till cannot send tags or a
  discount. The unique phone is checked before the insert (the index may not exist yet), and a
  duplicate-key race is the same 409.
- **`standingDiscount` is stored only.** Nothing in this phase applies it to a sale.

## 5i. Story media per language (`routes/stories.js`, CORE invariant 11)

shoofi-server `docs/stories.md`; the rules live in `services/marketing/story-media.js`
(`resolveStoryMedia`, `STORY_UPLOAD_FIELDS`), pinned by
`test/integration/story-media-per-language.js`.

| Field | Shape | Notes |
|---|---|---|
| `media` / `thumbnail` | `{uri, size, mimetype}` / `{uri}` | the shared file; with none of its own, a COPY of `mediaAR` (else `mediaHE`) — same uri |
| `mediaAR` / `thumbnailAR` | same / `null` | Arabic file, words + voice baked in |
| `mediaHE` / `thumbnailHE` | same / `null` | Hebrew file |
| `mediaType` | `image` \| `video` | one for every file; a mix is 400 `MEDIA_TYPE_MISMATCH` |

Add / update take the six files as multipart fields (50 MB, mp4 / mov / jpeg / png / webp);
update also `removeMedia=1`, `removeMediaAR=1`, `removeMediaHE=1`. No file left is 400
`MEDIA_REQUIRED`. A new or cleared file takes its thumbnail with it unless a new one is sent.
The drafts list's story `preview` (`services/marketing/approval-queue.js`) carries
`mediaAR`, `mediaHE`, `thumbnailAR`, `thumbnailHE`.

Clients: shoofi-app `components/stories/media.ts` (`storyMedia`, `storyThumbnail`,
`storyCaption`), used by `StoryViewer.tsx` and `StoriesBar.tsx`; shoofi-delivery-web
`AddEditStory.tsx` (three slots), `utils/marketing-prefill.ts` (`PrefillVideo.lang`,
`PrefillVideos` = one video or a lang-tagged list, `singleVideo` → Arabic for a social post),
`ReelPanel.tsx` `reelContent(reel, n, channel)` (a story gets both languages of a two-language
reel), `apis/admin/marketing-media.ts` `picksOf` (a story's Arabic + Hebrew made together are one
pick), `place-step.ts` `savedContentOf` (`videos` per language), `StoriesList.tsx` `storyThumbs`.

## 5j. Story bar order and the paid-story switch (`routes/stories.js` `/valid`, CORE invariant 11)

shoofi-server `docs/stories.md`; the order lives in `services/marketing/story-bar-order.js`
(`sortStoryGroups`, `groupPaidFirst`, `parsePaidFirst`), pinned by
`test/integration/story-paid-first.js`.

| Field | Where | Notes |
|---|---|---|
| `paidFirst` | `shoofi.stories` doc | boolean; `true` only from the admin's «ממומן — ראשון בשורת הסטוריז» switch; new docs get `false`; older docs lack it (= not paid) |
| `paidFirst` | each `/valid` group | `true` when any of the group's visible stories has it |

Tiers: `shoofi-stories` (0) → paid groups (1) → the rest (2); inside a tier
`storyStoreOrder.order` ascending (nulls last), then `storeAppName`. Writes: multipart
`paidFirst=true|false` on `POST /api/stories/add` and `/update/:id` (master / admin / manager);
anything but `true` / `"true"` / `"1"` is false; an update without the field keeps the saved value.

Clients: shoofi-app `components/stories/order.ts` `orderStoryGroups` (tiers first, then unseen →
video first story → server order), `components/stories/types.ts` (`StoreStoryGroup.paidFirst`,
`Story.paidFirst`), pinned by `__tests__/components/stories-bar-order.test.ts`;
shoofi-delivery-web `AddEditStory.tsx` (checkbox `story-paid-first`, not shown for
`shoofi-stories`, always sends the field), `StoriesList.tsx` (chip `story-paid-first-chip`), pinned
by `AddEditStory.paid-first.test.tsx`.

## 5k. The קידום page's «לוח» — one campaign's calendar (CORE invariant 17, 2026-12-04)

| Endpoint | Gate | Notes |
|---|---|---|
| `POST /api/admin/marketing/creative/sets` `{ itemId, ownTiming: true, places, timing }` | master / admin / manager | a set for ONE date joining the item: keeps `timing`; each saved place's own timing. 400 `own_timing_needs_item` / `own_timing_bad` |
| `PUT /api/admin/marketing/items/:id/places/:channel/:docId/time` `{ publishAt }` | same | `{ item }` (the item view). 404 `PLACE_NOT_FOUND` (not this item's), 400 `BAD_CHANNEL` / `PUBLISH_AT_PAST` / `PUBLISH_AT_FAR` / `PUBLISH_AT_SOCIAL_FAR` / `BAD_PUBLISH_AT`, 409 `NOT_MOVABLE` / `PLACE_CHANGED` |
| `GET /api/admin/marketing/items[/:id]` | same | each `channels[]` row now also carries `setId` (the set that saved that place, else null) |

Admin client (shoofi-delivery-web): the page's tab «לוח» (`MarketingItemPage.tsx`, `?view=calendar`, so `?back=`
returns to it) mounts `src/views/admin/marketing-items/ItemCalendar.tsx` over the pure
`item-calendar-model.ts` (`itemEntries`, `campaignDates` / `itemSpan` / `openingMonth`, `channelCounts`,
`canMove`, `weekDays` Sunday first, `defaultTimeFor`): month + week, the counter strip, «+» on a day from today
(`createLinksFor` = the card's `channelsForItem` list → `workspaceAddAtPath`, else the form + `?item=&at=`),
a place's panel («ערוך» = `editLinkFor`, the card's same edit; «העבר» = `movePlaceTimeApi`). Not built (owner's
next steps): an "N posts a week until a date" series, the store seeing it in the partner app, one social calendar
across קידומים.

## 5l. Public store rating from `customers-feedback` (data only, 2026-12-06)
`shoofi.customers-feedback` (written by `routes/customer-feedback.js`) has one row per rated
order: `appName`, `orderRating` 1–5, `deliveryRating`, `orderObjectId`, `createdAt`, … — 8,458
rows on 2026-12-06, every `orderRating` an int. shoofi-server
`services/store-analytics/store-rating.js` turns it into a per-store `rating` (average
`orderRating`, one decimal) + `ratingCount`, attached to every store card on home v2 and search
by `services/catalog/store-sort-data.js` (delivery reference §4, `docs/store-sort-data.md`).
- **`orderRating` only, never `deliveryRating`** — that is the courier's score
  (`services/store-analytics/reviews.js` documents why the two must not merge).
- **`MIN_RATINGS_FOR_STORE_RATING = 10`:** below it the store has no `rating`/`ratingCount` at all
  (absent, never 0). 78 of 117 visible stores qualified on 2026-12-06.
- All time, per `appName`; one `$group` (~300 ms from a laptop to prod), held in process memory
  30 min (`RATING_TTL_MS`) stale-while-revalidate — after the first fill no request waits for it.
- **Not shown anywhere yet.** Whether customers see ratings is an open owner decision; the field
  is there so a client can sort once that is decided.

## 5m. Push audiences — `targetAudience`, the six rule types, and their traps (CORE invariant 24)
Read from shoofi-server `origin/main` f23e3082 on 2026-12-11 (`models/CustomerCampaign.js`,
`controllers/customerCampaignController.js`). Found while designing the growth-manager operator.
None of the traps below is a reviewed verdict: they are how the code behaves today. Ask before
"fixing" one.

**Shape.** A `shoofi.customerCampaigns` doc carries
`targetAudience: { type: 'all' | 'rules' | 'selected', selectedUserIds: [string], rules: [{ type, parameters }] }`,
plus three top-level fields that also decide who is sent: `appType` (default `shoofi-app`),
`cityAreaId` (null = every area, `'none'` = customers with no `cityAreaId`, else that area, via
`buildCityAreaFilter`) and `channels` (default `{push: true, websocket: false, email: false, sms: false}`).
`CustomerCampaign.validate` only checks that `selected` has ids and `rules` has rules.

**The six rule types** (`getUsersByRule`; an unknown type logs and returns `[]`):

| `type` | `parameters` | Matches on `shoofi.customers` (a partner / driver campaign: its own collection, see the appType trap) |
|---|---|---|
| `new_registered_users` | `days` | `created >= now - days` (a real Date, so this one compares correctly) |
| `no_orders_ever` | — | `orders` missing or empty |
| `no_orders_within_period` | `days` | `orders` missing, empty, OR no `orders[].created >= cutoff` |
| `ordered_in_past_period` | `days` | some `orders[].created >= cutoff` |
| `order_count_range` | `min`, `max` | `$size: orders` in [min, max], only among customers with ≥ 1 entry |
| `total_spent_range` | `min`, `max` | `$sum: orders.total` in [min, max], only among customers with ≥ 1 entry |

**Traps:**
- **Several rules are OR, not AND.** `getUsersByRules` unions each rule's ids into one Set.
  "Ordered in the last 30 days" + "spent over ₪500" reaches everyone in either group. There is
  no way to intersect rules.
- **Every order rule reads the raw `customers.orders[]` snapshot**, which has no status (CORE
  invariant 5): failed-payment attempts (status `"0"` documents kept per declined card) and
  cancelled orders count as orders, and their `total` counts as spend. The segment is "tried to
  order", not "ordered".
- **`no_orders_within_period` includes customers who never ordered** (its `$or` matches a
  missing or empty `orders` too). "Lapsed for 30 days" therefore also sends to every registered
  customer with zero orders. `order_count_range` with `min: 0` does NOT include them (it first
  requires `orders` non-empty).
- **The cutoff is a server-timezone string.** Both period rules build
  `moment(cutoffDate).format('YYYY-MM-DDTHH:mm:ssZ')` with plain `moment`, i.e. in the server
  process's zone, and compare it as a STRING to `orders[].created`, which carries `+02:00`/`+03:00`.
  On a UTC server the bound is `...+00:00`, so the window edge is off by the Israel offset (2–3 h).
  Small for a 30-day window, but it is the cross-format compare CORE invariant 5 warns about.
- **No store filter.** No rule looks at which store an order was from. "Customers of store X" is
  not expressible; a campaign's `appName` is only passed through to `sendNotification`.
- **`selected` = customer `_id` strings** (`selectedUserIds`), not phones.
- **`all` and `rules` do not exclude deleted or blocked accounts.** `all` is
  `find(cityAreaFilter)` over the whole collection; no rule filters `isDeleted` / `deletedAt` /
  `isBlocked`, and neither does the opt-out/cap policy or `sendNotification`. A soft-deleted
  customer keeps `notificationToken` (see §5p), so they can still get the push.
- **Preview ≠ send for `selected` + an area.** `audience/preview` (`getAudienceCount`) and
  `audience/users` (`getAudienceUsers`) apply `cityAreaId` to `all` and `rules` but NOT to
  `selected`; the send (`sendClaimed`) applies it to every type (`langFilter`). A hand-picked
  list with an area set shows N in the preview and sends to fewer. `audience/users` also drops
  anyone whose phone is not 10 digits, so its list can be shorter than the count. (Separately
  from §5b's "preview ≠ reach": the preview never shows opt-out, cap or holdout skips.)
- **Each `appType` reads its own audience** (shoofi-server `fix/driver-campaign-audience`,
  2026-12-11). `audienceDb(req.app.db, appType)` picks the database and `getCustomerCollection`
  the collection: customer app (`shoofi-app`, `shoofi-shopping`, absent) → `shoofi.customers`,
  partner (`shoofi-partner`) → `shoofi.storeUsers`, driver (`shoofi-shoofir`) →
  **`delivery-company.customers`** — the same routing `sendNotification` uses to find each
  recipient and their `notificationToken` (`getCustomerByAppType`). The send, the preview
  (`audience/preview`), the export (`audience/users`) and the hand-pick search
  (`GET users/search?appType=`; no `appType` = `shoofi.customers`, which is what the admin sends)
  all follow it. **Before the fix** every appType read the `shoofi` db, so a driver campaign
  picked `shoofi.customers` ids, `sendNotification` found none of them among the drivers and
  returned silently — nobody was pushed, and each id still counted in `execution.successCount`.
  Prod 2026-12-11: all 255 campaigns are `shoofi-app` (the admin form never offers another
  appType), so no driver or partner campaign ever ran. The six rules are customer-shaped:
  drivers carry `createdAt` (not `created`) and no `orders[]`, so on a driver campaign
  `new_registered_users` matches nobody and `no_orders_ever` / `no_orders_within_period` match
  every driver — including company admin logins (`role: "admin"`), which live in the same
  collection. Pinned by shoofi-server `test/integration/push-campaign-app-type-audience.js`.
- **The period rule logs a sample customer's whole `orders[]`** (`console.log('Sample user orders:'…)`
  in `getUsersWithNoOrdersWithinPeriod`). Pre-existing; not a secret, but order snapshots in logs.

**Fields a segment can be built from** (on `shoofi.customers`, central — CORE invariant 1):
`created` (Date), `orders[]` (the create-time snapshot with no status, §4; the rules read its
`created` — an ISO string with the Israel offset — and `total`), `coins[]` (`storeAppName`, `balance`), `city` / `cityArea` / `cityAreaId`, `language`,
`marketingPushOptOut`, `referral` (§6), `isBlocked`, `isDeleted` + `deletedAt` (CORE invariant 8),
`notificationToken`. Anything per-store and status-correct (completed orders, last completed order
date) has to come from the store `orders` collections via `getSuccessfulOrdersByCustomerIds`
(`utils/customer-orders.js`), which is what churn-360 and the growth segments do.

**Prod (read 2026-12-11):** 255 push campaigns, **0 with a holdout** (`holdout.pct > 0`);
`marketingPushCap` is **not set** on `shoofi.store {id: 1}`, so the frequency cap is **off**
(`DEFAULTS.enabled: false` in `services/customer-campaigns/marketing-push-policy.js`; 3 per 7
days only once an admin enables it). Today only the opt-out filters a campaign.

## 5n. Churn-360 (`shoofi.churn-risk-360`)
Server doc: shoofi-server `docs/churn-360.md`. Code: `lib/churn-360/{compute,scoring,signals,respondio,summarize}.js`,
`routes/churn-360.js`, `utils/crons/churn-360.js`.

- **When:** a nightly cron `30 3 * * *` Asia/Jerusalem (`startChurn360Cron`, started in
  `app.js`'s cron block), Redis lock `cron:churn-360`, with respond.io conversation summaries
  (Claude Haiku). `app.js` also runs one summary-free compute at boot when the collection is
  empty. `POST …/recompute` runs it on demand (no summaries).
- **Who is a row:** a customer not `isDeleted: true` and not `isBlocked: true` at compute time,
  with **≥ 3 successful orders** (`CONFIG.minOrders`, status-checked through
  `getSuccessfulOrdersByCustomerIds`, not the raw snapshot) and **≥ 30 days** since the last one
  (`CONFIG.inactiveDays`). The Mongo pre-filter compares `orders[].created` with a `.toISOString()`
  (`Z`) cutoff — the CORE invariant 5 trap — but it is only a coarse pre-filter; the real cut is on
  the successful orders. A full recompute drops rows that no longer qualify.
- **Score:** sum of fired factor weights, capped at 100. `riskLevel` high ≥ 60, medium ≥ 35,
  else low. Weights (`CONFIG.weights` in `lib/churn-360/scoring.js`): inactivity 30 (half at 30
  days, full at 60), frequencyDecline 18 (≤ −40% vs prior 90 days), lowSatisfaction 22,
  badLastExperience 26, abandonedCheckout 20, activeNotOrdering 20, compensated 24,
  chronicLatePrep 12, chronicLateDelivery 12, poorDeliveryRated 10, promoDependency 8,
  unredeemedCoins 5, conversation **0** (display only).
- **Row fields:** `customerId`, **`fullName`, `phone`**, `city`, `cityArea`, `storesUsed`,
  `perStore`, `coinsBalance`, `orderCount`, `totalSpent`, `aov`, `first/lastOrderDate`,
  `daysSinceLastOrder`, `trendPct`, `couponOrderShare`, ratings (`avgOrderRating`,
  `avgDeliveryRating`, `lastRating`, `reviewCount`, `lastComment`), prep / delivery lateness,
  app engagement (`lastAppOpen`, `appOpensLast30`, `checkoutAttempts`, `checkoutFails`,
  `lastStoreViewed`, `engagementSegment` = hot_intent / abandoned_checkout / browsing /
  disengaged), compensations, coupon history (`winbackRedeemedCount`, `hasOutstandingWinback`),
  respond.io conversation fields incl. `conversationSummary` / `conversationHistory`, and
  `riskScore`, `riskLevel`, `reasonSummary`, `reasons[]`, `computedAt`.
- **Read:** `POST /api/analytics/growth/churn-360` (`page`, `limit`, `sortBy` riskScore /
  daysSinceLastOrder / totalSpent, `riskLevel`, `engagementSegment`, `appName` → `storesUsed`)
  and `POST /api/analytics/growth/churn-360/recompute`. Both `auth.required` +
  `checkAdminRole(["master", "admin"])` (`CHURN_360_ROLES`), narrower than the customer-admin
  roles on purpose: this is a PII feed (phone + conversation summaries). The read attaches LIVE
  block/delete status at read time. `limit` is not capped. Admin screen:
  shoofi-delivery-web `/admin/growth/churn-risk`.
- **Not a send list as-is:** a row says nothing about `marketingPushOptOut`, and the row's
  block/delete flags are from compute time. Anything that pushes to a churn segment must go
  through `customer-campaigns` (`selected` = the `customerId`s) to get the opt-out, cap and
  holdout; `/api/notifications/send` would skip all three (§5p).
- **Prod (read 2026-12-11):** 4,693 rows, computed 2026-12-10. riskLevel high 2,279 / medium
  1,791 / low 623. engagementSegment disengaged 3,475 / abandoned_checkout 726 / hot_intent 492.

## 5o. Growth analytics — customer definitions and their defects (`routes/growth-analytics.js`)
All routes are `POST /api/analytics/growth/*` behind `adminAnalytics` (`utils/analytics-access.js`,
master/admin). The comment at the top of `routes/churn-360.js` calling its neighbour "bare" is
stale. The daily snapshot KPIs come from `utils/crons/growth-snapshots.js` (`shoofi.growthSnapshots`).
Observations from code, 2026-12-11 — not reviewed verdicts:

| Number | Definition today | Defect |
|---|---|---|
| `activeCustomers` (snapshot) | not `isDeleted: true`, some `orders[].created >= ` 7-days-ago | raw snapshot (failed-payment / cancelled count); `.toISOString()` `Z` bound vs `+03:00` strings |
| `totalCustomers` (snapshot) | `isDeleted: {$ne: true}` | a deleted customer who typed a phone into login has `isDeleted: false` again (CORE invariant 8); blocked counted |
| `newCustomers` (snapshot) | `created` within the Israel day | correct (Date vs Date) |
| `usersInactive30Days` (snapshot) | LAST element of raw `orders[]` older than 30 days | assumes `orders[]` is chronological; raw snapshot |
| `customer-lifecycle` funnel | registered in range; "first order" = any raw `orders[0]` | counts attempts, not orders (stated in code) |
| `customer-lifecycle` segments | successful orders: 0 / 1 / 2–4 / 5–10 / 11+ (no_orders / one_time / occasional / regular / vip) | first 20,000 non-deleted customers, unsorted (`truncated` flag) |
| `retention-cohorts` | first successful order's ISO week, then any successful order per later week | week bounds are `.toISOString()` (`Z`) compared as strings to `+03:00` `created`: the late-evening hours fall in the wrong week |
| `churn-risk` (legacy table) | ≥ 3 successful orders, last ≥ 30 days ago | first 5,000 candidates, unsorted; `total` is the length of the returned page, not the count; replaced on screen by churn-360 |
| `coupon-roi` | `couponUsages.usedAt` in range, grouped by `couponCode` | `usedAt` is an Israel-offset string, bounds are `Z` strings (edge hours shift) |
| `campaign-effectiveness` | last N `completed`/`in_progress` campaigns, `successCount / totalUsers` | "delivery rate" = push accepted by Expo, not delivered or opened; `totalUsers` is the treated count |
| `marketing-attribution` influencers | `influencerAttributions.created` in range | `created` is a Date, the bounds are strings, so it **matches nothing** (always empty); it also sums `attr.orderTotal`, a field never written (`firstOrderAmount` is) |
| `marketing-attribution` channels | per completed campaign, `channels.push/sms/email` | each flagged channel gets the campaign's push `totalUsers` / `successCount`, not that channel's own result |

For causal numbers use the push holdout (CORE invariant 13) and `orders`' campaign impact, not
these tables.

## 5p. Other channels — what bypasses the opt-out, cap and holdout
- **Only `customer-campaigns` applies them** (CORE invariant 12). These send to customers and
  apply NONE of opt-out, cap or holdout, and their pushes don't count toward the cap (no
  `data.campaignId`):
  - `POST /api/notifications/send` and `/send-to-app` (`routes/notifications.js`, roles
    master/admin/manager) — any `recipientIds`, channels push/websocket/email/sms.
  - Coupon campaigns (`routes/admin/coupon-campaigns.js` → `services/coupons/campaign-messaging.js`)
    — push, **WhatsApp template** and SMS, to the campaign's recipient list.
- **No SMS or WhatsApp marketing opt-out exists.** The only customer preference is
  `marketingPushOptOut` (push). A `customer-campaigns` send with `channels.sms` filters on the
  push opt-out because the filter runs before the loop, but coupon-campaign WhatsApp/SMS and
  `notifications/send` SMS reach everyone listed.
- **Notes (popups) and stories cannot target individuals.** Both target by store and by
  `cityAreas` only (`routes/notes.js` `buildCityAreaQuery`, `routes/stories.js` `/valid`); there
  is no customer or segment field.
- **Account deletion keeps `notificationToken`.** `POST /api/customer/delete` only sets
  `{isDeleted: true, deletedAt}` (CORE invariant 8); it does not clear `notificationToken`
  (logout does), so a deleted customer remains pushable by every path above.
- **PII in outputs (CORE invariant 24):** a segment an agent produces carries counts and
  customer ids. Phones and names stay in the admin screens that already gate them
  (churn-360's master/admin, `audience/users`).

## 6. Referrals (`routes/customer-referrals.js`)
8-char code (ambiguity-free alphabet) + TinyURL short link with `/r/:code` fallback. Config on
`shoofi.store {id:1}.referralConfig` (reward amounts, `minFriendOrderAmount`, validity,
`maxInvitesPerCustomer`). Unset keys fall back to `DEFAULT_CONFIG` (`getReferralConfig`): enabled, inviter
₪5, friend ₪5, `minFriendOrderAmount` 0, `rewardValidityDays` 90, `couponMinOrderAmount` 0,
`maxInvitesPerCustomer` 0 (= unlimited). **Prod (read 2026-12-11):** `referralConfig` enabled,
friend ₪20, inviter ₪10, minimum friend order ₪70, 90 days — the stored doc, not the defaults,
is what customers get. `attributeCustomerToReferrer` on signup-click match (rejects
self-referral) → friend coupon + `customerReferrals` audit row (`rewardStatus:'pending_first_order'`).
`recordFirstOrderForReferrer` fires at payment-confirm (idempotent via `firstOrderId:null`,
cap-checked) → inviter coupon + notify. `revertFirstOrderForReferrer` on cancel. Coupons are
`isCustomerSpecific:true` in `shoofi.coupons` — the growth/accountant domains see them as Shoofi-funded.

**Readers of attribution.** The unit-economics dashboard (shoofi-server
`services/unit-economics/collect.js`, `docs/unit-economics.md`) derives a customer's
**acquisition channel** from these fields and nothing else: `referral.influencerCode` →
influencer, `referral.inviterCustomerId` → referral, otherwise unattributed. Its **town** is
`cityId` (else the default address's `cityId`) resolved through `parent-cities.cityIds`.
Renaming either `referral` key, or writing attribution somewhere else, silently moves every
attributed customer into "unattributed" on that screen's CAC table.

## C — Client repos (full-stack)
All three RN apps share a **copied base** (same interceptor, stores, login/verify screens) —
they differ only in `app-type`, default `app-name`, and post-login navigation.

### C1. shoofi-app (customer) — `app-type: shoofi-shopping`
`screens/login` → `customer/create`; `screens/verify-code` (4 cells) → `customer/validateAuthCode`
→ `authStore.updateUserToken` → fire-and-forget `aiHelperStore.mergeAfterLogin()` (§5a); new
user → `screens/insert-customer-name` → `customer/update-name`.
Token in AsyncStorage `@storage_userToken`, sent as `Authorization: Token`. Also sends a
generated **`device-id`** (`@storage_deviceId`, never cleared) — read by the fraud checks,
stories and app-logs, and the owner key of a visitor's taste profile (§5a). Stores:
`stores/auth` (login/logout/deleteAccount; `logOut` and `deleteAccount` also call
`aiHelperStore.clear()`), `stores/user-details` (`customer/details`), `stores/address`,
`stores/ai-helper` (the taste-profile copy, §5a).
Profile → **"إشعارات العروض / התראות על מבצעים"** switch (`components/profile/MarketingPushToggle.tsx`,
logged-in only): `GET/PUT customer/marketing-preferences` with `silent: true`. Hidden until the
server answers, and reverts on a failed save. ON = receives campaigns. Its copy carries ar/he
`defaultValue`s, because translations come from the DB.

### C2. shoofi-partner (store owner) — `app-type: shoofi-partner`
**Same phone+OTP flow** (not admin creds). The partner-specific mechanism is
**`customer/switch-store`**: `stores/auth/index.ts switchStore(appName)` sends
`app-name: <store>`, receives a **new per-store token**, writes `@storage_storeDB`
(`shoofiAdminStore.setStoreDBName`) and resets menu/orders/cart. That's how every later
request gets scoped to the right store. Supports multi-store membership (`stores[]`,
`hasMultipleStores`) and an `isDriver` dual-mode.
`stores[]` holds only stores with a `shoofi.stores` record, and `switch-store` answers 404
`STORE_NOT_FOUND` for one without (CORE invariant 4). A switch is committed only if the new
store loads: `doSwitchStore` persists the store name, then the token, then loads user details,
store data and menu (`loadActiveStore`); if user details or store data fail it writes the
previous store name and token back in the same order and rethrows, and the switcher dialog
shows `failed-to-switch-store`. A menu that fails to load is not fatal (`getMenu` resolves
`false`). The previous store's token is still valid on the server, because `switch-store` only
writes the target doc's token. At launch the `App.tsx` bootstrap clears the splash whatever
fails; see CORE invariant 4 for the fallback when the token's own store does not load.

### C3. shoofi-shoofir (driver) — `app-type: shoofi-shoofir`
Same OTP flow; `app-name` defaults to **`delivery-company`**, and `customer/details` is
fetched with that app-name, so the identity resolves to `delivery-company.customers`.
Driver profile via `delivery/company/employee/{driverId}`.
The only app that picks the OTP channel (shoofi-shoofir#38). The login screen has an
SMS / WhatsApp toggle, remembered as `@otp_channel` (default SMS), and sends it as `channel`.
The code screen resends on this screen, on the same channel or the other one. It allows one
request at a time, and the countdown starts on the tap. A reply with `isBlocked` stores
`@storage_user_b` and goes back to login, as the first request does. Words per channel and
language: `utils/otp-channel-text.ts`.

**Typing the code (shoofi-shoofir feat/courier-otp-native-keyboard, 2026-12-01).** The code
screen uses the phone's own number pad, not a drawn keypad: one `TextInput` under the four
boxes (`OtpCodeInput`, `components/courier-ui/controls.tsx`), focused on open. Cleaning is
`nextOtpValue` / `sanitizeOtpInput` in `utils/otp-code.ts` (unit-tested). It keeps digits only,
at most 4, turns Arabic-Indic digits into 0-9, and a pasted or autofilled whole code replaces
digits typed before it. There is no native `maxLength`, because it would cut a pasted message
before its digits. The code is sent on its own once it is complete, and a ref stops a second
send while one is out. What reaches the field:
- **SMS, iOS:** `textContentType="oneTimeCode"`, so the keyboard can offer the code
  "From Messages". The SMS text is Hebrew (`getVerifyCodeContent`, shoofi-server
  `utils/sms.js`). Whether iOS detects a code in that text has **not** been tried on a phone.
- **SMS, Android:** `autoComplete="sms-otp"`. The suggestion comes from the phone's autofill
  service or keyboard (Google/Gboard), so it depends on the device. Not tried on a phone. The
  SMS carries no app hash, so the SMS Retriever API (zero-tap) cannot work.
- **WhatsApp, both:** nothing is offered. iOS suggests codes only from Messages and Mail.
  Android one-tap or zero-tap needs four things: a WhatsApp **authentication** template with a
  ONE_TAP or ZERO_TAP button tied to the app's package `com.shoofi.shoofir` and its signing-key
  hash, the app sending the WhatsApp OTP handshake intent before it asks for the code
  (WhatsApp's `whatsapp-otp-android-sdk`, so native code and a store build), a receiver for the
  code, and the server sending that template. Whether respond.io can send those buttons is
  unchecked. Today the server sends `user_verification` with the code as button 0's parameter
  (`sendWhatsAppTemplate` sends it as a `url` button, which is how a Cloud API copy-code button
  is filled). The template's real button type is unchecked. The courier copies the code and
  pastes it: a long-press on the boxes pastes. The app never reads the clipboard itself, so
  iOS shows no "allow paste" prompt.

### C4. shoofi-delivery-web (admin) — `app-type: shoofi-admin`
**Password login** `admin/users/login` → `{user, token}`; `isFirstLogin` forces a password
change. Token in `localStorage['@storage_userToken']` + `adminUser`, sent as
**`Authorization: Bearer`** (note: Bearer here, `Token` in the RN apps). A 401 triggers the
**refresh-token flow** in the interceptor (guarded against loops) → retry, else logout+redirect.
Roles/permissions: `contexts/AdminAuthContext`, `ProtectedRoute`, `RoleBasedAccess`,
`RestrictedRoleGuard` (e.g. `accountant` limited to invoice screens).
**`/api/analytics/*` is admin-token only** (shoofi-server `utils/analytics-access.js`,
2026-10-29). Before that, all 43 routes in `routes/analytics.js`, `growth-analytics.js` and
`weekly-status.js` answered with no token. That included revenue, coupons, customer
locations, order details, a snapshot backfill and the paid AI weekly brief.
- Every route carries `...adminAnalytics` = `["master", "admin"]`, matching the sidebar's
  `["admin"]` on those screens.
- `GET /api/analytics/order/:orderId` and `POST /api/analytics/deliveries` carry
  `...dashboardAnalytics`, i.e. every dashboard role, viewer included. Live-ops, the ops
  dashboard and the order modal read them, and prod has viewer-only staff.
- No mobile app calls any of them. A new analytics route needs one of the two gates;
  `test/integration/analytics-routes-auth.js` fails on a route without one.
- `weekly-status/marketing-spend` was deleted. It read an unregistered
  `weeklyKpiManualInputs` handle and 400'd on every call. CAC is the `acquisition-spend`
  ledger (unit economics).
**Store management `/api/shoofiAdmin/store/*` and `stores/*` is admin-token only**
(shoofi-server `utils/admin-token-routes.js`, 2026-10-29). Before that, 23 routes took no token:
the registry, add, update, delete, mock stores, the platform settings `store/update`, billing
contacts and the download-link SMS.
- It's a list, not middleware on each route: `adminTokenGuard` is mounted in `app.js` right
  after `restrictedAdminGuard`, so a narrower restricted entry wins.
- Every entry takes every dashboard role. It shuts out anonymous callers and
  customer/partner/driver tokens without narrowing any staff member. Viewers edit stores
  today, and whether they should is a product call.
- `GET store/z-cr` stays open (`OPEN_ROUTES`): all three apps read it at startup, before
  login. The apps' `shoofiAdminStore` otherwise only calls `available-stores`, and their
  `store/update` is `/api/store/update`.
- `test/integration/admin-token-routes.js` checks every entry against
  `docs/routes-baseline.txt`, so a rename can't silently un-gate it.
**Store users (partner accounts) are admin-token only** (shoofi-server `routes/customer.js`
`identityListAdmin`, 2026-10-30; CORE invariant 2). The store form's "ניהול משתמשים" button opens
`/admin/stores/:storeId/users` (`StoreUsersList`, `StoreUserForm`). They call
`src/apis/admin/store-users.ts`:

| Method | Path | Reply `data` |
|---|---|---|
| GET | `/api/customer/store-users/:appName` | the store's users |
| GET | `/api/customer/store-users/:appName/:userId` | one user |
| POST | `/api/customer/store-users/:appName` | 201, the new user (`isAdmin`/`roles` from the form) |
| PUT | `/api/customer/store-users/:appName/:userId` | `fullName`, `isAdmin`, `roles` only |
| DELETE | `/api/customer/store-users/:appName/:userId` | none |

- All five, plus `POST new-customers` and `POST get-customers` (no live caller: `HeaderStats` is
  commented out in `layouts/Admin.js`), take `auth.required` + every dashboard role. Prod
  2026-10-30: viewer-only accounts created 13 and deleted 5 store users, so the writes are not
  narrowed.
- A store-users reply is whitelisted to `_id, phone, fullName, isAdmin, roles, appName, created`
  (`toStoreUserResponse`), which is exactly what the screens read. The customer lists keep
  their shape minus `token`, `authCode`, `notificationToken`, `refreshToken` and `password`.
- Writes are audited (`create_store_user` / `update_store_user` / `delete_store_user` in
  `services/audit/admin-audit-routes.js`). The audit middleware logs admin-dashboard writes and,
  since 2026-11, partner-app writes (`actorType: "storeUser"`, menu-catalog CORE invariant 36);
  customer and driver traffic is skipped. These routes take an admin token, so since the gate
  there is no unaudited way to create a partner account through the API.
Push campaigns (§5b): `views/admin/customer-campaigns/` has the list with the
`PushCapSettings` panel, skip counts, the scheduled time and cancel-schedule. The form sends
the schedule as an Israel wall-clock string and shows stored instants through
`utils/jerusalem-time.ts`. It used to show them back in UTC, 2–3 hours off.

## 7. Known status (human-confirmed) — do NOT act without an explicit task
All four items below were reviewed with the owner and are **KNOWN / accepted for now**.
Do not "fix" them opportunistically; they are scheduled work, not bugs to discover.
1. **KNOWN — planned rotation:** hardcoded JWT secret `'secret'`
   (`utils/auth-service.js`, `admin-auth-service.js`), shared by customer, admin and
   impersonation tokens. **Changing the literal logs out every user on every app**, so it must
   be a planned migration. Also a Basic-auth credential baked into `utils/sms.js`. Leave alone.
2. **KNOWN — hardening planned.** `authCode` is a plaintext 4-digit code with no expiry, no
   attempt counter, no lockout; the `apiLimiter` (5/5min) is defined but **not wired**.
   **Planned work (do not implement unasked):** (a) add a **max-retry limit on requesting a
   code**, and (b) let the user **choose WhatsApp vs SMS** as the delivery channel. Design
   changes here should keep both in mind. (b) is built (owner's decision, 2026-11-10;
   shoofi-server#541 + shoofi-shoofir#38; §2 step 1). It applies only when the client sends
   `channel`, and choosing WhatsApp has no SMS fallback, pending Sari (CORE Known status).
3. **KNOWN:** `search-customer` (`customer.js`) projects `token` + `authCode` and has no
   `auth.required`. Accepted for now. Verified still true on 2026-10-30: the reply carries the
   pending OTP as `status.authCode`, and all three RN apps plus the admin web call it.
4. **KNOWN — to handle later:** unauthenticated identity-adjacent endpoints — address CRUD
   , `search-customer`, storeUsers CRUD, `cash-restrict`, most `/api/shoofiAdmin/*`
   take IDs from the URL/body with no auth. **Never widen this surface further**; adding auth
   is planned work. Flagged for a human (2026-10-30): storeUsers CRUD is gated (§C4), and
   `cash-restrict` and the `/api/shoofiAdmin/store*` routes (§C4) already are.
5. **Mass-assignment** — `POST /api/customer/update`  spreads `req.body` into `$set`,
   so `token`/`roles`/`isBlocked` could be overwritten by a caller.
6. **`jwt.decode` without verification** — `admin/users/refresh-token`  and
   `customer-feedback`  read unverified payloads. Never trust those for authorization.
7. **~4-year customer token expiry** (`auth-service.js`) — mitigated by stored-token equality
   (logout works), but very long-lived.
8. **NOT a bug (verified) — push-token registration routes on `app-type`, not `app-name`.**
   The driver app overrides `app-name: 'shoofi'` when calling `update-notification-token`
   (`shoofi-shoofir/hooks/use-notifications.ts`), which *looks* wrong — but the server
   handler (`customer.js`) selects the collection from **`app-type`**
   (`shoofi-shoofir` → `delivery-company.customers`), so the token lands on the correct record.
   Two cosmetic leftovers, not worth a drive-by fix: `const db = await getOrInitializeDb(appName…)`
   in that handler is **assigned and never used** (a wasted DB-init per call), and the
   misleading `app-name` override would *become* a real bug if the handler were ever changed
   to route on `app-name`. **Remember: identity routing is by `app-type` throughout this domain.**
9. **Dead/inherited (hands-off per §1c)** — the `AUTH_API`/`Authenticator` const block is
   imported in all three RN apps but **referenced 0 times** (legacy pre-`customer` surface);
   admin web has an unused `AdminTokens` interface; `routes/user.js` (legacy expressCart admin) is deleted by shoofi-server#359.
10. **KNOWN — not yet handled (AI helper; recorded in shoofi-server `docs/ai-helper.md`,
    2026-10-16):** `POST /api/customer/delete` soft-deletes the identity doc but leaves
    `shoofi.tasteProfiles {"owner.customerId": <id>}` in place; only the app's cached copy goes
    (`deleteAccount` → `aiHelperStore.clear()`). Since the customer `_id` survives deletion
    (CORE invariant 8), a login after deletion finds the old profile again. Handling it touches
    `routes/customer.js` — its own HIGH-RISK draft PR, not a drive-by.
11. **KNOWN — fix pending in shoofi-server#613 + shoofi-shoofir#48 (2026-11-14):** the OTP
    provider error logs print the whole axios error, request body (the code) and provider auth
    header included. The anchors are `utils/sms.js` `sendSMS` `.catch` (`"SMS catch"`,
    `'Error sending sms:'`), the two `'WhatsApp API error for … customer:'` logs in
    `POST /api/customer/create`, and the driver `screens/verify-code` `onVerifyCode` `.catch`. It
    predates the OTP channel choice and is not part of shoofi-server#541. Full note in CORE Known
    status.

## 8. Definition of done
Inherit `_shared-guardrails.md` §7. For identity specifically: **never log OTPs/tokens/secrets**;
state which app-types a change affects (all four branch off the same endpoints) — and, for the
taste profile, whether it touches the visitor (`device-id`) owner (§5a); confirm you
did not weaken stored-token equality, the impersonation master-gate, or `getCustomerAppName`'s
central-DB behavior; and for anything touching the JWT secret or token lifetime, treat it as a
**planned migration with a logout blast-radius**, not a code fix.
