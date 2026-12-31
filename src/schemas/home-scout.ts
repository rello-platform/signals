import { z } from "zod";

/**
 * HS lead-magnet attendee snapshot — scout_* namespaced keys per AOM line 588 (verify at compose-time).
 * Phase-1 scope: identity + magnet context. Tighten post-launch.
 *
 * Hooks SPEC-PFP-HS-REFERRAL-PATH (Wave 1 chain pos 7; D14 SPEC-AUTHOR will tighten field set
 * during joint PFP-KA + HS-KA Q&A walk).
 */
export const hsLeadMagnetSubmittedDataSchema = z.object({
  scout_lead_magnet_id: z.string(),
  scout_magnet_type: z.string(),
  scout_visitor_email: z.string().email(),
  scout_visitor_phone: z.string().nullable().optional(),
  scout_visitor_first_name: z.string().nullable().optional(),
  scout_visitor_last_name: z.string().nullable().optional(),
  scout_intent_signal: z.string().nullable().optional(),
});

export type HsLeadMagnetSubmittedData = z.infer<typeof hsLeadMagnetSubmittedDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// OHH-SHOWINGS-AND-TOURS P4 (v0.18.0) — `home-scout.tour_stop_rated`.
// Buyer rates a tour stop in the HS companion; the write is HS-LOCAL
// (DL4: TourStopRating model, no cross-app round-trip — OHH is never called
// on rating writes). Emitted via HS's existing signals:write key so Milo's
// preference read can ride it (goalShiftSemantics:true in the registry).
//
// PII floor: `hasNotes` is a boolean ONLY — the buyer's notes text NEVER
// crosses this wire (CONTRACT-TOUR-COMPANION-PAYLOAD-260611 §Ratings).
// ─────────────────────────────────────────────────────────────────────────────
export const hsTourStopRatedDataSchema = z.object({
  tourId: z.string().min(1),
  stopId: z.string().min(1),
  /** HS-side lead id (TourStopRating.leadId — the rating buyer). */
  leadId: z.string().min(1),
  /** 1-5 integer star rating. */
  rating: z.number().int().min(1).max(5),
  /** Whether the buyer left notes — NEVER the notes text (PII floor). */
  hasNotes: z.boolean(),
});

export type HsTourStopRatedData = z.infer<typeof hsTourStopRatedDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// C-23 (a) (v0.32.0) — `home-scout.pfp_intake_dead`.
// Emitted by Home Scout ONCE, leadless, when a Home Scout → PathfinderPro
// loan-application handoff exhausts its retries (FailedPfpIntake.dead = true).
// Identifiers and failure evidence only. `.strict()` refuses any other field,
// so borrower PII (name, email, phone, the intake payload) can never ride it.
// ─────────────────────────────────────────────────────────────────────────────
export const hsPfpIntakeDeadDataSchema = z
  .object({
    /** Home Scout FailedPfpIntake row id. */
    failedPfpIntakeId: z.string().min(1),
    /** The intake's idempotency key (PFP caps it at 64 chars). */
    sendIdempotencyKey: z.string().min(1).max(64),
    /** Owner tenant; null when the row's agent could not be resolved. */
    tenantId: z.string().min(1).nullable(),
    /** PathfinderPro's last HTTP status; null when it never answered. */
    lastHttpStatus: z.number().int().min(100).max(599).nullable(),
    /** Last failure reason, PII-scrubbed and capped by the emitter. */
    lastError: z.string().max(500),
    /** Attempts recorded when the row went dead. */
    attempt: z.number().int().min(0),
  })
  .strict();

