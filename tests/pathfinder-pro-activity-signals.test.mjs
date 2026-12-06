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
// buying intent. They are registered so Rello classifies them SYSTEM, the one
// category kept out of readinessTrend, buying_surge and goal shift. (Without an
// entry there is no class at all: this package's lookup returns nothing for an
// unregistered type and Rello throws UnregisteredSignalTypeError, C-28.) The
// first block pins the class; the later blocks pin the strict payload contract,
// including the two checks Rello's handler makes that the schema must make first
// (eventId and occurredAt), under a fixed clock: no case here reads today's date.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import * as pkg from "../dist/index.js";

// A FIXED CLOCK for the whole file. The schema reads "now" at parse time (occurredAt may be no later
// than now + Rello's clock skew), so every case runs at this instant: none depends on today's date.
const FIXED_NOW = Date.parse("2026-12-06T12:00:00.000Z");
before(() => mock.timers.enable({ apis: ["Date"], now: FIXED_NOW }));
after(() => mock.timers.reset());
const iso = (ms) => new Date(ms).toISOString();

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

    it(`${key} is not a lead-intent category`, () => {
      // SYSTEM is the one category Rello excludes from lead scoring; the others are lead intent.
      assert.equal(pkg.EXACT_REGISTRY[key].category, "SYSTEM");
    });
  }

  it("exports both signal-type constants and the wire vocabularies", () => {
    assert.equal(pkg.PFP_ACTIVITY_SETUP_SIGNAL_TYPE, SETUP);
    assert.equal(pkg.PFP_ACTIVITY_FIRST_VALUE_SIGNAL_TYPE, FIRST_VALUE);
    assert.deepEqual([...pkg.PFP_ACTIVITY_PRODUCTS], ["signature", "rates", "check_your_rate"]);
    assert.deepEqual([...pkg.PFP_ACTIVITY_STATES], ["done", "not_done", "unknown"]);
    assert.deepEqual([...pkg.PFP_ACTIVITY_SURFACES], ["site", "signature", "cyr_page"]);
    assert.equal(pkg.PFP_ACTIVITY_EVENT_ID_MAX, 64);
    // Rello PR #2938 @ be820c3e, pathfinderProActivity.ts:57 and :59.
    assert.equal(pkg.PFP_ACTIVITY_MAX_CLOCK_SKEW_MS, 60 * 60 * 1000);
    assert.equal(pkg.PFP_ACTIVITY_EARLIEST_OCCURRED_AT_MS, Date.UTC(2024, 0, 1));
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

// ─────────────────────────────────────────────────────────────────────────────
// AUDIT 145 (A-8622, A-8623): what Rello's handler refuses PERMANENTLY, the schema (the
// sender's guard) must refuse first. Rello PR #2938 @ be820c3e,
// src/lib/signals/handlers/pathfinderProActivity.ts:
//   :85-87  eventId is TRIMMED, then refused if empty, then refused if longer than 64 (on the trimmed value);
//   :96-99  occurredAt must parse, be no later than now + 1 h (:57) and no earlier than 2024-01-01 UTC (:59).
// ─────────────────────────────────────────────────────────────────────────────

const BOTH = [
  ["setup", (over) => setupSchema.safeParse(validSetup(over))],
  ["first_value", (over) => firstValueSchema.safeParse(validFirstValue(over))],
];

describe("eventId: a non-space character after trimming, cap 64 on the trimmed value (A-8622)", () => {
  for (const [name, parse] of BOTH) {
    it(`${name}: a blank eventId is refused (spaces, tabs, newlines, NBSP, other Unicode spaces, BOM)`, () => {
      for (const eventId of ["   ", " ", "\t", "\n", "\t \n", "\u00a0", "\u2003", "\u3000", "\ufeff", " \u00a0\t "]) {
        assert.equal(parse({ eventId }).success, false, JSON.stringify(eventId));
      }
    });

    it(`${name}: an eventId with a non-space character passes, padded or not (Rello trims it)`, () => {
      for (const eventId of ["a", " a", "a ", " pfp-act:t:rates:setup:1 ", "\tabc\n", "\u00a0abc\u00a0"]) {
        const r = parse({ eventId });
        assert.equal(r.success, true, `${JSON.stringify(eventId)}: ${JSON.stringify(r.error?.issues)}`);
      }
    });

    it(`${name}: the 64 cap is on the TRIMMED value: 64 with padding passes, 65 with padding is refused`, () => {
      assert.equal(parse({ eventId: "a".repeat(64) }).success, true);
      assert.equal(parse({ eventId: `  ${"a".repeat(64)}  ` }).success, true, "64 trimmed characters, 68 raw");
      assert.equal(parse({ eventId: "a".repeat(65) }).success, false);
      assert.equal(parse({ eventId: `  ${"a".repeat(65)}  ` }).success, false, "65 trimmed characters");
    });

    it(`${name}: a character in the middle is not trimmed, so an inner space counts toward the cap`, () => {
      assert.equal(parse({ eventId: `${"a".repeat(32)} ${"b".repeat(31)}` }).success, true, "64 with one inner space");
      assert.equal(parse({ eventId: `${"a".repeat(32)} ${"b".repeat(32)}` }).success, false, "65 with one inner space");
    });
  }
});

describe("occurredAt: on or after 2024-01-01 UTC and no later than now + 1 h, at a fixed clock (A-8623)", () => {
  const EARLIEST = Date.UTC(2024, 0, 1);
  const LATEST = FIXED_NOW + 60 * 60 * 1000;

  for (const [name, parse] of BOTH) {
    it(`${name}: the lower bound is inclusive: 2024-01-01T00:00:00.000Z passes, 1 ms earlier is refused`, () => {
      assert.equal(iso(EARLIEST), "2024-01-01T00:00:00.000Z");
      assert.equal(parse({ occurredAt: iso(EARLIEST) }).success, true);
      assert.equal(parse({ occurredAt: iso(EARLIEST - 1) }).success, false);
      assert.equal(iso(EARLIEST - 1), "2023-12-31T23:59:59.999Z");
    });

    it(`${name}: the upper bound is inclusive: now + 1 h passes, 1 ms later is refused`, () => {
      assert.equal(iso(LATEST), "2026-12-06T13:00:00.000Z");
      assert.equal(parse({ occurredAt: iso(LATEST) }).success, true);
      assert.equal(parse({ occurredAt: iso(LATEST + 1) }).success, false);
      assert.equal(iso(LATEST + 1), "2026-12-06T13:00:00.001Z");
    });

    it(`${name}: now, a past instant after 2024 and a recent past all pass`, () => {
      for (const ms of [FIXED_NOW, FIXED_NOW - 1, Date.parse("2025-06-15T08:30:00.000Z"), EARLIEST + 1]) {
        const r = parse({ occurredAt: iso(ms) });
        assert.equal(r.success, true, `${iso(ms)}: ${JSON.stringify(r.error?.issues)}`);
      }
    });

    it(`${name}: far past and far future are refused (the epoch, 2023, a year ahead, 2099)`, () => {
      for (const occurredAt of ["1970-01-01T00:00:00.000Z", "2000-01-01T00:00:00Z", "2023-06-01T00:00:00Z", "2027-12-06T12:00:00Z", "2099-01-01T00:00:00.000Z"]) {
        assert.equal(parse({ occurredAt }).success, false, occurredAt);
      }
    });

    it(`${name}: the bound reads the clock at parse time (the same string flips as the clock moves)`, () => {
      const edge = iso(LATEST + 60_000); // 1 minute past the bound at FIXED_NOW
      assert.equal(parse({ occurredAt: edge }).success, false);
      mock.timers.setTime(FIXED_NOW + 120_000); // two minutes later it is inside
      try {
        assert.equal(parse({ occurredAt: edge }).success, true);
      } finally {
        mock.timers.setTime(FIXED_NOW);
      }
      assert.equal(parse({ occurredAt: edge }).success, false);
    });
  }
});
