---
operator: competitive-intel
class: B (operator / department head — ships decisions, not code)
last-verified: shoofi-delivery-web@main + shoofi-server@main / 2026-09-24; shoofi-server@origin/main 02425135 / 2026-12-18 (§9 where the watch goes, the creator's field styles)
scope: reads Haat + Tira Eat public/internal endpoints; reads shoofi-server data; writes briefs
---

# Competitive Intelligence — CORE (always read)

<!-- marketing-hierarchy:start — the same block in every marketing operator's CORE; scripts/ci-check.js fails when one differs -->
> **The marketing hierarchy** (owner mandate 2026-12-18; written down 2026-12-19)
> - **The CMO decides** — `shoofi-operators:marketing-manager`, the one marketing head. Every marketing ask enters there.
> - **Under the CMO:** `social-marketing` (the week's posts), `packages-manager` (the packages sold to stores) and the
>   `creative-director` (the rubric). The CMO opens their tickets; their questions go to the CMO first.
> - **An input, not a decider:** `competitive-intel` briefs the CMO on Haat / Tira Eat; it never makes our content.
> - **«צור» is the only maker of pictures** (the server's creator, marketing-manager CORE §4g). No agent draws; an
>   agent describes the picture, «צור» makes it. Videos: the `promo-reel` / `guided-reel` skills, through the CMO.
> - **The creative-director owns the rubric**; the server's set judge runs it on every piece before a person sees it.
>
> **The rules live in the brand book** — [brand-book.md](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md),
> read from shoofi-server main. This file links to it and never restates it.
> The goal: [«The goal»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-goal). What
> the customer gets: [«The customer's benefit»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-customers-benefit).
> Each piece's job: [«Every creation has a purpose»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#every-creation-has-a-purpose).
> The CTA: [«Call to action»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#call-to-action).
> Who is in a picture and what it shows: [«The picture tells it without words»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-picture-tells-it-without-words).
> Colours, fonts, logo, the presenters, consent: [«Brand»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#brand).
> The dish: [«The dish rule»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-dish-rule).
> An offer on the picture: [«Offer on the picture or in the caption»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#offer-on-the-picture-or-in-the-caption).
> Music and voice: [«Video and sound»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#video-and-sound).
> The AI label: [«The AI label»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-ai-label).
> The rubric: [«The rubric»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#the-rubric).
> When two rules meet: [«When rules meet»](https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md#when-rules-meet).
> Where this file seems to disagree with the book, the book is right and this file is the bug.
<!-- marketing-hierarchy:end -->

Two competitors operate in our towns: **Haat** and **Tira Eat**.

**The flagship question, and the reason this function exists:**

> **Which restaurants are open on Haat/Tira Eat right now, and closed on us?**

Every one of those is an order we lose without ever seeing it. After that: price gaps on the
same dishes, menu coverage, promos they run and we don't, ratings, and which stores they have
that we don't carry at all.

**None of it is possible until we can say "their store X is our store Y."** That mapping is
the foundation; everything else waits behind it. Sections 3–5 below are the design for it.

---

## 1. What exists today (do not re-derive this)

All competitor code lives in **`shoofi-delivery-web`**. **Nothing exists in `shoofi-server`.**

```
src/views/admin/competitors/HaatMenu.tsx          (~1149 lines)
src/views/admin/competitors/HaatStoreMenu.tsx     (~949)
src/views/admin/competitors/TiraEatMenu.tsx       (~227)
src/views/admin/competitors/TiraEatStoreMenu.tsx  (~442)
src/apis/admin/competitors/tiraeat.ts             (~239)
src/setupProxy.js                                 (dev-only CORS proxy for Haat)
```

It is a **manual, browser-side, one-shot menu importer**: a human opens the "מתחרים" section,
picks an area, clicks a store, and exports the menu to Excel so it can be used to build that
store's menu on our app. **Nothing is persisted. No snapshots, no history, no link to our
stores.**

### 1a. Tira Eat — public Firestore, no authentication at all
Project `tiraeatprod`, plain REST against
`https://firestore.googleapis.com/v1/projects/tiraeatprod/databases/(default)/documents`.
Client: `src/apis/admin/competitors/tiraeat.ts` (`fetchStores`, `fetchStore`, `fetchStoreMenu`,
`resolveMealOptions`).

- **Store list:** `GET {FIRESTORE_BASE}/rests?pageSize=300` — every store in the country in
  one call. `fetchStores` drops `nameUnique` falsy or `"0"`, and sorts by `positionInGrid`.
- **Per store:** `_id` (the Firestore doc id), `nameUnique`, `nameHebInner`, `nameHebOuter`,
  `restDesc`, **`restPhoneNumber`**, `logoPath`, `repPicPath`, **`isAvailable`**,
  **`isClosedManually`**, `isDelivery`, `isPickUp`, **`latitude`**, **`longitude`**,
  **`openHours[]`**, `categories[]`, `restCityId`, `searchTags[]`, `positionInGrid`.
- **Menu:** `menus/{storeId}{1..500}` plus `{storeId}Common`, fetched via `:batchGet` in chunks
  of 300. Meals carry `mealName`, `mealDesc`, `mealCat`, `price`, **`isMissing`**,
  `mealOptions[]`; option groups resolve against the Common doc by `opNameEn`.
  ⚠️ **~500 document reads per store.** Fine on request for one store. Do **not** put this on a
  schedule without an explicit decision — see the hard limits in the agent file.

### 1b. Haat — internal API, hardcoded bearer token
Host `https://user-new-app.internal.haat.delivery`. Requires ~20 headers including a **bearer
token hardcoded in `HaatMenu.tsx`** (expires 2030) and a generated `anonymousUserId` (cached
in `localStorage` under `haat_anonymousUserId`).

> 🔒 **Never print, copy, log or commit that token.** It is already committed in
> `shoofi-delivery-web`; that is a known problem, not permission to spread it. Read it from
> that source at call time if you must call the API — never into another repo, a config
> example, a brief, or a message.

- **Store list:** `GET /api/user/main-page/by-location?latitude=&longitude=&type=Restaurant|Market`
  → `categories[].stores[]`.
- **Per store:** `storeId` (**number**), `name`, `address` (free text), `icon`,
  **`rating { value, numberOfRatings }`**, `labels[] { text, labelType }` (promo badges),
  **`status`** — **`status === 2` means CLOSED** (rendered as a סגור chip in `HaatMenu.tsx`) —
  and `distance` from the query point.
- **Menu:** `/api/venue/{storeId}/menu` for everyone (`/api/restaurants/{id}` answers 403 to all, since
  2026-12). A **restaurant** has it all there: `sections[].restaurantItems[]`, each name one string in the
  request's language (`Accept-Language` / `appLanguage` `ar` or `he`, so it is read twice), `price.finalPrice`
  = today's price and `price.strikedPrice` = the regular one, `addonGroups[]`, **`availability.isAvailable`**.
  `TopSelling` repeats products of other sections. A **deal** is an item with `itemType: "Deal"` and
  `groups[].meals[]`, where a meal's price is what picking it ADDS. A **market** has `sections[].categories[]`
  and one call per category, `/api/venue/{storeId}/menu/categories/{categoryId}`.
- **Areas** are hardcoded in `HaatMenu.tsx` (`PREDEFINED_AREAS`: Kfar Qasem id 8 @
  32.1202395/34.9707303; Taybeh–Tira–Qalansawe id 12 @ 32.2393891/34.9503802). The response
  also carries `areasContainer.allAreas` / `areasInCountry[]` / `areasOutOfCountry[]` with
  `areaId`, `name`, `areaNameInEnglish`, `latitude`, `longitude` — **so the full area list is
  discoverable and should not be hardcoded again.**

### 1c. The two asymmetries that decide the whole matching design
1. **Tira Eat gives real coordinates and a phone number. Haat gives neither** — only free-text
   `address` and a `distance` relative to whatever point you queried from. So geo and phone
   matching work for Tira and are **simply unavailable for Haat**.
2. **Names are multilingual and inconsistent** — Hebrew, Arabic and English, with
   transliteration variants ("مطعم الشام" / "מסעדת שאם" / "Sham Restaurant"). Name matching
   alone will be wrong often enough to matter.

---

## 2. Our side — the store registry (verified, and it differs from the obvious assumption)

The central registry is **`shoofi.stores`** — the `shoofi` database, **not** a per-store one.
Written by `routes/shoofi-admin.js` (store create/update); read via `shoofiDb.stores`.

Fields relevant to matching:

| Field | Notes |
|---|---|
| `appName` | **The primary key everything joins on** — it is literally the tenant's Mongo database name (`lib/db.js`). ⚠️ **Uniqueness is NOT enforced**: there is no index on `appName` at all, and the main `store/add` path has no duplicate check (only `create-from-mock` does). De-facto unique; do not model a foreign key on a constraint the database isn't holding. |
| `name_ar`, `name_he` | ⚠️ **There is NO `name` field** — none of the three write paths in `routes/shoofi-admin.js` ever writes one. But **`storeName` DOES exist on legacy docs**, and those legacy docs carry *no* `name_ar`/`name_he` at all — so a matcher that reads only the snake_case pair silently drops them. **Always resolve names through `getStoreDisplayNames(shoofiDb, appName)`** (`utils/store-display-name.js`) — it is the only place handling all three shapes (`name_ar`/`name_he` → `nameAR`/`nameHE` → `storeName` → `appName`). Never read `store.name`; several call sites do and always log `undefined`. |
| `phone` | ⚠️ **On the registry this is effectively dead** — written as `phone: phone \|\| ''` and observed non-empty in *zero* sampled docs. The **authoritative** phone is on the per-tenant `<appName>.store { id: 1 }` doc; the resolution order the platform uses is `storeData.phone \|\| store.phone \|\| ''` (`/api/shoofiAdmin/store/status`). **Do not source phone from the registry** — see §3.2A, this makes the strongest matching signal a per-store fan-out. (Unrelated, easy to confuse: `storePhone`/`waSupportPhone`/`shoofiSupportPhone` are on the *platform config* doc `shoofi.store`, not a store's phone.) |
| `address` | Free text, defaults to `''` — observed non-empty in zero sampled docs. Useless for matching. |
| `location` | GeoJSON `{ type: 'Point', coordinates: [lng, lat] }`, but written **conditionally** (`...(location ? { location } : {})`) — observed on roughly **1 in 5** stores. ⚠️ **There is no 2dsphere index on it**, and no code anywhere runs `$near`/`$geoWithin` against the registry — it is only ever used as the *input point* for geo queries on other collections. A geo block therefore needs that index created first (§3.1). A store with no `location` cannot be geo-matched; that is a data gap, not a mismatch. There is also an `ipadLocation` Point, and the *operational* geo point is duplicated on the per-tenant doc and can drift. |
| `supportedCities` | `ObjectId[]` into **`delivery-company.cities`** (not `shoofi.cities`, which is empty). ⚠️ Three traps: (a) in the delivery model a **`cities` doc is a pickup *zone*, not a town** — `parent-cities` is the town; (b) the array is **mixed BSON types** — a couple of legacy docs hold strings, which an `$in` of ObjectIds silently misses; (c) it is a **many-valued serving list, not a home town** — the "exactly one supportedCity per store" cleanup is still in flight (`/api/delivery/admin/stores/sync-supported-cities/preview`). Do not build a 1:1 store→town mapping on it yet. Delegate to `shoofi-domains:delivery`. |
| `business_visible`, `isMockStore`, `isCoomingSoon` | The live-store filter. Reuse `LIVE_STORE_FILTER` / `getLiveStores` from `services/exec-dashboard/store-registry.js` verbatim (`isCoomingSoon` — the double "o" is the real field name). Note `business_visible` is **absent** on some docs — absent must read as not-visible, which is what that filter already does. |
| `_id` | Stable ObjectId; `storeReports.storeId` and `routes/hyp.js` join on it. Carry it alongside `appName` on a mapping row, mirroring what `getLiveStores` returns. |
| — | **No slug, no business/tax id, no external URL on the registry.** The tax id is `accounting.bankAccount.companyId` on the **per-tenant** doc — the closest thing to a real-world business identifier, and HYP already uses it to group sibling stores under one legal entity. Not available for matching without a fan-out. |

### 2a. ⚠️ Our open/closed state is NOT on the registry, and NOT stored at all
`openHours` and `isStoreClose` live on the **per-tenant `<appName>.store { id: 1 }`** document,
not on `shoofi.stores`. And `isOpen` is **computed per request** —
`storeService.isStoreOpenNow(openHours)` in `utils/store-service.js`, combined as
`storeStatus.isOpen && !store.isStoreClose` (see `routes/store.js` `/api/store/get-by-name`).

Two consequences the flagship question runs straight into:
- Answering "are we closed right now" for every store is a **fan-out across per-store
  databases**, not one registry query. Mirror `services/exec-dashboard/store-registry.js` —
  it exists precisely to do that correctly (lazy-init every store, and report
  `unavailableStores` instead of silently returning a smaller number).
- **There is effectively no history of when we were open — on either side.** So "they were
  open and we were closed" can only ever be answered *for right now*, at the moment you ask.
  Any historical claim requires snapshots, which do not exist yet and are out of scope. **Say
  this in every brief that touches open/closed.**

  Two near-misses that look like history and are not:
  - `store-update-history` (per-tenant, written by `POST /api/store/update`) logs
    `isStoreClose` / `openHours` / `business_visible` changes with old and new values. It is an
    **edit log, not a state timeline** — it only fires when a human or API edits the doc, so it
    never records "closed because we fell outside `openHours`", which is most closures.
  - A persisted `isOpen` exists on the per-tenant doc (written by
    `utils/crons/store-auto-close.js`), but **no read path uses it** — `routes/store.js`
    recomputes and overwrites it in the response. Treat it as vestigial; never read it.

---

## 3. The matching design

### 3.0 The rule that outranks everything else
> **Only a human-confirmed link may ever be used by a brief.**

A confidently wrong comparison — "we were closed and they were open" — is worse than no
comparison, because it gets repeated in a meeting and then acted on. Propose automatically,
let a person confirm, and **make the unconfirmed state visible** in every output.

This is the same pattern the Slack bridge uses for skills: written, run, shown to a human, and
only their "yes" puts it on the fast path. A rejected one is demoted instantly.

### 3.1 Blocking — and the veto it must never have
> ⚠️ **Corrected against production, 2026-08-14.** The original design blocked candidates by a
> 2 km geo radius. That was **actively destructive** and has been removed. Do not reinstate it.

**Geo must never gate candidacy.** A 2 km radius vetoed our `greg` against Tira Eat's `greg`
(~13 km apart), and `b-fresh`, `tortilla`, `el-patron` and `pizza-fix` with it — exact name
matches, all discarded before the name comparison ever ran. Turning it off took the match count
from 2 to 11 on the same data. The principle it broke: geo is **corroboration**. It may raise a
candidate's confidence and may never create one — and giving it a veto over candidacy is the
same error in reverse. Our coordinate comes from an admin form and theirs from their own
geocoder; neither is good enough to throw away an identical name.

**There is also no numeric propose-floor.** The **tier** is the only gate; `score` orders the
review queue and nothing else. A floor of 0.5 was tried and removed: a *perfect* same-script
name with no phone and no coordinates scores 0.35 by construction, so the floor made name-only
matching impossible — and would have left **Haat**, which publishes neither signal, unable to
produce a single proposal, ever. If a tier rule is too loose, tighten the **rule**.

What blocking is still right:
- **`supportedCities`** (the town) is the intended primary block, once someone defines what
  "the towns we deliver in" means (§6.2). Handle the mixed ObjectId/string trap.
- **Nothing else, at this size.** 160 stores × 77 competitors is ~12k string comparisons.
  Blocking exists for scale; there is none to solve yet. If that changes, use a radius wide
  enough to cover the whole operating region, not a neighbourhood.
- A store of ours with **no `location` is never excluded** by any geo step — a gap in our own
  data must not read as "we don't carry this store".
- Never propose a link to a store that fails `LIVE_STORE_FILTER` (mock / invisible /
  coming-soon).

### 3.2 The signals

**A. Phone — Tira only. The strongest single signal, with two traps.**
Normalise both sides to E.164 digits: strip everything non-digit, drop a leading `+`, map a
leading `0` to `972`, and collapse `00972`/`972` to `972`. Compare the canonical strings.

⚠️ **Trap one — our phone is not where you'd expect it.** `shoofi.stores.phone` is written as
`phone || ''` and is empty in practice; the real number is on the **per-tenant
`<appName>.store { id: 1 }`** doc (§2). So the strongest signal we have costs a **fan-out
across per-store databases**, the same as open/closed. Build the phone index once per proposal
run using the `services/exec-dashboard/store-registry.js` fan-out pattern (lazy-init every
store, report `unavailableStores` rather than silently matching fewer) — do not re-read it per
candidate. **A store whose DB was unreachable is "phone unknown", never "phone mismatch".**

⚠️ **Trap two — a phone number is not unique.** A chain shares one number across branches, and
a small business may list the owner's mobile. So:
- exact match, and the normalised number matches **exactly one** of our stores **and exactly
  one** competitor store → **strong**;
- exact match but the number is **shared** by more than one store on either side → **weak**,
  and flag it `phoneAmbiguous: true`. Never let an ambiguous phone carry a link on its own.
- our phone is `''` / missing / the store DB was unreachable → **absent**, contributes nothing.
  It is not evidence against a link.

**B. Geo — Tira only. Never a primary signal.**
Haversine between `shoofi.stores.location.coordinates` `[lng, lat]` and Tira's
`latitude`/`longitude`.
- `< 150 m` → **strong corroboration**
- `150–500 m` → **weak corroboration**
- `> 500 m` → contributes nothing (and above ~2 km, actively argues against)

*Why never primary:* a commercial street or food court puts five unrelated restaurants inside
50 m. Geo can raise the confidence of a name or phone candidate; it must never create one.

*Why phone + geo together is genuinely strong:* the **phone identifies the business** and the
**geo disambiguates the branch** — each covers exactly the other's failure mode. That pairing
is the only combination worth considering for auto-confirmation (§3.4).

**C. Name — the only signal available for Haat, and the hard one.**

Normalise before comparing:
1. Unicode NFKC; lowercase Latin.
2. Strip Hebrew niqqud (U+0591–U+05C7) and Arabic diacritics (U+064B–U+0652, U+0670) and
   tatweel (U+0640).
3. Unify Arabic letter forms: `أإآٱ → ا`, `ة → ه`, `ى → ي`, `ؤ → و`, `ئ → ي`.
4. Unify Hebrew finals: `ך ם ן ף ץ → כ מ נ פ צ`.
5. Drop punctuation, quotes and the Arabic/Hebrew definite article as a bound prefix
   (`ال`, `ה` before a generic word); collapse whitespace.
6. **Drop generic tokens** — `מסעדת`/`מסעדה`, `مطعم`, `restaurant`, `קפה`/`كافيه`/`cafe`,
   `פיצריה`/`pizzeria`, `בורגר`/`برجر`, `grill`/`גריל`… **and drop the town name**
   (`טירה`/`الطيرة`, `טייבה`/`الطيبة`, `כפר קאסם`/`كفر قاسم`, `קלנסווה`/`قلنسوة`…) — competitor
   names often append the branch town and ours often don't.
   **Rule: strip a generic token only if at least one token survives.** "פיצה" can be the
   entire distinguishing name.

Then compare, and take the **maximum** over every pairing:
- **every name `getStoreDisplayNames` can produce for us** — `name_he`, `name_ar`, and on
  legacy docs `storeName` (there is no `name` — §2) — plus the `appName` slug itself, which is
  often a latinised store name and is worth trying;
- against Tira's `nameHebInner`, `nameHebOuter`, `nameUnique`, and `searchTags[]`;
- against Haat's `name` (and `namesDictionary` ar/he/en once you're inside a menu).

Score = `max(` token-set Jaccard, character-bigram Dice on the joined string `)`.

**Same-script comparisons are trustworthy. Cross-script comparisons are not.** Try
Hebrew↔Hebrew and Arabic↔Arabic first; only fall back to cross-script.

*Cross-script fallback — a consonant skeleton, not a transliteration.* Map both strings into a
small phonetic alphabet where cognate letters collapse and vowels are dropped entirely
(`ש ش → S`, `ס ص س ث → S`, `ק ق k כ ك → K`, `ב ب → B`, `ח ح → H`, `ט ت ת ط → T`…) — effectively
Soundex for abjads. Compare skeletons with bigram Dice. **This will produce false positives.**
A cross-script name match alone may never rise above **weak**.

*Worth doing, as a tiebreaker only:* for the shortlist, an LLM adjudication pass — the agent
reads "مطعم الشام" vs "מסעדת שאם" and says *same business, yes/no, why*. This is exactly where
a model beats a string algorithm, and `@anthropic-ai/sdk` is already in `shoofi-server`. It is
still a **proposal**, never a confirmation.

**D. Address — Haat only, and only as human-readable evidence.** Do not parse Haat's free-text
`address` into a match score. Carry it verbatim on the proposal so the human confirming has
something concrete to check.

### 3.3 Tiers, not one opaque number
Keep the **raw evidence** and derive a tier from **explicit, readable rules**, so a human can
audit *why* something was proposed. Keep a numeric `score` too, but only for ordering the
review queue.

| Tier | Rule |
|---|---|
| `strong` | unambiguous phone match **and** geo < 150 m (Tira only) |
| `probable` | unambiguous phone match alone; **or** same-script name ≥ 0.85 **and** geo < 500 m |
| `weak` | same-script name ≥ 0.85 alone; or cross-script name ≥ 0.85; or ambiguous phone; or name ≥ 0.7 with geo < 150 m |
| — | anything below → no proposal; the row stays unmatched |

**The tier is the gate. There is no score threshold on top of it** — see §3.1.

### 3.3a A third category the first design missed: same brand, different branch
Production surfaced a case that is neither "carried" nor "not carried": an **exact** name match
**~13 km away**. We carry `greg`, `b-fresh`, `el-patron`, `tortilla` and `pizza-fix` in **Kfar
Qasem** (lat ~32.11); Tira Eat lists the same brands in **Tira/Taybeh** (lat ~32.23). Same
business, different branch — so *we carry the brand but not that location*, which is a real and
actionable finding in its own right and must not be filed as either extreme.

Nothing needs building for this yet: `evidence.distanceMeters` is on every row, so a reviewer
seeing `name 1.0 + 13,426 m` can read it correctly. Say it in the brief rather than collapsing
it into the coverage count.

**Haat can only ever reach `weak` or `probable`-by-name.** A Haat link therefore
**never auto-confirms** — it rests on name plus a free-text address, and that is not enough to
put a number in front of a person unchallenged.

### 3.4 Auto-confirmation — narrow, auditable, and off until someone says otherwise
If auto-confirmation is allowed at all, it requires **two independent strong signals**:
unambiguous phone **and** geo < 150 m — i.e. tier `strong`, Tira only — **plus** a name score
above a floor (≥ 0.4) so that a shared phone at a shared address (two kiosks in one food
court) still can't slip through.

It is recorded as **`confirmedBy: 'auto:v1'`**, never as a person, so every machine decision is
auditable and reversible in bulk when the rule changes. Shipped behind a flag, **default OFF**
(§6.1).

> **Observation from the first production run — for a human to rule on, not the agent.** As
> specified, the rule auto-confirms **nothing**, including the two cases that are most
> obviously right. Both of our exact phone overlaps with Tira Eat (`סנושי || טייבה` ↔ `snooshy`
> at 1 m; `אצה` ↔ `atza-sushi-bar` at 5 m) are flagged `phoneAmbiguous`, because **we** run two
> branches on one number (`snooshy` + `snooshy-kfar-qasim`). That is the ambiguity rule working
> exactly as intended — the number identifies the brand — and the geo then resolves the branch
> at 1 m, which is precisely the pairing §3.2B argues is safe. So the strictness may be one
> notch too tight. It costs nothing today because the flag is off. **Do not loosen it without
> a human decision.**

### 3.5 The write rules that make §3.0 true
1. **An automated run may never set or change `appName` or `status` on a row that is
   `confirmed`, `rejected` or `no-match`.** Those fields are human-owned. A refresh run updates
   `externalName*`, `externalPhone`, `externalLocation`, `lastSeenAt` freely.
2. A **`rejected` pairing is blacklisted for that pair only** — record it in
   `rejectedAppNames[]` and let the competitor store return to the pool for a *different*
   proposal. Never re-propose a pair a human already rejected.
3. **Never delete a row.** A competitor store that stops appearing is itself signal; keep it
   and let `lastSeenAt` go stale.
4. Store `externalId` as a **string, always** — Haat's `storeId` is a number and Tira's `_id` a
   string, and a mixed-type unique index is a bug waiting to happen.

---

## 4. The mapping collection — `shoofi.competitorStores`

**Central `shoofi` database, not a per-store one — deliberately.** A competitor store is a
platform-level fact: it is not owned by any tenant, it must be matched against *all* our
stores at once, and the coverage-gap question is answered across the whole platform. Putting it
in a per-store DB would fragment the one list that has to be whole, and would make
cross-tenant reads necessary to answer any question worth asking. This is exactly the kind of
"is this cross-DB access intentional?" decision `_shared-guardrails.md` §3 asks to be
deliberate about: it is, and it is one-way — we read `shoofi.stores`, we never read into a
tenant DB from here.

```
{
  source:        'haat' | 'tiraeat',
  externalId:    string,               // Tira `_id`; Haat `storeId` — ALWAYS stringified
  externalNames: { primary, he, ar, en },
  externalAddress: string | null,      // Haat free text; null for Tira
  externalPhone:   string | null,      // Tira only; stored normalised (E.164 digits)
  externalLocation: { type: 'Point', coordinates: [lng, lat] } | null,   // Tira only
  externalArea:  string | null,        // Haat areaId/name the store was listed under

  appName:       string | null,        // our store, once linked — the natural key
  storeId:       ObjectId | null,      // the registry `_id`, carried alongside: `appName` has
                                       //   no unique index (§2), so keep the stable id too
  status:        'unmatched' | 'proposed' | 'confirmed' | 'rejected' | 'no-match',
  tier:          'strong' | 'probable' | 'weak' | null,
  signals:       ['phone' | 'geo' | 'name' | 'manual'],   // ALL that supported it, not one
  score:         number,               // review-queue ordering only
  evidence: {
    distanceMeters, nameSimilarity, nameScript, phoneMatch, phoneAmbiguous, addressText,
    candidates: [{ appName, score, signals }]   // the near-misses, for the review screen
  },
  rejectedAppNames: [string],          // pairs a human has already said no to

  confirmedBy, confirmedAt,            // 'auto:v1' or a human id — never blank on `confirmed`
  firstSeenAt, lastSeenAt, updatedAt
}
```

**Indexes:** unique on `(source, externalId)`; plus `appName`, `status`,
`(status, score)` for the review queue, and a 2dsphere on `externalLocation`.

**Two changes from the first sketch, and why:**
- `method: 'phone'` → **`signals: []`**. A link is usually supported by several signals at
  once; recording only the strongest throws away exactly the evidence a reviewer needs.
- `status` gains **`unmatched`** — a competitor store we have seen but for which nothing scored
  above the floor. It is a different thing from `proposed` (we have a guess) and from
  `no-match` (a human looked and decided). Without it, "not yet processed" and "processed,
  nothing found" are indistinguishable.

### 4a. `no-match` is the valuable one — keep it distinct from `rejected`
- **`rejected`** — *this specific proposed pairing was wrong.* A statement about one guess. The
  competitor store goes back in the pool.
- **`no-match`** — *a human reviewed the candidates and we do not carry this store at all.*
  That is not a failure; it is **the acquisition list**, and arguably the most valuable output
  of the whole exercise.

Collapsing them makes the opportunity list indistinguishable from the reject bin. Keep both.
One caveat: `no-match` is **terminal but revisitable** — when we onboard a new store, every
`no-match` row should be re-scored against it, because the answer may have just changed.

### 4b. How to build it in `shoofi-server` (the repo's conventions, verified)
- **Register the collection and its indexes in
  `services/database/DatabaseInitializationService.js`**, with the `createIndex` calls **inside
  the `if (databaseName === 'shoofi')` guard**. That guard is load-bearing: without it the
  collection is created — empty — in *every tenant database*. Handle is camelCase
  (`db.competitorStores`), collection name kebab-case (`competitor-stores`).
- **Mirror `routes/team-tasks.js` + `services/team-tasks/`.** It is the newest purpose-built
  central-only collection and the right template: `const db = req.app.db["shoofi"]` (bracket
  form) in thin handlers, logic in `services/`, an admin-role guard, a `unique, sparse` index
  used to make seeding idempotent, and real coverage in `test/integration/`. Its header states
  the rule outright: *all data lives in the central `shoofi` DB, never a per-store DB.*
- **Reuse, don't re-derive:** `LIVE_STORE_FILTER` and `getLiveStores` from
  `services/exec-dashboard/store-registry.js`, and its fan-out rule — never write
  `if (!req.app.db[appName]) continue;` before `getOrInitializeDb`, because that guard defeats
  the lazy loader and silently drops stores created after the container booted.
- Services take `appDb` as a parameter and do `appDb["shoofi"]` internally. Never pass `req`
  into a service.

---

## 5. Known status (human-confirmed — do NOT "fix")
- **Corrections to the original brief, verified against `shoofi-server` on 2026-08-14** — these
  are the ground truth, the brief was wrong. Do not "restore" any of them:
  - `shoofi.stores` has **no `name` field** — but legacy docs do carry **`storeName`**, and
    those same docs carry no `name_ar`/`name_he`. Always go through `getStoreDisplayNames`.
  - `openHours` / `isStoreClose` are **not** on `shoofi.stores` — they are on the per-tenant
    `<appName>.store { id: 1 }` doc, so any open/closed comparison is a **per-store DB
    fan-out**.
  - **`phone` is the same story** — the registry's is empty in practice; the real one is
    per-tenant. Our strongest matching signal is a fan-out, not a registry read.
  - `shoofi.stores.location` is written **conditionally**, populated on roughly 1 store in 5,
    and has **no 2dsphere index**. Geo cannot be the primary block.
  - `appName` has **no unique index** and the main create path has no duplicate check.
  - `supportedCities` holds **mixed ObjectId/string** values and is a many-valued serving list,
    not a home town; the one-town-per-store cleanup is still in flight.
- **BY DESIGN, do not "fix":** our own open/closed state is computed per request and never
  persisted as a timeline. There is therefore no usable history on either side of the
  comparison (§2a covers the two near-misses that are not it). That is a known gap; snapshots
  are a **later task**, deliberately not built yet.
- **BY DESIGN:** the Slack bridge's database credential is **read-only**, and that is
  load-bearing. Anything that writes belongs in `shoofi-server`, never in the bridge.
- **KNOWN PROBLEM, not yours to fix here:** the Haat bearer token is committed in
  `shoofi-delivery-web`. Do not spread it; flag it, don't paper over it.
- **What the first production run actually measured (2026-08-14, read-only).** 160 live stores
  of ours vs 77 Tira Eat stores. Useful as a baseline, and as the reason two design rules
  changed:
  - **Our phone data is good and the ambiguity rule is behaving.** 156/160 carry a phone (after
    the per-tenant fan-out — the registry's own `phone` is empty on *all* 160, confirming §2);
    149 distinct numbers; only 7 numbers appear twice, and every one of those pairs is the same
    brand in two towns (`snooshy` + `snooshy-kfar-qasim`, `sea-world` + `olamhayam`, …).
  - **Exact phone overlap with Tira Eat is tiny: 2 numbers.** Phone will not carry this
    matching on its own. Name does most of the work, which is why §3.1 matters so much.
  - **Tira Eat writes a missing location as `0,0`.** Both values are finite, so a naive
    `isFinite` check persists a Point 3,700 km off Africa that looks like real evidence. Null
    Island is now treated as absent.
  - **Cross-script false positives are real and visible**, exactly as §3.2C warned:
    `RUYA → torta`, `שווארמה א.ס → abuissa-grills`, `LA TOAST → royal-toast` all scored ≥0.85 on
    the skeleton. They land as `weak` and go to a human, which is the design working — but do
    not be surprised by junk in the queue, and never quote a `*` match as fact.
- **Defects found while grounding this doc, deliberately left alone** (other domains' code —
  hand off, do not fix from here): `store.name` is read off registry docs in
  `services/delivery/RestaurantAvailabilityService.js` and `routes/delivery/admin.js` and is
  always `undefined`; and `utils/crons/store-auto-close.js` calls
  `clearExploreCacheForStore(storeData)` where the in-scope variable is `store`, so every
  auto-close throws and the explore cache is never cleared.

## 6. Decisions on record (human-confirmed 2026-08-14 — do NOT re-litigate)
1. **Auto-confirm: allowed, narrowly, and flag-gated.** Tier `strong` only — unambiguous phone
   **and** geo < 150 m **and** name above the 0.4 floor, Tira Eat only. Recorded as
   `confirmedBy: 'auto:v1'`. **Default OFF for the first run**: the run reports what it *would*
   have confirmed, a human eyeballs that list, and only then is the flag turned on.
2. **Scope: collect country-wide, match and brief only over towns we deliver in.** Tira's whole
   country list is one call, so the extra rows are nearly free — and the out-of-town rows are
   the expansion map. ⚠️ *"Towns we deliver in" is not yet cleanly defined* — coverage is keyed
   on delivery **pickup zones**, and the one-town-per-store cleanup is in flight (§2). Get the
   definition from `shoofi-domains:delivery`; do not invent one.
3. **Confirmation surface: a script now, an admin screen next.** A CLI that prints the queue
   ordered by `score` with the near-miss `candidates`, taking confirm / reject / no-match. The
   endpoints are identical either way, so this validates the matching against real data before
   any UI is built.
4. **`no-match` stays distinct from `rejected`** — §4a stands. `no-match` is the acquisition
   list and must be re-scored whenever we onboard a new store.

## 7. Explicitly out of scope right now
No scheduled collectors or crons **other than the three checks in §8** (the hourly open/closed
check, the nightly Haat menu comparison, and the daily Haat store-list sync), all asked for
explicitly on 2026-09-24. That
request is the go-ahead the agent file's "never scrape menus on a schedule" limit asks for,
**for Haat, confirmed pairs, nightly, only**. Tira Eat menus are still ~500 reads per store
and still need their own go-ahead. No competitor snapshots or history beyond those checks. No menu scraping, no
price comparison. No brief generation, no Slack posting. Those are the **next** tasks and will
be asked for separately — building ahead makes the matching design harder to review, and that
is the one thing that has to be right before any of it is worth having.

## 8. The flagship question, answered hourly (2026-09-24)
"Open on Haat, closed on us" now runs server-side **every hour** (minute 5, Asia/Jerusalem) and
feeds the admin dashboard's **issues rail**, a thin bar on the left with a counter per issue
type. Code and contract: `shoofi-server` `docs/admin-issues.md`,
`services/admin-issues/checks/competitor-open-status.js`. Admin page:
`/admin/issues/competitor-open-we-closed`.

- **Haat only, confirmed links only.** A Haat store is compared only when its
  `competitor-stores` row is `status: "confirmed"` (§3.0). Every confirmation in the coverage
  view widens what the check can see. Tira Eat is not checked yet.
- **Our side** is what the customer app shows, `isStoreOpenNow(openHours).isOpen && !isStoreClose`
  (§2a), and the persisted `isOpen` is still never read. Each issue carries `ourReason`:
  `manual-close` | `outside-hours` | `no-hours`.
- **Haat side:** `status === 2` is closed and anything else counts as open. The raw status is
  kept on the issue so a new code shows up there.
- **This is the first history there is.** `shoofi.admin-issues` holds one row per *episode*
  (`firstSeenAt`, `lastSeenAt`, `hits`, `resolvedAt`). It is hourly-granular evidence of
  "they were open and we were closed", for confirmed pairs only. It is still not a
  full open/closed timeline for either side, so say that in any brief that quotes it.
- **Credential:** the server reads the Haat token from `HAAT_BEARER_TOKEN` in its environment
  and nowhere else. The token is still committed in `shoofi-delivery-web`; the server copy is
  env-only and must never be committed. Without the env var the check records
  `not-configured` and the rail flags it.

### 8b. Menu and price differences, nightly (2026-09-24)
04:00 Asia/Jerusalem, `services/admin-issues/checks/competitor-menu-diff.js`: for each
confirmed Haat pair, the Haat menu against our `products`. Results are in
`shoofi.competitor-menu-diffs` (the latest state per pair). Admin page:
`/admin/issues/competitor-menu-diff`, with a missing-products tab, a prices tab and a combos tab.

- **Product matching is strict** (`services/competitors/menu-compare.js`): same script only,
  no generic-word stripping (for a dish "פיצה" is the whole point), names whose numbers differ
  never match, one-to-one, score ≥ 0.85. A wrong match would be a confident, wrong "we are ₪8
  more expensive", so a spelling variant lands in `missing` with a `closest` hint instead.
  **Quote `missing` as "not found under the same name", never as "we don't carry it".**
- `diff` = ours − theirs. Sold-by-weight products and combos are never in the prices tab, which uses
  Haat's regular price, so a sale there is never read as their price.
- **Combos** (2026-12-26): Haat's deals sit in `deals[]` next to our combo of a similar name (what is in
  it, today's price, the regular one, the gap) and `combosOnlyOurs[]` is the rest of ours. Read only, never
  an issue. Matching is by NAME, so the same combo under another name shows as unmatched on both sides:
  read what is in it before saying "they don't have it".
- A base-price gap can be structure, not price: Haat often prices a "from" base with sizes as
  options. Say so when quoting one.

### 8c. Haat's store list, synced daily, and the stores nobody handled (2026-09-24)
03:30 Asia/Jerusalem, `services/admin-issues/checks/competitor-unhandled-stores.js`, cron
`utils/crons/competitor-store-sync-cron.js`. Asked for because Haat adds stores every day.
Admin page: `/admin/issues/competitor-unhandled-store` (third icon on the issues rail).

- **The sync is the coverage screen's refresh, run by the server.** `runCompetitorRefresh`
  with `source: "haat"`, pulled by `fetchStoreList` (server-side, `HAAT_BEARER_TOKEN`), which
  builds the same ingest records the browser posts. Ingest → town stamp → proposals. It never
  gives a verdict: `confirmed`, `rejected` and `no-match` stay human-owned (§4).
  Tira Eat is still refreshed by the button only.
- **"Not handled"** = a Haat row with `townId` set (in a town we deliver in), `status`
  `unmatched` or `proposed`, and `lastSeenAt` within 7 days (rows are never deleted, so a store
  Haat dropped stops counting). One `competitor-unhandled-store` issue per such store.
  A rejection writes `unmatched` back, so it stays in the queue until the right store is linked
  or it is marked `no-match`.
- **The count moves when an admin rules**, not the next night: the DB-only half
  (`syncUnhandledIssues`) runs after every confirm / reject / no-match / reopen / propose /
  refresh route. The page links to the coverage screen with
  `?source=haat&filter=unhandled&q=<name>`; the new `לא טופלו` filter there hides the groups
  outside our towns so it matches the rail.
- **For a brief:** the open count is the size of the review backlog, not a count of stores we
  are missing. A `proposed` row is still a guess (`detail.proposedAppName`; the issue's
  `appName` is always null).

## 9. What they post on Instagram — the social watch (2026-11-20)

`shoofi-server` reads a list of public Instagram accounts once a day (06:40) with Meta's
Business Discovery: `shoofi.socialWatchAccounts` / `socialWatchPosts`, service
`services/marketing/social-watch.js`, doc `docs/social-watch.md`, screen מרכז שיווק →
«מה מפרסמים». Group `competitor` holds `haat.delivery` and `wolt.arabic`.

- A question about a competitor's **content** — campaigns, cadence, what got a reaction, when
  they went quiet — is answered from those collections, not by opening Instagram.
- The first scan and what it showed is `context/social-marketing/FIELD.md` §1–2 (Haat's year of
  campaigns; Wolt Arabic silent since 2026-09-06). Cite it with its date.
- Limits to say in a brief: no Stories, shares or saves; video views may be bought; the topic
  and the one-line gist are a model's reading of the caption only.
- Tira Eat is not watched: no business Instagram account was found under the obvious names.
- Deciding what WE post in answer is `social-marketing`'s (FIELD.md §5), not this function's.
- **Where it goes** (verified shoofi-server main 2026-12-18): the watch's last two weeks go into the weekly
  social plan's job (`social-watch.js digest` → `social-plan.js`). **It does not feed the creator.** The creator
  learns from a field's leading accounts in its own scan — «ללמוד מהמובילים בתחום» (`creative/field-styles.js`
  for pictures, `creative/reel-reads.js` for reels; marketing-manager CORE §4a «היוצר» → field styles). Shoofi's
  own field is `delivery` (`creative/fields.js` `OWN_FIELD`), whose default accounts include `haat.delivery`. A
  competitor or brand account the watch shows is worth learning from is a suggestion for a person to add to that
  field's accounts — say it in the brief; you change nothing.

## Definition of done
See the agent file. In short: a dated brief a human reads in two minutes, every claim traceable
to a named source, confirmed-vs-unconfirmed counts on the face of it, no secrets anywhere, and
you stopped at the human gate.