export type HsPfpIntakeDeadData = z.infer<typeof hsPfpIntakeDeadDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// REALTOR REFERRAL NURTURE P2 (v0.39.0) — `home-scout.realtor_prospect.intake_received`.
//
// A real estate agent used one of the two forms on an MLO's Home Scout
// `/realtors` page. ONE signal, an `intent` per form:
//
//   updates_signup    — "Get updates": name, email, optional brokerage, markets,
//                       work focus, topics, optional phone, and the two consents
//                       AS CAPTURED (email updates; SMS in its own box,
//                       unchecked by default, so false unless ticked), with the
//                       consent text version and the capture time.
//   scenario_request  — "Ask a financing question": a reply email, the question,
//                       optional NON-IDENTIFYING facts.
//
// ⚑ A scenario_request ALONE IS NOT MARKETING CONSENT. Asking a question gives
// no permission to market to that person: its payload carries no consent
// object (any `consent` sent with it is dropped), and the receiver records the
// prospect with marketing consent FALSE. That prospect gets no marketing email
// until it opts in through an updates_signup. Pinned by
// tests/home-scout-realtor-prospect-intake-signal.test.mjs.
//
// ⚑ NO CLIENT IDENTITY. The scenario desk is anonymous: no client name, SSN,
// DOB, account numbers or documents. A payload carrying a field with one of
// those names, at any depth, is refused (FORBIDDEN_IDENTIFYING_FIELD), and a
// question carrying an SSN-shaped number is refused (SSN_IN_QUESTION). The
// facts are structured values only: the question is the one free-text field
// that crosses this wire, and the receiver stores nothing else free-text.
//
// Both intents carry the MLO as Home Scout resolved it ON ITS SERVER (agent
// slug + that agent's Rello Agent.id), an idempotency key, and the page the
// person used. They never carry a tenant: Rello takes the tenant from the
// ApiKey (a `tenantId` field here is dropped), and accepts the MLO only when
// that agent belongs to the key's tenant.
//
// Not `.strict()`: an unknown extra field is dropped, never a refusal. A bad
// OPTIONAL value is dropped too (no-gates rule): only identity, the question,
// the consent as captured and the routing fields can refuse a payload.
// ─────────────────────────────────────────────────────────────────────────────

export const HOME_SCOUT_REALTOR_PROSPECT_INTAKE_SIGNAL_TYPE =
  "home-scout.realtor_prospect.intake_received" as const;

export const HOME_SCOUT_REALTOR_INTAKE_INTENTS = ["updates_signup", "scenario_request"] as const;
export type HomeScoutRealtorIntakeIntent = (typeof HOME_SCOUT_REALTOR_INTAKE_INTENTS)[number];

export const HOME_SCOUT_REALTOR_WORK_FOCUSES = ["buyer", "listing", "both"] as const;
export type HomeScoutRealtorWorkFocus = (typeof HOME_SCOUT_REALTOR_WORK_FOCUSES)[number];

/** The named errors a refused payload carries as `issues[i].message`. */
export const HOME_SCOUT_REALTOR_INTAKE_ERRORS = {
  EMAIL_REQUIRED: "EMAIL_REQUIRED",
  EMAIL_INVALID: "EMAIL_INVALID",
  UNKNOWN_INTENT: "UNKNOWN_INTENT",
  FORBIDDEN_IDENTIFYING_FIELD: "FORBIDDEN_IDENTIFYING_FIELD",
  SSN_IN_QUESTION: "SSN_IN_QUESTION",
  QUESTION_REQUIRED: "QUESTION_REQUIRED",
  NAME_REQUIRED: "NAME_REQUIRED",
  CONSENT_REQUIRED: "CONSENT_REQUIRED",
  MLO_REQUIRED: "MLO_REQUIRED",
  IDEMPOTENCY_KEY_REQUIRED: "IDEMPOTENCY_KEY_REQUIRED",
  SOURCE_PAGE_REQUIRED: "SOURCE_PAGE_REQUIRED",
  SUBMITTED_AT_REQUIRED: "SUBMITTED_AT_REQUIRED",
} as const;
export type HomeScoutRealtorIntakeError =
  (typeof HOME_SCOUT_REALTOR_INTAKE_ERRORS)[keyof typeof HOME_SCOUT_REALTOR_INTAKE_ERRORS];

const E = HOME_SCOUT_REALTOR_INTAKE_ERRORS;

