import { z } from "zod";

/**
 * PFP export family — emit on rate-sheet / scenario / LOS export queue lifecycle.
 * Five canonical events: queued / in_flight / success / failed / permanently_failed.
 * Registered Rello-side at constants.ts via D3 dispatch 2026-05-13.
 */
export const pfpExportQueuedDataSchema = z.object({
  pfp_export_id: z.string(),
  pfp_export_kind: z.enum(["rate-sheet", "scenario-summary", "los-package", "letter"]),
  pfp_target: z.string().nullable().optional(),
});

export const pfpExportInFlightDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_started_at: z.string().datetime(),
});

export const pfpExportSuccessDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_url: z.string().url().nullable().optional(),
  pfp_export_completed_at: z.string().datetime(),
});

export const pfpExportFailedDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_error: z.string(),
  pfp_export_attempt: z.number().int().positive(),
});

export const pfpExportPermanentlyFailedDataSchema = pfpExportFailedDataSchema.extend({
  pfp_export_failed_permanently_at: z.string().datetime(),
});

/**
 * PFP compliance family — MLO LO Comp scanner orchestration signals.
 * Registered Rello-side at constants.ts via D3 dispatch 2026-05-13.
 */
export const pfpComplianceGateBlockedDataSchema = z.object({
  pfp_scenario_id: z.string(),
  pfp_gate_kind: z.string(),
  pfp_violation_reason: z.string(),
});

export const pfpComplianceConfigChangedDataSchema = z.object({
  pfp_config_kind: z.string(),
  pfp_changed_by_user_id: z.string(),
  pfp_change_summary: z.string().nullable().optional(),
});

export type PfpExportQueuedData = z.infer<typeof pfpExportQueuedDataSchema>;
export type PfpExportInFlightData = z.infer<typeof pfpExportInFlightDataSchema>;
export type PfpExportSuccessData = z.infer<typeof pfpExportSuccessDataSchema>;
export type PfpExportFailedData = z.infer<typeof pfpExportFailedDataSchema>;
export type PfpExportPermanentlyFailedData = z.infer<typeof pfpExportPermanentlyFailedDataSchema>;
export type PfpComplianceGateBlockedData = z.infer<typeof pfpComplianceGateBlockedDataSchema>;
export type PfpComplianceConfigChangedData = z.infer<typeof pfpComplianceConfigChangedDataSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// G7 (v0.45.0) — PathfinderPro ACTIVITY signals: `pathfinder-pro.activity.setup` and
// `pathfinder-pro.activity.first_value`.
//
// Spec: RELLO-GROWTH-MARKETING/G7-PFP-ACTIVITY-SIGNAL-SPEC-261206.md §2 and §3.
// PathfinderPro tells Rello, per customer ACCOUNT and product, whether setup is done
// (`setup`) and whether and when rates first showed on one of the account's surfaces
// (`first_value`). Rello's consumer is a lead-less handler (Rello PR #2938,
// src/lib/signals/handlers/pathfinderProActivity.ts) that keeps one row per (tenant,
// product); this schema is the sender's contract with it and refuses what that
// handler would refuse permanently.
//
// Tenant-level: the envelope `leadId` is "" and the tenant comes from the envelope /
// the ApiKey, never the payload, so neither `tenantId` nor `leadId` rides here
// (`.strict()` refuses both, as it refuses every unknown key). `pfpAccountId` is
// PathfinderPro's own `Tenant.id`, for tracing only.
//
// What Rello's handler refuses PERMANENTLY (a refused signal is dropped for good on its side), this schema refuses first:
// a blank `eventId` (after trimming), one over 64 characters (after trimming), an `occurredAt` before 2024-01-01 UTC and
// one more than an hour ahead of now (pathfinderProActivity.ts:85-99 @ be820c3e).
//
// `state` is `unknown` when PathfinderPro cannot read the fact: never `not_done` for
// "couldn't check" (spec §3). `surface` rides ONLY on a `first_value` whose state is
// `done` (and is required there, as Rello refuses a done first value without one); on
// a `setup` it is an unknown key, and on a `first_value` `not_done` / `unknown` it is
// refused.
//
// Not a gate (§23): nothing here holds, withholds or blocks anything. The optional
// `provedBy` may be absent, and a fact PathfinderPro cannot read is sent as `unknown`.
// ─────────────────────────────────────────────────────────────────────────────

export const PFP_ACTIVITY_SETUP_SIGNAL_TYPE = "pathfinder-pro.activity.setup" as const;
export const PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE = "pathfinder-pro.activity.first_value" as const;

