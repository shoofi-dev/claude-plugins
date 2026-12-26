# Growth Manager — PLAYBOOK (read before proposing)

The win-back ideas, which segment each fits, what each costs and how to measure it.

**These are starting proposals (2026-12-11), not proven results.** None of them has been run
with a holdout yet. When one has, write the measured result under it and keep the losers too.
A losing idea is knowledge.

**Order of preference:**
1. Fix the cause.
2. Remind.
3. Personal touch.
4. The smallest offer.
5. A bigger offer.

Never start at 5.

---

## The first plan (proposed 2026-12-11, waiting for the owner)

| Wave | Who (size, §3 of CORE) | What | Channel | Cost ceiling | Measured by |
|---|---|---|---|---|---|
| **0 — fix** | Regulars whose usual store is stuck busy or closed, or whose last order was cancelled | **Store:** tell the owner and the store, no offer.<br>**Cancelled last order:** an apology plus 1 free delivery | **Store:** a ticket.<br>**Cancelled:** retention coupon (staff) | ≈ ₪22 per cancelled customer who returns | Returned within 14 d vs a held-back half |
| **1 — remind** | **Slipping regulars, 955** (30–60 d, about 18 orders each) | A push from **their usual store**: "your X is open tonight", opening that store. **No discount.** | Push campaign, `selected` ids, holdout 20% | ₪0 | `holdoutLift` at 72 h, then the order rate at 14 d |
| **2 — personal** | Churn-360 **hot_intent 492 + abandoned_checkout 726** (they open the app, or reached checkout, and don't order) | Support writes to each one personally, asks what stopped them, and may give **1 free delivery** | Support queue from churn-360, retention coupon (1×) | ≈ ₪22 × redeemed. Inside the ₪10k/month retention budget, which is almost unused | Returned within 14 d vs a held-back fifth that support does not contact |
| **3 — small offer** | Slipping regulars from wave 1 who did not order within 7 d, and **lapsed regulars, 1,735** (60–180 d) | **2 free deliveries, valid 14 days** (short, so it creates a habit now and not "someday") | Personal coupons (retention template 2×, or a list coupon once the phone-list route is approved). Push to announce, holdout 20% | 1,735 × 80% treated × the redemption rate × ₪22 × uses. **Worst case: 1,388 × 2 × ₪22 ≈ ₪61k**. Stage it in batches of 300 and stop on the stop rule | Ordered at 14 / 30 d, treated vs held back. Cost per extra order |
| **4 — cheap test** | Occasional customers (2–3 orders) and one-order customers, about 1,860 | **Referral reminder** (friend ₪20 / inviter ₪10, already live), or the store's public deal pushed to them. **Store-paid, not Shoofi-paid** | Push with holdout | Store-funded deal: ₪0 to Shoofi. Referral: as configured | Holdout lift |
| **later** | Gone 180 d+ (5,153) | One test batch of 500 only, after waves 1–3 show what works | – | – | – |

**What not to do:**
- Don't send a public coupon "to everyone" to fix this. Active customers (3,831) would take
  most of it.
- Don't use the phone-list coupon's new-user template on old customers. It is marked new-user
  and skips the opt-out.

---

## The idea bank

**Cost:** ₪22 is the measured average free delivery (CORE §2).

### Free, or almost free
- **The usual store reminds them.** Name the store and dish they order most (`perStore` in
  churn-360). A familiar store beats a discount.
- **A new store or dish in their town.** Tell a lapsed regular what opened since they left
  (`launchDate`, new products).
- **Fix the store side.** Stores stuck busy, short hours, an area that lost coverage. Hand
  these to the owner; no customer offer.
- **"We saw your last order was late / cancelled — sorry."** Only to customers whose last
  order really was (churn-360 bad-last-experience signals).
- **Ask them why.** Support asks a few lapsed regulars in a short chat. Their answers decide
  the next offer better than any guess. Personal contact converted at 48.3% vs a 9.4% cold
  blast (CORE §5c).

### Small offers (Shoofi-funded when personal)
- **1 or 2 free deliveries, valid 7–14 days.** The most natural win-back for a delivery app.
  Cost ≈ ₪22 per use.
- **"Next order free delivery" after a cancelled or late order.** The apology version.
- **Unused coins.** Remind them of coins they already hold (churn-360 has unredeemed coins).
  No new cost.

### Store-funded (public deals, pushed to the segment)
- **The store's own deal** (a combo, % off), pushed only to its lapsed regulars. The store
  pays, and it is a growth tool to offer stores (see `shoofi-domains:store-growth`).
- **"Comeback week" with partner stores.** Several stores each fund a public deal, and one
  push to the lapsed list shows them.

### Building the habit (for slipping regulars before they lapse)
- **"3rd order this month → free delivery"**, or a streak with coins. This needs a feature:
  hand the spec to `shoofi-domains:orders`.
- **Their usual hour.** Send the reminder at the hour they used to order (from their order
  times), not at a fixed time.

### For guests who never finish
- **126 guests a month leave at the phone-number screen.** That is a product question
  (asking for the phone later, or explaining why it is needed), not a coupon. Write it as a
  spec for `shoofi-domains:customers`.

---

## Results log (add after every run)

| Date | Wave / idea | Segment, n treated / held back | Result (14 d, 30 d) | Cost, cost per extra order | Verdict |
|---|---|---|---|---|---|
| – | – | – | – | – | – |