/**
 * Field names refused at any depth, compared lower-cased with every
 * non-alphanumeric removed (`client_first_name`, `clientFirstName` and
 * `Client-First-Name` are the same name).
 */
export const HOME_SCOUT_REALTOR_INTAKE_FORBIDDEN_FIELDS: readonly string[] = [
  "clientname", "clientfirstname", "clientlastname", "clientfullname",
  "borrowername", "borrowerfirstname", "borrowerlastname", "borrowerfullname",
  "buyername", "buyerfirstname", "buyerlastname", "buyerfullname",
  "ssn", "ssnlast4", "socialsecurity", "socialsecuritynumber", "taxid", "tin", "itin",
  "dob", "dateofbirth", "birthdate", "birthday",
  "accountnumber", "bankaccount", "bankaccountnumber", "routingnumber", "loannumber",
  "creditcardnumber", "cardnumber",
  "document", "documents", "attachment", "attachments", "file", "files", "upload", "uploads",
];
const FORBIDDEN = new Set(HOME_SCOUT_REALTOR_INTAKE_FORBIDDEN_FIELDS);

/** 3-2-4 digits (space, dash or dot between) or nine bare digits, not inside a longer number. */
const SSN_SHAPED = /(?<!\d)(?:\d{3}[-. ]\d{2}[-. ]\d{4}|\d{9})(?!\d)/;

function findForbiddenField(value: unknown, path: (string | number)[], depth: number): (string | number)[] | null {
  if (depth > 8 || value === null || typeof value !== "object") return null;
  const entries: [string | number, unknown][] = Array.isArray(value)
    ? value.map((v, i) => [i, v])
    : Object.entries(value as Record<string, unknown>);
  for (const [key, child] of entries) {
    if (typeof key === "string" && FORBIDDEN.has(key.toLowerCase().replace(/[^a-z0-9]/g, ""))) {
      return [...path, key];
    }
    const nested = findForbiddenField(child, [...path, key], depth + 1);
    if (nested) return nested;
  }
  return null;
}

const emailField = z
  .string({ error: (iss) => (iss.input === undefined ? E.EMAIL_REQUIRED : E.EMAIL_INVALID) })
  .trim()
  .email({ error: E.EMAIL_INVALID });

const isoInstant = (missing: string) =>
  z.string({ error: missing }).datetime({ offset: true, error: missing });

/** An optional value that is dropped, never refused, when it does not fit. */
const optionalOrDropped = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);

const commonFields = {
  /** The MLO Home Scout resolved on its server from the page's agent slug. */
  mlo: z.object(
    {
      agentSlug: z.string({ error: E.MLO_REQUIRED }).trim().min(1, { error: E.MLO_REQUIRED }),
      /** That agent's Rello Agent.id; null when Home Scout holds none (Rello creates the prospect unassigned). */
      relloAgentId: z.string().min(1).nullable().catch(null),
    },
    { error: E.MLO_REQUIRED },
  ),
  /** Stable across every retry of one form submission, distinct per submission (≤ 64 chars). */
  idempotencyKey: z
    .string({ error: E.IDEMPOTENCY_KEY_REQUIRED })
    .min(1, { error: E.IDEMPOTENCY_KEY_REQUIRED })
    .max(64, { error: E.IDEMPOTENCY_KEY_REQUIRED }),
  /** The page the person used (URL or path). */
  sourcePage: z
    .string({ error: E.SOURCE_PAGE_REQUIRED })
    .min(1, { error: E.SOURCE_PAGE_REQUIRED })
    .max(2048, { error: E.SOURCE_PAGE_REQUIRED }),
  /** ISO-8601 instant the form was submitted. */
  submittedAt: isoInstant(E.SUBMITTED_AT_REQUIRED),
};

