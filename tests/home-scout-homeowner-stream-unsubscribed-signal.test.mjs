// `home-scout.homeowner_stream_unsubscribed` — Home Insight H-31 stream stop (v0.44.0).
//
// A homeowner on the Home Insight email-settings card (Home Scout HI-51) stops
// ONE nurture stream — the monthly Home Insight email — and nothing else
// (Rello HI-35 LeadStreamPreference.unsubscribedAt). Part B H-31 says the stop
// emits a signal; this is its key.
//
// CLASS (Platform KA ruling, 2026-11-29): NEGATIVE, not ENGAGEMENT. A homeowner
// turning the email off is a withdrawal; filed as ENGAGEMENT it would RAISE the
// person's engagement score at the moment they stepped back. Precedent:
// newsletter-studio.email_unsubscribed is NEGATIVE. It is milder than a
// person-level stop, so weight 3, priority LOW, goalShiftSemantics false,
// lifecycle active, exact key (no family).
//
// NEGATIVE is narrative-material by Rello's derived rule at ANY weight
// (isNarrativeMaterial), so the weight does not decide that; the category does.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as pkg from "../dist/index.js";

const {
  EXACT_REGISTRY,
  FAMILY_REGISTRY,
  isGoalShiftSignal,
  isNarrativeMaterial,
  listActiveSignalTypes,
  normalizeSignalType,
} = pkg;

const KEY = "home-scout.homeowner_stream_unsubscribed";

describe("home-scout.homeowner_stream_unsubscribed · registered, NEGATIVE, exact", () => {
  it("🔴 is an exact registered key that normalizes to itself", () => {
    assert.ok(EXACT_REGISTRY[KEY], `${KEY} is not in EXACT_REGISTRY`);
    assert.equal(EXACT_REGISTRY[KEY].type, KEY);
    assert.equal(normalizeSignalType(KEY), KEY);
  });

  it("🔴 NEGATIVE (never ENGAGEMENT), weight 3, LOW, no goal shift, active", () => {
    const entry = EXACT_REGISTRY[KEY];
    assert.ok(entry);
    assert.equal(entry.category, "NEGATIVE");
    assert.notEqual(entry.category, "ENGAGEMENT", "a withdrawal must not raise engagement");
    assert.equal(entry.weight, 3);
    assert.equal(entry.priority, "LOW");
    assert.equal(entry.goalShiftSemantics, false);
    assert.equal(entry.lifecycle, "active");
    assert.equal(isGoalShiftSignal(KEY), false);
  });

  it("is narrative-material by Rello's derived rule because it is NEGATIVE", () => {
    const entry = EXACT_REGISTRY[KEY];
    assert.ok(entry);
    assert.equal(isNarrativeMaterial(entry.category, entry.weight), true);
  });

  it("🔴 is an active key and in the dist keyset (the cross-language net)", () => {
    assert.ok(listActiveSignalTypes().includes(KEY));
    const keyset = JSON.parse(
      readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "signal-registry-keyset.json"),
        "utf8",
      ),
    );
    assert.ok(keyset.exactKeys.includes(KEY), `keyset missing ${KEY}`);
  });

  it("🔴 is an EXACT key only: no family is registered for it, so no sibling normalizes", () => {
    // A family registration would be a prefix that also catches siblings. None starts with the
    // key's stem, and families stay at 26 (the registry's own count test pins the number).
    assert.equal(Object.keys(FAMILY_REGISTRY).length, 26);
    assert.equal(
      Object.keys(FAMILY_REGISTRY).some((p) => p.startsWith("home-scout.homeowner_stream")),
      false,
    );
    for (const sibling of [`${KEY}.home-insight-monthly`, `${KEY}_x`, "home-scout.homeowner_stream_resubscribed"]) {
      assert.equal(normalizeSignalType(sibling), null, `${sibling} must not normalize`);
    }
  });

  it("the legacy `scout.` slug spelling folds to the same key, as for every home-scout key", () => {
    assert.equal(normalizeSignalType("scout.homeowner_stream_unsubscribed"), KEY);
  });
});

// ── Payload schema: strict, { stream } only ──────────────────────────────────
// A tenant (and a lead) never rides a signal payload: Rello takes both from the
// envelope and the ApiKey, as for home-scout.homeowner_loan_corrected, whose
// schema refuses both. The payload says only WHICH stream was stopped.
describe("home-scout.homeowner_stream_unsubscribed · payload schema (strict, { stream } only)", () => {
  const OK = { stream: "home-insight-monthly" };
  const schema = () => {
    assert.ok(pkg.homeScoutHomeownerStreamUnsubscribedDataSchema, "schema not exported");
    return pkg.homeScoutHomeownerStreamUnsubscribedDataSchema;
  };

  it("🔴 exports the type constant and the stream constant", () => {
    assert.equal(pkg.HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_SIGNAL_TYPE, KEY);
    assert.equal(pkg.HOME_SCOUT_HOMEOWNER_STREAM_UNSUBSCRIBED_STREAM, "home-insight-monthly");
  });

  it("🔴 { stream } parses and the parsed value equals the input", () => {
    assert.deepEqual(schema().parse(OK), OK);
  });

  it("🔴 a payload with tenantId is refused", () => {
    assert.equal(schema().safeParse({ ...OK, tenantId: "tenant_1" }).success, false);
  });

  it("🔴 a payload with leadId is refused", () => {
    assert.equal(schema().safeParse({ ...OK, leadId: "lead_1" }).success, false);
  });

  it("🔴 a payload with both leadId and tenantId (the old shape) is refused", () => {
    assert.equal(schema().safeParse({ ...OK, leadId: "lead_1", tenantId: "tenant_1" }).success, false);
  });

  it("🔴 any other unknown key is refused (strict)", () => {
    for (const extra of [{ email: "a@b.co" }, { reason: "too many" }, { frequency: "monthly" }, { x: 1 }]) {
      assert.equal(schema().safeParse({ ...OK, ...extra }).success, false, JSON.stringify(extra));
    }
  });

  it("🔴 stream is required", () => {
    assert.equal(schema().safeParse({}).success, false);
    assert.equal(schema().safeParse(null).success, false);
  });

  it("🔴 stream other than home-insight-monthly is refused", () => {
    for (const bad of ["", "Home-Insight-Monthly", "home-insight", "monthly", "nurture", 1, null]) {
      assert.equal(schema().safeParse({ stream: bad }).success, false, JSON.stringify(bad));
    }
  });
});
