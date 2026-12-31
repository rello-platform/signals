// src/signal-priority.ts
var SIGNAL_PRIORITY_RANK = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4
};
function meetsMinPriority(signalPriority, minPolicy) {
  return SIGNAL_PRIORITY_RANK[signalPriority] >= SIGNAL_PRIORITY_RANK[minPolicy];
}
var SIGNAL_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
var SIGNAL_PRIORITY_SET = new Set(
  SIGNAL_PRIORITIES
);
function isSignalPriority(value) {
  return typeof value === "string" && SIGNAL_PRIORITY_SET.has(value);
}

// src/registry/categories.ts
var SIGNAL_CATEGORIES = [
  "ENGAGEMENT",
  "READINESS",
  "ANXIETY",
  "FINANCIAL",
  "BEHAVIORAL",
  "NEGATIVE",
  "SYSTEM",
  "ESCALATION"
];
var SIGNAL_CATEGORY_SET = new Set(
  SIGNAL_CATEGORIES
);
function isSignalCategory(value) {
  return typeof value === "string" && SIGNAL_CATEGORY_SET.has(value);
}

// src/registry/registry.ts
import { APP_SLUGS } from "@rello-platform/slugs";
var EXACT_REGISTRY = {
  // ── Open House Hub ──
  "open-house-hub.attendee_marked_for_pfp_preapproval": {
    type: "open-house-hub.attendee_marked_for_pfp_preapproval",
    weight: 6,
    // constants.ts:250
    category: "BEHAVIORAL",
    // constants.ts:571
    priority: "HIGH",
    // constants.ts:785
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── Home Scout ──
  "home-scout.lead_magnet_submitted": {
    type: "home-scout.lead_magnet_submitted",
    weight: 6,
    // constants.ts:267
    category: "BEHAVIORAL",
    // constants.ts:574
    priority: "HIGH",
    // constants.ts:789
    goalShiftSemantics: true,
    // RELLO-FIX-D2 forensic-preserve: registry entry KEPT with no live
    // emitter (constants.ts:255–267). lifecycle:"forensic" per SPEC §6 / Q19
    // — excluded from the emit-site requirement + admin coverage denominator.
    lifecycle: "forensic"
  },
  // ── Harvest Home ──
  "harvest-home.lead_intake": {
    type: "harvest-home.lead_intake",
    // NO constants.ts row → currently resolves to the silent DEFAULT
    // (DEFAULT_WEIGHT=3 / DEFAULT_CATEGORY="BEHAVIORAL", constants.ts:839–840).
    // Seeded at that effective production value (not invented); flagged in the
    // close companion for explicit reclassification in Wave C. HH is the
    // canonical lead-intake home (AOM); this is the universal intake gateway
    // signal (see src/schemas/harvest-home.ts).
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── Report Engine ──
  "report-engine.report_ready": {
    type: "report-engine.report_ready",
    weight: 5,
    // constants.ts:107
    category: "BEHAVIORAL",
    // constants.ts:429
    // no PRIORITY_OVERRIDES row → weight-band (5 → MEDIUM) at classify time
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── Pathfinder Pro — export family ──
  "pathfinder-pro.export.queued": {
    type: "pathfinder-pro.export.queued",
    weight: 1,
    // constants.ts:223
    category: "ENGAGEMENT",
    // constants.ts:545
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.export.in_flight": {
    type: "pathfinder-pro.export.in_flight",
    weight: 1,
    // constants.ts:224
    category: "ENGAGEMENT",
    // constants.ts:546
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.export.success": {
    type: "pathfinder-pro.export.success",
    weight: 3,
    // constants.ts:225
    category: "ENGAGEMENT",
    // constants.ts:547
    priority: "MEDIUM",
    // constants.ts:766
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.export.failed": {
    type: "pathfinder-pro.export.failed",
    weight: 5,
    // constants.ts:226
    category: "BEHAVIORAL",
    // constants.ts:548
    priority: "HIGH",
    // constants.ts:767
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.export.permanently_failed": {
    type: "pathfinder-pro.export.permanently_failed",
    weight: 7,
    // constants.ts:227
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06). This describes RELLO's
    // plumbing, not anything the lead did. It was BEHAVIORAL, which is a
    // lead-intent category, so it entered Rello's `readinessTrend` (the mean
    // signal weight of the recent week vs the prior week, carrying 0.18 — the
    // second-heaviest of eight conversion features) and, at weight >= 7, the
    // `buying_surge` rule. An infrastructure failure therefore raised a lead's
    // conversion score for something the lead never did, and did so precisely
    // on the leads Rello had just failed to surface.
    // See DISCOVERED-RELLO-INFRASTRUCTURE-FAILURES-INFLATE-LEAD-CONVERSION-SCORES-260805.
    category: "SYSTEM",
    // was BEHAVIORAL (constants.ts:549)
    priority: "CRITICAL",
    // constants.ts:768
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // Pathfinder Pro compliance keys `pathfinder-pro.compliance.gate_blocked` and
  // `pathfinder-pro.compliance.config_changed` retired v0.37.0 (Kelly walk
  // 2026-06-10; Nurture KA ruling 270). Neither had a live emitter, a
  // SignalLog row or a SignalRule. The `pathfinder-pro.export.*` keys stay.
  // ── Rello — nurture escalate family ──
  // weight + priority from the emit-site caller-hints
  // (`src/lib/nurture/escalate.ts`); these types have NO constants.ts row so
  // category falls to the current DEFAULT "BEHAVIORAL" (flagged in the close
  // companion; Wave C may reclassify to ESCALATION). goalShiftSemantics:false
  // — system audit emissions about the nurture pipeline, not lead-goal shifts.
  "rello.nurture_escalate_injected": {
    type: "rello.nurture_escalate_injected",
    weight: 8,
    // escalate.ts:~304 caller-hint
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06). This describes RELLO's
    // plumbing, not anything the lead did. It was BEHAVIORAL, which is a
    // lead-intent category, so it entered Rello's `readinessTrend` (the mean
    // signal weight of the recent week vs the prior week, carrying 0.18 — the
    // second-heaviest of eight conversion features) and, at weight >= 7, the
    // `buying_surge` rule. An infrastructure failure therefore raised a lead's
    // conversion score for something the lead never did, and did so precisely
    // on the leads Rello had just failed to surface.
    // See DISCOVERED-RELLO-INFRASTRUCTURE-FAILURES-INFLATE-LEAD-CONVERSION-SCORES-260805.
    category: "SYSTEM",
    // was BEHAVIORAL
    priority: "HIGH",
    // escalate.ts:~303 caller-hint
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "rello.nurture_escalate_deduped": {
    type: "rello.nurture_escalate_deduped",
    weight: 4,
    // escalate.ts:~135 caller-hint
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-07). Sibling of the other two
    // `rello.nurture_escalate_*` types, and missed when they moved: a dedup
    // hit on OUR escalation injector describes our plumbing, not the lead.
    // At weight 4 it never cleared `buying_surge` (minWeight 7), but it DID
    // enter `readinessTrend`, which excludes by category alone. Found by the
    // writer-layer guard in Rello's escalate-signal-classification.test.ts —
    // the previous pass moved the two the audit named and not the third.
    category: "SYSTEM",
    // was BEHAVIORAL
    priority: "MEDIUM",
    // escalate.ts:~134 caller-hint
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "rello.nurture_escalate_injection_failed": {
    type: "rello.nurture_escalate_injection_failed",
    weight: 10,
    // escalate.ts:~321 caller-hint
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06). This describes RELLO's
    // plumbing, not anything the lead did. It was BEHAVIORAL, which is a
    // lead-intent category, so it entered Rello's `readinessTrend` (the mean
    // signal weight of the recent week vs the prior week, carrying 0.18 — the
    // second-heaviest of eight conversion features) and, at weight >= 7, the
    // `buying_surge` rule. An infrastructure failure therefore raised a lead's
    // conversion score for something the lead never did, and did so precisely
    // on the leads Rello had just failed to surface.
    // See DISCOVERED-RELLO-INFRASTRUCTURE-FAILURES-INFLATE-LEAD-CONVERSION-SCORES-260805.
    category: "SYSTEM",
    // was BEHAVIORAL
    priority: "CRITICAL",
    // escalate.ts:~320 caller-hint
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // ── Newsletter-Studio — email lifecycle (Wave B) ──
  // The live `inferNurtureGoal` bug: NS emits these BARE
  // (`Newsletter-Studio/src/lib/signals/emitter.ts:16-18 @ 3714bfc`); Rello's
  // `/api/signals/batch` receiver namespace-prefixes the bare form with the
  // underscore source-app (`batch/route.ts` `appSource.replace(/-/g,"_")`),
  // persisting `newsletter_studio.email_complained` — which the pre-Wave-B
  // `inferNurtureGoal` bare-name exclusion set never matched, so the signal
  // fell through to HOME_PURCHASE and wrote a spurious
  // `blocked_no_matching_campaign` audit row (DISCOVERED-NURTURE-GOAL-INFER-
  // IGNORES-SPOKE-PREFIXED-SIGNAL-TYPES-260521). Registered here
  // `goalShiftSemantics:false` so `isGoalShiftSignal(normalizeSignalType(x))`
  // short-circuits the prefixed form. NS is the SOLE emitter of these three
  // (verified P-4: no HH/other-spoke emitter), so the canonical form is the
  // `newsletter-studio.*` hyphen-slug; the bug-doc's illustrative
  // `harvest_home.email_complained` is NOT a real emit.
  "newsletter-studio.email_complained": {
    type: "newsletter-studio.email_complained",
    weight: 9,
    // Rello constants.ts:36/37 (bare + newsletter_studio.* prefixed)
    category: "NEGATIVE",
    // constants.ts:384/385 — spam complaint, relationship damage
    priority: "HIGH",
    // constants.ts:674/675 — agent must know immediately
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "newsletter-studio.email_unsubscribed": {
    type: "newsletter-studio.email_unsubscribed",
    // NO Rello constants.ts row (falls to silent DEFAULT_WEIGHT=3 /
    // DEFAULT_CATEGORY="BEHAVIORAL" today). Seeded at a sensible NEGATIVE
    // value (opt-out = relationship withdrawal); flagged for Wave C explicit
    // classification in the close companion. goalShiftSemantics:false is the
    // load-bearing axis for Wave B.
    weight: 6,
    category: "NEGATIVE",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "newsletter-studio.email_bounced": {
    type: "newsletter-studio.email_bounced",
    // NO Rello constants.ts row (falls to silent DEFAULT today). Seeded as
    // low-weight ENGAGEMENT (deliverability telemetry, not lead intent);
    // flagged for Wave C in the close companion. goalShiftSemantics:false is
    // the load-bearing axis for Wave B.
    weight: 3,
    category: "ENGAGEMENT",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // ────────────────────────────────────────────────────────────────────
  // Full emitted canonical keyspace seed (v0.6.0; KEYSPACE-SEED dispatch).
  // Sorted by canonical key (= slug-grouped). `// DEFAULT` = emitted type
  // with no Rello `constants.ts` row → seeded at effective DEFAULT (weight 3 /
  // BEHAVIORAL), flagged in the close companion for Wave-C reclassification.
  // `// constants w0` = constants weight 0 mapped to the registry floor
  // (weight 1 + `tier:"telemetry"`). goalShiftSemantics defaults true; SYSTEM
  // category → false (operational/observability, never a lead-goal shift).
  // ────────────────────────────────────────────────────────────────────
  "checkpoint.call_requested": {
    type: "checkpoint.call_requested",
    weight: 10,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "checkpoint.responded": {
    type: "checkpoint.responded",
    weight: 8,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "checkpoint.update_started": {
    type: "checkpoint.update_started",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // v0.36.0 (D-245, R-73): a person ticked a worded consent box on a named
  // surface (first: check-your-rate:text-quote). Payload:
  // consentCapturedDataSchema. Rello processes it IN-REQUEST at
  // /api/signals/batch (tenant from the ApiKey, one ConsentCapture per
  // idempotencyKey) and never routes it to scoring; BEHAVIORAL / 3 matches
  // the other consent.* keys and stays below buying_surge's weight floor.
  // goalShiftSemantics:false — agreeing to be contacted says nothing about
  // what the person is trying to do (the true on the other consent.* keys is
  // the v0.6.0 seed default, not a ruling).
  "consent.captured": {
    type: "consent.captured",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "consent.email_granted": {
    type: "consent.email_granted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "consent.email_revoked": {
    type: "consent.email_revoked",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "consent.sms_granted": {
    type: "consent.sms_granted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "consent.sms_revoked": {
    type: "consent.sms_revoked",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "consent.updated": {
    type: "consent.updated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "content-engine.article_clicked": {
    type: "content-engine.article_clicked",
    weight: 6,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "content-engine.article_opened": {
    type: "content-engine.article_opened",
    weight: 3,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "content-engine.article_scroll_deep": {
    type: "content-engine.article_scroll_deep",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "content-engine.article_sent": {
    type: "content-engine.article_sent",
    weight: 3,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "content-engine.classification_abandoned": {
    type: "content-engine.classification_abandoned",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "content-engine.content_stale": {
    type: "content-engine.content_stale",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "content-engine.generation_completed": {
    type: "content-engine.generation_completed",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "drumbeat-video-engine.video_rendered": {
    type: "drumbeat-video-engine.video_rendered",
    weight: 5,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  "harvest-home.call_list_contact_initiated": {
    type: "harvest-home.call_list_contact_initiated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.call_list_snapshot_generated": {
    type: "harvest-home.call_list_snapshot_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.data_enriched": {
    type: "harvest-home.data_enriched",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.data_pack_purchased": {
    type: "harvest-home.data_pack_purchased",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.discovery_replacement_claim_filed": {
    type: "harvest-home.discovery_replacement_claim_filed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.discovery_replacement_claim_resolved": {
    type: "harvest-home.discovery_replacement_claim_resolved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.discovery_search_saved": {
    type: "harvest-home.discovery_search_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.immediate_action": {
    type: "harvest-home.immediate_action",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.lead_acquisition_recorded": {
    type: "harvest-home.lead_acquisition_recorded",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.property_address_changed": {
    type: "harvest-home.property_address_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.property_equity_threshold_crossed": {
    type: "harvest-home.property_equity_threshold_crossed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.property_listing_detected": {
    type: "harvest-home.property_listing_detected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "harvest-home.skip_trace_completed": {
    type: "harvest-home.skip_trace_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.almost_home_login": {
    type: "home-ready.almost_home_login",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.almost_home_session_duration": {
    type: "home-ready.almost_home_session_duration",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.assessment_completed": {
    type: "home-ready.assessment_completed",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-ready.assessment_started": {
    type: "home-ready.assessment_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.assessment_updated": {
    type: "home-ready.assessment_updated",
    weight: 6,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-ready.challenge_completed": {
    type: "home-ready.challenge_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.challenge_enrolled": {
    type: "home-ready.challenge_enrolled",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.challenge_progress": {
    type: "home-ready.challenge_progress",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.challenge_wizard_feedback": {
    type: "home-ready.challenge_wizard_feedback",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.closing_ready": {
    type: "home-ready.closing_ready",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.closing_retracted": {
    type: "home-ready.closing_retracted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.data_stale": {
    type: "home-ready.data_stale",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.document_analyzed": {
    type: "home-ready.document_analyzed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.document_uploaded": {
    type: "home-ready.document_uploaded",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── HOME-READY-INTENT-TARGET-CROSSED (v0.13.0) ──
  // HomeReady emits when the borrower's home-readiness metric crosses the
  // "ready" threshold UPWARD (move-up-buy intent). Live emitter: HomeReady
  // @ b0e4269 (source: home-ready, priority HIGH). Consumed Rello-side by the
  // today-intent classifier (`src/lib/daily-plan/lead-today-intent-classifier.ts`
  // → "MOVE_UP_BUY"). READINESS / weight 8 / HIGH — a threshold-cross is a
  // strong, narrative-material intent shift (mirrors the sibling HR READINESS
  // milestones home-ready.document_uploaded:8 / assessment_completed:7). No
  // Rello `constants.ts` row (newer than the v0.6.0 keyspace seed); seeded at
  // the HR-confirmed semantic value, not the silent DEFAULT. Payload schema:
  // src/schemas/home-ready.ts (homeReadyIntentTargetCrossedDataSchema).
  "home-ready.intent_target_crossed": {
    type: "home-ready.intent_target_crossed",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-ready.milo_chat_session": {
    type: "home-ready.milo_chat_session",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.milo_report_generated": {
    type: "home-ready.milo_report_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row)
  "home-ready.plaid_connected": {
    type: "home-ready.plaid_connected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.recommendation_acted_on": {
    type: "home-ready.recommendation_acted_on",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.recommendation_feedback": {
    type: "home-ready.recommendation_feedback",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.recommendation_viewed": {
    type: "home-ready.recommendation_viewed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.score_calculated": {
    type: "home-ready.score_calculated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row)
  "home-ready.score_changed": {
    type: "home-ready.score_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row)
  "home-ready.score_updated": {
    type: "home-ready.score_updated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-ready.stall_detected": {
    type: "home-ready.stall_detected",
    weight: 7,
    category: "ESCALATION",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-ready.survey_completed": {
    type: "home-ready.survey_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-scout.affordability_calculated": {
    type: "home-scout.affordability_calculated",
    weight: 5,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.buying_power_calculated": {
    type: "home-scout.buying_power_calculated",
    weight: 6,
    category: "FINANCIAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.call_booked": {
    type: "home-scout.call_booked",
    weight: 9,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cash_out_calculated": {
    type: "home-scout.cash_out_calculated",
    weight: 6,
    category: "FINANCIAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.book_a_call": {
    type: "home-scout.cta_clicked.book_a_call",
    weight: 8,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.get_pre_approved": {
    type: "home-scout.cta_clicked.get_pre_approved",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.qualify": {
    type: "home-scout.cta_clicked.qualify",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.rate_quote": {
    type: "home-scout.cta_clicked.rate_quote",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.rate_watch": {
    type: "home-scout.cta_clicked.rate_watch",
    weight: 5,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.request_cma": {
    type: "home-scout.cta_clicked.request_cma",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.cta_clicked.whats_my_home_worth": {
    type: "home-scout.cta_clicked.whats_my_home_worth",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.data_stale": {
    type: "home-scout.data_stale",
    weight: 1,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.decision_stage_engagement": {
    type: "home-scout.decision_stage_engagement",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.dpa_search_completed": {
    type: "home-scout.dpa_search_completed",
    weight: 5,
    category: "FINANCIAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.embed_interaction": {
    type: "home-scout.embed_interaction",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.embed_loaded": {
    type: "home-scout.embed_loaded",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.equity_check_returned": {
    type: "home-scout.equity_check_returned",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.expired_analysis_requested": {
    type: "home-scout.expired_analysis_requested",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── FARMS F-P1 (v0.48.0) ──
  // The farm homeowner page (Home Scout `/{agentSlug}/h/{token}`, FARMS-SPEC
  // F-12): a mailer's QR code opens a public page for one home of an agent's farm.
  //
  // `farm_page_opened`: a scan opened it. ANONYMOUS by design ("Scanning the code
  // doesn't tell Jordan who you are"): the payload is the page token and the time,
  // and the envelope carries NO lead (leadless, envelope leadId ""). Rello's handler
  // (F-13) writes a FarmHome activity row from the token and claims no identity. It
  // must never be routable to a lead, so it is SYSTEM: Rello sends a SYSTEM key down
  // the LEADLESS-AUDIT classification (its check:signal-handlers / classifyKey; the
  // lead path never sees it), its NON_LEAD_INTENT_CATEGORIES keep it out of
  // readinessTrend and buying_surge, and `isNarrativeMaterial` is false for SYSTEM at
  // any weight. Precedent followed on every axis: home-scout.pfp_intake_dead (and
  // pathfinder-pro.activity.*), the spoke-emitted LEADLESS signals: SYSTEM, weight 1,
  // goalShiftSemantics false, no priority (weight-band LOW), active, no `tier`.
  // Strict payload `homeScoutFarmPageOpenedDataSchema`: the page token (a scan), or since
  // v0.52.0 the home's id and `openedBy: "address"` (opened by its printed web address). Both
  // are as anonymous, so both stay on this one key and every axis above holds for both.
  "home-scout.farm_page_opened": {
    type: "home-scout.farm_page_opened",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // `farm_page_saved`: the homeowner confirmed "Save my home page" (a one-use 24 h
  // emailed link); Home Scout binds their session to that farm lead and sends this
  // with the lead on the envelope. Rello writes the timeline row "Saved their page"
  // and stamps the HomeownerPage open (F-13); Five Before 9 shows it as "Review
  // activity". Not a request and not a marketing consent. Lead-routed, so NOT SYSTEM.
  // BEHAVIORAL / weight 5 / MEDIUM / goal-shifting, as home-scout.homeowner_loan_corrected:
  // a homeowner's own act on their Home Insight page that Rello records on the lead.
  // Weight 5 is the least that makes BEHAVIORAL narrative-material (the timeline row
  // rebuilds the Lead Story); MEDIUM, not HIGH: a save is not a request, and the
  // spec alerts on requests and bookings, not saves. Exact key, no family. Strict
  // payload `homeScoutFarmPageSavedDataSchema`.
  "home-scout.farm_page_saved": {
    type: "home-scout.farm_page_saved",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── HOME INSIGHT FOR REAL ESTATE AGENTS, RE-P2 (v0.50.0) ──
  // RE-AGENTS-SPEC-261213 revision 14, RE-P2. Both are LEADLESS (envelope leadId "")
  // and copy `home-scout.farm_page_opened` above on every axis, for its reasons: SYSTEM,
  // weight 1, no priority, goalShiftSemantics false, active, no `tier`. SYSTEM keeps them
  // on Rello's lead-less audit path, out of readinessTrend and buying_surge, and never
  // narrative-material. Rello's handlers are RE-30; Home Scout sends them in RE-27b.
  //
  // `mail_invitation_opened`: a scan of the QR code on a mailed piece opened its
  // invitation page. ANONYMOUS: it names the piece and its campaign, never who scanned.
  // Strict payload `homeScoutMailInvitationOpenedDataSchema`.
  "home-scout.mail_invitation_opened": {
    type: "home-scout.mail_invitation_opened",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // `homeowner_signup_requested`: someone asked for a sign-in link on an agent's public
  // start page. Nothing is confirmed and anyone can type any address, so it is no lead's
  // act and has no lead (Platform KA ruling, prompt 4395). The confirmed person reaches
  // Rello by the intake the link's confirm step runs, not by this signal.
  // Strict payload `homeScoutHomeownerSignupRequestedDataSchema`.
  "home-scout.homeowner_signup_requested": {
    type: "home-scout.homeowner_signup_requested",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "home-scout.form_submitted": {
    type: "home-scout.form_submitted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.fsbo_net_sheet_requested": {
    type: "home-scout.fsbo_net_sheet_requested",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.home_value_requested": {
    type: "home-scout.home_value_requested",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.homeowner_hub_viewed": {
    type: "home-scout.homeowner_hub_viewed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  // ── HOME INSIGHT HI-02 (v0.43.0) ──
  // A homeowner corrects their loan on their Home Insight page ("Loan info
  // not correct?": balance, rate, payment, lender, or refinanced elsewhere).
  // Rello records it (POST /api/homeowner/loan-corrections, HI-30; the values
  // are stored once, in Property Engine's lien overrides) and emits this with
  // `{ fields[], refinancedElsewhere }` (spec RELLO-HOME-INSIGHT §6 X-10).
  // Narrative-material: the Lead Story is rebuilt, and refinancedElsewhere
  // gives the "refinanced elsewhere" reason (HI-58). Rello derives
  // narrativeMaterial from (category, weight) and reads no override, so
  // BEHAVIORAL needs weight >= 5; 5 bands to MEDIUM. The one loan signal
  // (spec H-2): part A's `home-scout.loan_info_updated` is not registered.
  "home-scout.homeowner_loan_corrected": {
    type: "home-scout.homeowner_loan_corrected",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── HOME INSIGHT H-31 (v0.44.0) ──
  // A homeowner stops ONE nurture stream — the monthly Home Insight email — on
  // the email-settings card (Home Scout HI-51; Rello HI-35 LeadStreamPreference
  // .unsubscribedAt). Rello emits this when the stop is stored. NEGATIVE, not
  // ENGAGEMENT (Platform KA ruling 2026-11-29): a withdrawal must not RAISE the
  // person's engagement score at the moment they stepped back. Precedent:
  // newsletter-studio.email_unsubscribed is NEGATIVE. Milder than a person-level
  // stop (every other email still goes), so weight 3, priority LOW, and no goal
  // shift. NEGATIVE is narrative-material by Rello's derived rule at any weight
  // (isNarrativeMaterial), so the category, not the weight, decides that. Exact
  // key, no family. Strict payload: { stream } and nothing else (a tenant never rides a payload).
  "home-scout.homeowner_stream_unsubscribed": {
    type: "home-scout.homeowner_stream_unsubscribed",
    weight: 3,
    category: "NEGATIVE",
    priority: "LOW",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // ── HOME INSIGHT HI-76 (v0.47.0) ──
  // A homeowner signed in to their Home Insight page gets a Seller Net-Sheet
  // result: "what they'd walk away with" (spec RELLO-HOME-INSIGHT §10a items 5
  // + 13). Home Scout sends it once per homeowner per UTC day (envelope key
  // `hi-net-sheet-viewed:<leadId>:<YYYY-MM-DD>`), only for a verified, non-preview
  // homeowner session naming the interaction's own tenant and lead. Rello writes
  // the timeline row "Looked at what they'd walk away with", a Five Before 9
  // reason, and an alert to the agent AND the loan officer.
  // READINESS / weight 6 / goal-shifting, as `home-scout.net_sheet_calculated`
  // (the calculator's result signal, seeded from Rello's constants): the same act
  // by an identified owner, a selling-readiness fact. Weight 6 is narrative-
  // material (READINESS >= 5), so Rello rebuilds the Lead Story. Priority HIGH,
  // not net_sheet_calculated's MEDIUM: the act is alert-worthy (Kelly's walk,
  // item 13), and it equals the `priority: "high"` Home Scout puts on the
  // envelope. Rello's classifier takes the envelope's priority first (Rello
  // classifier.ts), so the two must not disagree. Exact key, no family. Strict
  // payload `homeScoutHomeownerNetSheetViewedDataSchema` (src/schemas/home-scout.ts).
  "home-scout.homeowner_net_sheet_viewed": {
    type: "home-scout.homeowner_net_sheet_viewed",
    weight: 6,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.homeowner_magic_link_issued": {
    type: "home-scout.homeowner_magic_link_issued",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-scout.homeowner_magic_link_verified": {
    type: "home-scout.homeowner_magic_link_verified",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-scout.homeready_handoff_exhausted": {
    type: "home-scout.homeready_handoff_exhausted",
    weight: 3,
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06) — the HomeReady handoff
    // failing is Home Scout's plumbing, not something the lead did. Weight 3
    // so it never reached `buying_surge` (minWeight 7), but it did enter
    // Rello's `readinessTrend` mean. Same defect class as the escalate family.
    category: "SYSTEM",
    // was BEHAVIORAL
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.homeready_handoff_failed": {
    type: "home-scout.homeready_handoff_failed",
    weight: 3,
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06) — the HomeReady handoff
    // failing is Home Scout's plumbing, not something the lead did. Weight 3
    // so it never reached `buying_surge` (minWeight 7), but it did enter
    // Rello's `readinessTrend` mean. Same defect class as the escalate family.
    category: "SYSTEM",
    // was BEHAVIORAL
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.homeready_handoff_retry_success": {
    type: "home-scout.homeready_handoff_retry_success",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.homeready_handoff_success": {
    type: "home-scout.homeready_handoff_success",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.injection_cta_clicked": {
    type: "home-scout.injection_cta_clicked",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.lead_captured": {
    type: "home-scout.lead_captured",
    weight: 8,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.lead_reengaged": {
    type: "home-scout.lead_reengaged",
    weight: 7,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.listing_saved": {
    type: "home-scout.listing_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.listing_search_performed": {
    type: "home-scout.listing_search_performed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.listing_unsaved": {
    type: "home-scout.listing_unsaved",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.net_sheet_calculated": {
    type: "home-scout.net_sheet_calculated",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.newsletter_signup": {
    type: "home-scout.newsletter_signup",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.pfp_intake_dead": {
    type: "home-scout.pfp_intake_dead",
    weight: 1,
    // OPERATIONAL, NOT LEAD-INTENT (C-23 (a), 2026-09-12) — a Home Scout →
    // PathfinderPro loan-application handoff exhausted its retries
    // (FailedPfpIntake.dead). Our plumbing failing, not something the lead
    // did: SYSTEM keeps it out of Rello's readinessTrend / buying_surge.
    // Emitted LEADLESS (no leadId), so Rello records it to AuditLog via
    // 2e.isLeadlessPlatformSignal. Payload: hsPfpIntakeDeadDataSchema.
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "home-scout.preferred_option_selected": {
    type: "home-scout.preferred_option_selected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.qualification_estimated": {
    type: "home-scout.qualification_estimated",
    weight: 6,
    category: "FINANCIAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.rate_alert_set": {
    type: "home-scout.rate_alert_set",
    weight: 5,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.rate_alert_triggered": {
    type: "home-scout.rate_alert_triggered",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.rate_shopping_signal": {
    type: "home-scout.rate_shopping_signal",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // SCOUT-RE-CROSS-SELL-HANDOFF (06142026-NURTURE-AUDIT). A Home-Scout RE-hat
  // buyer who is not yet pre-approved is the hottest cross-sell handoff to the
  // agent's MLO partner — a "connect me to a lender" readiness event. Weighted
  // in the lead_captured (8) / sell_intent_confirmed (9) band: HIGH/7. READINESS
  // (the lead is ready to act on financing). goalShift:true — a buyer asking to
  // get pre-approved is a genuine readiness shift the nurture loop should reflect.
  "home-scout.re_buyer_needs_preapproval": {
    type: "home-scout.re_buyer_needs_preapproval",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // REALTOR REFERRAL NURTURE P2 (v0.39.0): a real estate agent used one of
  // the two forms on an MLO's Home Scout /realtors page (get updates; ask a
  // financing question). Rello consumes it IN-REQUEST at /api/signals/batch
  // (the realtor-prospect intake carve-out) and writes a RealtorProspect,
  // never a Lead, so it never reaches SignalLog or lead scoring.
  // weight/category mirror the PFP and Market Intel siblings (3 /
  // BEHAVIORAL: a person acted); goalShiftSemantics false like them.
  // Payload schema: src/schemas/home-scout.ts.
  "home-scout.realtor_prospect.intake_received": {
    type: "home-scout.realtor_prospect.intake_received",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "home-scout.referral_submitted": {
    type: "home-scout.referral_submitted",
    weight: 7,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.refi_consideration_signal": {
    type: "home-scout.refi_consideration_signal",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.reverse_mortgage_estimate_requested": {
    type: "home-scout.reverse_mortgage_estimate_requested",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.search_saved": {
    type: "home-scout.search_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.sell_intent_confirmed": {
    type: "home-scout.sell_intent_confirmed",
    weight: 9,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.showing_requested": {
    type: "home-scout.showing_requested",
    weight: 9,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.survey_gate_answered": {
    type: "home-scout.survey_gate_answered",
    weight: 6,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.survey_gate_question_answered": {
    type: "home-scout.survey_gate_question_answered",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.tool_completed": {
    type: "home-scout.tool_completed",
    weight: 5,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.tool_started": {
    type: "home-scout.tool_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // OHH-SHOWINGS-AND-TOURS P4 (v0.18.0) — buyer rates a tour stop in the HS
  // companion (HS-LOCAL write per DL4; OHH never called on rating writes).
  // BEHAVIORAL per the tour-family contract lock — consistent with the
  // home-scout BEHAVIORAL neighbors (search_saved/survey_gate_answered/
  // tool_started), which carry no `priority` (weight-band derivation), so
  // none here either. goalShiftSemantics:true — a rating redirects buyer
  // preference (contract §Signals).
  "home-scout.tour_stop_rated": {
    type: "home-scout.tour_stop_rated",
    weight: 8,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.unattached_lead_captured": {
    type: "home-scout.unattached_lead_captured",
    weight: 6,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-scout.va_eligible_confirmed": {
    type: "home-scout.va_eligible_confirmed",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-stretch.activity_completed": {
    type: "home-stretch.activity_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.anxiety_detected": {
    type: "home-stretch.anxiety_detected",
    weight: 8,
    category: "ANXIETY",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-stretch.article_read": {
    type: "home-stretch.article_read",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.badge_earned": {
    type: "home-stretch.badge_earned",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.chat_message": {
    type: "home-stretch.chat_message",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.chat_started": {
    type: "home-stretch.chat_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.document_analyzed": {
    type: "home-stretch.document_analyzed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.document_uploaded": {
    type: "home-stretch.document_uploaded",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-stretch.financial_snapshot_updated": {
    type: "home-stretch.financial_snapshot_updated",
    weight: 5,
    category: "FINANCIAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "home-stretch.milo_report_generated": {
    type: "home-stretch.milo_report_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.module_completed": {
    type: "home-stretch.module_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.module_started": {
    type: "home-stretch.module_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.onboarding_completed": {
    type: "home-stretch.onboarding_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.pillar_completed": {
    type: "home-stretch.pillar_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.score_changed": {
    type: "home-stretch.score_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "home-stretch.stall_detected": {
    type: "home-stretch.stall_detected",
    weight: 7,
    category: "ESCALATION",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── SIGNALS-ADD-HS-22-VERBS (v0.8.0): the 22 emitted HS verbs the v0.6.0
  // keyspace seed missed — HS emits 39 canonical `home-stretch.<verb>` across
  // SIGNAL_TYPES (src/lib/signals/types.ts) + HOMESTRETCH_EVENTS
  // (src/lib/rello/events.ts) + 5 inline route literals, but the seed only
  // captured the 17 surfaced in SIGNAL_TYPES. These 22 were HELD as concat in
  // the SPOKE-FLIP-HS flip (`// HOLD:`, PR #7) until registered here. NONE has
  // a Rello `constants.ts` row → all seeded at the effective DEFAULT (weight 3 /
  // BEHAVIORAL / goalShiftSemantics:true, matching the sibling home-stretch
  // DEFAULT rows above), flagged for Wave-C reclassification. Provenance:
  // DISCOVERED-RELLO-HS-EMITTED-VERBS-UNREGISTERED-IN-SIGNALS-260524.
  "home-stretch.chat_completed": {
    type: "home-stretch.chat_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.chat_session": {
    type: "home-stretch.chat_session",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.credit_analyzed": {
    type: "home-stretch.credit_analyzed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.dream_profile_updated": {
    type: "home-stretch.dream_profile_updated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.guest_mlo_eligibility_decision": {
    type: "home-stretch.guest_mlo_eligibility_decision",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.guest_mlo_message_sent": {
    type: "home-stretch.guest_mlo_message_sent",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.guest_mlo_note_added": {
    type: "home-stretch.guest_mlo_note_added",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.inactive": {
    type: "home-stretch.inactive",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.login_streak": {
    type: "home-stretch.login_streak",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.milestone_reached": {
    type: "home-stretch.milestone_reached",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.module_stalled": {
    type: "home-stretch.module_stalled",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.pillar_status_changed": {
    type: "home-stretch.pillar_status_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.points_earned": {
    type: "home-stretch.points_earned",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.preapproval_approved": {
    type: "home-stretch.preapproval_approved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.preapproval_started": {
    type: "home-stretch.preapproval_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.prospect_invitation_sms_requested": {
    type: "home-stretch.prospect_invitation_sms_requested",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.prospect_invited": {
    type: "home-stretch.prospect_invited",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.ready_to_buy": {
    type: "home-stretch.ready_to_buy",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.registered": {
    type: "home-stretch.registered",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.savings_milestone": {
    type: "home-stretch.savings_milestone",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.track_selected": {
    type: "home-stretch.track_selected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "home-stretch.under_contract": {
    type: "home-stretch.under_contract",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "market-intel.alert_triggered": {
    type: "market-intel.alert_triggered",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    routing: "rate-alert-dispatch",
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.digest_clicked": {
    type: "market-intel.digest_clicked",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.digest_generated": {
    type: "market-intel.digest_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.digest_opened": {
    type: "market-intel.digest_opened",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.podcast_played": {
    type: "market-intel.podcast_played",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.report_generated": {
    type: "market-intel.report_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  // MARKET INTEL INGEST R-1 (v0.38.0): an agent signed up for Market Intel.
  // Rello consumes it IN-REQUEST at /api/signals/batch (the realtor-prospect
  // intake carve-out) and writes a RealtorProspect, never a Lead, so it never
  // reaches SignalLog or the lead scoring path. weight/category mirror the
  // PFP sibling pathfinder-pro.realtor_prospect.intake_received (DEFAULT 3 /
  // BEHAVIORAL: a person acted). goalShiftSemantics is false, like the other
  // in-request carve-out consent.captured: it is not a lead's nurture-goal
  // event. Payload schema: src/schemas/market-intel.ts.
  "market-intel.realtor_prospect.intake_received": {
    type: "market-intel.realtor_prospect.intake_received",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "market-intel.snapshot_shared": {
    type: "market-intel.snapshot_shared",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "market-intel.subscribed": {
    type: "market-intel.subscribed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "newsletter-studio.content_feedback_negative": {
    type: "newsletter-studio.content_feedback_negative",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "newsletter-studio.content_feedback_positive": {
    type: "newsletter-studio.content_feedback_positive",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "newsletter-studio.content_preference_changed": {
    type: "newsletter-studio.content_preference_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_checkpoint_responded": {
    type: "newsletter-studio.email_checkpoint_responded",
    weight: 8,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_clicked": {
    type: "newsletter-studio.email_clicked",
    weight: 5,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_delivered": {
    type: "newsletter-studio.email_delivered",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_frequency_changed": {
    type: "newsletter-studio.email_frequency_changed",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_opened": {
    type: "newsletter-studio.email_opened",
    weight: 3,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_pause_expired": {
    type: "newsletter-studio.email_pause_expired",
    weight: 5,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_paused": {
    type: "newsletter-studio.email_paused",
    weight: 6,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_replied": {
    type: "newsletter-studio.email_replied",
    // RECONCILED 2026-08-07 (was weight 7). This and
    // `rello.nurture_reply_detected` denote the SAME event — a lead replied —
    // from two producers, and carried different weights (7 vs 10). 10 is the
    // established convention for top-of-scale intent here
    // (`checkpoint.call_requested` 10), and Rello's router already treats a
    // reply as story-changing. This is the signal the reply pipeline actually
    // produces: 6 of the 7 real reply rows in SignalLog are this type, against
    // 1 for the rello.* spelling.
    weight: 10,
    // ENGAGEMENT is correct and deliberately UNCHANGED. Rello's
    // `isNarrativeMaterial` excludes ENGAGEMENT wholesale, which is right for
    // opens and clicks — the highest-volume signals on the platform. The fix
    // for replies is a per-signal override in Rello's router, NOT widening the
    // category rule by weight, which would rebuild narrative on every open.
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_sent": {
    type: "newsletter-studio.email_sent",
    weight: 1,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.flow_advanced": {
    type: "newsletter-studio.flow_advanced",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "newsletter-studio.reply_received": {
    type: "newsletter-studio.reply_received",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "newsletter-studio.scroll_depth": {
    type: "newsletter-studio.scroll_depth",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.unsubscribe_reason": {
    type: "newsletter-studio.unsubscribe_reason",
    weight: 2,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ── G7 (v0.45.0): PathfinderPro ACTIVITY signals — TENANT-LEVEL account facts ──
  // `setup`: a product's setup state for a customer account (done / not_done /
  // unknown). `first_value`: whether rates have shown yet on one of the account's
  // surfaces, and the first time they did. PathfinderPro emits them LEADLESS
  // (envelope leadId ""); Rello's consumer is a lead-less handler that keeps one
  // row per (tenant, product) (Rello PR #2938 pathfinderProActivity.ts). They say
  // something about the CUSTOMER'S ACCOUNT, never a lead's buying intent, so they
  // must never reach readinessTrend, buying_surge or a lead's goal shift. They are
  // registered so Rello classifies them SYSTEM. Without an entry they would have no
  // class at all: this package's lookup returns nothing for an unregistered type
  // (lookupExact), and Rello throws UnregisteredSignalTypeError for a type with no
  // registry or legacy mapping (Rello category.ts:141-155; no default category
  // since C-28, constants.ts:229-232).
  // Precedent followed: home-scout.pfp_intake_dead (registry.ts:1000), the closest
  // spoke-emitted LEADLESS signal that is not lead intent: SYSTEM (Rello's
  // NON_LEAD_INTENT_CATEGORIES excludes it from readinessTrend and buying_surge;
  // `isNarrativeMaterial` is false for SYSTEM at any weight), weight 1,
  // goalShiftSemantics false, no priority (weight-band: LOW), active, no `tier`.
  // The same shape as pathfinder-pro.export.permanently_failed (registry.ts:123,
  // SYSTEM since 2026-08-06) and the rello.* telemetry keys, minus `tier:
  // "telemetry"`: that marker is for Rello-internal monitors, and these are account
  // facts Growth reads, not monitoring noise. Rello's check:signal-handlers sends a
  // SYSTEM key down the LEADLESS-AUDIT classification (the lead path never sees
  // it), which is the intent here. Strict payload schemas:
  // pfpActivitySetupDataSchema, pfpActivityFirstValueDataSchema.
  "pathfinder-pro.activity.first_value": {
    type: "pathfinder-pro.activity.first_value",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "pathfinder-pro.activity.setup": {
    type: "pathfinder-pro.activity.setup",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "pathfinder-pro.agent_partner.captured": {
    type: "pathfinder-pro.agent_partner.captured",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "pathfinder-pro.attendee_reclassified": {
    type: "pathfinder-pro.attendee_reclassified",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  // Bank Statement (non-QM / self-employed) lead SAVE from the PFP Bank
  // Statement workspace — a top-of-funnel lead action capturing self-employed
  // / non-QM intent. LIVE-emitted by PFP (the Bank-Statement-save bypass fix
  // lands in tandem); registered here to fix classification from the DEFAULT
  // weight-3 fallback to founded values. Classified IDENTICALLY to the sibling
  // top-of-funnel lead ACTION pathfinder-pro.quick_estimate_completed (weight
  // 3, BEHAVIORAL, goalShift:true, active), which itself mirrors
  // harvest-home.intake_lead_created, and the direct siblings
  // pathfinder-pro.dscr_lead_saved + pathfinder-pro.hecm_lead_saved (same shape).
  // NOT classed like home-scout.reverse_mortgage_estimate_requested (w6,
  // READINESS/MEDIUM): that sibling is a result-returned estimate checkpoint,
  // whereas a Bank Statement lead SAVE is the lead-capture action that PRECEDES
  // any estimate/verdict — a behavioral top-of-funnel event, not a readiness result.
  // NAME NOTE: the SIGNAL type uses the full word `bankstatement_` per the
  // cross-app docs; the PFP custom-field PREFIX is `bankstmt_` (a separate
  // surface) — do NOT conflate the two.
  "pathfinder-pro.bankstatement_lead_saved": {
    type: "pathfinder-pro.bankstatement_lead_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // The bank-statement share's "please call me" (Platform 6278). PathfinderPro sends it and Rello refused it as
  // unregistered, so nobody was told. Every axis as its sister pathfinder-pro.borrower_interest.
  "pathfinder-pro.bankstatement_scenario_borrower_interest": {
    type: "pathfinder-pro.bankstatement_scenario_borrower_interest",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.borrower_interest": {
    type: "pathfinder-pro.borrower_interest",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.credit_pull.consent_captured": {
    type: "pathfinder-pro.credit_pull.consent_captured",
    weight: 1,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.credit_pull.failed": {
    type: "pathfinder-pro.credit_pull.failed",
    weight: 5,
    category: "NEGATIVE",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.credit_pull.hard_executed": {
    type: "pathfinder-pro.credit_pull.hard_executed",
    weight: 7,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.credit_pull.soft_executed": {
    type: "pathfinder-pro.credit_pull.soft_executed",
    weight: 4,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DSCR (investor / non-QM) lead SAVE from the PFP DSCR workspace — a
  // top-of-funnel lead action capturing investor / non-QM intent. LIVE-emitted
  // by PFP (the DSCR-save fix lands in tandem); registered here to fix
  // classification from the DEFAULT weight-3 fallback to founded values.
  // Classified IDENTICALLY to the sibling top-of-funnel lead ACTION
  // pathfinder-pro.quick_estimate_completed (weight 3, BEHAVIORAL,
  // goalShift:true, active), which itself mirrors harvest-home.intake_lead_created,
  // and the direct sibling pathfinder-pro.hecm_lead_saved (same shape).
  // NOT classed like home-scout.reverse_mortgage_estimate_requested (w6,
  // READINESS/MEDIUM): that sibling is a result-returned estimate checkpoint,
  // whereas a DSCR lead SAVE is the lead-capture action that PRECEDES any
  // estimate/verdict — a behavioral top-of-funnel event, not a readiness result.
  "pathfinder-pro.dscr_lead_saved": {
    type: "pathfinder-pro.dscr_lead_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.exported_to_los": {
    type: "pathfinder-pro.exported_to_los",
    weight: 9,
    category: "READINESS",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // HECM (reverse-mortgage) lead SAVE from the PFP HECM workspace — a
  // top-of-funnel lead action capturing reverse-mortgage intent. LIVE-emitted
  // by PFP (the HECM-save fix lands in tandem); registered here to fix
  // classification from the DEFAULT weight-3 fallback to founded values.
  // Classified IDENTICALLY to the sibling top-of-funnel lead ACTION
  // pathfinder-pro.quick_estimate_completed (weight 3, BEHAVIORAL,
  // goalShift:true, active), which itself mirrors harvest-home.intake_lead_created.
  // NOT classed like home-scout.reverse_mortgage_estimate_requested (w6,
  // READINESS/MEDIUM): that sibling is a result-returned estimate checkpoint,
  // whereas a HECM lead SAVE is the lead-capture action that PRECEDES any
  // estimate/verdict — a behavioral top-of-funnel event, not a readiness result.
  "pathfinder-pro.hecm_lead_saved": {
    type: "pathfinder-pro.hecm_lead_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.hh_intake_sync": {
    type: "pathfinder-pro.hh_intake_sync",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "pathfinder-pro.intake_completed": {
    type: "pathfinder-pro.intake_completed",
    weight: 5,
    category: "READINESS",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.intake_started": {
    type: "pathfinder-pro.intake_started",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.past_borrowers.queried": {
    type: "pathfinder-pro.past_borrowers.queried",
    weight: 1,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // EXTERNAL pre-qual verdict (eligible/refer/ineligible) — a borrower-
  // qualification checkpoint where a verdict is RETURNED from an external
  // underwriting/eligibility surface. LIVE-emitted by PFP; registered here to
  // fix classification from the DEFAULT weight-3 fallback to founded values.
  // READINESS / weight 6 / MEDIUM — matched by analogy to the closest "result-
  // returned readiness" sibling home-scout.reverse_mortgage_estimate_requested
  // (weight 6, READINESS, MEDIUM, goalShift:true). A returned verdict carries
  // more nurture signal than an export-status event (export.success: weight 3,
  // ENGAGEMENT) but sits BELOW the confirmed-positive pathfinder-pro.prequalified
  // (weight 8, HIGH): a verdict may be refer/ineligible, so it is a checkpoint,
  // not a committed positive outcome — hence MEDIUM not HIGH. goalShift:true —
  // an external qualification result is a genuine readiness shift the nurture
  // loop should reflect.
  "pathfinder-pro.prequal_verdict_received": {
    type: "pathfinder-pro.prequal_verdict_received",
    weight: 6,
    category: "READINESS",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.prequalified": {
    type: "pathfinder-pro.prequalified",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // Top-of-funnel lead action — a borrower completes a quick payment/affordability
  // estimate. LIVE-emitted by PFP; registered here to fix classification from the
  // DEFAULT weight-3 fallback to founded values. Classified IDENTICALLY to the
  // sibling top-of-funnel lead-creation event harvest-home.intake_lead_created
  // (weight 3, BEHAVIORAL, goalShift:true, active).
  "pathfinder-pro.quick_estimate_completed": {
    type: "pathfinder-pro.quick_estimate_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.realtor_prospect.intake_received": {
    type: "pathfinder-pro.realtor_prospect.intake_received",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "pathfinder-pro.scenario_converted": {
    type: "pathfinder-pro.scenario_converted",
    weight: 7,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.scenario_created": {
    type: "pathfinder-pro.scenario_created",
    weight: 5,
    category: "READINESS",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.scenario_delivered": {
    type: "pathfinder-pro.scenario_delivered",
    weight: 6,
    category: "READINESS",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "pathfinder-pro.scenario_viewed": {
    type: "pathfinder-pro.scenario_viewed",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // VA (veteran / VA-loan) lead SAVE from the PFP VA workspace — a top-of-funnel
  // lead action capturing veteran / VA-loan intent (the VA deepen-trio save).
  // LIVE-emitted by PFP (the VA-save emission already shipped + firing);
  // registered here to fix classification from the DEFAULT weight-3 fallback to
  // founded values. Classified IDENTICALLY to the sibling top-of-funnel lead
  // ACTION pathfinder-pro.quick_estimate_completed (weight 3, BEHAVIORAL,
  // goalShift:true, active), which itself mirrors harvest-home.intake_lead_created,
  // and the direct siblings pathfinder-pro.dscr_lead_saved +
  // pathfinder-pro.hecm_lead_saved + pathfinder-pro.bankstatement_lead_saved
  // (same shape). NOT classed like home-scout.reverse_mortgage_estimate_requested
  // (w6, READINESS/MEDIUM): that sibling is a result-returned estimate checkpoint,
  // whereas a VA lead SAVE is the lead-capture action that PRECEDES any
  // estimate/verdict — a behavioral top-of-funnel event, not a readiness result.
  "pathfinder-pro.va_lead_saved": {
    type: "pathfinder-pro.va_lead_saved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // PreQual-Pro borrower document upload — readiness-advancing, identical in
  // weight/semantics to the home-ready./home-stretch.document_uploaded precedent
  // (weight 8 / READINESS / HIGH / goalShift). PQP is NOT a Rello-platform app
  // (L7 lock) — this is a hand-authored canonical registry key, no APP_SLUGS entry.
  "prequal-pro.document_uploaded": {
    type: "prequal-pro.document_uploaded",
    weight: 8,
    category: "READINESS",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // PR-B-α canonical registrations (Kelly directive 2026-05-29). MLS-listing
  // events emit from Property Engine MLS-sync (AOM Property column). Emit is
  // DEFERRED — PE Spark MLS cron is disabled pending the SPARK_* API-key fix
  // ([[reference-pe-no-geo-no-sold-data-spark-mls-401-failing]]), so there is
  // no live emitter today → lifecycle:"forensic" (registered, no live emitter;
  // excluded from the emit-site requirement + admin coverage denominator per
  // Q19, same gate as home-scout.lead_magnet_submitted). No constants row →
  // seeded at the effective DEFAULT (weight 3 / BEHAVIORAL); goalShiftSemantics
  // kept TRUE to preserve the classifier's current unregistered fail-open
  // behavior. Flip lifecycle→"active" + reclassify when the emitter lands.
  "property-engine.listing_under_contract": {
    type: "property-engine.listing_under_contract",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row) · emit deferred (PE Spark key)
  "property-engine.listing_went_live": {
    type: "property-engine.listing_went_live",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row) · emit deferred (PE Spark key)
  "property-engine.rate_sync_completed": {
    type: "property-engine.rate_sync_completed",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  // PR-B-α canonical registration (Kelly directive 2026-05-29). Rello-internal
  // anniversary cron concept → `rello.*` namespace (AOM; anniversary is not a
  // spoke event). Emit is DEFERRED — the anniversary cron emit-side spec (which
  // meaningful date, cadence) is TBD → no live emitter today, lifecycle:
  // "forensic" (excluded from the emit-site requirement + coverage denominator
  // per Q19). No constants row → DEFAULT (weight 3 / BEHAVIORAL); goalShift
  // kept TRUE to preserve the classifier's current unregistered fail-open
  // behavior (the consumer maps it to the ANNIVERSARY intent). Flip lifecycle→
  // "active" + reclassify when the emit-side spec lands.
  "rello.anniversary": {
    type: "rello.anniversary",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "forensic"
  },
  // DEFAULT (no constants row) · emit deferred (anniversary cron spec TBD)
  "rello.handoff_transition": {
    type: "rello.handoff_transition",
    weight: 7,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "rello.lead_created": {
    type: "rello.lead_created",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.lead_data_sufficient": {
    type: "rello.lead_data_sufficient",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.lead_stage_changed": {
    type: "rello.lead_stage_changed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.local_conversion": {
    type: "rello.local_conversion",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "rello.meeting_booked": {
    type: "rello.meeting_booked",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.meeting_canceled": {
    type: "rello.meeting_canceled",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.meeting_completed": {
    type: "rello.meeting_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.meeting_no_show": {
    type: "rello.meeting_no_show",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "rello.nurture_reply_detected": {
    type: "rello.nurture_reply_detected",
    weight: 10,
    category: "ENGAGEMENT",
    priority: "CRITICAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "rello.nurture_reply_sent": {
    type: "rello.nurture_reply_sent",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "report-engine.report_failed": {
    type: "report-engine.report_failed",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "score.crossed_60": {
    type: "score.crossed_60",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "score.crossed_80": {
    type: "score.crossed_80",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.leads_imported": {
    type: "signal.byol.leads_imported",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.leads_reactivated": {
    type: "signal.byol.leads_reactivated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.monitoring_started": {
    type: "signal.byol.monitoring_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.parked_lead_signal_detected": {
    type: "signal.byol.parked_lead_signal_detected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.parked_leads_resurfaced": {
    type: "signal.byol.parked_leads_resurfaced",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.push_calls_completed": {
    type: "signal.byol.push_calls_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.scoring_completed": {
    type: "signal.byol.scoring_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.byol.upload_completed": {
    type: "signal.byol.upload_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.discovery.search": {
    type: "signal.discovery.search",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.discovery.unlock": {
    type: "signal.discovery.unlock",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.intake.lead_created": {
    type: "signal.intake.lead_created",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.intake.lead_enriched": {
    type: "signal.intake.lead_enriched",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.intake.lead_merged": {
    type: "signal.intake.lead_merged",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.intake.lead_rescored": {
    type: "signal.intake.lead_rescored",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.contacted": {
    type: "signal.lead.contacted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.converted": {
    type: "signal.lead.converted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.delivered": {
    type: "signal.lead.delivered",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.enriched": {
    type: "signal.lead.enriched",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.purchased": {
    type: "signal.lead.purchased",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.lead.scored": {
    type: "signal.lead.scored",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.pipeline.call_outcome": {
    type: "signal.pipeline.call_outcome",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.pipeline.session_completed": {
    type: "signal.pipeline.session_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "signal.pipeline.session_started": {
    type: "signal.pipeline.session_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row)
  "system.checkpoint_external_change": {
    type: "system.checkpoint_external_change",
    weight: 8,
    category: "FINANCIAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "system.periodic_checkpoint": {
    type: "system.periodic_checkpoint",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.ad_lead_captured": {
    type: "the-drumbeat.ad_lead_captured",
    weight: 8,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.campaign_launched": {
    type: "the-drumbeat.campaign_launched",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.content_broker_review_needed": {
    type: "the-drumbeat.content_broker_review_needed",
    weight: 5,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.content_compliance_blocked": {
    type: "the-drumbeat.content_compliance_blocked",
    weight: 6,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.content_draft_approved": {
    type: "the-drumbeat.content_draft_approved",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.content_draft_generated": {
    type: "the-drumbeat.content_draft_generated",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "the-drumbeat.content_draft_published": {
    type: "the-drumbeat.content_draft_published",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.content_draft_rejected": {
    type: "the-drumbeat.content_draft_rejected",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "the-drumbeat.direct_mail_sent": {
    type: "the-drumbeat.direct_mail_sent",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.market_content_generated": {
    type: "the-drumbeat.market_content_generated",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.market_content_published": {
    type: "the-drumbeat.market_content_published",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.market_report_generated": {
    type: "the-drumbeat.market_report_generated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.post_published": {
    type: "the-drumbeat.post_published",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.qr_code_scanned": {
    type: "the-drumbeat.qr_code_scanned",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.rate_alert_triggered": {
    type: "the-drumbeat.rate_alert_triggered",
    weight: 5,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    routing: "rate-alert-dispatch",
    lifecycle: "active"
  },
  "the-drumbeat.review_received": {
    type: "the-drumbeat.review_received",
    weight: 4,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.stall_detected": {
    type: "the-drumbeat.stall_detected",
    weight: 7,
    category: "ESCALATION",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_message_sent": {
    type: "the-drumbeat.video_message_sent",
    weight: 6,
    category: "BEHAVIORAL",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_message_watched": {
    type: "the-drumbeat.video_message_watched",
    weight: 6,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_published": {
    type: "the-drumbeat.video_published",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_recorded": {
    type: "the-drumbeat.video_recorded",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_started": {
    type: "the-drumbeat.video_started",
    weight: 3,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_view_aggregate": {
    type: "the-drumbeat.video_view_aggregate",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_viewed": {
    type: "the-drumbeat.video_viewed",
    weight: 4,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-drumbeat.video_watched": {
    type: "the-drumbeat.video_watched",
    weight: 7,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.anniversary_reached": {
    type: "the-oven.anniversary_reached",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.equity_digest_sent": {
    type: "the-oven.equity_digest_sent",
    weight: 1,
    category: "SYSTEM",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "the-oven.handoff_completed": {
    type: "the-oven.handoff_completed",
    weight: 1,
    category: "SYSTEM",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "the-oven.handoff_initiated": {
    type: "the-oven.handoff_initiated",
    weight: 1,
    category: "SYSTEM",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // constants w0 → telemetry tier (floor 1)
  "the-oven.homeowner_hub_visit": {
    type: "the-oven.homeowner_hub_visit",
    weight: 1,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.implicit_referral_detected": {
    type: "the-oven.implicit_referral_detected",
    weight: 5,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.nps_completed": {
    type: "the-oven.nps_completed",
    weight: 7,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.past_client_cold": {
    type: "the-oven.past_client_cold",
    weight: 6,
    category: "NEGATIVE",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.past_client_cooling": {
    type: "the-oven.past_client_cooling",
    weight: 4,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.past_client_reactivated": {
    type: "the-oven.past_client_reactivated",
    weight: 8,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.post_close_engagement": {
    type: "the-oven.post_close_engagement",
    weight: 5,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.referral_confirmed": {
    type: "the-oven.referral_confirmed",
    weight: 10,
    category: "FINANCIAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.referral_received": {
    type: "the-oven.referral_received",
    weight: 9,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.referral_submitted": {
    type: "the-oven.referral_submitted",
    weight: 7,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.review_completed": {
    type: "the-oven.review_completed",
    weight: 8,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.review_requested": {
    type: "the-oven.review_requested",
    weight: 2,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.revival_completed": {
    type: "the-oven.revival_completed",
    weight: 7,
    category: "ENGAGEMENT",
    priority: "HIGH",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.revival_dead": {
    type: "the-oven.revival_dead",
    weight: 1,
    category: "NEGATIVE",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.revival_started": {
    type: "the-oven.revival_started",
    weight: 3,
    category: "BEHAVIORAL",
    priority: "MEDIUM",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "the-oven.temperature_changed": {
    type: "the-oven.temperature_changed",
    weight: 5,
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ══ PHASE-B1: build-guard violation-list types ═══════════════════════════
  // Additive half of clearing the Layer-2 79-violation shadow report
  // (BUILT/LAYER-2-BUILD-GUARD-SHADOW-DONE.md). Buckets per Kelly's locked
  // decisions (2026-05-23). The seed-rule retires + guard allowlist are the
  // sibling Phase B2 (Rello-side). Companion: BUILT/PHASE-B1-REGISTER-
  // VIOLATION-TYPES-DONE.md.
  // ── Bucket 3 · Rello-internal monitoring/observability ──
  // tier:"telemetry" (explicit low-value, in-registry SOT — NOT a silent
  // DEFAULT, NOT a carve-out), goalShiftSemantics:false, SYSTEM, weight floor
  // 1. No constants.ts row for any (operational signals never classified for
  // nurture). Bare ops names canonicalize to `rello.<verb>`; already-namespaced
  // forms keep their namespace folded canonical (Kelly).
  "rello.cost_drift": {
    type: "rello.cost_drift",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // Durable-jobs DLQ-threshold breach (Pillar-4 observability alert). Fired by
  // the dlq-threshold-alert cron when a durable-jobs queue's DEAD_LETTER+FAILED
  // depth crosses its operator threshold — surfaces a silently-accumulating DLQ
  // as a loud AppSignal on the same substrate as rello.cost_drift.
  "rello.dlq_threshold_breached": {
    type: "rello.dlq_threshold_breached",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.mrr_discrepancy": {
    type: "rello.mrr_discrepancy",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.nurture_missing_campaign": {
    type: "rello.nurture_missing_campaign",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.nurture_preempt_rate_anomaly": {
    type: "rello.nurture_preempt_rate_anomaly",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.vault_failure_rate_high": {
    type: "rello.vault_failure_rate_high",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.trigger_dev_poll_circuit_broken": {
    type: "rello.trigger_dev_poll_circuit_broken",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // C-26 (2026-09-16): a Lead audited as created no longer exists and no
  // lead_deleted / lead_merged / merge-metadata row explains it — the writer
  // was not our code (an out-of-repo script), so no write-time guard can see
  // it; the daily report reconciles AuditLog against public."Lead" and emits
  // ONE of these per untraced lead (leadless → AuditLog; the row itself lives
  // in LeadUntracedDisappearance and is closed, not deleted, when a trace
  // appears). Measured at arm: 1,105 in 90 days, 801 of them ClearPath's.
  "rello.lead_untraced_disappearance": {
    type: "rello.lead_untraced_disappearance",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.billing_upgrade_converted": {
    type: "rello.billing_upgrade_converted",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // PHASE-B1B reclassification: B1's premise (these are platform ops monitors
  // DISTINCT from a Layer-3 lead-engagement `call_completed`) was WRONG. The
  // only emit sites are lead-engagement signals — `calls.ts:505`
  // ("…for cross-app consumption (Milo, Newsletter Studio)") and
  // `retry-engine.ts:239`, both `source:"voice"` with a `leadId`. Rello's
  // local classifier corroborates: `constants.ts:39` `call_completed:7` +
  // `constants.ts:387` `call_completed:"ENGAGEMENT"`. So these are weight-7
  // ENGAGEMENT, NOT telemetry — leaving them at the SYSTEM/w1 floor demotes a
  // real engagement signal (breaks call-completion nurture weighting +
  // scoring + the Milo/NS cross-app consumption). `call_*` is not in the
  // NON_GOAL_SHIFT set (`compliance.` only) → goalShiftSemantics:true.
  // `call_exhausted` has no constants row; classed ENGAGEMENT/w7 per the
  // DISCOVERED recommended fix (it is the lead-domain inverse of
  // `call_completed`, same urgency band). The bare→`rello.call_*` emit-flip +
  // constants re-key is the held B2 follow-on (now unblocked).
  // Resolves DISCOVERED-B1-RELLO-CALL-SIGNALS-MISCLASSIFIED-TELEMETRY-VS-
  // ENGAGEMENT-260524.
  "rello.call_completed": {
    type: "rello.call_completed",
    weight: 7,
    // constants.ts:39
    category: "ENGAGEMENT",
    // constants.ts:387
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "rello.call_exhausted": {
    type: "rello.call_exhausted",
    weight: 7,
    // no constants row; ENGAGEMENT/w7 per DISCOVERED (lead-domain inverse of call_completed)
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "rello.pe_enrichment": {
    type: "rello.pe_enrichment",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.agent_call_outcome": {
    type: "rello.agent_call_outcome",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "rello.hh_intake_retry_requested": {
    type: "rello.hh_intake_retry_requested",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // ── PHASE-B1B corrections (v0.7.1) ──
  // Real inbound-email LEAD-ENGAGEMENT signal, emitted BARE-DOTTED
  // `email.received` (`Rello src/trigger/jobs/email-sync.ts:626,893`,
  // category:"ENGAGEMENT" weight:1.0). `email.` is not a slug, so this is a
  // global first-class key (`email.` added to GLOBAL_PREFIXES). The receiver
  // does NOT namespace-prefix already-dotted forms → the live emit resolves
  // with NO emit-flip owed. weight/category mirror the emit-site caller-hints
  // (no Rello constants.ts row). goalShiftSemantics:true — an inbound email is
  // genuine lead engagement; `email.` is not in the NON_GOAL_SHIFT set.
  "email.received": {
    type: "email.received",
    weight: 1,
    // email-sync.ts:626/893 caller-hint
    category: "ENGAGEMENT",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // S7-S (v0.41.0 PROPOSED): the tracking engine's one-per-identified-visit
  // summary (PLATFORM-TRACKING-SYSTEM plan §6; payload schema
  // `trackingVisitSummaryDataSchema`). A visit is lead ENGAGEMENT, never a
  // buying-intent or story event, so it is classified like the other
  // telemetry-grade engagement families (the `<app>.upsell.` families: weight
  // 2, ENGAGEMENT, LOW, no goal shift) and not at the unregistered DEFAULT
  // (weight 3 BEHAVIORAL, which reaches buying_surge's category allow-list).
  // The plan names no weight or category: the KA may change them before the tag.
  // `tracking.` is a global namespace (GLOBAL_PREFIXES): not a slug.
  "tracking.visit_summary": {
    type: "tracking.visit_summary",
    weight: 2,
    category: "ENGAGEMENT",
    priority: "LOW",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // S8-A (v0.42.0 PROPOSED): the engine's four hot moments (plan §7; payload
  // schemas `trackingHotSignalSchemas`). Unlike `tracking.visit_summary` these
  // are ROUTED: Rello's router hands each to Growth's handler, which is a
  // type-keyed guard on the PER-LEAD path, so the category must not be SYSTEM
  // (`classifyKey` in Rello's check-signal-handlers sends a SYSTEM key down the
  // leadless-audit path, and the lead path never sees it). They are marketing-
  // site / trial telemetry about a house-tenant prospect, not buying intent, so
  // ENGAGEMENT: `isNarrativeMaterial` is false for it (no Context Cache rebuild),
  // it is outside buying_surge's READINESS/BEHAVIORAL allow-list, and goal shift
  // is off. MEDIUM, not HIGH: `shouldAblyBroadcast` pushes only CRITICAL/HIGH to
  // an agent's dashboard, and Growth, not the CRM agent, acts on these. Weights
  // follow the engine's own `tracking.weights` order (demo/book click 5, pricing 4,
  // repeat visits 3, trial inactive 2). The plan names no weight or category: the
  // KA may change them before the tag.
  "tracking.hot.pricing_visit": {
    type: "tracking.hot.pricing_visit",
    weight: 4,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "tracking.hot.demo_click": {
    type: "tracking.hot.demo_click",
    weight: 5,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "tracking.hot.repeat_visits": {
    type: "tracking.hot.repeat_visits",
    weight: 3,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "tracking.hot.trial_inactive": {
    type: "tracking.hot.trial_inactive",
    weight: 2,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // v0.46.0 (Platform KA 3064): the engine's one-per-click Growth email visit
  // (payload schema `trackingLinkVisitDataSchema`): a person clicked a Growth
  // email's button and a page view followed within 10 minutes. ROUTED like the
  // hot moments: Rello's router hands it to Growth's handler, which stamps the
  // send (GrowthEntrySend.humanClickAt) on the PER-LEAD path, so it must not be
  // SYSTEM (a SYSTEM key goes down Rello's leadless-audit path). An email
  // click-through is engagement, not buying intent: ENGAGEMENT keeps it out of
  // buying_surge's READINESS/BEHAVIORAL allow-list and out of the narrative
  // cache (`isNarrativeMaterial` false), and goal shift is off. MEDIUM, not
  // HIGH: `shouldAblyBroadcast` pushes only CRITICAL/HIGH, and Growth, not the
  // CRM agent, acts on it. Weight 3, beside repeat visits (3) and below a
  // pricing visit (4) and a demo/book click (5), the engine's own order. The
  // KA may change weight or priority before the tag.
  "tracking.link_visit": {
    type: "tracking.link_visit",
    weight: 3,
    category: "ENGAGEMENT",
    priority: "MEDIUM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // Real Rello-internal BEHAVIORAL signal, emitted BARE/dotless
  // `ticket_created` (`journeyStepStalled.ts:439` + `support/
  // inbound-email.ts:185`, category:"BEHAVIORAL" weight:5). Dotless →
  // normalizeSignalType returns null (no slug to fold), so the bare key can
  // never resolve. Registered as the canonical `rello.ticket_created`; the
  // bare→`rello.ticket_created` emit-flip is a B2-style follow-on (OWED — both
  // emit sites + any consumers flip in lockstep, like the 7 ops flips in B2).
  "rello.ticket_created": {
    type: "rello.ticket_created",
    weight: 5,
    // journeyStepStalled.ts:439 / inbound-email.ts:185 caller-hint
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "daily_plan.item_injected": {
    type: "daily_plan.item_injected",
    // `daily_plan.` global namespace (GLOBAL_PREFIXES) — Kelly: already-
    // namespaced ops forms keep their namespace folded canonical.
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "milo-engine.composition_pipeline_failed": {
    type: "milo-engine.composition_pipeline_failed",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  "consent.revoked": {
    type: "consent.revoked",
    // `consent.` global namespace (already in GLOBAL_PREFIXES). Distinct from
    // the BEHAVIORAL `consent.email_revoked`/`consent.sms_revoked` lifecycle
    // events — this generic compliance-monitor form is bucket-3 telemetry per
    // Kelly (emitted src/lib/conversations/compliance.ts:249).
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    tier: "telemetry",
    lifecycle: "active"
  },
  // ── Bucket 2 · genuinely-missing canonical types (register as active) ──
  // No constants.ts row → seeded at the effective DEFAULT (DEFAULT_WEIGHT=3 /
  // DEFAULT_CATEGORY="BEHAVIORAL", constants.ts:836–837), flagged for Wave-C
  // reclassification (same convention as the v0.6.0 keyspace seed).
  // goalShiftSemantics:true (real lead signals; non-SYSTEM).
  "home-stretch.lead_inactive": {
    type: "home-stretch.lead_inactive",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "open-house-hub.checkin_created": {
    type: "open-house-hub.checkin_created",
    weight: 8,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // weight set to 8 to match OHH SIGNAL_CONFIG + Rello constants.ts (PR #217)
  "open-house-hub.attendee_signed_in": {
    type: "open-house-hub.attendee_signed_in",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.attendee_assessment_completed": {
    type: "open-house-hub.attendee_assessment_completed",
    weight: 7,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.lead_interested": {
    type: "open-house-hub.lead_interested",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.event_completed": {
    type: "open-house-hub.event_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "open-house-hub.checkin": {
    type: "open-house-hub.checkin",
    // underscore-slug emit `open_house_hub.checkin` folds here via normalizeSlug
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "open-house-hub.enrichment_completed": {
    type: "open-house-hub.enrichment_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "open-house-hub.follow_up_created": {
    type: "open-house-hub.follow_up_created",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  // ── OHH-SHOWINGS-AND-TOURS (v0.16.0) — showing/tour lifecycle family ──
  // Explicit curated weights from the workstream dispatch (NOT bucket-2
  // DEFAULT seeds). All BEHAVIORAL: the family is high-intent lead behavior
  // (mirrors the OHH attendee tuple above + rello.meeting_canceled/no_show,
  // both BEHAVIORAL); NEGATIVE stays reserved for relationship-damage signals
  // (complaints/unsubscribes). goalShiftSemantics:true across the family
  // (real lead signals, non-SYSTEM — same convention as every OHH neighbor);
  // showing_feedback explicitly goal-shifting per dispatch (feedback
  // redirects nurture). No `priority` — weight-band derivation applies,
  // mirroring attendee_signed_in/lead_interested.
  "open-house-hub.showing_requested": {
    type: "open-house-hub.showing_requested",
    weight: 8,
    // high-intent behavioral per dispatch
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.showing_confirmed": {
    type: "open-house-hub.showing_confirmed",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.showing_canceled": {
    type: "open-house-hub.showing_canceled",
    weight: 4,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.showing_completed": {
    type: "open-house-hub.showing_completed",
    weight: 7,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.showing_no_show": {
    type: "open-house-hub.showing_no_show",
    weight: 5,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.showing_feedback": {
    type: "open-house-hub.showing_feedback",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    // feedback redirects nurture (dispatch)
    lifecycle: "active"
  },
  // ── OHH-SHOWINGS-AND-TOURS P4 (v0.18.0) — multi-stop tour lifecycle ──
  // Siblings of the showing_* family above; same conventions (explicit
  // curated weights per CONTRACT-TOUR-COMPANION-PAYLOAD-260611 §Signals,
  // BEHAVIORAL, goalShift:true, no `priority` — weight-band derivation).
  "open-house-hub.tour_created": {
    type: "open-house-hub.tour_created",
    weight: 6,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "open-house-hub.tour_completed": {
    type: "open-house-hub.tour_completed",
    weight: 7,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  "newsletter-studio.email_forwarded": {
    type: "newsletter-studio.email_forwarded",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "harvest-home.gateway_injection_failed": {
    type: "harvest-home.gateway_injection_failed",
    // underscore-slug emit `harvest_home.gateway_injection_failed` folds here
    weight: 3,
    // OPERATIONAL, NOT LEAD-INTENT (2026-08-06). This describes RELLO's
    // plumbing, not anything the lead did. It was BEHAVIORAL, which is a
    // lead-intent category, so it entered Rello's `readinessTrend` (the mean
    // signal weight of the recent week vs the prior week, carrying 0.18 — the
    // second-heaviest of eight conversion features) and, at weight >= 7, the
    // `buying_surge` rule. An infrastructure failure therefore raised a lead's
    // conversion score for something the lead never did, and did so precisely
    // on the leads Rello had just failed to surface.
    // See DISCOVERED-RELLO-INFRASTRUCTURE-FAILURES-INFLATE-LEAD-CONVERSION-SCORES-260805.
    category: "SYSTEM",
    // was BEHAVIORAL
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "harvest-home.leads_imported": {
    type: "harvest-home.leads_imported",
    // concat-slug emit `harvesthome.leads_imported` folds here
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  // ── Bucket 4 · production global-namespace forms (first-class) ──
  // NOT the admin/lab/.../simulate test-harness forms (email.*/sms.replied —
  // Phase-B2 allowlisted). `agent.`/`rate.`/`data.` added to GLOBAL_PREFIXES.
  // No constants row → DEFAULT, flagged Wave-C. goalShiftSemantics:true.
  "agent.action_completed": {
    type: "agent.action_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "agent.action_skipped": {
    type: "agent.action_skipped",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "rate.alert_triggered": {
    type: "rate.alert_triggered",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  // RATE-ENGINE — the canonical tenant-agnostic market-move broadcast
  // (Rate Engine sole emitter; AOM "Generic market-move rate.changed
  // broadcast" row, 2026-06-04). Global `rate.` prefix sibling to
  // `rate.alert_triggered`; internal-signal axis of the dual registration,
  // and the SAME literal as the outbound webhook event `rate.changed` in
  // @rello-platform/webhook-events. Tenant-agnostic infrastructure event
  // (no lead/tenant scope) → SYSTEM/goalShift:false; never feeds nurture
  // goal-shift. Emitted on SIGNIFICANT/CRITICAL detection from
  // src/trigger/jobs/rate-data.ts.
  "rate.changed": {
    type: "rate.changed",
    weight: 1,
    category: "SYSTEM",
    priority: "HIGH",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  "signal.credits.purchased": {
    type: "signal.credits.purchased",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  "data.stale": {
    type: "data.stale",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // DEFAULT (no constants row) — Wave-C reclass
  // ────────────────────────────────────────────────────────────────────
  // RELLO-LEAD-PHONE-DISCONNECTED (v0.15.0; CROSS-REPO-WALK-DECISIONS-260609
  // Q2). Rello emits on Twilio MessageStatus=failed + ErrorCode ∈ {30003,
  // 30005, 30006} via the SMS delivery-status webhook (MessageSid =
  // idempotency key; outbox-backed per SIGNAL-AND-WEBHOOK-PATTERNS §6).
  // Consumed by HH's ReplacementClaim receiver (checkPhoneDisconnected,
  // auto-flag-watcher.ts:182-212). Registered BEFORE the Rello emit PR — the
  // armed check:signal-types pre-push gate blocks unregistered emits.
  // Metadata mirrors the closest negative-lead-contactability sibling,
  // `newsletter-studio.email_complained` (NEGATIVE / HIGH / goalShift:false /
  // active): a disconnected phone is a hard, permanent channel-dead event the
  // agent must know about immediately (it triggers lead replacement), but it
  // is contactability data, not a lead-goal shift. Weight 7 (vs complained's
  // 9): channel loss, not active relationship damage by the lead.
  // lifecycle:"active" (not forensic) — the emitter ships as the immediate
  // next step of the same locked Q2 sequence, mirroring the v0.13.0
  // home-ready.intent_target_crossed registration pattern.
  // ────────────────────────────────────────────────────────────────────
  "rello.lead_phone_disconnected": {
    type: "rello.lead_phone_disconnected",
    weight: 7,
    category: "NEGATIVE",
    priority: "HIGH",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // ────────────────────────────────────────────────────────────────────
  // HH-LEGACY-CANONICAL-ALIASES (v0.15.0; CROSS-REPO-WALK-DECISIONS-260609
  // Q6 step 1). Canonical `harvest-home.<snake_verb>` (single-dot, registry
  // doc §2) targets for HH's 24 LIVE legacy `signal.*` emit types (grep of
  // Harvest-Home origin/main @ a40e4db). Metadata CARRIED OVER from the
  // legacy `signal.*` EXACT_REGISTRY rows above — all 23 carried rows are at
  // the effective DEFAULT (weight 3 / BEHAVIORAL / goalShiftSemantics:true /
  // active, no priority), still flagged for Wave-C reclassification. The one
  // type with NO legacy row (`signal.hh.idg_retry_synced` — live direct
  // /signals/batch POST, never registered) is derived sensibly below. The
  // legacy rows are KEPT as a read-bridge (historical SignalLog
  // classification; Phase-3 retirement per registry doc §9);
  // `normalizeSignalType` folds legacy → canonical via
  // LEGACY_SIGNALTYPE_EXACT_ALIASES (normalize.ts).
  // ────────────────────────────────────────────────────────────────────
  "harvest-home.byol_leads_imported": {
    type: "harvest-home.byol_leads_imported",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.leads_imported (DEFAULT) — Wave-C reclass
  "harvest-home.byol_leads_reactivated": {
    type: "harvest-home.byol_leads_reactivated",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.leads_reactivated (DEFAULT) — Wave-C reclass
  "harvest-home.byol_monitoring_started": {
    type: "harvest-home.byol_monitoring_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.monitoring_started (DEFAULT) — Wave-C reclass
  "harvest-home.byol_parked_lead_signal_detected": {
    type: "harvest-home.byol_parked_lead_signal_detected",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.parked_lead_signal_detected (DEFAULT) — Wave-C reclass
  "harvest-home.byol_parked_leads_resurfaced": {
    type: "harvest-home.byol_parked_leads_resurfaced",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.parked_leads_resurfaced (DEFAULT) — Wave-C reclass
  "harvest-home.byol_push_calls_completed": {
    type: "harvest-home.byol_push_calls_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.push_calls_completed (DEFAULT) — Wave-C reclass
  "harvest-home.byol_scoring_completed": {
    type: "harvest-home.byol_scoring_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.scoring_completed (DEFAULT) — Wave-C reclass
  "harvest-home.byol_upload_completed": {
    type: "harvest-home.byol_upload_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.byol.upload_completed (DEFAULT) — Wave-C reclass
  "harvest-home.credits_purchased": {
    type: "harvest-home.credits_purchased",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.credits.purchased (DEFAULT) — Wave-C reclass
  "harvest-home.discovery_search": {
    type: "harvest-home.discovery_search",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.discovery.search (DEFAULT) — Wave-C reclass
  "harvest-home.discovery_unlock": {
    type: "harvest-home.discovery_unlock",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.discovery.unlock (DEFAULT) — Wave-C reclass
  // `signal.hh.idg_retry_synced` had NO legacy registry row (live direct
  // /signals/batch POST, HH src/trigger/rello-sync-retry.ts:451 — emitted
  // when an IDG-origin HOT lead's delayed Rello sync finally lands, so Rello
  // knows the hot lead was delayed but is now synced). Derived: DEFAULT
  // weight 3 / BEHAVIORAL / goalShiftSemantics:true (sibling HH convention) +
  // priority HIGH from the emit-site caller-hint (`priority: "high"`).
  // Canonical verb drops the redundant `hh` slug segment (the spoke itself,
  // not a domain).
  "harvest-home.idg_retry_synced": {
    type: "harvest-home.idg_retry_synced",
    weight: 3,
    category: "BEHAVIORAL",
    priority: "HIGH",
    // rello-sync-retry.ts:452 caller-hint
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // derived (no legacy row) — Wave-C reclass
  "harvest-home.intake_lead_created": {
    type: "harvest-home.intake_lead_created",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.intake.lead_created (DEFAULT) — Wave-C reclass
  "harvest-home.intake_lead_enriched": {
    type: "harvest-home.intake_lead_enriched",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.intake.lead_enriched (DEFAULT) — Wave-C reclass
  "harvest-home.intake_lead_merged": {
    type: "harvest-home.intake_lead_merged",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.intake.lead_merged (DEFAULT) — Wave-C reclass
  "harvest-home.intake_lead_rescored": {
    type: "harvest-home.intake_lead_rescored",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.intake.lead_rescored (DEFAULT) — Wave-C reclass
  "harvest-home.lead_contacted": {
    type: "harvest-home.lead_contacted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.lead.contacted (DEFAULT) — Wave-C reclass
  "harvest-home.lead_converted": {
    type: "harvest-home.lead_converted",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.lead.converted (DEFAULT) — Wave-C reclass
  "harvest-home.lead_delivered": {
    type: "harvest-home.lead_delivered",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.lead.delivered (DEFAULT) — Wave-C reclass
  "harvest-home.lead_purchased": {
    type: "harvest-home.lead_purchased",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.lead.purchased (DEFAULT) — Wave-C reclass
  "harvest-home.lead_scored": {
    type: "harvest-home.lead_scored",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.lead.scored (DEFAULT) — Wave-C reclass
  "harvest-home.pipeline_call_outcome": {
    type: "harvest-home.pipeline_call_outcome",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.pipeline.call_outcome (DEFAULT) — Wave-C reclass
  "harvest-home.pipeline_session_completed": {
    type: "harvest-home.pipeline_session_completed",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.pipeline.session_completed (DEFAULT) — Wave-C reclass
  "harvest-home.pipeline_session_started": {
    type: "harvest-home.pipeline_session_started",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // carried from signal.pipeline.session_started (DEFAULT) — Wave-C reclass
  // ────────────────────────────────────────────────────────────────────
  // HOMEOWNER-LIFECYCLE-REHOME P1 (v0.19.0; spec DL1). Rello emits at the
  // funded/recorded BUY-SIDE ClosingMilestone advance (Rello
  // closing/milestones.ts:464 / closing/index.ts:298), carrying the NEW
  // property identity {relloLeadId, tenantId, newPropertyAddress,
  // newPropertyZip, purchasePrice, loanAmount, closeDate} — see
  // relloHomePurchasedDataSchema (schemas/rello.ts, same minor per BPB 9.1).
  // NAMING: the spec drafted "closing.home_purchased", but the registry owns
  // canonical form. `closing` is a Rello-internal domain concept, NOT a
  // @rello-platform/slugs slug (it could never slug-fold), and per §2.1 a
  // bare domain prefix is never first-class — Rello-internal concepts
  // register under `rello.*` (the rello.meeting_* / rello.anniversary
  // precedent). Emitters MUST use the literal "rello.home_purchased"; no
  // `closing.` alias is registered (there is no live legacy emitter — the
  // Rello P1 emit lane lands AFTER this minor and emits canonical from
  // birth).
  // Weight 9 / goalShiftSemantics:true — a purchase close is the strongest
  // lifecycle pivot (buyer journey ends, homeowner journey begins; Oven
  // profile repoint + OHH listing close + HH state advance all key off it).
  // BEHAVIORAL per the family neighbors (rello.meeting_* /
  // rello.handoff_transition — real lead lifecycle events, non-SYSTEM;
  // FINANCIAL stays reserved for finance-readiness signals). No `priority`
  // — weight-band derivation (mirrors every rello.meeting_* sibling).
  // lifecycle:"active" — the Rello emitter ships as the immediate next step
  // of the same locked spec sequence (the v0.15.0
  // rello.lead_phone_disconnected registration pattern).
  // ────────────────────────────────────────────────────────────────────
  "rello.home_purchased": {
    type: "rello.home_purchased",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ────────────────────────────────────────────────────────────────────
  // HOMEOWNER-LIFECYCLE-REHOME W1/U1 (v0.27.0; WALK-DECISIONS-260629 §2).
  // The symmetric SELL-SIDE sibling of rello.home_purchased. Emitted at the
  // funded/recorded sell-side ClosingMilestone advance (Rello U2,
  // src/lib/closing/) AND on the OHH manual SellerListing→SOLD PATCH
  // completeness path (U4) — one canonical type, two emit lanes. Carries the
  // SOLD property identity {relloLeadId, tenantId, soldAddress, soldZip,
  // salePrice, closeDate} — see relloHomeSoldDataSchema (schemas/rello.ts,
  // same minor per BPB 9.1). Downstream consumer (Oven U3): set
  // lifecycleStatus=BETWEEN_HOMES, archive the value/equity snapshot, suppress
  // live value; idempotent on (closeDate + normalized soldAddress) via
  // lastSoldKey (mirrors home_purchased → lastRehomeKey).
  // Metadata mirrors rello.home_purchased EXACTLY — weight 9 /
  // goalShiftSemantics:true (a sell-side close is the symmetric lifecycle
  // pivot: the homeowner journey ends, the between-homes/next-buy journey
  // begins; Oven lifecycle flip + value archive key off it). BEHAVIORAL per
  // the rello.* family neighbors (rello.meeting_* / rello.home_purchased —
  // real lead-lifecycle events, non-SYSTEM; FINANCIAL stays reserved for
  // finance-readiness signals). No `priority` — weight-band derivation
  // (mirrors home_purchased + every rello.meeting_* sibling).
  // lifecycle:"active" — the Rello + OHH emit lanes ship as the immediate
  // next units of the same locked spec sequence (the home_purchased pattern).
  // No `closing.`/`seller.` alias is registered — emitters MUST use the
  // canonical literal "rello.home_sold" (no live legacy emitter exists; the
  // emit lanes land AFTER this minor and emit canonical from birth).
  // ────────────────────────────────────────────────────────────────────
  "rello.home_sold": {
    type: "rello.home_sold",
    weight: 9,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // ────────────────────────────────────────────────────────────────────
  // OHH-SHOWINGS-AND-TOURS P5 (v0.19.0) — co-op agent invited to a showing.
  // Sibling of the showing_* lifecycle family above (same conventions:
  // BEHAVIORAL, goalShift:true, lifecycle:"active", explicit curated
  // weight, no `priority` — weight-band derivation). Weight 4 (coordination
  // step, same band as showing_canceled — not a lead-intent spike).
  // Payload is the Rule-D mutation trail ONLY (Pattern-C: OHH has no local
  // AuditLog table — audit routes to Rello via signal): ids + capability
  // booleans (hasEmail/hasPhone), NEVER the co-op agent's contact values
  // (PII floor) — see ohhCoopInviteSentDataSchema (schemas/open-house-hub.ts).
  // ────────────────────────────────────────────────────────────────────
  "open-house-hub.coop_invite_sent": {
    type: "open-house-hub.coop_invite_sent",
    weight: 4,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  }
};
var AUDIT_FAMILIES = APP_SLUGS.map((slug) => ({
  prefix: `${slug}.audit.`,
  weight: 1,
  category: "SYSTEM",
  goalShiftSemantics: false,
  lifecycle: "active"
}));
var UPSELL_SOURCE_APPS = [
  "harvest-home",
  "home-ready",
  "home-stretch",
  "newsletter-studio",
  "open-house-hub",
  "market-intel",
  "pathfinder-pro",
  "the-drumbeat",
  "rello"
];
var UPSELL_FAMILIES = UPSELL_SOURCE_APPS.map((slug) => ({
  prefix: `${slug}.upsell.`,
  weight: 2,
  category: "ENGAGEMENT",
  priority: "LOW",
  goalShiftSemantics: false,
  lifecycle: "active"
}));
var FAMILY_REGISTRY = [
  // Home Scout dynamic CTA variants (45+). Canonical prefix is
  // `home-scout.cta_clicked.` — `normalizeSlug` folds the legacy `scout`
  // prefix (`classifier.ts:36` `scout.cta_clicked.`) to `home-scout`.
  // weight 4 BEHAVIORAL baseline per classifier.ts:36 (high-intent variants
  // like book-a-call are individually registered in Wave C).
  {
    prefix: "home-scout.cta_clicked.",
    weight: 4,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // Upsell telemetry: one `<app>.upsell.` family per standalone app
  // (UPSELL_SOURCE_APPS above). `the-drumbeat.upsell.` keeps its v0.39.0 shape.
  ...UPSELL_FAMILIES,
  // Home-Scout tool-engagement global namespace: `signal.tool.<slug>.<action>`
  // (Q-NEW-3 canonical; ~22 per-tool variants, SURFACE-MAP §1.3). Lead-tool
  // engagement → goal-shift; DEFAULT-tier weight pending Wave-C per-tool review.
  {
    prefix: "signal.tool.",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // Content-Engine audit family: `content-engine.audit.<entity>.<action>`
  // (SURFACE-MAP §1.9). content-engine is an ENGINE slug, NOT in APP_SLUGS, so
  // AUDIT_FAMILIES (APP_SLUGS-derived) does not cover it — registered explicitly.
  {
    prefix: "content-engine.audit.",
    weight: 1,
    category: "SYSTEM",
    goalShiftSemantics: false,
    lifecycle: "active"
  },
  // The-Drumbeat MLO/engine-domain events: `the-drumbeat.mlo.<verb>` (SPEC
  // decision 24 / DISCOVERED-DRUMBEAT-MLO-PREFIX-SIGNALS-UNREGISTERED-260522).
  // The `mlo.` bare emit folds here via DEPRECATED_SIGNALTYPE_PREFIX_ALIASES
  // (`mlo.` → `the-drumbeat.mlo.`); 4 verbs (rate_lock_celebrated,
  // rate_sheet_published, refi_candidates_found, refi_outreach_completed).
  {
    prefix: "the-drumbeat.mlo.",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // PHASE-B1 bucket 5 · score-threshold family: `score.crossed_<threshold>`
  // (`Rello src/trigger/jobs/conversion-score.ts:165` emits
  // `score.crossed_${threshold}`). The seeded exacts `score.crossed_60` /
  // `score.crossed_80` resolve via EXACT_REGISTRY; this family covers the
  // dynamic builder + any future threshold (e.g. `score.crossed_90`) so the
  // build-guard's template-literal check passes on the `score.crossed_` static
  // prefix. Underscore-terminated (the threshold is appended in-segment, not a
  // new dotted segment) — see SignalTypeFamily.prefix. Metadata mirrors the
  // seeded score.crossed_60/_80 exacts (weight 3 / BEHAVIORAL / goal-shift).
  {
    prefix: "score.crossed_",
    weight: 3,
    category: "BEHAVIORAL",
    goalShiftSemantics: true,
    lifecycle: "active"
  },
  // Cross-app audit families (`<slug>.audit.<entity>.<action>`).
  ...AUDIT_FAMILIES
];
function lookupExact(type) {
  return EXACT_REGISTRY[type];
}
function lookupFamily(type) {
  return FAMILY_REGISTRY.find((family) => type.startsWith(family.prefix));
}

// src/registry/normalize.ts
import { normalizeSlug } from "@rello-platform/slugs";
var GLOBAL_PREFIXES = [
  "signal.",
  "score.",
  "system.",
  "consent.",
  "checkpoint.",
  // PHASE-B1: spoke-less namespaces for the registered build-guard violation
  // types. `agent.`/`rate.`/`data.` carry bucket-4 global first-class keys
  // (`agent.action_completed`, `rate.alert_triggered`, `data.stale`);
  // `daily_plan.` carries the bucket-3 `daily_plan.item_injected` monitoring
  // signal (Kelly: already-namespaced ops forms keep their namespace folded
  // canonical). None of these segments is a `@rello-platform/slugs` slug, so —
  // like `signal.`/`score.`/`consent.` — they cannot be slug-folded and must
  // match directly here.
  "agent.",
  "rate.",
  "data.",
  "daily_plan.",
  // PHASE-B1B: `email.received` is a real inbound-email engagement signal
  // emitted bare-dotted (`Rello email-sync.ts:626,893`). `email` is not a
  // `@rello-platform/slugs` slug (normalizeSlug returns null), so — like
  // `agent.`/`rate.`/`data.` — it cannot be slug-folded and must match here as
  // a global first-class namespace. The receiver leaves already-dotted forms
  // un-prefixed, so the live emit resolves directly (no emit-flip owed).
  "email.",
  // S7-S (v0.41.0): the tracking engine's `tracking.visit_summary`. `tracking`
  // is not a `@rello-platform/slugs` slug (v0.7.0 lists no tracking engine or
  // app), so `normalizeSlug("tracking")` is null and the slug fold would drop
  // the key; like `email.` it matches here as a global first-class namespace.
  // The receiver stores an already-dotted type as sent, so no emit-flip is owed.
  "tracking."
];
var DEPRECATED_SIGNALTYPE_PREFIX_ALIASES = {
  "pfp.": { to: "pathfinder-pro.", deprecated: true },
  "mlo.": { to: "the-drumbeat.mlo.", deprecated: true }
  // `compliance.` (bare PFP domain prefix → `pathfinder-pro.compliance.`)
  // retired v0.37.0 with the two keys it folded to (ruling 270). PFP no
  // longer emits `compliance.config_changed`; a bare `compliance.*` type now
  // resolves to null like any other unregistered form.
  // `drumbeat.` is handled by normalizeSlug (drumbeat→the-drumbeat); no entry.
};
var LEGACY_SIGNALTYPE_EXACT_ALIASES = {
  "signal.byol.leads_imported": "harvest-home.byol_leads_imported",
  "signal.byol.leads_reactivated": "harvest-home.byol_leads_reactivated",
  "signal.byol.monitoring_started": "harvest-home.byol_monitoring_started",
  "signal.byol.parked_lead_signal_detected": "harvest-home.byol_parked_lead_signal_detected",
  "signal.byol.parked_leads_resurfaced": "harvest-home.byol_parked_leads_resurfaced",
  "signal.byol.push_calls_completed": "harvest-home.byol_push_calls_completed",
  "signal.byol.scoring_completed": "harvest-home.byol_scoring_completed",
  "signal.byol.upload_completed": "harvest-home.byol_upload_completed",
  "signal.credits.purchased": "harvest-home.credits_purchased",
  "signal.discovery.search": "harvest-home.discovery_search",
  "signal.discovery.unlock": "harvest-home.discovery_unlock",
  "signal.hh.idg_retry_synced": "harvest-home.idg_retry_synced",
  "signal.intake.lead_created": "harvest-home.intake_lead_created",
  "signal.intake.lead_enriched": "harvest-home.intake_lead_enriched",
  "signal.intake.lead_merged": "harvest-home.intake_lead_merged",
  "signal.intake.lead_rescored": "harvest-home.intake_lead_rescored",
  "signal.lead.contacted": "harvest-home.lead_contacted",
  "signal.lead.converted": "harvest-home.lead_converted",
  "signal.lead.delivered": "harvest-home.lead_delivered",
  "signal.lead.purchased": "harvest-home.lead_purchased",
  "signal.lead.scored": "harvest-home.lead_scored",
  "signal.pipeline.call_outcome": "harvest-home.pipeline_call_outcome",
  "signal.pipeline.session_completed": "harvest-home.pipeline_session_completed",
  "signal.pipeline.session_started": "harvest-home.pipeline_session_started"
};
function warnUnrecognized(raw) {
  console.warn(
    `[@rello-platform/signals] Unrecognized signalType "${raw}" \u2014 not in the canonical registry (returning null).`
  );
  return null;
}
function resolve(canonical) {
  if (lookupExact(canonical)) return canonical;
  if (lookupFamily(canonical)) return canonical;
  return null;
}
function normalizeSignalType(raw) {
  if (raw === null || raw === void 0) return null;
  const trimmed = String(raw).trim();
  if (trimmed.length === 0) return null;
  let working = trimmed;
  const lowered = trimmed.toLowerCase();
  for (const [legacyPrefix, mapping] of Object.entries(
    DEPRECATED_SIGNALTYPE_PREFIX_ALIASES
  )) {
    if (lowered.startsWith(legacyPrefix)) {
      working = mapping.to + working.slice(legacyPrefix.length);
      break;
    }
  }
  const workingLower = working.toLowerCase();
  const exactAlias = LEGACY_SIGNALTYPE_EXACT_ALIASES[workingLower];
  if (exactAlias !== void 0) {
    return resolve(exactAlias) ?? warnUnrecognized(raw);
  }
  if (GLOBAL_PREFIXES.some((prefix) => workingLower.startsWith(prefix))) {
    return resolve(workingLower) ?? warnUnrecognized(raw);
  }
  const dotIndex = working.indexOf(".");
  if (dotIndex === -1) {
    return warnUnrecognized(raw);
  }
  const slugPart = working.slice(0, dotIndex);
  const verbPart = working.slice(dotIndex + 1);
  const canonicalSlug = normalizeSlug(slugPart);
  if (canonicalSlug === null) {
    return null;
  }
  const canonicalVerb = verbPart.replace(/-/g, "_");
  const recomposed = `${canonicalSlug}.${canonicalVerb}`;
  return resolve(recomposed) ?? warnUnrecognized(raw);
}

// src/registry/helpers.ts
function isGoalShiftSignal(rawType) {
  const canonical = normalizeSignalType(rawType);
  if (canonical === null) return true;
  const exact = lookupExact(canonical);
  if (exact) return exact.goalShiftSemantics;
  const family = lookupFamily(canonical);
  if (family) return family.goalShiftSemantics;
  return true;
}
function listActiveSignalTypes() {
  return Object.keys(EXACT_REGISTRY).filter(
    (key) => EXACT_REGISTRY[key].lifecycle === "active"
  );
}
function isNarrativeMaterial(category, weight) {
  if (category === "ANXIETY") return true;
  if (category === "NEGATIVE") return true;
  if (category === "ESCALATION") return true;
  if (category === "FINANCIAL" || category === "READINESS" || category === "BEHAVIORAL") {
    return weight >= 5;
  }
  return false;
}
function shouldAblyBroadcast(priority) {
  return priority === "CRITICAL" || priority === "HIGH";
}

// src/emit.ts
import { randomUUID } from "crypto";
function mergeCustomFieldsIntoData(signal) {
  if (!signal.customFields) return signal;
  return {
    ...signal,
    data: {
      ...signal.data ?? {},
      customFields: signal.customFields
    },
    customFields: void 0
  };
}
var PRIORITY_WIRE_MAP = {
  critical: "CRITICAL",
  high: "HIGH",
  normal: "MEDIUM",
  low: "LOW"
};
function normalizeRelloBaseUrl(raw) {
  let url = raw.trim().replace(/\/+$/, "");
  if (url.toLowerCase().endsWith("/api")) {
    url = url.slice(0, -4).replace(/\/+$/, "");
  }
  return url;
}
function createSignalEmitter(config) {
  if (!config || typeof config !== "object") {
    throw new Error("[SignalEmitter] createSignalEmitter: config object is required");
  }
  if (!config.relloBaseUrl || typeof config.relloBaseUrl !== "string") {
    throw new Error(
      "[SignalEmitter] createSignalEmitter: config.relloBaseUrl is required (Rello domain root, no trailing /api)"
    );
  }
  if (!config.sourceApp || typeof config.sourceApp !== "string") {
    throw new Error(
      "[SignalEmitter] createSignalEmitter: config.sourceApp is required (canonical APP_SLUG)"
    );
  }
  if (typeof config.persistFailure !== "function") {
    throw new Error(
      "[SignalEmitter] createSignalEmitter: config.persistFailure callback is required (spoke-owned outbox write)"
    );
  }
  const baseUrl = normalizeRelloBaseUrl(config.relloBaseUrl);
  const timeoutMs = config.timeoutMs ?? 1e4;
  const sourceApp = config.sourceApp;
  async function dispatchSignals(tenantId, signals) {
    if (signals.length === 0) return { ok: true };
    if (!config.apiKey) {
      const hint = config.apiKeyEnvHint ? `${config.apiKeyEnvHint} missing` : "Rello API key missing";
      const error = `${hint} \u2014 spoke\u2192Rello ApiKey not configured for sourceApp=${sourceApp}; mint via Platform Admin \u2192 Apps \u2192 Settings and set it on the runtime env (Railway + Trigger.dev if applicable)`;
      console.error(
        `[SignalEmitter] dispatchSignals failed for tenant=${tenantId} sourceApp=${sourceApp} count=${signals.length}: ${error}`
      );
      return { ok: false, error };
    }
    const fetchImpl = config.fetchImpl ?? globalThis.fetch;
    try {
      const res = await fetchImpl(`${baseUrl}/api/signals/batch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
          "X-App-Source": sourceApp
        },
        body: JSON.stringify({
          signals: signals.map((s) => ({
            tenantId,
            // HH AUDIT-11 fix 1.9-F5: omit the field entirely (never send
            // an empty string) when no leadId — an empty string makes
            // Rello's signal router attempt a lead lookup with id="" which
            // always fails.
            ...s.leadId ? { leadId: s.leadId } : {},
            signalType: s.type,
            priority: PRIORITY_WIRE_MAP[s.priority],
            sourceApp,
            data: s.data,
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            // Include the idempotency key in every dispatch (initial and
            // retry) so Rello's SignalLog dedup fires when a key is present.
            ...s.idempotencyKey ? { idempotencyKey: s.idempotencyKey } : {}
          }))
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.ok) return { ok: true };
      return { ok: false, error: `HTTP ${res.status}` };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }
  async function emitSignals(tenantId, signals) {
    try {
      if (!Array.isArray(signals) || signals.length === 0) return true;
      if (!tenantId) {
        console.error(
          `[SignalEmitter] emitSignals called without tenantId (sourceApp=${sourceApp}, count=${signals.length}) \u2014 refusing to dispatch unscoped signals`
        );
        return false;
      }
      const merged = signals.map((s) => {
        const withKey = s.idempotencyKey ? s : { ...s, idempotencyKey: randomUUID() };
        return mergeCustomFieldsIntoData(withKey);
      });
      const result = await dispatchSignals(tenantId, merged);
      if (result.ok) return true;
      console.error(
        `[SignalEmitter] dispatch failed for tenant=${tenantId} sourceApp=${sourceApp} count=${merged.length} (${result.error}) \u2014 persisting to spoke outbox for retry`
      );
      let allPersisted = true;
      for (const signal of merged) {
        try {
          await config.persistFailure(signal, result.error, tenantId);
        } catch (persistErr) {
          allPersisted = false;
          console.error(
            `[SignalEmitter] CRITICAL: persistFailure callback threw \u2014 signal lost (tenant=${tenantId} type=${signal.type} leadId=${signal.leadId ?? "-"} idempotencyKey=${signal.idempotencyKey ?? "-"}):`,
            persistErr instanceof Error ? persistErr.message : String(persistErr)
          );
        }
      }
      void allPersisted;
      return false;
    } catch (err) {
      console.error(
        `[SignalEmitter] CRITICAL: unexpected emitSignals failure (tenant=${tenantId} sourceApp=${sourceApp} count=${signals?.length ?? 0}):`,
        err instanceof Error ? err.message : String(err)
      );
      return false;
    }
  }
  function emitSignal(type, priority, tenantId, data, leadId, customFields) {
    return emitSignals(tenantId, [
      { type, priority, data, leadId, customFields }
    ]);
  }
  return { emitSignal, emitSignals, dispatchSignals };
}

// src/schemas/open-house-hub.ts
import { z } from "zod";
var ohhAttendeeDataSchema = z.object({
  ohh_attendee_id: z.string().cuid(),
  ohh_first_name: z.string().min(1),
  ohh_last_name: z.string().min(1),
  ohh_email: z.string().email(),
  ohh_phone: z.string().nullable().optional(),
  ohh_visitor_type: z.string().nullable().optional(),
  ohh_is_pre_approved: z.boolean().nullable().optional(),
  ohh_is_hot_lead: z.boolean().nullable().optional(),
  ohh_wants_cma: z.boolean().nullable().optional(),
  ohh_needs_agent: z.boolean().nullable().optional(),
  ohh_mini_hr_completed: z.boolean().nullable().optional(),
  ohh_mini_hr_score: z.number().nullable().optional(),
  ohh_buying_timeframe: z.string().nullable().optional(),
  ohh_budget_range: z.string().nullable().optional(),
  ohh_financing_status: z.string().nullable().optional(),
  ohh_property_type_preference: z.string().nullable().optional(),
  ohh_event_id: z.string().cuid(),
  ohh_event_host_tenant_id: z.string().cuid(),
  ohh_event_date: z.string().datetime().nullable().optional()
});
var ohhAttendeeMarkedForPfpPreapprovalDataSchema = z.object({
  attendeeData: ohhAttendeeDataSchema,
  ohhEventId: z.string().cuid(),
  mloTenantId: z.string(),
  ohhEventHostTenantId: z.string().cuid(),
  ohhAttendeeId: z.string().cuid()
});
var ohhShowingStatusSchema = z.enum([
  "REQUESTED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELED",
  "NO_SHOW"
]);
var ohhShowingLifecycleBaseDataSchema = z.object({
  showingId: z.string().min(1),
  propertyAddress: z.string(),
  /** `showing.scheduledAt?.toISOString() ?? null` — ISO datetime or null. */
  scheduledAt: z.string().datetime().nullable(),
  status: ohhShowingStatusSchema,
  agentId: z.string().min(1),
  relloMeetingId: z.string().nullable(),
  action: z.string().min(1),
  actorUserId: z.string().min(1)
});
var ohhShowingRequestedDataSchema = ohhShowingLifecycleBaseDataSchema.extend({
  requestedSlots: z.array(z.string().datetime()).nullable()
});
var ohhShowingConfirmedDataSchema = ohhShowingLifecycleBaseDataSchema.extend({
  slotStart: z.string().datetime(),
  videoMeetingUrl: z.string().nullable()
});
var ohhShowingCanceledDataSchema = ohhShowingLifecycleBaseDataSchema.extend({
  reason: z.string().nullable(),
  priorStatus: ohhShowingStatusSchema
});
var ohhShowingCompletedDataSchema = ohhShowingLifecycleBaseDataSchema;
var ohhShowingNoShowDataSchema = ohhShowingLifecycleBaseDataSchema;
var ohhShowingFeedbackResponseSchema = z.enum([
  "loved",
  "interested",
  "not_for_me"
]);
var ohhFeedbackSubmitterRoleSchema = z.enum(["buyer", "coop_agent"]);
var ohhShowingFeedbackDataSchema = z.object({
  leadId: z.string().nullable(),
  eventId: z.string().nullable().optional(),
  showingId: z.string().nullable().optional(),
  propertyAddress: z.string(),
  response: ohhShowingFeedbackResponseSchema,
  submitterRole: ohhFeedbackSubmitterRoleSchema.optional()
});
var ohhCoopInviteSentDataSchema = z.object({
  showingId: z.string().min(1),
  /** ShowingParticipant row id for the invited co-op agent (NOT a contact value). */
  participantId: z.string().min(1),
  /** Whether the invite had an email channel — capability flag, never the address. */
  hasEmail: z.boolean(),
  /** Whether the invite had a phone channel — capability flag, never the number. */
  hasPhone: z.boolean(),
  action: z.string().min(1),
  actorUserId: z.string().min(1)
});
var ohhTourLifecycleBaseDataSchema = z.object({
  tourId: z.string().min(1),
  /** Resolved Rello lead id of the buyer; null when unresolved. */
  relloLeadId: z.string().nullable(),
  /** Number of stops on the tour (TourStop rows). */
  stopCount: z.number().int().nonnegative(),
  /** ISO 8601 — date of the tour day (date-only or datetime form). */
  tourDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, "ISO 8601 date expected"),
  action: z.string().min(1),
  actorUserId: z.string().min(1)
});
var ohhTourCreatedDataSchema = ohhTourLifecycleBaseDataSchema;
var ohhTourCompletedDataSchema = ohhTourLifecycleBaseDataSchema.extend({
  completedStops: z.number().int().nonnegative()
});

// src/schemas/rello.ts
import { z as z2 } from "zod";
var relloHomePurchasedDataSchema = z2.object({
  /** Rello Lead id of the buyer (the portal follows the person). */
  relloLeadId: z2.string().min(1),
  /**
   * Owning tenant. DL3: tenant boundary is sacred — a purchase under a
   * different tenant is a NEW (tenantId, relloLeadId) relationship downstream,
   * never a cross-tenant repoint.
   */
  tenantId: z2.string().min(1),
  /** Full street address of the NEW (purchased) property. */
  newPropertyAddress: z2.string().min(1),
  /** ZIP of the NEW property (string — leading zeros are meaningful). */
  newPropertyZip: z2.string().min(1),
  /**
   * Purchase price in WHOLE DOLLARS (positive integer — never cents, never a
   * float). Becomes the Oven value/equity rebaseline.
   */
  purchasePrice: z2.number().int().positive(),
  /**
   * Loan amount in WHOLE DOLLARS (positive integer), or null when unknown /
   * not applicable (cash close). Nullable NOT optional — the key is always
   * present on the wire.
   */
  loanAmount: z2.number().int().positive().nullable(),
  /**
   * ISO 8601 close (funding/recording) date — date-only or full-datetime
   * form. The emitter is not yet landed, so the schema pins the ISO-date
   * prefix (`YYYY-MM-DD…`) and accepts both serializations rather than
   * guessing which one Rello will emit (the v0.18.0 `tourDate` precedent).
   */
  closeDate: z2.string().regex(/^\d{4}-\d{2}-\d{2}/, "ISO 8601 date expected")
});
var relloHomeSoldDataSchema = z2.object({
  /** Rello Lead id of the seller (the portal follows the person). */
  relloLeadId: z2.string().min(1),
  /**
   * Owning tenant. The tenant boundary is sacred — a sale under a different
   * tenant is a NEW (tenantId, relloLeadId) relationship downstream, never a
   * cross-tenant repoint (mirrors `home_purchased` DL3).
   */
  tenantId: z2.string().min(1),
  /** Full street address of the SOLD property (the archive/suppress target). */
  soldAddress: z2.string().min(1),
  /** ZIP of the SOLD property (string — leading zeros are meaningful). */
  soldZip: z2.string().min(1),
  /**
   * Sale price in WHOLE DOLLARS (positive integer — never cents, never a
   * float). The realized-history figure shown on the between-homes hub card.
   */
  salePrice: z2.number().int().positive(),
  /**
   * ISO 8601 close (funding/recording) date — date-only or full-datetime
   * form. Pins the ISO-date prefix (`YYYY-MM-DD…`) and accepts both
   * serializations (the emitter is not yet landed — mirrors `home_purchased`).
   * Half of the consumer idempotency key (closeDate + normalized soldAddress).
   */
  closeDate: z2.string().regex(/^\d{4}-\d{2}-\d{2}/, "ISO 8601 date expected")
});

// src/schemas/home-scout.ts
import { z as z3 } from "zod";
var hsLeadMagnetSubmittedDataSchema = z3.object({
  scout_lead_magnet_id: z3.string(),
  scout_magnet_type: z3.string(),
  scout_visitor_email: z3.string().email(),
  scout_visitor_phone: z3.string().nullable().optional(),
  scout_visitor_first_name: z3.string().nullable().optional(),
  scout_visitor_last_name: z3.string().nullable().optional(),
  scout_intent_signal: z3.string().nullable().optional()
});
var hsTourStopRatedDataSchema = z3.object({
  tourId: z3.string().min(1),
  stopId: z3.string().min(1),
  /** HS-side lead id (TourStopRating.leadId — the rating buyer). */
  leadId: z3.string().min(1),
  /** 1-5 integer star rating. */
  rating: z3.number().int().min(1).max(5),
  /** Whether the buyer left notes — NEVER the notes text (PII floor). */
  hasNotes: z3.boolean()
});
var hsPfpIntakeDeadDataSchema = z3.object({
  /** Home Scout FailedPfpIntake row id. */
  failedPfpIntakeId: z3.string().min(1),
  /** The intake's idempotency key (PFP caps it at 64 chars). */
  sendIdempotencyKey: z3.string().min(1).max(64),
  /** Owner tenant; null when the row's agent could not be resolved. */
  tenantId: z3.string().min(1).nullable(),
  /** PathfinderPro's last HTTP status; null when it never answered. */
  lastHttpStatus: z3.number().int().min(100).max(599).nullable(),
  /** Last failure reason, PII-scrubbed and capped by the emitter. */
  lastError: z3.string().max(500),
  /** Attempts recorded when the row went dead. */
  attempt: z3.number().int().min(0)
}).strict();
var HOME_SCOUT_REALTOR_PROSPECT_INTAKE_SIGNAL_TYPE = "home-scout.realtor_prospect.intake_received";
var HOME_SCOUT_REALTOR_INTAKE_INTENTS = ["updates_signup", "scenario_request"];
var HOME_SCOUT_REALTOR_WORK_FOCUSES = ["buyer", "listing", "both"];
var HOME_SCOUT_REALTOR_INTAKE_ERRORS = {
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
  SUBMITTED_AT_REQUIRED: "SUBMITTED_AT_REQUIRED"
};
var E = HOME_SCOUT_REALTOR_INTAKE_ERRORS;
var HOME_SCOUT_REALTOR_INTAKE_FORBIDDEN_FIELDS = [
  "clientname",
  "clientfirstname",
  "clientlastname",
  "clientfullname",
  "borrowername",
  "borrowerfirstname",
  "borrowerlastname",
  "borrowerfullname",
  "buyername",
  "buyerfirstname",
  "buyerlastname",
  "buyerfullname",
  "ssn",
  "ssnlast4",
  "socialsecurity",
  "socialsecuritynumber",
  "taxid",
  "tin",
  "itin",
  "dob",
  "dateofbirth",
  "birthdate",
  "birthday",
  "accountnumber",
  "bankaccount",
  "bankaccountnumber",
  "routingnumber",
  "loannumber",
  "creditcardnumber",
  "cardnumber",
  "document",
  "documents",
  "attachment",
  "attachments",
  "file",
  "files",
  "upload",
  "uploads"
];
var FORBIDDEN = new Set(HOME_SCOUT_REALTOR_INTAKE_FORBIDDEN_FIELDS);
var SSN_SHAPED = /(?<!\d)(?:\d{3}[-. ]\d{2}[-. ]\d{4}|\d{9})(?!\d)/;
function findForbiddenField(value, path, depth) {
  if (depth > 8 || value === null || typeof value !== "object") return null;
  const entries = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value);
  for (const [key, child] of entries) {
    if (typeof key === "string" && FORBIDDEN.has(key.toLowerCase().replace(/[^a-z0-9]/g, ""))) {
      return [...path, key];
    }
    const nested = findForbiddenField(child, [...path, key], depth + 1);
    if (nested) return nested;
  }
  return null;
}
var emailField = z3.string({ error: (iss) => iss.input === void 0 ? E.EMAIL_REQUIRED : E.EMAIL_INVALID }).trim().email({ error: E.EMAIL_INVALID });
var isoInstant = (missing) => z3.string({ error: missing }).datetime({ offset: true, error: missing });
var optionalOrDropped = (schema) => schema.optional().catch(void 0);
var commonFields = {
  /** The MLO Home Scout resolved on its server from the page's agent slug. */
  mlo: z3.object(
    {
      agentSlug: z3.string({ error: E.MLO_REQUIRED }).trim().min(1, { error: E.MLO_REQUIRED }),
      /** That agent's Rello Agent.id; null when Home Scout holds none (Rello creates the prospect unassigned). */
      relloAgentId: z3.string().min(1).nullable().catch(null)
    },
    { error: E.MLO_REQUIRED }
  ),
  /** Stable across every retry of one form submission, distinct per submission (≤ 64 chars). */
  idempotencyKey: z3.string({ error: E.IDEMPOTENCY_KEY_REQUIRED }).min(1, { error: E.IDEMPOTENCY_KEY_REQUIRED }).max(64, { error: E.IDEMPOTENCY_KEY_REQUIRED }),
  /** The page the person used (URL or path). */
  sourcePage: z3.string({ error: E.SOURCE_PAGE_REQUIRED }).min(1, { error: E.SOURCE_PAGE_REQUIRED }).max(2048, { error: E.SOURCE_PAGE_REQUIRED }),
  /** ISO-8601 instant the form was submitted. */
  submittedAt: isoInstant(E.SUBMITTED_AT_REQUIRED)
};
var homeScoutRealtorUpdatesSignupSchema = z3.object({
  intent: z3.literal("updates_signup"),
  ...commonFields,
  firstName: z3.string({ error: E.NAME_REQUIRED }).trim().min(1, { error: E.NAME_REQUIRED }),
  /** May be empty: the form may collect one name field. */
  lastName: z3.string().trim().catch(""),
  email: emailField,
  brokerage: z3.string().trim().min(1).nullable().optional().catch(null).transform((v) => v ?? null),
  markets: z3.array(z3.string().trim().min(1).max(120)).max(25).optional().catch(void 0).transform((v) => v ?? []),
  workFocus: z3.enum(HOME_SCOUT_REALTOR_WORK_FOCUSES).nullable().optional().catch(null).transform((v) => v ?? null),
  topics: z3.array(z3.string().trim().min(1).max(80)).max(25).optional().catch(void 0).transform((v) => v ?? []),
  /** Optional; carried as entered. SMS consent is only usable with a phone. */
  phone: z3.string().trim().min(1).max(40).nullable().optional().catch(null).transform((v) => v ?? null),
  /** The two consents EXACTLY as captured on the form. */
  consent: z3.object(
    {
      /** The person asked for email updates. */
      emailUpdates: z3.boolean({ error: E.CONSENT_REQUIRED }),
      /** Its own box, unchecked by default: false unless ticked. */
      sms: z3.boolean().default(false),
      /** Version id of the consent wording the person saw. */
      textVersion: z3.string({ error: E.CONSENT_REQUIRED }).trim().min(1, { error: E.CONSENT_REQUIRED }),
      /** ISO-8601 instant the boxes were captured. */
      capturedAt: isoInstant(E.CONSENT_REQUIRED)
    },
    { error: E.CONSENT_REQUIRED }
  )
});
var homeScoutRealtorScenarioFactsSchema = z3.object({
  loanPurpose: optionalOrDropped(z3.enum(["purchase", "refinance", "cash_out"])),
  purchasePrice: optionalOrDropped(z3.number().finite().nonnegative()),
  loanAmount: optionalOrDropped(z3.number().finite().nonnegative()),
  downPaymentPercent: optionalOrDropped(z3.number().finite().min(0).max(100)),
  creditScoreBand: optionalOrDropped(
    z3.enum(["760_plus", "720_759", "680_719", "640_679", "600_639", "below_600", "unknown"])
  ),
  propertyType: optionalOrDropped(
    z3.enum(["single_family", "condo", "townhome", "multi_unit", "manufactured", "other"])
  ),
  occupancy: optionalOrDropped(z3.enum(["primary", "second_home", "investment"])),
  firstTimeBuyer: optionalOrDropped(z3.boolean()),
  veteran: optionalOrDropped(z3.boolean()),
  sellerCreditOffered: optionalOrDropped(z3.number().finite().nonnegative()),
  state: optionalOrDropped(z3.string().regex(/^[A-Z]{2}$/)),
  zip: optionalOrDropped(z3.string().regex(/^\d{5}$/))
});
var homeScoutRealtorScenarioRequestSchema = z3.object({
  intent: z3.literal("scenario_request"),
  ...commonFields,
  replyEmail: emailField,
  question: z3.string({ error: E.QUESTION_REQUIRED }).trim().min(1, { error: E.QUESTION_REQUIRED }).max(4e3, { error: E.QUESTION_REQUIRED }).refine((q) => !SSN_SHAPED.test(q), { error: E.SSN_IN_QUESTION }),
  facts: homeScoutRealtorScenarioFactsSchema.nullable().optional().catch(null).transform((v) => v ?? null)
});
var homeScoutRealtorProspectIntakeReceivedDataSchema = z3.unknown().superRefine((raw, ctx) => {
  const path = findForbiddenField(raw, [], 0);
  if (path) {
    ctx.addIssue({ code: "custom", message: E.FORBIDDEN_IDENTIFYING_FIELD, path });
  }
}).pipe(
  z3.discriminatedUnion("intent", [homeScoutRealtorUpdatesSignupSchema, homeScoutRealtorScenarioRequestSchema], {
    error: E.UNKNOWN_INTENT
  })
);
var HOME_SCOUT_HOMEOWNER_LOAN_CORRECTED_SIGNAL_TYPE = "home-scout.homeowner_loan_corrected";
var HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS = [
  "balance",
  "rate",
  "monthlyPayment",
  "lender",
  "newLender",
  "newRate",
  "refinancedMonth"
];
var homeScoutHomeownerLoanCorrectedDataSchema = z3.object({
  fields: z3.array(z3.enum(HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS)).min(1, "at least one corrected field").max(HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS.length).refine((f) => new Set(f).size === f.length, { error: "a field name appears twice" }),
  refinancedElsewhere: z3.boolean()
}).strict();
var HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_SIGNAL_TYPE = "home-scout.homeowner_stream_unsubscribed";
var HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM = "home-insight-monthly";
var homeScoutHomeownerStreamUnsubscribedDataSchema = z3.object({
  stream: z3.literal(HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM)
}).strict();
var HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE = "home-scout.homeowner_net_sheet_viewed";
var homeScoutHomeownerNetSheetViewedDataSchema = z3.object({
  viewedAt: z3.string().datetime(),
  agentSlug: z3.string().min(1),
  interactionId: z3.string().min(1),
  toolSource: z3.string().min(1),
  estimatedSalePrice: z3.number().optional(),
  netProceeds: z3.number().optional(),
  balanceState: z3.enum(["entered", "not_entered", "cleared"]).optional()
}).strict();
var HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE = "home-scout.farm_page_opened";
var FARM_HOME_ID = /^c[a-z0-9]{24}$/;
var homeScoutFarmPageOpenedDataSchema = z3.union([
  z3.object({
    openedAt: z3.string().datetime(),
    pageToken: z3.string().min(1)
  }).strict(),
  z3.object({
    openedAt: z3.string().datetime(),
    farmHomeId: z3.string().regex(FARM_HOME_ID),
    openedBy: z3.literal("address")
  }).strict()
]);
var HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE = "home-scout.farm_page_saved";
var homeScoutFarmPageSavedDataSchema = z3.object({
  savedAt: z3.string().datetime(),
  agentSlug: z3.string().min(1),
  farmId: z3.string().min(1)
}).strict();
var HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE = "signal.tool.book-a-call.requested";
var HUB_BOOKING_PHONE_PATTERN = /^\d{10}$/;
var HUB_BOOKING_PREFERRED_TIME_MAX = 200;
var homeScoutHubBookingRequestDataSchema = z3.object({
  source: z3.literal("homeowner-hub"),
  hostAgentId: z3.string().min(1),
  agentId: z3.string().min(1),
  meetingTypeSlug: z3.string().min(1).optional(),
  farmId: z3.string().min(1).optional(),
  phone: z3.string().regex(HUB_BOOKING_PHONE_PATTERN, "phone must be exactly 10 digits").optional(),
  preferredTime: z3.string().min(1).max(HUB_BOOKING_PREFERRED_TIME_MAX).refine((v) => v.trim() === v, "preferredTime must not start or end with whitespace").optional(),
  pieceId: z3.string().min(1).optional()
}).strict();
var HOME_SCOUT_MAIL_INVITATION_OPENED_SIGNAL_TYPE = "home-scout.mail_invitation_opened";
var homeScoutMailInvitationOpenedDataSchema = z3.object({
  openedAt: z3.string().datetime(),
  pieceId: z3.string().min(1),
  campaignId: z3.string().min(1).optional()
}).strict();
var HOME_SCOUT_HOMEOWNER_SIGNUP_REQUESTED_SIGNAL_TYPE = "home-scout.homeowner_signup_requested";
var homeScoutHomeownerSignupRequestedDataSchema = z3.object({
  requestedAt: z3.string().datetime(),
  agentSlug: z3.string().min(1),
  campaignId: z3.string().min(1).optional()
}).strict();

// src/schemas/harvest-home.ts
import { z as z4 } from "zod";
var hhLeadIntakeDataSchema = z4.object({
  hh_lead_id: z4.string().cuid(),
  hh_tenant_id: z4.string().cuid(),
  hh_source: z4.string(),
  hh_first_name: z4.string().nullable().optional(),
  hh_last_name: z4.string().nullable().optional(),
  hh_email: z4.string().email().nullable().optional(),
  hh_phone: z4.string().nullable().optional()
}).passthrough();

// src/schemas/home-ready.ts
import { z as z5 } from "zod";
var homeReadyIntentTargetCrossedDataSchema = z5.object({
  leadId: z5.string(),
  score: z5.number(),
  previousScore: z5.number(),
  threshold: z5.number()
});

// src/schemas/report-engine.ts
import { z as z6 } from "zod";
var reportEngineReportReadyDataSchema = z6.object({
  reportId: z6.string(),
  reportUrl: z6.string().url(),
  reportType: z6.string(),
  tenantId: z6.string(),
  leadId: z6.string().nullable().optional()
}).passthrough();

// src/schemas/pathfinder-pro.ts
import { z as z7 } from "zod";
var pfpExportQueuedDataSchema = z7.object({
  pfp_export_id: z7.string(),
  pfp_export_kind: z7.enum(["rate-sheet", "scenario-summary", "los-package", "letter"]),
  pfp_target: z7.string().nullable().optional()
});
var pfpExportInFlightDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_started_at: z7.string().datetime()
});
var pfpExportSuccessDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_url: z7.string().url().nullable().optional(),
  pfp_export_completed_at: z7.string().datetime()
});
var pfpExportFailedDataSchema = pfpExportQueuedDataSchema.extend({
  pfp_export_error: z7.string(),
  pfp_export_attempt: z7.number().int().positive()
});
var pfpExportPermanentlyFailedDataSchema = pfpExportFailedDataSchema.extend({
  pfp_export_failed_permanently_at: z7.string().datetime()
});
var pfpComplianceGateBlockedDataSchema = z7.object({
  pfp_scenario_id: z7.string(),
  pfp_gate_kind: z7.string(),
  pfp_violation_reason: z7.string()
});
var pfpComplianceConfigChangedDataSchema = z7.object({
  pfp_config_kind: z7.string(),
  pfp_changed_by_user_id: z7.string(),
  pfp_change_summary: z7.string().nullable().optional()
});
var PFP_ACTIVITY_SETUP_SIGNAL_TYPE = "pathfinder-pro.activity.setup";
var PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE = "pathfinder-pro.activity.first_value";
var PFP_ACTIVITY_PRODUCTS = ["signature", "rates", "check_your_rate"];
var PFP_ACTIVITY_STATES = ["done", "not_done", "unknown"];
var PFP_ACTIVITY_SURFACES = ["site", "signature", "cyr_page"];
var PFP_ACTIVITY_EVENT_ID_MAX = 64;
var PFP_ACTIVITY_MAX_CLOCK_SKEW_MS = 60 * 60 * 1e3;
var PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS = Date.UTC(2024, 0, 1);
var PFP_ACTIVITY_TEXT_MAX = 200;
var pfpActivityCommonShape = {
  /**
   * Unique per event and deterministic, e.g. `pfp-act:<pfpTenantId>:<product>:<kind>:<n>`; also the envelope idempotencyKey.
   * Rello's handler TRIMS it, then refuses an empty result and one longer than 64 (pathfinderProActivity.ts:85-87 @ be820c3e):
   * so it needs a non-space character after trimming, and the cap is on the trimmed value. `String.prototype.trim`, the
   * same call, so "space" means the same set of characters on both sides.
   */
  eventId: z7.string().refine((v) => v.trim() !== "", { message: "eventId must have a non-space character" }).refine((v) => v.trim().length <= PFP_ACTIVITY_EVENT_ID_MAX, {
    message: `eventId must be at most ${PFP_ACTIVITY_EVENT_ID_MAX} characters after trimming`
  }),
  /** PathfinderPro's `Tenant.id`. For tracing only. */
  pfpAccountId: z7.string().max(PFP_ACTIVITY_TEXT_MAX),
  product: z7.enum(PFP_ACTIVITY_PRODUCTS),
  state: z7.enum(PFP_ACTIVITY_STATES),
  /**
   * When the state became true in PathfinderPro (not when it was sent). ISO-8601 UTC, on or after 2024-01-01T00:00:00.000Z and
   * no later than now + one hour: the two bounds Rello's handler enforces (pathfinderProActivity.ts:96-99 @ be820c3e).
   * "now" is read when the payload is parsed.
   */
  occurredAt: z7.string().datetime().refine((v) => Date.parse(v) >= PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS, { message: "occurredAt is before 2024-01-01T00:00:00.000Z" }).refine((v) => Date.parse(v) <= Date.now() + PFP_ACTIVITY_MAX_CLOCK_SKEW_MS, { message: "occurredAt is more than one hour in the future" }),
  /** The PathfinderPro fact that proved it, e.g. `setup-progress:<mode>` or `rate-widget`. */
  provedBy: z7.string().max(PFP_ACTIVITY_TEXT_MAX).optional()
};
var pfpActivitySetupDataSchema = z7.object(pfpActivityCommonShape).strict();
var pfpActivityFirstValueDataSchema = z7.object({
  ...pfpActivityCommonShape,
  surface: z7.enum(PFP_ACTIVITY_SURFACES).optional()
}).strict().superRefine((d, ctx) => {
  if (d.state === "done" && d.surface === void 0) {
    ctx.addIssue({ code: "custom", path: ["surface"], message: "a first_value done needs a surface" });
  }
  if (d.state !== "done" && d.surface !== void 0) {
    ctx.addIssue({ code: "custom", path: ["surface"], message: "surface goes only on a first_value done" });
  }
});

// src/schemas/market-intel.ts
import { z as z8 } from "zod";
var MARKET_INTEL_REALTOR_PROSPECT_INTAKE_SIGNAL_TYPE = "market-intel.realtor_prospect.intake_received";
var MARKET_INTEL_INTAKE_ACTIONS = [
  "public_signup",
  "resubscribe",
  "access_request",
  "admin_invite"
];
var MARKET_INTEL_CONSENT_BASES = [
  "form_submitted",
  "admin_invited",
  "access_requested"
];
var marketIntelRealtorProspectIntakeReceivedDataSchema = z8.object({
  /** MI Subscriber.id. */
  subscriberId: z8.string().min(1),
  firstName: z8.string(),
  lastName: z8.string(),
  /** Trimmed before it is checked: surrounding whitespace is never a refusal. */
  email: z8.string().trim().email(),
  brokerage: z8.string().nullable(),
  publicationId: z8.string().nullable(),
  publicationName: z8.string().nullable(),
  intakeAction: z8.enum(MARKET_INTEL_INTAKE_ACTIONS),
  consentBasis: z8.enum(MARKET_INTEL_CONSENT_BASES),
  /** ISO-8601 instant the signup was submitted. */
  submittedAt: z8.string().datetime({ offset: true }),
  /** Rello Agent.id of a named MLO. MI has none today and always sends null. */
  assignedMloAgentId: z8.string().min(1).nullable()
});
var REALTOR_PROSPECT_INTAKE_OUTCOMES = ["created", "repeat", "rejected"];

// src/schemas/consent.ts
import { z as z9 } from "zod";
var CONSENT_CAPTURE_SURFACE_CHANNELS = {
  "check-your-rate:text-quote": ["CALL", "CONSENT_SMS"]
};
var SURFACES = Object.keys(CONSENT_CAPTURE_SURFACE_CHANNELS);
var SHA256_HEX = /^[0-9a-f]{64}$/;
var E164 = /^\+[1-9][0-9]{7,14}$/;
var consentCapturedDataSchema = z9.object({
  /** The checkbox sentence EXACTLY as rendered. Stored verbatim — never trim or normalise it. */
  sentence: z9.string().max(4e3).refine((s) => s.trim() !== "", { message: "sentence is empty or whitespace" }),
  /** Lowercase hex SHA-256 of `sentence`'s UTF-8 bytes, as sent. */
  sentenceSha256: z9.string().regex(SHA256_HEX, "lowercase hex SHA-256"),
  /** The wording's version label. */
  sentenceVersion: z9.string().min(1).max(64).refine((s) => s.trim() !== "", { message: "sentenceVersion is blank" }),
  surface: z9.enum(SURFACES),
  /** The number the person typed, E.164 (`+18015550101`). */
  phoneE164: z9.string().regex(E164, "E.164, e.g. +18015550101"),
  /** Exactly the surface's channels, any order, no duplicates. */
  channels: z9.array(z9.enum(["CALL", "CONSENT_SMS"])).min(1),
  /** ISO-8601 instant of the submit (Rello refuses > 5 min ahead or > 30 days old). */
  capturedAt: z9.string().datetime({ offset: true }),
  /** Optional lowercase hex SHA-256 of the submitter's IP — never the raw IP. */
  ipHash: z9.string().regex(SHA256_HEX, "lowercase hex SHA-256").nullable().optional(),
  userAgent: z9.string().max(512).nullable().optional()
}).strict().superRefine((d, ctx) => {
  const want = CONSENT_CAPTURE_SURFACE_CHANNELS[d.surface];
  const ok = d.channels.length === want.length && new Set(d.channels).size === d.channels.length && want.every((c) => d.channels.includes(c));
  if (!ok) ctx.addIssue({ code: "custom", path: ["channels"], message: `channels must be exactly ${want.join(" + ")} for ${d.surface}` });
});
var CONSENT_CAPTURE_OUTCOMES = [
  "captured",
  "replayed",
  "refused_empty_sentence",
  "refused_hash_mismatch",
  "refused_phone_not_e164",
  "refused_invalid_payload",
  "refused_unknown_surface",
  "refused_source_not_allowed",
  "refused_tenant_not_authorized",
  "refused_lead_not_in_tenant",
  "refused_phone_not_leads",
  "refused_idempotency_conflict"
];

// src/schemas/tracking.ts
import { z as z10 } from "zod";
var TRACKING_VISIT_SUMMARY_SIGNAL_TYPE = "tracking.visit_summary";
var TRACKING_VISIT_SUMMARY_MAX_TOPICS = 5;
var TRACKING_VISIT_SUMMARY_MAX_BYTES = 2048;
var TRACKING_TOPIC_PATTERN = /^[a-z0-9][a-z0-9_-]*(:[a-z0-9][a-z0-9_-]*)?$/;
var trackingTopicSchema = z10.object({
  topic: z10.string().max(256).regex(TRACKING_TOPIC_PATTERN, "a data-section style id, optionally <app>:<id>"),
  /** The person's interest score in this topic. Zero is a real score. */
  score: z10.number().finite().min(0)
}).strict();
var trackingVisitSummaryDataSchema = z10.object({
  /** The engine's visit id. Opaque; the idempotency key is derived from it. */
  visitId: z10.string().min(1).max(512),
  /** ISO-8601 instant of the visit's first event. */
  startedAt: z10.string().datetime({ offset: true }),
  /** ISO-8601 instant of the visit's last event. */
  endedAt: z10.string().datetime({ offset: true }),
  /** Page views in the visit. */
  pageViews: z10.number().int().min(0),
  /** The person's current top topics, highest first. `[]` when the person has none. */
  topics: z10.array(trackingTopicSchema).max(TRACKING_VISIT_SUMMARY_MAX_TOPICS),
  /** When `topics` was computed (ISO-8601). `null` when `topics` is empty. */
  topicsComputedAt: z10.string().datetime({ offset: true }).nullable()
}).strict().superRefine((d, ctx) => {
  const size = new TextEncoder().encode(JSON.stringify(d)).length;
  if (size > TRACKING_VISIT_SUMMARY_MAX_BYTES) {
    ctx.addIssue({
      code: "custom",
      message: `payload is ${size} bytes; the cap is ${TRACKING_VISIT_SUMMARY_MAX_BYTES} bytes (2 KB)`
    });
  }
});
var TRACKING_HOT_PRICING_VISIT_SIGNAL_TYPE = "tracking.hot.pricing_visit";
var TRACKING_HOT_DEMO_CLICK_SIGNAL_TYPE = "tracking.hot.demo_click";
var TRACKING_HOT_REPEAT_VISITS_SIGNAL_TYPE = "tracking.hot.repeat_visits";
var TRACKING_HOT_TRIAL_INACTIVE_SIGNAL_TYPE = "tracking.hot.trial_inactive";
var TRACKING_HOT_SIGNAL_TYPES = [
  TRACKING_HOT_PRICING_VISIT_SIGNAL_TYPE,
  TRACKING_HOT_DEMO_CLICK_SIGNAL_TYPE,
  TRACKING_HOT_REPEAT_VISITS_SIGNAL_TYPE,
  TRACKING_HOT_TRIAL_INACTIVE_SIGNAL_TYPE
];
var TRACKING_HOT_CTA_IDS = ["demo", "book", "trial", "contact"];
var TRACKING_HOT_REPEAT_VISITS_MIN_SESSIONS = 3;
var hotAppSchema = z10.string().max(64).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "a lowercase hyphenated app slug");
var hotPathSchema = z10.string().min(1).max(512).regex(/^\/[^?#\s]*$/, "a pathname: no query, no fragment, no host");
var hotTopicSchema = z10.string().max(256).regex(TRACKING_TOPIC_PATTERN, "a data-section style id, optionally <app>:<id>");
var hotAtSchema = z10.string().datetime({ offset: true });
var hotLeadIdSchema = z10.string().min(1).max(256);
var trackingHotPricingVisitDataSchema = z10.object({
  leadId: hotLeadIdSchema,
  kind: z10.literal("pricing_visit"),
  app: hotAppSchema,
  topic: hotTopicSchema.optional(),
  path: hotPathSchema.optional(),
  at: hotAtSchema
}).strict();
var trackingHotDemoClickDataSchema = z10.object({
  leadId: hotLeadIdSchema,
  kind: z10.literal("demo_click"),
  app: hotAppSchema,
  ctaId: z10.enum(TRACKING_HOT_CTA_IDS),
  path: hotPathSchema.optional(),
  at: hotAtSchema
}).strict();
var trackingHotRepeatVisitsDataSchema = z10.object({
  leadId: hotLeadIdSchema,
  kind: z10.literal("repeat_visits"),
  app: hotAppSchema,
  sessionCount: z10.number().int().min(TRACKING_HOT_REPEAT_VISITS_MIN_SESSIONS).max(1e4),
  at: hotAtSchema
}).strict();
var trackingHotTrialInactiveDataSchema = z10.object({
  leadId: hotLeadIdSchema,
  kind: z10.literal("trial_inactive"),
  app: hotAppSchema,
  at: hotAtSchema
}).strict();
var trackingHotSignalSchemas = {
  [TRACKING_HOT_PRICING_VISIT_SIGNAL_TYPE]: trackingHotPricingVisitDataSchema,
  [TRACKING_HOT_DEMO_CLICK_SIGNAL_TYPE]: trackingHotDemoClickDataSchema,
  [TRACKING_HOT_REPEAT_VISITS_SIGNAL_TYPE]: trackingHotRepeatVisitsDataSchema,
  [TRACKING_HOT_TRIAL_INACTIVE_SIGNAL_TYPE]: trackingHotTrialInactiveDataSchema
};
var TRACKING_LINK_VISIT_SIGNAL_TYPE = "tracking.link_visit";
var TRACKING_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
var trackingIdSchema = z10.string().regex(TRACKING_ID_PATTERN, "1-64 characters of A-Z a-z 0-9 _ -");
var trackingLinkVisitDataSchema = z10.object({
  /** The id the email's `r` token names (GrowthCampaignRecipient or GrowthEntrySend). */
  recipientId: trackingIdSchema,
  /** The engine's click id (one `/t/c` hit). */
  clickId: trackingIdSchema,
  /** The link's campaign id (`rg`), or null when the link carried none. */
  rg: trackingIdSchema.nullable(),
  /** ISO-8601 instant of the page view that made the click a visit. Also the envelope's `timestamp`. */
  visitAt: z10.string().datetime({ offset: true })
}).strict();
function trackingLinkVisitIdempotencyKey(clickId) {
  if (typeof clickId !== "string" || !TRACKING_ID_PATTERN.test(clickId)) {
    throw new TypeError("trackingLinkVisitIdempotencyKey: clickId must be 1-64 characters of A-Z a-z 0-9 _ -");
  }
  return `link_visit:${clickId}`;
}
export {
  CONSENT_CAPTURE_OUTCOMES,
  CONSENT_CAPTURE_SURFACE_CHANNELS,
  DEPRECATED_SIGNALTYPE_PREFIX_ALIASES,
  EXACT_REGISTRY,
  FAMILY_REGISTRY,
  HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE,
  HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE,
  HOME_SCOUT_HOMEOWNER_LOAN_CORRECTED_SIGNAL_TYPE,
  HOME_SCOUT_HOMEOWNER_LOAN_CORRECTION_FIELDS,
  HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE,
  HOME_SCOUT_HOMEOWNER_SIGNUP_REQUESTED_SIGNAL_TYPE,
  HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_SIGNAL_TYPE,
  HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM,
  HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE,
  HOME_SCOUT_MAIL_INVITATION_OPENED_SIGNAL_TYPE,
  HOME_SCOUT_REALTOR_INTAKE_ERRORS,
  HOME_SCOUT_REALTOR_INTAKE_FORBIDDEN_FIELDS,
  HOME_SCOUT_REALTOR_INTAKE_INTENTS,
  HOME_SCOUT_REALTOR_PROSPECT_INTAKE_SIGNAL_TYPE,
  HOME_SCOUT_REALTOR_WORK_FOCUSES,
  LEGACY_SIGNALTYPE_EXACT_ALIASES,
  MARKET_INTEL_CONSENT_BASES,
  MARKET_INTEL_INTAKE_ACTIONS,
  MARKET_INTEL_REALTOR_PROSPECT_INTAKE_SIGNAL_TYPE,
  PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS,
  PFP_ACTIVITY_EVENT_ID_MAX,
  PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE,
  PFP_ACTIVITY_MAX_CLOCK_SKEW_MS,
  PFP_ACTIVITY_PRODUCTS,
  PFP_ACTIVITY_SETUP_SIGNAL_TYPE,
  PFP_ACTIVITY_STATES,
  PFP_ACTIVITY_SURFACES,
  PFP_ACTIVITY_TEXT_MAX,
  REALTOR_PROSPECT_INTAKE_OUTCOMES,
  SIGNAL_CATEGORIES,
  SIGNAL_PRIORITIES,
  SIGNAL_PRIORITY_RANK,
  TRACKING_HOT_CTA_IDS,
  TRACKING_HOT_DEMO_CLICK_SIGNAL_TYPE,
  TRACKING_HOT_PRICING_VISIT_SIGNAL_TYPE,
  TRACKING_HOT_REPEAT_VISITS_MIN_SESSIONS,
  TRACKING_HOT_REPEAT_VISITS_SIGNAL_TYPE,
  TRACKING_HOT_SIGNAL_TYPES,
  TRACKING_HOT_TRIAL_INACTIVE_SIGNAL_TYPE,
  TRACKING_ID_PATTERN,
  TRACKING_LINK_VISIT_SIGNAL_TYPE,
  TRACKING_TOPIC_PATTERN,
  TRACKING_VISIT_SUMMARY_MAX_BYTES,
  TRACKING_VISIT_SUMMARY_MAX_TOPICS,
  TRACKING_VISIT_SUMMARY_SIGNAL_TYPE,
  UPSELL_SOURCE_APPS,
  consentCapturedDataSchema,
  createSignalEmitter,
  hhLeadIntakeDataSchema,
  homeReadyIntentTargetCrossedDataSchema,
  homeScoutFarmPageOpenedDataSchema,
  homeScoutFarmPageSavedDataSchema,
  homeScoutHomeownerLoanCorrectedDataSchema,
  homeScoutHomeownerNetSheetViewedDataSchema,
  homeScoutHomeownerSignupRequestedDataSchema,
  homeScoutHomeownerStreamUnsubscribedDataSchema,
  homeScoutHubBookingRequestDataSchema,
  homeScoutMailInvitationOpenedDataSchema,
  homeScoutRealtorProspectIntakeReceivedDataSchema,
  homeScoutRealtorScenarioFactsSchema,
  homeScoutRealtorScenarioRequestSchema,
  homeScoutRealtorUpdatesSignupSchema,
  hsLeadMagnetSubmittedDataSchema,
  hsPfpIntakeDeadDataSchema,
  hsTourStopRatedDataSchema,
  isGoalShiftSignal,
  isNarrativeMaterial,
  isSignalCategory,
  isSignalPriority,
  listActiveSignalTypes,
  lookupExact,
  lookupFamily,
  marketIntelRealtorProspectIntakeReceivedDataSchema,
  meetsMinPriority,
  mergeCustomFieldsIntoData,
  normalizeSignalType,
  ohhAttendeeDataSchema,
  ohhAttendeeMarkedForPfpPreapprovalDataSchema,
  ohhCoopInviteSentDataSchema,
  ohhFeedbackSubmitterRoleSchema,
  ohhShowingCanceledDataSchema,
  ohhShowingCompletedDataSchema,
  ohhShowingConfirmedDataSchema,
  ohhShowingFeedbackDataSchema,
  ohhShowingFeedbackResponseSchema,
  ohhShowingLifecycleBaseDataSchema,
  ohhShowingNoShowDataSchema,
  ohhShowingRequestedDataSchema,
  ohhShowingStatusSchema,
  ohhTourCompletedDataSchema,
  ohhTourCreatedDataSchema,
  ohhTourLifecycleBaseDataSchema,
  pfpActivityFirstValueDataSchema,
  pfpActivitySetupDataSchema,
  pfpComplianceConfigChangedDataSchema,
  pfpComplianceGateBlockedDataSchema,
  pfpExportFailedDataSchema,
  pfpExportInFlightDataSchema,
  pfpExportPermanentlyFailedDataSchema,
  pfpExportQueuedDataSchema,
  pfpExportSuccessDataSchema,
  relloHomePurchasedDataSchema,
  relloHomeSoldDataSchema,
  reportEngineReportReadyDataSchema,
  shouldAblyBroadcast,
  trackingHotDemoClickDataSchema,
  trackingHotPricingVisitDataSchema,
  trackingHotRepeatVisitsDataSchema,
  trackingHotSignalSchemas,
  trackingHotTrialInactiveDataSchema,
  trackingLinkVisitDataSchema,
  trackingLinkVisitIdempotencyKey,
  trackingVisitSummaryDataSchema
};
//# sourceMappingURL=index.js.map