export const homeScoutRealtorUpdatesSignupSchema = z.object({
  intent: z.literal("updates_signup"),
  ...commonFields,
  firstName: z.string({ error: E.NAME_REQUIRED }).trim().min(1, { error: E.NAME_REQUIRED }),
  /** May be empty: the form may collect one name field. */
  lastName: z.string().trim().catch(""),
  email: emailField,
  brokerage: z.string().trim().min(1).nullable().optional().catch(null).transform((v) => v ?? null),
  markets: z.array(z.string().trim().min(1).max(120)).max(25).optional().catch(undefined).transform((v) => v ?? []),
  workFocus: z.enum(HOME_SCOUT_REALTOR_WORK_FOCUSES).nullable().optional().catch(null).transform((v) => v ?? null),
  topics: z.array(z.string().trim().min(1).max(80)).max(25).optional().catch(undefined).transform((v) => v ?? []),
  /** Optional; carried as entered. SMS consent is only usable with a phone. */
  phone: z.string().trim().min(1).max(40).nullable().optional().catch(null).transform((v) => v ?? null),
  /** The two consents EXACTLY as captured on the form. */
  consent: z.object(
    {
      /** The person asked for email updates. */
      emailUpdates: z.boolean({ error: E.CONSENT_REQUIRED }),
      /** Its own box, unchecked by default: false unless ticked. */
      sms: z.boolean().default(false),
      /** Version id of the consent wording the person saw. */
      textVersion: z.string({ error: E.CONSENT_REQUIRED }).trim().min(1, { error: E.CONSENT_REQUIRED }),
      /** ISO-8601 instant the boxes were captured. */
      capturedAt: isoInstant(E.CONSENT_REQUIRED),
    },
    { error: E.CONSENT_REQUIRED },
  ),
});

/** Non-identifying, structured facts only. Each one is dropped, never refused, when it does not fit. */
export const homeScoutRealtorScenarioFactsSchema = z.object({
  loanPurpose: optionalOrDropped(z.enum(["purchase", "refinance", "cash_out"])),
  purchasePrice: optionalOrDropped(z.number().finite().nonnegative()),
  loanAmount: optionalOrDropped(z.number().finite().nonnegative()),
  downPaymentPercent: optionalOrDropped(z.number().finite().min(0).max(100)),
  creditScoreBand: optionalOrDropped(
    z.enum(["760_plus", "720_759", "680_719", "640_679", "600_639", "below_600", "unknown"]),
  ),
  propertyType: optionalOrDropped(
    z.enum(["single_family", "condo", "townhome", "multi_unit", "manufactured", "other"]),
  ),
  occupancy: optionalOrDropped(z.enum(["primary", "second_home", "investment"])),
  firstTimeBuyer: optionalOrDropped(z.boolean()),
  veteran: optionalOrDropped(z.boolean()),
  sellerCreditOffered: optionalOrDropped(z.number().finite().nonnegative()),
  state: optionalOrDropped(z.string().regex(/^[A-Z]{2}$/)),
  zip: optionalOrDropped(z.string().regex(/^\d{5}$/)),
});
export type HomeScoutRealtorScenarioFacts = z.infer<typeof homeScoutRealtorScenarioFactsSchema>;

export const homeScoutRealtorScenarioRequestSchema = z.object({
  intent: z.literal("scenario_request"),
  ...commonFields,
  replyEmail: emailField,
  question: z
    .string({ error: E.QUESTION_REQUIRED })
    .trim()
    .min(1, { error: E.QUESTION_REQUIRED })
    .max(4000, { error: E.QUESTION_REQUIRED })
    .refine((q) => !SSN_SHAPED.test(q), { error: E.SSN_IN_QUESTION }),
  facts: homeScoutRealtorScenarioFactsSchema.nullable().optional().catch(null).transform((v) => v ?? null),
});

export const homeScoutRealtorProspectIntakeReceivedDataSchema = z
  .unknown()
  .superRefine((raw, ctx) => {
    const path = findForbiddenField(raw, [], 0);
    if (path) {
      ctx.addIssue({ code: "custom", message: E.FORBIDDEN_IDENTIFYING_FIELD, path });
    }
  })
  .pipe(
    z.discriminatedUnion("intent", [homeScoutRealtorUpdatesSignupSchema, homeScoutRealtorScenarioRequestSchema], {
      error: E.UNKNOWN_INTENT,
    }),
  );

