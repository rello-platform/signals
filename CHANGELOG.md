# Changelog

Release notes before v0.41.0 live in the commit messages of each version's PR (`git log --oneline`); this file starts at the version below.

## v0.52.0

A farm home's page opened by its printed web address (Home Insight KA prompt 2552). Not tagged: the Platform KA tags after the audit.

- Why: the mailers will print each home's own web address beside the QR code. A page opened by typing it is not a scan, and Home Scout never has that page's token (Rello gives no code for a typed address), so today's payload can't be sent for it.
- `homeScoutFarmPageOpenedDataSchema` is now one of two strict payloads: `{ openedAt, pageToken }`, unchanged, or `{ openedAt, farmHomeId, openedBy: "address" }`. They never mix.
- `farmHomeId` takes only the shape of Rello's FarmHome id (Prisma's `cuid()`: `c` and 24 small letters or digits). There is no field for what was typed, and a name, an email address, a street or a typed address doesn't have that shape.
- `HomeScoutFarmPageOpenedData` becomes a union of the two. The schema is a `z.union`, so it has no `.shape` and no `.extend`; neither consumer uses either.
- Every v0.51.0 payload still parses. No key, weight or category changes; the registry counts stay as they were, and only the version line of `dist/signal-registry-keyset.json` moves.
- Order: Rello re-pins and reads the new payload first, then Home Scout sends it. An older Rello records no visit and no scan for it; the raw payload can still stand in its batch and audit records.

## v0.51.0

A bank-statement buyer's "please call me" (Platform KA prompt 6278). Not tagged: the Platform KA tags after the audit.

- Why: PathfinderPro sends `pathfinder-pro.bankstatement_scenario_borrower_interest` (`src/lib/signal-emitter.ts`), and Rello throws `UnregisteredSignalTypeError` for a type no registry entry names, so the loan officer was not told.
- Registers it (exact, active; `READINESS`, weight 7, `HIGH`, `goalShiftSemantics: true`), every axis as `pathfinder-pro.borrower_interest`. No `pfp.` spelling: PathfinderPro never sent one.
- Counts: exact registry 392 → 393, active keys and `dist/signal-registry-keyset.json` exactKeys 384 → 385, family prefixes unchanged at 26.
- Consumers today: none. Rello re-pins with its 6278 change, which adds it to the borrower-interest handler.

## v0.50.0

