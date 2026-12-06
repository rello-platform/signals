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

/** The wire cap on `eventId` (PathfinderPro's capIdempotencyKey, and Rello's ledger column width). */
export const PFP_ACTIVITY_EVENT_ID_MAX = 64;
/** The cap on `pfpAccountId` and `provedBy`. */
export const PFP_ACTIVITY_TEXT_MAX = 200;

const pfpActivityCommonShape = {
  /** Unique per event and deterministic, e.g. `pfp-act:<pfpTenantId>:<product>:<kind>:<n>`; also the envelope idempotencyKey. */
  eventId: z.string().min(1).max(PFP_ACTIVITY_EVENT_ID_MAX),
  /** PathfinderPro's `Tenant.id`. For tracing only. */
  pfpAccountId: z.string().max(PFP_ACTIVITY_TEXT_MAX),
  product: z.enum(PFP_ACTIVITY_PRODUCTS),
  state: z.enum(PFP_ACTIVITY_STATES),
  /** When the state became true in PathfinderPro (not when it was sent). ISO-8601 UTC. */
  occurredAt: z.string().datetime(),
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