export type HomeScoutRealtorProspectIntakeReceivedData = z.infer<
  typeof homeScoutRealtorProspectIntakeReceivedDataSchema
>;
export type HomeScoutRealtorUpdatesSignup = z.infer<typeof homeScoutRealtorUpdatesSignupSchema>;
export type HomeScoutRealtorScenarioRequest = z.infer<typeof homeScoutRealtorScenarioRequestSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// `home-scout.homeowner_loan_corrected` (v0.43.0, Home Insight HI-02)
//
// A homeowner corrects their loan on their Home Insight page. Rello records the
// correction (POST /api/homeowner/loan-corrections, HI-30) and emits this with
// the NAMES of the fields submitted plus the refinanced-elsewhere flag (spec
// RELLO-HOME-INSIGHT §6 X-10). No loan values ride the signal: they are stored
// once, in Property Engine's lien overrides (spec L-5).
//
// `.strict()`: an unknown key (a loan value, a tenant, a lead id) is refused.
// `fields` is non-empty and has no duplicates; each name is one of X-10's
// correctable fields, so the list can never be longer than that enum.
// ─────────────────────────────────────────────────────────────────────────────

export const HOME_SCOUT_HOMEOWNER_LOAN_CORRECTED_SIGNAL_TYPE =
  "home-scout.homeowner_loan_corrected" as const;

/** X-10's correctable fields, in the spec's order. */
export const HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS = [
  "balance",
  "rate",
  "monthlyPayment",
  "lender",
  "newLender",
  "newRate",
  "refinancedMonth",
] as const;

export const homeScoutHomeownerLoanCorrectedDataSchema = z
  .object({
    fields: z
      .array(z.enum(HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS))
      .min(1, "at least one corrected field")
      .max(HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS.length)
      .refine((f) => new Set(f).size === f.length, { error: "a field name appears twice" }),
    refinancedElsewhere: z.boolean(),
  })
  .strict();

export type HomeScoutHomeownerLoanCorrectionField = (typeof HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS)[number];
export type HomeScoutHomeownerLoanCorrectedData = z.infer<typeof homeScoutHomeownerLoanCorrectedDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// `home-scout.homeowner_stream_unsubscribed` (v0.44.0, Home Insight H-31)
//
// A homeowner stops ONE nurture stream — the monthly Home Insight email — on
// the email-settings card (Home Scout HI-51). Rello stores the stop
// (LeadStreamPreference.unsubscribedAt, HI-35) and emits this with exactly
// { stream }: which stream was stopped, and nothing else.
//
// `.strict()`: an unknown key is refused. In particular neither `tenantId` nor
// `leadId` rides the payload: a tenant never rides a signal payload — Rello
// takes the tenant from the ApiKey and the lead from the signal envelope — the
// same rule `home-scout.homeowner_loan_corrected` follows, whose schema refuses
// both. An email address, a reason or a frequency is refused too: the signal
// says a stream was stopped, never why or by what contact. `stream` is the one
// literal Rello's HI-35 stores for this stream; it widens in a later version
// when a second stream can be stopped.
// ─────────────────────────────────────────────────────────────────────────────

export const HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_SIGNAL_TYPE =
  "home-scout.homeowner_stream_unsubscribed" as const;

/** The stream a stop applies to: the monthly Home Insight email. */
export const HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM = "home-insight-monthly" as const;

export const homeScoutHomeownerStreamUnsubscribedDataSchema = z
  .object({
    stream: z.literal(HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM),
  })
  .strict();

export type HomeScoutHomeownerStreamUnsubscribedData = z.infer<
  typeof homeScoutHomeownerStreamUnsubscribedDataSchema
>;

