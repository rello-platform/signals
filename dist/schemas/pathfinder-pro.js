// src/schemas/pathfinder-pro.ts
import { z } from "zod";
var pfpExportQueuedDataSchema = z.object({
  pfp_export_id: z.string(),
  pfp_export_kind: z.enum(["rate-sheet", "scenario-summary", "los-package", "letter"]),
  pfp_target: z.string().nullable().optional()
});
var pfpExportInFlightDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_started_at: z.string().datetime()
});
var pfpExportSuccessDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_url: z.string().url().nullable().optional(),
  pfp_export_completed_at: z.string().datetime()
});
var pfpExportFailedDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_error: z.string(),
  pfp_export_attempt: z.number().int().positive()
});
var pfpExportPermanentlyFailedDataSchema = pfpExportFailedDataSchema.extend({
  pfp_export_failed_permanently_at: z.string().datetime()
});
var pfpComplianceGateBlockedDataSchema = z.object({
  pfp_scenario_id: z.string(),
  pfp_gate_kind: z.string(),
  pfp_violation_reason: z.string()
});
var pfpComplianceConfigChangedDataSchema = z.object({
  pfp_config_kind: z.string(),
  pfp_changed_by_user_id: z.string(),
  pfp_change_summary: z.string().nullable().optional()
});
var PFP_ACTIVITY_SETUP_SIGNAL_TYPE = "pathfinder-pro.activity.setup";
var PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE = "pathfinder-pro.activity.first_value";
var PFP_ACTIVITY_PRODUCTS = ["signature", "rates", "check_your_rate"];
var PFP_ACTIVITY_STATES = ["done", "not_done", "unknown"];
var PFP_ACTIVITY_SURFACES = ["site", "signature", "cyr_page"];
var PFP_ACTIVITY_EVENT_ID_MAX = 64;
var PFP_ACTIVITY_TEXT_MAX = 200;
var pfpActivityCommonShape = {
  /** Unique per event and deterministic, e.g. `pfp-act:<pfpTenantId>:<product>:<kind>:<n>`; also the envelope idempotencyKey. */
  eventId: z.string().min(1).max(PFP_ACTIVITY_EVENT_ID_MAX),
  /** PathfinderPro's `Tenant.id`. For tracing only. */
  pfpAccountId: z.string().max(PFP_ACTIVITY_TEXT_MAX),
  product: z.enum(PFP_ACTIVITY_PRODUCTS),
  state: z.enum(PFP_ACTIVITY_STATES),
  /** When the state became true in PathfinderPro (not when it was sent). ISO-8601 UTC. */
  occurredAt: z.string().datetime(),
  /** The PathfinderPro fact that proved it, e.g. `setup-progress:<mode>` or `rate-widget`. */
  provedBy: z.string().max(PFP_ACTIVITY_TEXT_MAX).optional()
};
var pfpActivitySetupDataSchema = z.object(pfpActivityCommonShape).strict();
var pfpActivityFirstValueDataSchema = z.object({
  ...pfpActivityCommonShape,
  surface: z.enum(PFP_ACTIVITY_SURFACES).optional()
}).strict().superRefine((d, ctx) => {
  if (d.state === "done" && d.surface === void 0) {
    ctx.addIssue({ code: "custom", path: ["surface"], message: "a first_value done needs a surface" });
  }
  if (d.state !== "done" && d.surface !== void 0) {
    ctx.addIssue({ code: "custom", path: ["surface"], message: "surface goes only on a first_value done" });
  }
});
export {
  PFP_ACTIVITY_EVENT_ID_MAX,
  PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE,
  PFP_ACTIVITY_PRODUCTS,
  PFP_ACTIVITY_SETUP_SIGNAL_TYPE,
  PFP_ACTIVITY_STATES,
  PFP_ACTIVITY_SURFACES,
  PFP_ACTIVITY_TEXT_MAX,
  pfpActivityFirstValueDataSchema,
  pfpActivitySetupDataSchema,
  pfpComplianceConfigChangedDataSchema,
  pfpComplianceGateBlockedDataSchema,
  pfpExportFailedDataSchema,
  pfpExportInFlightDataSchema,
  pfpExportPermanentlyFailedDataSchema,
  pfpExportQueuedDataSchema,
  pfpExportSuccessDataSchema
};
//# sourceMappingURL=pathfinder-pro.js.map