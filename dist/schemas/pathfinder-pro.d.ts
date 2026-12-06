import { z } from 'zod';

/**
 * PFP export family — emit on rate-sheet / scenario / LOS export queue lifecycle.
 * Five canonical events: queued / in_flight / success / failed / permanently_failed.
 * Registered Rello-side at constants.ts via D3 dispatch 2026-05-13.
 */
declare const pfpExportQueuedDataSchema: z.ZodObject<{
    pfp_export_id: z.ZodString;
    pfp_export_kind: z.ZodEnum<{
        "rate-sheet": "rate-sheet";
        "scenario-summary": "scenario-summary";
        "los-package": "los-package";
        letter: "letter";
    }>;
    pfp_target: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
declare const pfpExportInFlightDataSchema: z.ZodObject<{
    pfp_export_id: z.ZodString;
    pfp_export_kind: z.ZodEnum<{
        "rate-sheet": "rate-sheet";
        "scenario-summary": "scenario-summary";
        "los-package": "los-package";
        letter: "letter";
    }>;
    pfp_target: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    pfp_export_started_at: z.ZodString;
}, z.core.$strip>;
declare const pfpExportSuccessDataSchema: z.ZodObject<{
    pfp_export_id: z.ZodString;
    pfp_export_kind: z.ZodEnum<{
        "rate-sheet": "rate-sheet";
        "scenario-summary": "scenario-summary";
        "los-package": "los-package";
        letter: "letter";
    }>;
    pfp_target: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    pfp_export_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    pfp_export_completed_at: z.ZodString;
}, z.core.$strip>;
declare const pfpExportFailedDataSchema: z.ZodObject<{
    pfp_export_id: z.ZodString;
    pfp_export_kind: z.ZodEnum<{
        "rate-sheet": "rate-sheet";
        "scenario-summary": "scenario-summary";
        "los-package": "los-package";
        letter: "letter";
    }>;
    pfp_target: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    pfp_export_error: z.ZodString;
    pfp_export_attempt: z.ZodNumber;
}, z.core.$strip>;
declare const pfpExportPermanentlyFailedDataSchema: z.ZodObject<{
    pfp_export_id: z.ZodString;
    pfp_export_kind: z.ZodEnum<{
        "rate-sheet": "rate-sheet";
        "scenario-summary": "scenario-summary";
        "los-package": "los-package";
        letter: "letter";
    }>;
    pfp_target: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    pfp_export_error: z.ZodString;
    pfp_export_attempt: z.ZodNumber;
    pfp_export_failed_permanently_at: z.ZodString;
}, z.core.$strip>;
/**
 * PFP compliance family — MLO LO Comp scanner orchestration signals.
 * Registered Rello-side at constants.ts via D3 dispatch 2026-05-13.
 */
declare const pfpComplianceGateBlockedDataSchema: z.ZodObject<{
    pfp_scenario_id: z.ZodString;
    pfp_gate_kind: z.ZodString;
    pfp_violation_reason: z.ZodString;
}, z.core.$strip>;
declare const pfpComplianceConfigChangedDataSchema: z.ZodObject<{
    pfp_config_kind: z.ZodString;
    pfp_changed_by_user_id: z.ZodString;
    pfp_change_summary: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
type PfpExportQueuedData = z.infer<typeof pfpExportQueuedDataSchema>;
type PfpExportInFlightData = z.infer<typeof pfpExportInFlightDataSchema>;
type PfpExportSuccessData = z.infer<typeof pfpExportSuccessDataSchema>;
type PfpExportFailedData = z.infer<typeof pfpExportFailedDataSchema>;
type PfpExportPermanentlyFailedData = z.infer<typeof pfpExportPermanentlyFailedDataSchema>;
type PfpComplianceGateBlockedData = z.infer<typeof pfpComplianceGateBlockedDataSchema>;
type PfpComplianceConfigChangedData = z.infer<typeof pfpComplianceConfigChangedDataSchema>;
declare const PFP_ACTIVITY_SETUP_SIGNAL_TYPE: "pathfinder-pro.activity.setup";
declare const PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE: "pathfinder-pro.activity.first_value";
/** The plan a fact is about: gateway-signature, gateway-rates, gateway-cyr (a Full plan reports `rates`). */
declare const PFP_ACTIVITY_PRODUCTS: readonly ["signature", "rates", "check_your_rate"];
/** `unknown` when PathfinderPro cannot read the state. */
declare const PFP_ACTIVITY_STATES: readonly ["done", "not_done", "unknown"];
/** `site` = the Home Scout rate widget; `signature` = the email signature image; `cyr_page` = the Check Your Rate page. */
declare const PFP_ACTIVITY_SURFACES: readonly ["site", "signature", "cyr_page"];
/** The wire cap on `eventId` (PathfinderPro's capIdempotencyKey, and Rello's ledger column width). Applied to the TRIMMED value, as Rello's handler does. */
declare const PFP_ACTIVITY_EVENT_ID_MAX = 64;
/**
 * How far ahead of "now" an `occurredAt` may be. The same value as Rello's handler: PFP_ACTIVITY_MAX_CLOCK_SKEW_MS in
 * Rello PR #2938 @ be820c3e, src/lib/signals/handlers/pathfinderProActivity.ts:57 (one hour). Rello refuses a later one
 * permanently, so the sender's schema refuses it first.
 */
declare const PFP_ACTIVITY_MAX_CLOCK_SKEW_MS: number;
/**
 * The earliest `occurredAt` accepted: 2024-01-01T00:00:00.000Z. The same value as Rello's handler: EARLIEST_OCCURRED_AT in
 * pathfinderProActivity.ts:59 @ be820c3e ("before PathfinderPro existed: a wrong value, not history").
 */
declare const PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS: number;
/** The cap on `pfpAccountId` and `provedBy`. */
declare const PFP_ACTIVITY_TEXT_MAX = 200;
declare const pfpActivitySetupDataSchema: z.ZodObject<{
    eventId: z.ZodString;
    pfpAccountId: z.ZodString;
    product: z.ZodEnum<{
        signature: "signature";
        rates: "rates";
        check_your_rate: "check_your_rate";
    }>;
    state: z.ZodEnum<{
        unknown: "unknown";
        done: "done";
        not_done: "not_done";
    }>;
    occurredAt: z.ZodString;
    provedBy: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
declare const pfpActivityFirstValueDataSchema: z.ZodObject<{
    surface: z.ZodOptional<z.ZodEnum<{
        signature: "signature";
        site: "site";
        cyr_page: "cyr_page";
    }>>;
    eventId: z.ZodString;
    pfpAccountId: z.ZodString;
    product: z.ZodEnum<{
        signature: "signature";
        rates: "rates";
        check_your_rate: "check_your_rate";
    }>;
    state: z.ZodEnum<{
        unknown: "unknown";
        done: "done";
        not_done: "not_done";
    }>;
    occurredAt: z.ZodString;
    provedBy: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
type PfpActivityProduct = (typeof PFP_ACTIVITY_PRODUCTS)[number];
type PfpActivityState = (typeof PFP_ACTIVITY_STATES)[number];
type PfpActivitySurface = (typeof PFP_ACTIVITY_SURFACES)[number];
type PfpActivitySetupData = z.infer<typeof pfpActivitySetupDataSchema>;
type PfpActivityFirstValueData = z.infer<typeof pfpActivityFirstValueDataSchema>;

export { PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS, PFP_ACTIVITY_EVENT_ID_MAX, PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE, PFP_ACTIVITY_MAX_CLOCK_SKEW_MS, PFP_ACTIVITY_PRODUCTS, PFP_ACTIVITY_SETUP_SIGNAL_TYPE, PFP_ACTIVITY_STATES, PFP_ACTIVITY_SURFACES, PFP_ACTIVITY_TEXT_MAX, type PfpActivityFirstValueData, type PfpActivityProduct, type PfpActivitySetupData, type PfpActivityState, type PfpActivitySurface, type PfpComplianceConfigChangedData, type PfpComplianceGateBlockedData, type PfpExportFailedData, type PfpExportInFlightData, type PfpExportPermanentlyFailedData, type PfpExportQueuedData, type PfpExportSuccessData, pfpActivityFirstValueDataSchema, pfpActivitySetupDataSchema, pfpComplianceConfigChangedDataSchema, pfpComplianceGateBlockedDataSchema, pfpExportFailedDataSchema, pfpExportInFlightDataSchema, pfpExportPermanentlyFailedDataSchema, pfpExportQueuedDataSchema, pfpExportSuccessDataSchema };