// ─────────────────────────────────────────────────────────────────────────────
// `home-scout.homeowner_net_sheet_viewed` (v0.47.0, Home Insight HI-76)
//
// A homeowner signed in to their Home Insight page gets a Seller Net-Sheet
// result. Home Scout records the calculation (the server re-runs the calculator
// on the figures that were on screen) and sends this once per homeowner per UTC
// day. Contract v1, as Home Scout PR #629 sends it:
//   viewedAt            ISO-8601 UTC instant Home Scout recorded the result
//   agentSlug           the agent site the homeowner is signed in on
//   interactionId       the Home Scout ToolInteraction the result is stored on
//   toolSource          where the tool ran: "homeowner-hub" = on their page;
//                       any other value is the public tool page's source
//   estimatedSalePrice  OPTIONAL: the sale price the result was computed on
//   netProceeds         OPTIONAL: what they'd walk away with; may be negative
//   balanceState        OPTIONAL (v0.50.0, RE-P2): the loan balance's own state
//                       behind the figures, as RE-10 computes it (below)
// A figure Home Scout does not have is left OUT, never sent as 0 or null.
//
// balanceState, quoted from RE-10 (Home Scout PR #644 at 7480ecf3,
// src/components/tools/net-sheet/types.ts:5-8, `BalanceState`): "the loan balance's
// own state on every page. `not_entered` (never typed, no seed) and `cleared` (typed,
// then emptied) carry NO balance — never $0; a typed 0 is `entered` (paid off)."
// `NetSheetCalculator.tsx` `nextBalanceState` computes it; a balance seeded into the
// field is `entered` too.
//   "entered"      a balance stands behind the figures (typed or seeded; 0 = paid off)
//   "not_entered"  no balance was ever in the field
//   "cleared"      a balance stood in the field and was emptied
// At that commit Home Scout records a calculation, and so sends this signal, only when
// the balance is `entered`. Absent = the sender did not say, never read as a state.
//
// `.strict()`: an unknown key is refused; in particular neither `tenantId` nor
// `leadId` rides the payload (Rello takes the tenant from the ApiKey and the
// lead from the envelope), as `home-scout.homeowner_loan_corrected` and
// `home-scout.homeowner_stream_unsubscribed` already refuse them.
// ─────────────────────────────────────────────────────────────────────────────

export const HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE =
  "home-scout.homeowner_net_sheet_viewed" as const;

export const homeScoutHomeownerNetSheetViewedDataSchema = z
  .object({
    viewedAt: z.string().datetime(),
    agentSlug: z.string().min(1),
    interactionId: z.string().min(1),
    toolSource: z.string().min(1),
    estimatedSalePrice: z.number().optional(),
    netProceeds: z.number().optional(),
    balanceState: z.enum(["entered", "not_entered", "cleared"]).optional(),
  })
  .strict();

export type HomeScoutHomeownerNetSheetViewedData = z.infer<
  typeof homeScoutHomeownerNetSheetViewedDataSchema
>;

// ─────────────────────────────────────────────────────────────────────────────
// Farms F-P1 (v0.48.0): the farm homeowner page (FARMS-SPEC-261211 §4.2, F-12,
// F-13). Home Scout's public page `/{agentSlug}/h/{token}` for one home of an
// agent's farm, opened from the mailer's QR code.
// ─────────────────────────────────────────────────────────────────────────────

// `home-scout.farm_page_opened` — somebody opened the page. ANONYMOUS: which page and
// the time, nothing that names the person, and no lead on the envelope (leadless).
// One of two payloads, by how it was opened:
//
// a scan of the code (or its link):
//   openedAt   ISO-8601 UTC instant Home Scout served the page
//   pageToken  the page's token (FarmHome.pageToken, the `{token}` in the URL);
//              Rello finds the FarmHome by it, in the ApiKey's tenant
//
// the home's web address (v0.52.0): opened by its printed address, not by the code:
//   openedAt    as above
//   farmHomeId  Rello's FarmHome.id: Prisma's cuid(), "c" and 24 small letters or
//               digits, and nothing else. A name, an email, a street or what was typed
//               has another shape and is refused
//   openedBy    "address": this opening is not a scan
// Rello reads this form from its own change of the same work on (Home Insight KA 2552,
// part b). A Rello before that records no visit for it.
//
// Both `.strict()`: a lead, tenant, contact, owner name, farm or parcel id is refused,
// so an opening can never be turned into an identity claim on the wire. There is no
// field for what was typed, and the two never mix: no code beside a home's id.
export const HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE = "home-scout.farm_page_opened" as const;