/** The plan a fact is about: gateway-signature, gateway-rates, gateway-cyr (a Full plan reports `rates`). */
export const PFP_ACTIVITY_PRODUCTS = ["signature", "rates", "check_your_rate"] as const;
/** `unknown` when PathfinderPro cannot read the state. */
export const PFP_ACTIVITY_STATES = ["done", "not_done", "unknown"] as const;
/** `site` = the Home Scout rate widget; `signature` = the email signature image; `cyr_page` = the Check Your Rate page. */
export const PFP_ACTIVITY_SURFACES = ["site", "signature", "cyr_page"] as const;

/** The wire cap on `eventId` (PathfinderPro's capIdempotencyKey, and Rello's ledger column width). Applied to the TRIMMED value, as Rello's handler does. */
export const PFP_ACTIVITY_EVENT_ID_MAX = 64;
/**
 * How far ahead of "now" an `occurredAt` may be. The same value as Rello's handler: PFP_ACTIVITY_MAX_CLOCK_SKEW_MS in
 * Rello PR #2938 @ be820c3e, src/lib/signals/handlers/pathfinderProActivity.ts:57 (one hour). Rello refuses a later one
 * permanently, so the sender's schema refuses it first.
 */
export const PFP_ACTIVITY_MAX_CLOCK_SKEW_MS = 60 * 60 * 1000;
/**
 * The earliest `occurredAt` accepted: 2024-01-01T00:00:00.000Z. The same value as Rello's handler: EARLIEST_OCCURRED_AT in
 * pathfinderProActivity.ts:59 @ be820c3e ("before PathfinderPro existed: a wrong value, not history").
 */
export const PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS = Date.UTC(2024, 0, 1);
/** The cap on `pfpAccountId` and `provedBy`. */
export const PFP_ACTIVITY_TEXT_MAX = 200;

const pfpActivityCommonShape = {
  /**
   * Unique per event and deterministic, e.g. `pfp-act:<pfpTenantId>:<product>:<kind>:<n>`; also the envelope idempotencyKey.
   * Rello's handler TRIMS it, then refuses an empty result and one longer than 64 (pathfinderProActivity.ts:85-87 @ be820c3e):
   * so it needs a non-space character after trimming, and the cap is on the trimmed value. `String.prototype.trim`, the
   * same call, so "space" means the same set of characters on both sides.
   */
  eventId: z
    .string()
    .refine((v) => v.trim() !== "", { message: "eventId must have a non-space character" })
    .refine((v) => v.trim().length <= PFP_ACTIVITY_EVENT_ID_MAX, {
      message: `eventId must be at most ${PFP_ACTIVITY_EVENT_ID_MAX} characters after trimming`,
    }),
  /** PathfinderPro's `Tenant.id`. For tracing only. */
  pfpAccountId: z.string().max(PFP_ACTIVITY_TEXT_MAX),
  product: z.enum(PFP_ACTIVITY_PRODUCTS),
  state: z.enum(PFP_ACTIVITY_STATES),
  /**
   * When the state became true in PathfinderPro (not when it was sent). ISO-8601 UTC, on or after 2024-01-01T00:00:00.000Z and
   * no later than now + one hour: the two bounds Rello's handler enforces (pathfinderProActivity.ts:96-99 @ be820c3e).
   * "now" is read when the payload is parsed.
   */
  occurredAt: z
    .string()
    .datetime()
    .refine((v) => Date.parse(v) >= PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS, { message: "occurredAt is before 2024-01-01T00:00:00.000Z" })
    .refine((v) => Date.parse(v) <= Date.now() + PFP_ACTIVITY_MAX_CLOCK_SKEW_MS, { message: "occurredAt is more than one hour in the future" }),
  /** The PathfinderPro fact that proved it, e.g. `setup-progress:<mode>` or `rate-widget`. */
  provedBy: z.string().max(PFP_ACTIVITY_TEXT_MAX).optional(),
};

export const pfpActivitySetupDataSchema = z.object(pfpActivityCommonShape).strict();

export const pfpActivityFirstValueDataSchema = z
  .object({
    ...pfpActivityCommonShape,
    surface: z.enum(PFP_ACTIVITY_SURFACES).optional(),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (d.state === "done" && d.surface === undefined) {
      ctx.addIssue({ code: "custom", path: ["surface"], message: "a first_value done needs a surface" });
    }
    if (d.state !== "done" && d.surface !== undefined) {
      ctx.addIssue({ code: "custom", path: ["surface"], message: "surface goes only on a first_value done" });
    }
  });

export type PfpActivityProduct = (typeof PFP_ACTIVITY_PRODUCTS)[number];
export type PfpActivityState = (typeof PFP_ACTIVITY_STATES)[number];
export type PfpActivitySurface = (typeof PFP_ACTIVITY_SURFACES)[number];
export type PfpActivitySetupData = z.infer<typeof pfpActivitySetupDataSchema>;
export type PfpActivityFirstValueData = z.infer<typeof pfpActivityFirstValueDataSchema>;
