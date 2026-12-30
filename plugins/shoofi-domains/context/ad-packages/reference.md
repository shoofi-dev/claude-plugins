# Ad Packages — reference (read on demand)

Everything here is **planned** (2026-12-13) unless it says *exists*. CORE §3 lists what exists.

## 1. Data model (shoofi DB) — built in slice A (shoofi-server#843; see docs/ad-packages.md there for the exact fields)

| Collection | One doc is | Key fields |
|---|---|---|
| `adPackageProducts` | a package in the catalog (built-in or from the builder) | key, name AR/HE, for (who it suits), weeks, banner (bool), slots allowed, prices per slot (slot 1 / slot 2 / no-banner price), contents (banner swaps, pushes per week, in-app story weeks, IG story sets per week, feed posts in total, «مقترح لك», «شوفي جديد»), instalments allowed, source (built-in / builder), version |
| `storePackages` | a sale | appName, region, product snapshot, slot, start (`startWeek` = the Sunday of its first week + `startDay` 0–6, decision 17; end = start + weeks × 7 days), status (held → paid → live → ended / stopped / cancelled), heldUntil, price, list price (for the record; no approval step), paid-social amount, payment method (deduction / direct) and plan (full / instalments, charge rows, receipt reference), stopped {by: store / shoofi, reason, note, week, credit}, soldBy, owner + backup, cost (AI ₪, staff minutes, ad spend, commission), history |
| `adSlots` | one booking | region, channel, slot or group, weekStart, storePackageId, state (held / booked) — **unique index on (region, channel, slot, weekStart)** |
| `adCapacity` | the limits of one region | paid banners, split on/off, package-push places a week (`groups` × `pushPerGroup`; each push goes to the whole region), paid stories; account-wide: feed posts per week, IG story days, staff hours |
| `packageDeliverables` | one thing to make and publish | storePackageId, kind (banner, swap, «مقترح لك», story, «شوفي جديد», push, ig, post, social, report), week, time, detail (slot, group), status (plan → draft → approved → published; or late), marketingItemId, channel doc id |

## 2. Package contents (suggested list; the current list is in §3)

| Package | Weeks | Banner | Per week | Other |
|---|---|---|---|---|
| Week | 1 | slot 1 or 2 | 1 push, IG story set | in-app story, 1 feed post, «مقترح لك» |
| Month | 4 | slot 1 or 2, one swap in week 2–3 | 1 push, IG story set | story all period, 1 feed post, «مقترح لك»; ≤4 weeks in a row on slot 1 |
| 3 months | 12 | **slot 2 only**, a swap every month | 1 push, IG story set | story, 3 feed posts, «مقترح لك»; instalments allowed |
| New store | 1 | none (an unsold half or Shoofi's own banner when free) | 2 pushes to never-ordered customers, IG story set | «شوفي جديد», story, 1 feed post |
| Boost | 4 (or 1) | none | 1 push, IG story set | 1 feed post |
| Paid social (add-on) | same as the package | — | — | Meta ads (IG + FB) for the delivery area; run by hand in Ads Manager |

## 3. Price lists (with VAT; the owner has not chosen yet)

| Package | Current (the sheet sent to stores) | Suggested |
|---|---|---|
| Week | ₪500, any slot | slot 1 ₪650 · slot 2 ₪450 |
| Month | ₪1,500 ("4 weeks for 3") | slot 1 ₪2,200 · slot 2 ₪1,600 |
| 3 months | ₪4,000, any slot | ₪4,500, slot 2 only |
| New store | ₪400, takes a slot | ₪400, no slot |
| Boost | — | ₪800 / 4 weeks · ₪250 / week |
| Paid social | ₪300 / week, all to Meta | ₪300 / week = ₪240 ad budget + ₪60 fee |
| Lunch / evening half | — | dropped from v1 (2026-12-14) |

## 4. Production (decision #4)
Paid → the server builds the deliverables with dates → «צור הכול» runs the creator once for the
package from the store's existing assets (one creation set: banner, story, Instagram story;
Arabic + Hebrew; the rows wait for the pictures, then each draft carries its date and
slot; a refusal / failure / timeout → the store's cover, marked for the approver —
*built on shoofi-server `feat/ad-packages-creator-run`, not merged*) → «אשר הכול» (it holds a
cover fallback for a person) or per item → each item publishes on its date → a week before each
swap «צור» runs for the banner only (*built, same PR*) → at the end the banner and story come down and a report
(this store's orders only) goes to the partner inbox with a renewal offer. A daily check lists
items not created / not approved by the end of next week, late items, failed sends and packages
ending within 7 days. Hidden for now: the materials request, the store's OK, store-made designs.

## 5. Screens (admin «חבילות» tab in the marketing hub — built: shoofi-delivery-web `src/views/admin/marketing/hub/packages/`, docs/marketing-screens.md «חבילות»; v1 leaves out «חנויות להציע להן», the lunch/evening split, a second price list and the materials steps)
סקירה (can we sell now, are we full, 12-week capacity, what production needs) · החבילות שלנו
(catalog cards: contents, prices, capacity used, next start) · מקומות ולוח זמנים (slot calendar
and per-channel counts; a free cell opens a sale) · מכירות (list, mark paid, cancel, production
progress) · חנויות להציע להן (store score and suggested package) · קיבולת ומחירון (limits, split,
price list) · the new-sale form (start = a week + a day in it, live fit check, next free start on the same weekday, alternatives, payment method with the last-closed-month note, instalments,
paid social) · the package's «הפקה» page: «מה עכשיו» (the one next step + «וגם»), then the rows by week, each with its creation (push words, picture), «✎ ערוך טקסט» on a draft push, «✓ אשר» per draft, «✓ בוצע» on a manual row («مقترح لك» / «شوفي جديد» / paid Meta), every picture of an Instagram set or feed post and «מכין את התמונות n/m» while they are composed, a «☰ רשימה / ▦ לוח» switch to a calendar of the plan (`SaleCalendar.tsx`), the server's reason for a row it could not make, and «פתח לעריכה ↗» to the item page whose back link returns to the sale; money, parts and actions under «פרטי המכירה» (shoofi-delivery-web `SaleTimeline.tsx` + `SaleRow.tsx`).

## 6. Store score (for suggestions; computed in code, never by an agent)
Order size (30 days), trend (falling = needs a push, rising = momentum), rating (low = fix first),
balance (negative = direct collection or a small package), past package results, days since last
promoted, new store (≤30 days).
