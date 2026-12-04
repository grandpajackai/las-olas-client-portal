# Needs Las Olas confirmation

This demo uses Brandon’s working figures from December 4, 2026. Anything below that was not given, or that conflicts with the attached explainer, is a placeholder. In the app those placeholders are labeled **needs Las Olas confirmation**. The length brackets and per-foot rates are labeled **Brackets to confirm with Las Olas**.

Prices live in one file: `src/pricing.ts`. The marketing site should use the same rates.

## Confirmed enough to show, still labeled for the brackets

Brandon’s basic management program, one plan, priced per linear foot:

| Length | Rate | What the demo does at the edge |
| --- | --- | --- |
| 20 ft up to, but not including, 40 ft | $50 / ft | 20 and 39.9 are in this bracket. 40 is not. |
| 40 ft up to, but not including, 60 ft | $60 / ft | 40 is in this bracket. 60 is not. |
| 60 ft through 80 ft, both ends included | $70 / ft | 60 and 80 share this bracket. |

Shorter than 20 ft, or longer than 80 ft, shows **Custom quote**. The demo does not invent a rate for those lengths.

Why 60 sits with 80: Brandon said boats of 60 and 80 feet are close enough in beam and height to share a bracket, because volume and complexity grow faster than length.

### Conflict with the attached explainer

The explainer Brandon sent uses different thresholds: **20–40 / 40–70 / 70–98 ft**. This app does **not** price those ranges. It prices 20–40 / 40–60 / 60–80, and says so on screen. Confirm which thresholds and which top end (80 ft or 98 ft) should be published.

## Included in the basic program

Shown as given:

- Onboard assessment and inspection
- Access to the app
- Biweekly system checks
- Three exterior washes
- Two interior cleanings
- Monthly bottom cleaning
- Project management
- On-demand crew referrals for captains, stewardesses, and mates, with 24 hours' notice
- Turnkey, fully hands-free

A system check is shown as covering:

- Breakers and equipment function
- A/C strainer cleaning
- Starting the engines and generator once a month

## Placeholders labeled in the app

### System-check hours

| Bracket | Hours shown | Status |
| --- | --- | --- |
| 20–40 ft | 6 hours / month, described as biweekly | Given |
| 40–60 ft | 8 hours / month | Given as hours. The visit pattern for this bracket was not stated separately from the program’s biweekly checks. |
| 60–80 ft | 10 hours / month | **Placeholder.** needs Las Olas confirmation. Chosen only so the hours keep increasing. Not a Las Olas number. |

### How often the counted services repeat

“Monthly bottom cleaning” and “biweekly system checks” are stated. “Three exterior washes” and “two interior cleanings” are stated as counts, not as “per month.” The app lists them as included and does not add a schedule they were not given. Confirm whether those counts are per month.

### Add-on prices

Not provided. The picker uses these per-visit placeholders. needs Las Olas confirmation. The live total adds them to the monthly program so a prospect sees one figure. Confirm the real prices, and whether each add-on is per visit or part of the monthly fee.

| Add-on | Placeholder |
| --- | --- |
| Extra exterior washdown | $185 each |
| Extra bottom cleaning | $340 each |
| Extra interior cleaning | $220 each |
| Wax and polish | $475 each |
| Canvas and enclosure care | $265 each |

Canvas and enclosure care was not in the request. It is an extra example so the picker is not only the four named services. Remove it if Las Olas does not offer it.

### Owners

The app says the owners are a captain and a mechanic. Real names and photos were not provided. The portraits are monograms marked DEMO, not photographs.

| Role | Placeholder name |
| --- | --- |
| Captain | Ellis Ward |
| Mechanic | Riley Cho |

needs Las Olas confirmation. Replace both names and both portraits before this is shown as the real company.

Field records still use fictional staff names (Alex Morgan, Jordan Blake, Daniel Rivera, Olivia Bennett, Mia Santos). Those people are sample accounts and sample report authors, not the owners.

### Demo vessels

Fictional boats. The monthly figure is length times the bracket rate:

| Vessel | Length | Bracket | Monthly program |
| --- | --- | --- | --- |
| Solstice | 43 ft | 40–60 ft at $60 / ft | $2,580 |
| Aurora | 64 ft | 60–80 ft at $70 / ft | $4,480 |
| Serenity | 72 ft | 60–80 ft at $70 / ft | $5,040 |

Confirm real names, lengths, and berths before replacing this sample fleet.

### Other assumptions

- Currency is US dollars.
- There is no minimum fee, fuel, dockage, or tax in the figure.
- A length of 0 ft is treated as out of range (custom quote). Text that is not a length asks for a number instead.
- 40 ft starts the $60 bracket. 60 ft starts the $70 bracket. 80 ft is still $70. Confirm those edges if a boat landing on 40, 60, or 80 should be priced the other way.
- The old named programs Essential, Coastal Care, Complete Management, and Sportfish Care are removed. This repo had Coastal Care, Complete Management, and Sportfish Care on the sample yachts. Essential was named in the brief and was not stored as a program here.
- Add-on requests become a normal demo service request in Project management. They stay in this browser or on the local demo API. They do not send email, text, or payment.
- Browser storage key is `las-olas.browser-demo.v2` so an older preview cache does not keep the retired program names.

## Open questions for Brandon

1. Publish 20–40 / 40–60 / 60–80, or the explainer’s 20–40 / 40–70 / 70–98?
2. On a 40 ft boat, is the rate $50 or $60? On a 60 ft boat, $60 or $70? On an 80 ft boat, still $70?
3. What are the system-check hours for boats over 60 ft?
4. Are the three exterior washes and two interior cleanings per month?
5. What do extra washdowns, bottom cleanings, interior cleanings, and wax actually cost, and are they per visit?
6. What are the captain’s and the mechanic’s names, and which photos should the portal use?
7. Should boats under 20 ft or over 80 ft stay a custom quote?
