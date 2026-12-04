# Needs Las Olas confirmation

Working draft for the sales conversation. The live numbers are in `pricing.json`, copied from the marketing site (`grandpajackai/las-olas-yacht-management`, branch `cursor/basic-program-estimate-92ce`, also published as `docs/pricing.json`). `src/pricing.ts` only calculates. It does not keep a second rate table. If a figure changes, change `pricing.json` in both places together.

Anything marked in the portal is also listed here. Stated items are included so the open ones have context. The list matches the marketing site, then adds what only this portal has.

## Bracket ranges — to confirm with Las Olas

The portal uses Brandon’s 4 Dec 2026 cuts:

| Length | Rate | System-check hours |
| --- | --- | --- |
| 20–40 ft | $50 per ft | 6 per month (stated) |
| 40–60 ft | $60 per ft | 8 per month (stated) |
| 60–80 ft | $70 per ft | **10 per month — demo figure** |

A separate explainer in the same conversation used **20–40 / 40–70 / 70–98** and did not give dollar rates. Both cannot be the live schedule. The portal labels the ranges **To confirm with Las Olas**.

## Price basis — assumption

The rates were given **per linear foot**, with no billing period. This portal treats them as **per foot, per month** so a length can become a monthly estimate. If the fee is annual, seasonal, or something else, every total on the estimate is wrong. Labeled **Needs Las Olas confirmation**.

## Boundary rule — our reading, not a stated rule

The published ranges share their edges (40 and 60 appear in two brackets). This portal prices a shared edge in the **higher** bracket, and **includes 80**:

- 20 ft through 39.99 ft → $50
- 40 ft through 59.99 ft → $60
- 60 ft through 80 ft → $70
- Under 20 ft, or over 80 ft → **Custom quote** (no dollar total)

40 ft, 60 ft, and 80 ft need a yes or a no.

Lengths use at most two decimal places. Empty length asks for a length and does not show $0. Letters, more than two decimals, zero, and negatives ask for a real length.

## Included in basic management — stated

- Onboard assessment and inspection
- Access to the client app
- Biweekly system checks
- Three exterior washes
- Two interior cleanings
- Monthly bottom cleaning
- Project management
- On-demand crew referrals (captains, stewardesses, mates) with 24 hours' notice
- Turnkey, fully hands-free program for the owner

### Not stated, and labeled on the plan screen

- Which period the three washes and two interior cleanings belong to. Only bottom cleaning was called monthly.
- Whether the onboard assessment is once, or repeating.
- How “start the engines and generator once a month” sits inside biweekly system checks.
- Whether crew **wages** or a referral fee are inside the per-foot rate. The words we were given are **referrals**, with 24 hours' notice.
- How far project management goes, and whether yard invoices are inside the fee.
- Whether parts, tax, fuel, or yard bills are inside the fee. The estimate prices only the program rate plus selected add-ons.
- Whether “the client app” means this portal, and whether that app is ready to promise.

A system check, as stated, covers breakers and equipment function, A/C strainer cleaning, and starting the engines and generator once a month.

## Demo add-on prices

These were not given. The picker uses a **per foot, per visit** demo so the total can move. Las Olas may prefer a flat fee. Each card is labeled **Needs Las Olas confirmation**.

| Extra | Demo rate |
| --- | --- |
| Extra exterior wash down | $8 / ft / visit |
| Extra bottom cleaning | $12 / ft / visit |
| Extra interior cleaning | $7 / ft / visit |
| Wax and polish | $18 / ft / visit |
| Stainless and metal detail | $5 / ft / visit |

Stainless and metal detail was added as a similar extra. Las Olas did not name it. Confirm the price and whether the line belongs at all.

The picker stops at **8 of each**. That cap is a demo limit, not a business rule.

Example, using the shared rounding: a 72 ft yacht is $5,040 a month. Two extra exterior wash downs are 72 × $8 × 2 = $1,152. The illustrated total is **$6,192**. Add-ons on a length outside 20–80 ft are listed and are not added into a dollar total.

## Owners

The portal says the owners are a captain and a mechanic. That part is the brief.

Still placeholders, marked on the portraits and in the captions:

- Captain [Name — needs Las Olas confirmation]
- Mechanic [Name — needs Las Olas confirmation]
- Both portraits are empty frames labeled PHOTO NEEDED / DEMO PLACEHOLDER. They are not photographs of people.

Do not publish, until confirmed: legal names, real photos, license class, sea time, trade certificates, years in business, insurance, or a client count.

The portal does not say which owner is which person, and it does not say Brandon is either of them.

## Removed, because they were unconfirmed drafts

The previous portal offered named programs: Essential Care, Coastal Care, Complete Management, and Sportfish Care. Those names were not in the 4 Dec brief. They are gone. An earlier portal draft also used flat add-on fees and invented personal names. Those are gone too. The rates above replace them.

## Portal only

- Sample yachts stay fictional. Solstice is 43 ft ($2,580 / month), Aurora is 64 ft ($4,480 / month), and Serenity is 72 ft ($5,040 / month), from the shared file.
- Sample accounts and report authors (Alex Morgan, Jordan Blake, Daniel Rivera, Olivia Bennett, Mia Santos) are fictional records, not the owners.
- Requesting add-ons files a demonstration service request in Project management. It stays in this browser or on the local demo API. It does not send email, text, or payment.
- The browser demo storage key is `las-olas.browser-demo.v2`, so an older cache does not keep the retired program names.
- Portrait frames are drawn in the app. They use the same words as the marketing site. They are not that site’s image files.

## Not a quote

These figures are a working draft for a conversation. They are not a quote, a contract, or an offer until Las Olas confirms them in writing.
