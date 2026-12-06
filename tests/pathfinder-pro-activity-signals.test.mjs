// ─────────────────────────────────────────────────────────────────────────────
// PATHFINDER PRO ACTIVITY SIGNALS (v0.45.0, G7) — `pathfinder-pro.activity.setup`
// and `pathfinder-pro.activity.first_value`.
//
// Spec: RELLO-GROWTH-MARKETING/G7-PFP-ACTIVITY-SIGNAL-SPEC-261206.md §2 and §3.
// PathfinderPro tells Rello, per customer account and product, whether setup is
// done (`setup`) and whether and when rates first showed (`first_value`).
//
// These are TENANT-LEVEL ACCOUNT FACTS: the envelope leadId is "", and Rello's
// consumer is a lead-less handler (Rello PR #2938). They are never a lead's
// buying intent. An UNREGISTERED key falls to the DEFAULT (weight 3,
// BEHAVIORAL), which is a lead-intent category, so registering them SYSTEM is
// what keeps them out of readinessTrend, buying_surge and goal shift. The first
// block pins that; the second pins the strict payload contract.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as pkg from "../dist/index.js";

const SETUP = "pathfinder-pro.activity.setup";
const FIRST_VALUE = "pathfinder-pro.activity.first_value";
const KEYS = [SETUP, FIRST_VALUE];

const setupSchema = pkg.pfpActivitySetupDataSchema;
const firstValueSchema = pkg.pfpActivityFirstValueDataSchema;

const base = () => ({
  eventId: "pfp-act:tnt_01:rates:setup:1",
  pfpAccountId: "tnt_01",
  product: "rates",
  state: "done",
  occurredAt: "2026-12-06T01:02:03.000Z",
});
const validSetup = (over = {}) => ({ ...base(), provedBy: "setup-progress:gateway-rates", ...over });
const validFirstValue = (over = {}) => ({
  ...base(),
  eventId: "pfp-act:tnt_01:rates:first_value:1",
  surface: "site",
  provedBy: "rate-widget",
  ...over,
});
/** A copy of `o` without `key`. */
const without = (o, key) => {
  const { [key]: _gone, ...rest } = o;
  return rest;
};

describe("registry: both keys are tenant-level account facts, never lead intent", () => {
  for (const key of KEYS) {
    it(`${key} is a registered, active, exact canonical key that normalizes to itself`, () => {
      const entry = pkg.EXACT_REGISTRY[key];
      assert.ok(entry, `${key} is not in EXACT_REGISTRY`);
      assert.equal(entry.type, key);
      assert.equal(entry.lifecycle, "active");
      assert.equal(pkg.normalizeSignalType(key), key);
      // PFP's old `pfp.` spelling folds to the same key.
      assert.equal(pkg.normalizeSignalType(key.replace("pathfinder-pro.", "pfp.")), key);
    });

    it(`${key} is SYSTEM, weight 1, no goal shift: it can never score a lead`, () => {
      const entry = pkg.EXACT_REGISTRY[key];
      // SYSTEM is the one category Rello's NON_LEAD_INTENT_CATEGORIES excludes from
      // readinessTrend and buying_surge. Precedent: home-scout.pfp_intake_dead.
      assert.equal(entry.category, "SYSTEM");
      assert.equal(entry.weight, 1);
      assert.equal(entry.goalShiftSemantics, false);
      assert.equal(pkg.isNarrativeMaterial(entry.category, entry.weight), false);
    });

    it(`${key} is not in the DEFAULT lead-intent fallback`, () => {
      // The unregistered fallback would be weight 3 BEHAVIORAL. Registered, it is not.
      assert.notEqual(pkg.EXACT_REGISTRY[key].category, "BEHAVIORAL");
      assert.notEqual(pkg.EXACT_REGISTRY[key].weight, 3);
    });
  }

  it("exports both signal-type constants and the wire vocabularies", () => {
    assert.equal(pkg.PFP_ACTIVITY_SETUP_SIGNAL_TYPE, SETUP);
    assert.equal(pkg.PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE, FIRST_VALUE);
    assert.deepEqual([...pkg.PFP_ACTIVITY_PRODUCTS], ["signature", "rates", "check_your_rate"]);
    assert.deepEqual([...pkg.PFP_ACTIVITY_STATES], ["done", "not_done", "unknown"]);
    assert.deepEqual([...pkg.PFP_ACTIVITY_SURFACES], ["site", "signature", "cyr_page"]);
    assert.equal(pkg.PFP_ACTIVITY_EVENT_ID_MAX, 64);
  });
});