/**
 * FarmHome.id as Prisma's `cuid()` makes it: a small c and exactly 24 small letters or digits. Not zod's `.cuid()`:
 * zod 4.4.3 also takes a capital C and shorter ones, such as C123456.
 */
const FARM_HOME_ID = /^c[a-z0-9]{24}$/;

export const homeScoutFarmPageOpenedDataSchema = z.union([
  z
    .object({
      openedAt: z.string().datetime(),
      pageToken: z.string().min(1),
    })
    .strict(),
  z
    .object({
      openedAt: z.string().datetime(),
      farmHomeId: z.string().regex(FARM_HOME_ID),
      openedBy: z.literal("address"),
    })
    .strict(),
]);

export type HomeScoutFarmPageOpenedData = z.infer<typeof homeScoutFarmPageOpenedDataSchema>;

// `home-scout.farm_page_saved` — the homeowner confirmed "Save my home page".
// The envelope carries the farm lead (Rello takes the tenant from the ApiKey).
//   savedAt    ISO-8601 UTC instant the save was confirmed
//   agentSlug  the agent site the page is on
//   farmId     the Rello Farm the home belongs to
// `.strict()`: no tenant or lead id rides the payload, and no contact (the save
// is not a marketing consent; the email reaches the lead by F-12's own path).
export const HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE = "home-scout.farm_page_saved" as const;

export const homeScoutFarmPageSavedDataSchema = z
  .object({
    savedAt: z.string().datetime(),
    agentSlug: z.string().min(1),
    farmId: z.string().min(1),
  })
  .strict();

export type HomeScoutFarmPageSavedData = z.infer<typeof homeScoutFarmPageSavedDataSchema>;

// `signal.tool.book-a-call.requested` with `source: "homeowner-hub"` — the
// homeowner-hub booking request (Home Insight HI-59; Home Scout
// src/lib/homeowner-hub/booking-request.ts `buildHubBookingSignal`; Rello
// src/lib/signals/handlers/hub-booking-host.ts). Not a new registry key: the type
// resolves through the `signal.tool.` family. This is its first payload schema,
// written to today's wire exactly, plus the optional `farmId` a booking from a
// farm page carries (FARMS-SPEC F-13: "the request/booking ... now carrying farmId").
//   source           "homeowner-hub" (a booking without it is not a hub booking;
//                    this schema is only for one that has it)
//   hostAgentId      the chosen person's Rello Agent.id (required: HI-59)
//   agentId          the page agent (attribution)
//   meetingTypeSlug  OPTIONAL: the host's meeting type the button stood for
//   farmId           OPTIONAL: the Rello Farm, when the page was a farm page
//   phone            OPTIONAL (v0.49.0, Farms F-12): the number the homeowner
//                    typed on the farm card, exactly 10 digits as Home Scout
//                    normalizes it (HS `tenDigitPhone`); no punctuation, no +1
//   preferredTime    OPTIONAL (v0.49.0, Farms F-12): the card's preferred time,
//                    a non-empty string without leading or trailing whitespace,
//                    at most 200 characters (FARM-PAGE-CONTRACT-261211 sets no
//                    rule; 200 is its text bound elsewhere). HS sends one of
//                    "Weekday mornings" | "Weekday evenings" | "Weekends".
//   pieceId          OPTIONAL (v0.50.0, RE-P2): the Rello MailPiece, when the
//                    homeowner's session was saved through a mailed piece, so the
//                    request attributes to that piece's campaign (H-1992, RE-30);
//                    left out otherwise, never guessed
// Rello's booking handler reads phone and preferredTime in F-13, pieceId in RE-30.
// `.strict()`: no tenant or lead id in the payload.
export const HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE = "signal.tool.book-a-call.requested" as const;