Home Insight for real estate agents, RE-P2 (Platform KA prompt 4395; spec RELLO-HOME-INSIGHT RE-AGENTS-SPEC-261213 revision 14, RE-P2 and the contract table's Signals row). Two new Home Scout signals, an optional mail piece on the homeowner-hub booking request, and an optional balance state on the net-sheet look. Not tagged: the Platform KA tags after the audit.

- Why: Home Scout's mailed invitation and public start page (RE-27b) send the two new types, and Rello throws `UnregisteredSignalTypeError` for a type no registry entry names. Rello's handlers (RE-30) go live first.
- Registers `home-scout.mail_invitation_opened` (exact, active; `SYSTEM`, weight 1, no priority, `goalShiftSemantics: false`). A scan of the QR code on a mailed piece: anonymous, leadless (envelope leadId ""). Every axis as `home-scout.farm_page_opened`, the same act on a farm page.
- Registers `home-scout.homeowner_signup_requested` (exact, active; the same axes). Someone asked for a sign-in link on an agent's public start page: nothing is confirmed and anyone can type any address, so it is leadless and `SYSTEM` too (Platform KA ruling).
- New strict payload schemas in `src/schemas/home-scout.ts`:
  - `homeScoutMailInvitationOpenedDataSchema`: `{ openedAt, pieceId, campaignId? }`. Nothing that names the person: a lead, tenant, contact, address or invitation token is refused.
  - `homeScoutHomeownerSignupRequestedDataSchema`: `{ requestedAt, agentSlug, campaignId? }`. No email, address or nonce, no tenant or lead.
- `homeScoutHubBookingRequestDataSchema` gains `pieceId` (optional, non-empty): the mailed piece the homeowner's session was saved through, so the request attributes to its campaign. It is the only request a signed-in homeowner's page sends that has a payload schema here; the farm page's "Ask" card sends this same type. The CMA and contact-form types (`signal.tool.request-cma.requested`, `signal.tool.contact-form.submitted`) and `home-scout.cta_clicked.*` have none, and none is added.
- `homeScoutHomeownerNetSheetViewedDataSchema` gains `balanceState` (optional, `"entered" | "not_entered" | "cleared"`), the loan balance's state as Home Scout's RE-10 computes it.
- Every v0.49.0 payload still parses, both schemas stay `.strict()` for every other key, and no key is renamed or removed.
- Exports: `HOME_SCOUT_MAIL_INVITATION_OPENED_SIGNAL_TYPE`, `HOME_SCOUT_HOMEOWNER_SIGNUP_REQUESTED_SIGNAL_TYPE`, the two schemas and their `HomeScout…Data` types.
- Counts: exact registry 390 → 392, active keys and `dist/signal-registry-keyset.json` exactKeys 382 → 384, family prefixes unchanged at 26.
- Consumers today: none (0). Rello re-pins in RE-30: its `check:signal-handlers` classifies both new keys `LEADLESS-AUDIT` (SYSTEM), so the bump needs no baseline entry. Home Scout re-pins in RE-27b.

## v0.49.0

Farms F-12 (Platform KA prompt 3387; FARM-PAGE-CONTRACT-261211.md "The request card"; FARMS-SPEC-261211 KA 645 rulings on F-12, item 2). Two optional fields on the homeowner-hub booking request. Not tagged: the Platform KA reviews before the tag.

- Why: the farm page's "Ask Jordan about financing" card asks for a phone (required on the card) and a preferred time, but `homeScoutHubBookingRequestDataSchema` is strict, so Home Scout could not send them and the loan officer never saw the number. Rello's booking handler reads them in F-13.
- `homeScoutHubBookingRequestDataSchema` gains:
  - `phone` (optional): exactly 10 ASCII digits, as Home Scout normalizes it (`tenDigitPhone`). No punctuation, spaces, `+1` or 11 digits.
  - `preferredTime` (optional): a non-empty string with no leading or trailing whitespace, at most 200 characters. The contract sets no rule for this field; 200 is its text bound elsewhere. Home Scout sends one of its card's three choices.
- Still `.strict()` for every other key. A payload without the two fields parses exactly as in v0.48.0.
- Counts unchanged: no new signal key. Exact 390, active and keyset 382, families 26.
- Consumers today: none (0). Home Scout sends the fields after it re-pins to this tag (F-12); Rello reads them in F-13.

## v0.48.0

Farms F-P1 (Platform KA prompt 3342; spec RELLO-HOME-INSIGHT FARMS-SPEC-261211 §4.2 signals row, §5 item 16, §6 F-P1). The farm homeowner page's two signals, and `farmId` on the homeowner-hub booking request. Not tagged: the Platform KA reviews before the tag.

- Why: Home Scout's public farm page (F-12, behind `ENABLE_FARM_PAGES`) sends these, and Rello throws `UnregisteredSignalTypeError` for a type no registry entry names (Rello `src/lib/signals/category.ts`). Rello's handlers are F-13.
- Registers `home-scout.farm_page_opened` (exact, active; `SYSTEM`, weight 1, no priority, `goalShiftSemantics: false`). A scan of the mailer's QR code: anonymous, leadless (envelope leadId ""). SYSTEM because it must never be routable to a lead: Rello sends SYSTEM down its lead-less audit path, keeps it out of readinessTrend and buying_surge, and SYSTEM is never narrative-material. Every axis as `home-scout.pfp_intake_dead`, the spoke-emitted leadless precedent (also `pathfinder-pro.activity.*`).
- Registers `home-scout.farm_page_saved` (exact, active; `BEHAVIORAL`, weight 5, `MEDIUM`, `goalShiftSemantics: true`). The homeowner confirmed "Save my home page"; the envelope carries the farm lead. Every axis as `home-scout.homeowner_loan_corrected`, a homeowner's own act on their Home Insight page that Rello records on the lead: weight 5 is the least that makes BEHAVIORAL narrative-material (Rello's timeline row "Saved their page"). `MEDIUM`, not `HIGH`: a save is not a request and the spec alerts on requests and bookings.
- New strict payload schemas in `src/schemas/home-scout.ts`:
  - `homeScoutFarmPageOpenedDataSchema`: `{ openedAt, pageToken }`. Nothing that names the person: a lead, tenant, contact, owner name, farm or parcel id is refused.
  - `homeScoutFarmPageSavedDataSchema`: `{ savedAt, agentSlug, farmId }`. No tenant, lead or contact.
  - `homeScoutHubBookingRequestDataSchema`: the first payload schema for `signal.tool.book-a-call.requested` with `source: "homeowner-hub"` (HI-59), written to today's Home Scout wire exactly (`{ source, hostAgentId, agentId, meetingTypeSlug? }`) plus an optional `farmId`. Not a new registry key: the type still resolves through the `signal.tool.` family.