describe("pathfinder-pro.activity.setup payload", () => {
  it("a valid setup parses, and the parsed value equals the input", () => {
    const r = setupSchema.safeParse(validSetup());
    assert.equal(r.success, true, JSON.stringify(r.error?.issues));
    assert.deepEqual(r.data, validSetup());
  });

  it("provedBy is optional", () => {
    assert.equal(setupSchema.safeParse(without(validSetup(), "provedBy")).success, true);
  });

  for (const product of ["signature", "rates", "check_your_rate"]) {
    for (const state of ["done", "not_done", "unknown"]) {
      it(`product ${product} with state ${state} passes`, () => {
        const r = setupSchema.safeParse(validSetup({ product, state }));
        assert.equal(r.success, true, JSON.stringify(r.error?.issues));
      });
    }
  }

  it("a surface on a setup event is refused, whatever the state", () => {
    for (const state of ["done", "not_done", "unknown"]) {
      for (const surface of ["site", "signature", "cyr_page"]) {
        assert.equal(setupSchema.safeParse(validSetup({ state, surface })).success, false, `${state}/${surface}`);
      }
    }
  });

  it("a state outside done / not_done / unknown is refused", () => {
    for (const state of ["pending", "DONE", "Done", "true", "", "complete", null, undefined, true]) {
      assert.equal(setupSchema.safeParse(validSetup({ state })).success, false, String(state));
    }
  });

  it("a product outside signature / rates / check_your_rate is refused", () => {
    for (const product of ["full", "cyr", "check-your-rate", "SIGNATURE", "", null, undefined]) {
      assert.equal(setupSchema.safeParse(validSetup({ product })).success, false, String(product));
    }
  });

  it("an eventId of 65 characters is refused; 64 and 1 pass; empty is refused", () => {
    assert.equal(setupSchema.safeParse(validSetup({ eventId: "a".repeat(65) })).success, false);
    assert.equal(setupSchema.safeParse(validSetup({ eventId: "a".repeat(64) })).success, true);
    assert.equal(setupSchema.safeParse(validSetup({ eventId: "a" })).success, true);
    assert.equal(setupSchema.safeParse(validSetup({ eventId: "" })).success, false);
    assert.equal(setupSchema.safeParse(validSetup({ eventId: 7 })).success, false);
  });

  it("pfpAccountId: 200 characters pass, 201 are refused, a non-string is refused, and it is required", () => {
    assert.equal(setupSchema.safeParse(validSetup({ pfpAccountId: "x".repeat(200) })).success, true);
    assert.equal(setupSchema.safeParse(validSetup({ pfpAccountId: "x".repeat(201) })).success, false);
    assert.equal(setupSchema.safeParse(validSetup({ pfpAccountId: 12 })).success, false);
    assert.equal(setupSchema.safeParse(without(validSetup(), "pfpAccountId")).success, false);
  });

  it("provedBy: 200 characters pass, 201 are refused", () => {
    assert.equal(setupSchema.safeParse(validSetup({ provedBy: "p".repeat(200) })).success, true);
    assert.equal(setupSchema.safeParse(validSetup({ provedBy: "p".repeat(201) })).success, false);
  });

  it("occurredAt must be an ISO-8601 UTC instant", () => {
    for (const occurredAt of ["2026-12-06", "yesterday", "2026-12-06T01:02:03", "1733446923", "", null, 1733446923000]) {
      assert.equal(setupSchema.safeParse(validSetup({ occurredAt })).success, false, String(occurredAt));
    }
    assert.equal(setupSchema.safeParse(validSetup({ occurredAt: "2026-12-06T01:02:03Z" })).success, true);
  });

  it("every required field is required", () => {
    for (const key of ["eventId", "pfpAccountId", "product", "state", "occurredAt"]) {
      assert.equal(setupSchema.safeParse(without(validSetup(), key)).success, false, key);
    }
  });

  it("strict: a tenant, a lead, a contact or any extra key is refused", () => {
    for (const extra of [{ tenantId: "t" }, { leadId: "" }, { leadId: "l_1" }, { email: "a@b.co" }, { note: "x" }]) {
      assert.equal(setupSchema.safeParse(validSetup(extra)).success, false, JSON.stringify(extra));
    }
  });
});