/** Exactly 10 ASCII digits (no `u` flag: `\d` is [0-9] only). */
const HUB_BOOKING_PHONE_PATTERN = /^\d{10}$/;
/** FARM-PAGE-CONTRACT-261211's text bound ("Text is ≤ 200 characters"); the contract sets none for this field. */
const HUB_BOOKING_PREFERRED_TIME_MAX = 200;

export const homeScoutHubBookingRequestDataSchema = z
  .object({
    source: z.literal("homeowner-hub"),
    hostAgentId: z.string().min(1),
    agentId: z.string().min(1),
    meetingTypeSlug: z.string().min(1).optional(),
    farmId: z.string().min(1).optional(),
    phone: z.string().regex(HUB_BOOKING_PHONE_PATTERN, "phone must be exactly 10 digits").optional(),
    preferredTime: z
      .string()
      .min(1)
      .max(HUB_BOOKING_PREFERRED_TIME_MAX)
      .refine((v) => v.trim() === v, "preferredTime must not start or end with whitespace")
      .optional(),
    pieceId: z.string().min(1).optional(),
  })
  .strict();

export type HomeScoutHubBookingRequestData = z.infer<typeof homeScoutHubBookingRequestDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Home Insight for real estate agents, RE-P2 (v0.50.0; RE-AGENTS-SPEC-261213
// revision 14). Both signals are LEADLESS: the envelope carries no lead, and the
// tenant is the ApiKey's. Rello's handlers are RE-30, Home Scout's sends RE-27b.
// ─────────────────────────────────────────────────────────────────────────────

// `home-scout.mail_invitation_opened` — a scan of the QR code on a mailed piece
// opened its invitation page. ANONYMOUS: the piece, never the person.
//   openedAt    ISO-8601 UTC instant Home Scout served the page
//   pieceId     the Rello MailPiece, as Rello's invitation read (RE-35) returned
//               it; never taken from the URL alone
//   campaignId  OPTIONAL: that piece's campaign, from the same read; a piece with
//               no campaign leaves it out, never null
// `.strict()`: a lead, tenant, contact, address, owner name or invitation token is
// refused, so a scan can never be turned into an identity claim on the wire.
export const HOME_SCOUT_MAIL_INVITATION_OPENED_SIGNAL_TYPE = "home-scout.mail_invitation_opened" as const;

export const homeScoutMailInvitationOpenedDataSchema = z
  .object({
    openedAt: z.string().datetime(),
    pieceId: z.string().min(1),
    campaignId: z.string().min(1).optional(),
  })
  .strict();

export type HomeScoutMailInvitationOpenedData = z.infer<typeof homeScoutMailInvitationOpenedDataSchema>;

// `home-scout.homeowner_signup_requested` — someone asked for a sign-in link on an
// agent's public start page (`/{agentSlug}/home/start`). A request, not a person:
// nobody has opened the link yet.
//   requestedAt  ISO-8601 UTC instant Home Scout took the request
//   agentSlug    the agent site the page is on
//   campaignId   OPTIONAL: the campaign the page's link carried; left out when it
//                carried none, never null
// `.strict()`: what was typed (email, address) and the link's nonce are refused, as
// are a lead and a tenant.
export const HOME_SCOUT_HOMEOWNER_SIGNUP_REQUESTED_SIGNAL_TYPE =
  "home-scout.homeowner_signup_requested" as const;

export const homeScoutHomeownerSignupRequestedDataSchema = z
  .object({
    requestedAt: z.string().datetime(),
    agentSlug: z.string().min(1),
    campaignId: z.string().min(1).optional(),
  })
  .strict();

export type HomeScoutHomeownerSignupRequestedData = z.infer<
  typeof homeScoutHomeownerSignupRequestedDataSchema
>;