- Not changed: `rello.meeting_booked` (the booked meeting). Rello emits and reads it, and no payload schema for it exists in this package; Rello's F-13 adds `farmId` to its own payload.
- Exports: `HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE`, `HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE`, `HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE`, the three schemas and their `HomeScout…Data` types.
- Counts: exact registry 388 → 390, active keys and `dist/signal-registry-keyset.json` exactKeys 380 → 382, family prefixes unchanged at 26.
- Consumers today: none (0). Home Scout F-12 and Rello F-13 re-pin to this tag when they are built.

## v0.47.0

Home Insight HI-76, the net-sheet look (HOME INSIGHT KA prompt 585; spec RELLO-HOME-INSIGHT §10a items 5 + 13 and the HI-76 block). Not tagged: the Platform KA reviews before the tag.

- Why: Home Scout PR #629 sends `home-scout.homeowner_net_sheet_viewed` when a homeowner signed in to their Home Insight page gets a Seller Net-Sheet result, and Rello throws `UnregisteredSignalTypeError` for a type no registry entry names (Rello `src/lib/signals/category.ts`). Rello's half (a later unit) writes the timeline row "Looked at what they'd walk away with", a Five Before 9 reason, and alerts the agent and the loan officer.
- Registers `home-scout.homeowner_net_sheet_viewed` (exact, active; `READINESS`, weight 6, `HIGH`, `goalShiftSemantics: true`). Category, weight and goal shift as `home-scout.net_sheet_calculated`, the calculator's own result signal: the same act, by an identified owner. Weight 6 makes it narrative-material (`READINESS` at weight >= 5). Priority `HIGH`, not `MEDIUM`: the look is alert-worthy, and `HIGH` equals the envelope priority Home Scout sends; Rello's classifier takes the envelope's priority first, so registry and envelope agree. No family.
- New strict payload schema `homeScoutHomeownerNetSheetViewedDataSchema` in `src/schemas/home-scout.ts`: `{ viewedAt, agentSlug, interactionId, toolSource, estimatedSalePrice?, netProceeds? }`. `viewedAt` ISO-8601 UTC; the three strings non-empty; the figures optional finite numbers (`netProceeds` may be negative), absent when Home Scout does not have them. `.strict()`: no tenant or lead id (the ApiKey and the envelope carry them).
- Envelope (Home Scout's): `leadId` the homeowner's, `priority: "high"`, `idempotencyKey` `hi-net-sheet-viewed:<leadId>:<YYYY-MM-DD>` (UTC day; once per homeowner per day by Rello's SignalLog dedup).
- Exports: `HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE`, `homeScoutHomeownerNetSheetViewedDataSchema`, `HomeScoutHomeownerNetSheetViewedData`.
- Counts: exact registry 387 → 388, active keys and `dist/signal-registry-keyset.json` exactKeys 379 → 380, family prefixes unchanged at 26.
- Consumers: Home Scout #629 re-pins to this tag before it merges; Rello re-pins in its HI-76 unit before it reads the signal.

## v0.46.0

`tracking.link_visit`, the tracking engine's one-per-click Growth email visit (Platform KA prompts 3054 / 3064, amended 3065; Plinko, Growth's PathfinderPro launch emails). Not tagged: the KA gives the tag after the audit.

- Why: a Growth email's button is a raw `/t/c` link (Newsletter Studio sends it with Mailgun click tracking off), so the engine holds the only record of a click, and its push to Rello carried only `tracking.visit_summary` and `tracking.hot.*`. Growth's "human click" (`GrowthEntrySend.humanClickAt`: sale credit and Milo learning) could never fire from the button. Kelly's 4 test clicks on 2026-12-08 were recorded and linked by the engine; Rello saw none.
- Registers `tracking.link_visit` (exact, active; `ENGAGEMENT`, weight 3, `MEDIUM`, `goalShiftSemantics: false`). Routed to Growth's per-lead handler like the hot moments, so not `SYSTEM`; not buying intent, so outside `buying_surge`, never narrative-material, never an Ably push.
- New strict payload schema `trackingLinkVisitDataSchema` in `src/schemas/tracking.ts`: `{ recipientId, clickId, rg, visitAt }`. `recipientId` (the id the email's `r` token names), `clickId` and `rg` are the engine's id shape (`TRACKING_ID_PATTERN`, 1-64 of `[A-Za-z0-9_-]`); `rg` may be null (a link with no campaign); `visitAt` ISO-8601. No recipient kind (KA 3065: Rello looks the id up as its resolver does). `.strict()`: no lead or tenant id (they ride on the envelope), no token, address, IP or user agent.
- Envelope, as `tracking.visit_summary`: `tenantId`, `leadId`, `timestamp` = `visitAt`, `idempotencyKey` = `trackingLinkVisitIdempotencyKey(clickId)` = `link_visit:<clickId>` (throws on a click id the schema would refuse).
- Exports: `TRACKING_LINK_VISIT_SIGNAL_TYPE`, `TRACKING_ID_PATTERN`, `trackingLinkVisitDataSchema`, `trackingLinkVisitIdempotencyKey`, `TrackingLinkVisitData`.
- Counts: exact registry 386 → 387, active keys and `dist/signal-registry-keyset.json` exactKeys 378 → 379, family prefixes unchanged at 26.
- Consumers: Rello pins this tag for Growth's handler (Growth prompt 1460) before the engine sends it (Rello refuses an unregistered type); the Tracking Engine pins it for its sender (Platform prompt 3064).

## v0.45.0

G7, PathfinderPro's activity signals (Growth's "first win", Plinko G7; spec `RELLO TO BE BUILT/BUILD-|-WORKSTREAM/RELLO-GROWTH-MARKETING/G7-PFP-ACTIVITY-SIGNAL-SPEC-261206.md` §2 and §3). Not tagged: the KA gives the tag after the audit.

- Registers `pathfinder-pro.activity.setup` and `pathfinder-pro.activity.first_value` (exact, active; `SYSTEM`, weight 1, no priority, `goalShiftSemantics: false`). They are TENANT-LEVEL account facts (envelope `leadId` `""`; Rello's consumer is a lead-less handler, Rello PR #2938), never a lead's buying intent. `SYSTEM` is the category Rello's `NON_LEAD_INTENT_CATEGORIES` keeps out of `readinessTrend` and `buying_surge`, and `isNarrativeMaterial` is false for it at any weight. They are registered so Rello classifies them `SYSTEM`; without an entry they would have no class at all (this package's `lookupExact` returns nothing for an unregistered type, and Rello throws `UnregisteredSignalTypeError` for a type with no registry or legacy mapping; Rello has had no default category since C-28). Precedent: `home-scout.pfp_intake_dead` (`registry.ts:1000`), the closest spoke-emitted leadless non-lead-intent signal; no `tier: "telemetry"` (that marks Rello-internal monitors, and these are account facts Growth reads).
- New strict payload schemas in `src/schemas/pathfinder-pro.ts`, spec §3: `eventId` a string with a non-space character after trimming and at most 64 characters after trimming (Rello's handler trims, then refuses empty and over-64), `pfpAccountId` string at most 200, `product` `signature | rates | check_your_rate`, `state` `done | not_done | unknown`, `occurredAt` ISO-8601 UTC, on or after `2024-01-01T00:00:00.000Z` and no later than now plus one hour (`now` read at parse time; the handler's own bounds, `PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS` and `PFP_ACTIVITY_MAX_CLOCK_SKEW_MS`), `provedBy` optional string at most 200; `surface` (`site | signature | cyr_page`) rides ONLY on a `first_value` whose state is `done` (required there, as Rello refuses a done first value without it) and is refused anywhere else (an unknown key on a `setup`). `.strict()`: neither `tenantId` nor `leadId` nor any other key is accepted. Exports: `PFP_ACTIVITY_SETUP_SIGNAL_TYPE`, `PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE`, `PFP_ACTIVITY_PRODUCTS`, `PFP_ACTIVITY_STATES`, `PFP_ACTIVITY_SURFACES`, `PFP_ACTIVITY_EVENT_ID_MAX`, `PFP_ACTIVITY_TEXT_MAX`, `PFP_ACTIVITY_MAX_CLOCK_SKEW_MS`, `PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS`, `pfpActivitySetupDataSchema`, `pfpActivityFirstValueDataSchema`, and the matching types.
- Counts: exact registry 384 → 386, active keys and `dist/signal-registry-keyset.json` exactKeys 376 → 378, family prefixes unchanged at 26.
- Consumers: PathfinderPro's sender (G7, PFP prompt 1933) re-pins to this tag. Rello's `check:signal-handlers` will classify both keys `LEADLESS-AUDIT` (SYSTEM) on its next pin bump; its G7 handler sits in the lead-less branch.

## v0.44.0

Home Insight H-31, the stream stop (Nurture KA prompt 1353; key and class ruled by the Platform KA 2026-11-29). Not tagged: the Platform KA reviews before the tag.

- Registers `home-scout.homeowner_stream_unsubscribed` (exact, active; `NEGATIVE`, weight 3, `LOW`, `goalShiftSemantics: false`). A homeowner stops only the monthly Home Insight email on the email-settings card (Home Scout HI-51); Rello HI-35 stores the stop (`LeadStreamPreference.unsubscribedAt`) and emits this. `NEGATIVE`, not `ENGAGEMENT`: a withdrawal must not raise the person's engagement score. Precedent: `newsletter-studio.email_unsubscribed` is `NEGATIVE`. Milder than a person-level stop, so weight 3 and `LOW`. No family: the one exact key. `NEGATIVE` is narrative-material by Rello's derived rule at any weight (`isNarrativeMaterial`), so Rello rebuilds the Lead Story on this signal.
- New strict payload schema `homeScoutHomeownerStreamUnsubscribedDataSchema` (`src/schemas/home-scout.ts`): `{ stream }`, nothing else (neither `tenantId` nor `leadId`: a tenant never rides a signal payload, Rello takes it from the ApiKey and the lead from the envelope, as `homeowner_loan_corrected` does), `stream` exactly `"home-insight-monthly"`. Exports: `HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_SIGNAL_TYPE`, `HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM`, `homeScoutHomeownerStreamUnsubscribedDataSchema`, `HomeScoutHomeownerStreamUnsubscribedData`.
- Counts: exact registry 383 → 384, active keys and `dist/signal-registry-keyset.json` exactKeys 375 → 376, family prefixes unchanged at 26.
- Consumers: Rello re-pins in its HI-35 follow-up (the emitter).

## v0.43.0

Home Insight HI-02 (spec `RELLO TO BE BUILT/BUILD-|-WORKSTREAM/RELLO-HOME-INSIGHT/_SPEC-FEATURE.md` §9 HI-02, §14). Not tagged: the Platform KA reviews before the tag.

- **The upsell source roster grows from 8 standalone emitters to 9 sources:** `"rello"` joins `UPSELL_SOURCE_APPS`, so `rello.upsell.` is a registered family (weight 2, `ENGAGEMENT`, `LOW`, no goal shift, the shape every upsell family has). Rello itself emits `rello.upsell.<surface>.<shown|clicked|dismissed>` from its own locked cards, banners, tabs and dialogs on the Home Insight plan (Rello `Plan.access` GRANTS_ONLY): Rello unit HI-45 locks the surfaces, HI-49 emits the events, with surface = the locked surface key without its `rello-` prefix. Rello's Growth reader builds its pattern from this list (Rello `src/lib/growth/upgrades-account.ts:242`), so a reach count over `public."AuditLog"` (`entityType = 'PlatformSignal'`, `"entityName" LIKE '%.upsell.%'`) reads against 9 sources from this release on, not 8.
- `tests/upsell-families.test.mjs` now pins the list to upgrade-content's standalone products **plus the one hub slug `rello`**, named once in the test with its reason; `rello.upsell.x.converted` left the "stays unregistered" list.
- Registers `home-scout.homeowner_loan_corrected` (exact, active; `BEHAVIORAL`, weight 5, `MEDIUM`, goal-shifting). Rello emits it with `{ fields[], refinancedElsewhere }` when a homeowner corrects their loan (spec §6 X-10, Rello HI-30). Weight 5 is what makes it narrative-material: Rello derives `narrativeMaterial` from (category, weight) and reads no per-entry override. Part A's `home-scout.loan_info_updated` is deliberately **not** registered (spec H-2, one loan signal).
- New strict payload schema `homeScoutHomeownerLoanCorrectedDataSchema` (`src/schemas/home-scout.ts`), spec §6 X-10 `{ fields, refinancedElsewhere }`: `fields` is a non-empty, duplicate-free array of the correction field names (`balance`, `rate`, `monthlyPayment`, `lender`, `newLender`, `newRate`, `refinancedMonth`; at most those 7), and `refinancedElsewhere` is a boolean. An unknown key (a loan value, a tenant, a lead id) is refused: the loan values live only in Property Engine's lien overrides (spec L-5). Exports: `HOME_SCOUT_HOMEOWNER_LOAN_CORRECTED_SIGNAL_TYPE`, `HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS`, `homeScoutHomeownerLoanCorrectedDataSchema`, `HomeScoutHomeownerLoanCorrectionField`, `HomeScoutHomeownerLoanCorrectedData`.
- Counts: exact registry 382 → 383, active keys and `dist/signal-registry-keyset.json` exactKeys 374 → 375, family prefixes 25 → 26.
- Consumers: Rello re-pins in HI-06. No Growth code changes.

## v0.42.0

PLATFORM TRACKING SYSTEM S8, part A (Platform KA prompt 1824). Nothing here is published or tagged; `package.json` still says 0.41.0.

- Registers the four hot-moment types the tracking engine sends to Rello (plan §7): `tracking.hot.pricing_visit`, `tracking.hot.demo_click`, `tracking.hot.repeat_visits`, `tracking.hot.trial_inactive`. All four: exact, active, `ENGAGEMENT`, priority `MEDIUM`, no goal shift; weights 4, 5, 3, 2. Unlike `tracking.visit_summary` these are routed (Rello's router hands them to Growth's handler), so the category is not `SYSTEM` (Rello's `check:signal-handlers` sends a SYSTEM key down the leadless-audit path, never the lead path). `ENGAGEMENT` is never narrative-material, is outside `buying_surge`'s READINESS / BEHAVIORAL list, and `MEDIUM` is not pushed to Ably. The plan names no weight, category or priority: the KA may change them before the tag.
- New strict payload schemas in `src/schemas/tracking.ts`, plan §7 "Growth receives" `{ leadId, kind, app, topic?, path?, ctaId?, sessionCount?, at }`, per type only the fields it uses: `pricing_visit` (`topic?`, `path?`), `demo_click` (`ctaId` required, one of `demo | book | trial | contact`; `path?`), `repeat_visits` (`sessionCount` required, an integer of at least 3), `trial_inactive` (none). `kind` must equal the type's suffix, `at` is an ISO instant, `path` is a pathname with no query or fragment, `app` is a lowercase hyphenated slug.
- Exports: `TRACKING_HOT_SIGNAL_TYPES`, `TRACKING_HOT_CTA_IDS`, `TRACKING_HOT_REPEAT_VISITS_MIN_SESSIONS` (3), the four `TRACKING_HOT_*_SIGNAL_TYPE` constants, `trackingHotPricingVisitDataSchema`, `trackingHotDemoClickDataSchema`, `trackingHotRepeatVisitsDataSchema`, `trackingHotTrialInactiveDataSchema`, `trackingHotSignalSchemas` (keyed by type) and the matching types.
- Counts: exact registry 378 → 382, active keys and `dist/signal-registry-keyset.json` exactKeys 370 → 374; family prefixes unchanged at 25. All 378 earlier entries compare deep-equal before and after.
- Consumers: Rello re-pins once the tag is cut and then needs a router route to Growth's handler (the four keys are not baseline entries; `check:signal-handlers` will ask for a type-keyed guard).

## v0.41.0 — 2026-11-23

PLATFORM TRACKING SYSTEM S7-S (Platform KA prompt 1746). Tagged v0.41.0.

- Registers `tracking.visit_summary` (exact key, active; weight 2, ENGAGEMENT, LOW, no goal shift) so Rello's receiver and classifier resolve it. Unregistered, Rello parks the signal as a failed inbound signal and dead-letters it.
- `tracking.` is added to the normalizer's global namespaces (`src/registry/normalize.ts`): `tracking` is not a `@rello-platform/slugs` slug, so without it the key cannot resolve.
- New `trackingVisitSummaryDataSchema` (`src/schemas/tracking.ts`), strict: `visitId`, `startedAt`, `endedAt`, `pageViews`, `topics` (at most 5 of `{ topic, score }`), `topicsComputedAt` (null when `topics` is `[]`). The whole payload is capped at 2048 bytes in the schema. No name, email, phone, address, path, query or IP field exists, and an extra key is refused.
- Exports: `TRACKING_VISIT_SUMMARY_SIGNAL_TYPE`, `TRACKING_VISIT_SUMMARY_MAX_TOPICS` (5), `TRACKING_VISIT_SUMMARY_MAX_BYTES` (2048), `TRACKING_TOPIC_PATTERN`, `trackingVisitSummaryDataSchema`, `TrackingVisitSummaryData`.
- Counts: exact registry 377 → 378, active keys and `dist/signal-registry-keyset.json` exactKeys 369 → 370; family prefixes unchanged at 25.
- Consumers: Rello re-pins to the tag once cut. Nothing else changes for them.