describe("pathfinder-pro.activity.first_value payload", () => {
  it("a valid first_value done parses, and the parsed value equals the input", () => {
    const r = firstValueSchema.safeParse(validFirstValue());
    assert.equal(r.success, true, JSON.stringify(r.error?.issues));
    assert.deepEqual(r.data, validFirstValue());
  });

  it("every surface passes on first_value done", () => {
    for (const surface of ["site", "signature", "cyr_page"]) {
      const r = firstValueSchema.safeParse(validFirstValue({ surface }));
      assert.equal(r.success, true, `${surface}: ${JSON.stringify(r.error?.issues)}`);
    }
  });

  it("every product passes on first_value done", () => {
    for (const product of ["signature", "rates", "check_your_rate"]) {
      assert.equal(firstValueSchema.safeParse(validFirstValue({ product })).success, true, product);
    }
  });

  it("not_done and unknown pass WITHOUT a surface (the one-time backfill)", () => {
    for (const state of ["not_done", "unknown"]) {
      const r = firstValueSchema.safeParse(without(validFirstValue({ state }), "surface"));
      assert.equal(r.success, true, `${state}: ${JSON.stringify(r.error?.issues)}`);
    }
  });

  it("a surface on first_value not_done or unknown is refused", () => {
    for (const state of ["not_done", "unknown"]) {
      for (const surface of ["site", "signature", "cyr_page"]) {
        assert.equal(firstValueSchema.safeParse(validFirstValue({ state, surface })).success, false, `${state}/${surface}`);
      }
    }
  });

  it("a first_value done with no surface is refused (Rello refuses it too)", () => {
    assert.equal(firstValueSchema.safeParse(without(validFirstValue(), "surface")).success, false);
  });

  it("a surface outside site / signature / cyr_page is refused", () => {
    for (const surface of ["widget", "cyr", "SITE", "", null]) {
      assert.equal(firstValueSchema.safeParse(validFirstValue({ surface })).success, false, String(surface));
    }
  });

  it("a state outside done / not_done / unknown is refused", () => {
    for (const state of ["pending", "DONE", "", null, undefined]) {
      assert.equal(firstValueSchema.safeParse(validFirstValue({ state })).success, false, String(state));
    }
  });

  it("an eventId of 65 characters is refused; 64 passes", () => {
    assert.equal(firstValueSchema.safeParse(validFirstValue({ eventId: "a".repeat(65) })).success, false);
    assert.equal(firstValueSchema.safeParse(validFirstValue({ eventId: "a".repeat(64) })).success, true);
  });

  it("provedBy is optional and capped at 200", () => {
    assert.equal(firstValueSchema.safeParse(without(validFirstValue(), "provedBy")).success, true);
    assert.equal(firstValueSchema.safeParse(validFirstValue({ provedBy: "p".repeat(201) })).success, false);
  });

  it("strict: a tenant, a lead or any extra key is refused", () => {
    for (const extra of [{ tenantId: "t" }, { leadId: "" }, { email: "a@b.co" }, { note: "x" }]) {
      assert.equal(firstValueSchema.safeParse(validFirstValue(extra)).success, false, JSON.stringify(extra));
    }
  });

  it("every required field is required", () => {
    for (const key of ["eventId", "pfpAccountId", "product", "state", "occurredAt"]) {
      assert.equal(firstValueSchema.safeParse(without(validFirstValue(), key)).success, false, key);
    }
  });
});
