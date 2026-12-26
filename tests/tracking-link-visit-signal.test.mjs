// ─────────────────────────────────────────────────────────────────────────────
// PLATFORM TRACKING — `tracking.link_visit` (v0.46.0; Platform KA prompts 3054 / 3064).
//
// The tracking engine tells Rello that a person reached a page from a Growth
// email: ONE signal per click, when the click's fresh visit answer is `ok`
// (a page.view within the engine's 10-minute rule, then the token resolved to a
// lead). Rello's Growth handler stamps the send (humanClickAt) from it.
//
// Envelope (outside this payload): tenantId, leadId, timestamp = visitAt,
// idempotencyKey = `link_visit:<clickId>`.
// Payload: { recipientId, clickId, rg, visitAt }, strict (KA 3065: no recipientKind;
// Rello looks the id up the way its resolver does). No address, token, IP or
// user agent can ride along.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as pkg from "../dist/index.js";

const KEY = "tracking.link_visit";
const VISIT_AT = "2026-12-08T00:41:12.345Z";
const valid = () => ({
  recipientId: "cmgx1entrysend0000000001",
  clickId: "Zr3k9-QpL_2",
  rg: "gcmp_821d0000",
  visitAt: VISIT_AT,
});
const schema = () => pkg.trackingLinkVisitDataSchema;
const parse = (v) => schema().safeParse(v);
const refusedPaths = (v) => {
  const r = parse(v);
  assert.equal(r.success, false, `expected a refusal for ${JSON.stringify(v)}`);
  return r.error.issues;
};

describe("tracking.link_visit — registry (v0.46.0)", () => {
  it("is a registered, active, exact canonical key that normalizes to itself", () => {
    const e = pkg.EXACT_REGISTRY[KEY];
    assert.ok(e, `${KEY} is not in EXACT_REGISTRY`);
    assert.equal(e.type, KEY);
    assert.equal(e.lifecycle, "active");
    assert.equal(pkg.normalizeSignalType(KEY), KEY);
    assert.equal(pkg.normalizeSignalType(KEY.toUpperCase()), KEY);
    assert.ok(pkg.listActiveSignalTypes().includes(KEY));
  });

  it("is per-lead ENGAGEMENT routed to Growth: not SYSTEM, no goal shift, never narrative-material, never an Ably push", () => {
    const e = pkg.EXACT_REGISTRY[KEY];
    assert.equal(e.category, "ENGAGEMENT");
    assert.notEqual(e.category, "SYSTEM");
    assert.equal(e.goalShiftSemantics, false);
    assert.equal(e.priority, "MEDIUM");
    assert.ok(e.weight >= 1 && e.weight <= 5, `weight ${e.weight}`);
    assert.equal(pkg.isNarrativeMaterial(e.category, e.weight), false);
    assert.equal(pkg.shouldAblyBroadcast(e.priority), false);
  });

  it("is in the emitted keyset (dist/signal-registry-keyset.json)", () => {
    const keyset = JSON.parse(readFileSync(new URL("../dist/signal-registry-keyset.json", import.meta.url), "utf8"));
    assert.ok(keyset.exactKeys.includes(KEY));
  });

  it("the registry grew by exactly this key: 386 → 387 exact, 378 → 379 active, families unchanged at 26; v0.47.0 then 388 / 380; v0.48.0 then 390 / 382; v0.50.0 then 392 / 384; v0.51.0 393 / 385", () => {
    // v0.47.0 (Home Insight HI-76, +1 exact): home-scout.homeowner_net_sheet_viewed, so 387 → 388, 379 → 380.
    // v0.48.0 (Farms F-P1, +2 exact): home-scout.farm_page_opened + .farm_page_saved, so 388 → 390, 380 → 382.
    // v0.50.0 (RE-P2, +2 exact): home-scout.mail_invitation_opened + .homeowner_signup_requested, so 390 → 392, 382 → 384.
    assert.equal(Object.keys(pkg.EXACT_REGISTRY).length, 393);
    assert.equal(pkg.listActiveSignalTypes().length, 385);
    assert.equal(Object.keys(pkg.FAMILY_REGISTRY).length, 26);
  });
});

describe("tracking.link_visit — exports", () => {
  it("names the type and the idempotency key", () => {
    assert.equal(pkg.TRACKING_LINK_VISIT_SIGNAL_TYPE, KEY);
    assert.equal(pkg.trackingLinkVisitIdempotencyKey("Zr3k9-QpL_2"), "link_visit:Zr3k9-QpL_2");
  });

  it("the idempotency key is the same for one click on every call and distinct per click", () => {
    const k = pkg.trackingLinkVisitIdempotencyKey;
    assert.equal(k("abc"), k("abc"));
    assert.notEqual(k("abc"), k("abd"));
  });

  it("the idempotency key refuses a click id the schema would refuse (never a key for a click that cannot be sent)", () => {
    // A missing export would also "throw" below (TypeError: not a function), so the export is asserted first.
    assert.equal(typeof pkg.trackingLinkVisitIdempotencyKey, "function");
    for (const bad of ["", "a b", "a.b", "x".repeat(65), undefined, null, 5]) {
      assert.throws(() => pkg.trackingLinkVisitIdempotencyKey(bad), /clickId/, `accepted ${JSON.stringify(bad)}`);
    }
    assert.equal(pkg.trackingLinkVisitIdempotencyKey("x".repeat(64)), `link_visit:${"x".repeat(64)}`);
  });
});

describe("tracking.link_visit — payload schema", () => {
  it("accepts the contract's payload, exactly as given", () => {
    const r = parse(valid());
    assert.equal(r.success, true, JSON.stringify(r.error?.issues));
    assert.deepEqual(r.data, valid());
  });

  it("accepts rg null (a link with no campaign)", () => {
    assert.equal(parse({ ...valid(), rg: null }).success, true);
  });

  it("accepts a visitAt with an offset", () => {
    assert.equal(parse({ ...valid(), visitAt: "2026-12-07T17:41:12-07:00" }).success, true);
  });

  for (const field of ["recipientId", "clickId", "rg", "visitAt"]) {
    it(`refuses a payload missing ${field} (null is not absent)`, () => {
      const v = valid();
      delete v[field];
      const issues = refusedPaths(v);
      assert.ok(issues.some((i) => i.path[0] === field), JSON.stringify(issues));
    });
  }

  for (const [extra, value] of [
    ["leadId", "lead_1"],
    ["tenantId", "tenant_1"],
    ["token", "r1.abc.def"],
    ["r", "r1.abc.def"],
    ["email", "x@example.com"],
    ["ip", "203.0.113.9"],
    ["userAgent", "Mozilla/5.0"],
    ["uaClass", "browser"],
    ["campaignId", "gcmp_1"],
    ["recipientKind", "growth_entry_send"],
    ["recipientKind", null],
  ]) {
    it(`refuses an extra key: ${extra} = ${JSON.stringify(value)}`, () => {
      const issues = refusedPaths({ ...valid(), [extra]: value });
      assert.ok(issues.some((i) => i.code === "unrecognized_keys"), JSON.stringify(issues));
    });
  }

  it("refuses an id that is not the engine's id shape (recipientId, clickId, rg)", () => {
    for (const field of ["recipientId", "clickId", "rg"]) {
      for (const bad of ["", "has space", "a.b", "x".repeat(65), "a/b", 7]) refusedPaths({ ...valid(), [field]: bad });
    }
    // 64 is the edge that still passes
    assert.equal(parse({ ...valid(), clickId: "x".repeat(64), recipientId: "y".repeat(64), rg: "z".repeat(64) }).success, true);
  });

  it("refuses a recipientId, clickId or visitAt of null (only rg may be null)", () => {
    refusedPaths({ ...valid(), recipientId: null });
    refusedPaths({ ...valid(), clickId: null });
    refusedPaths({ ...valid(), visitAt: null });
  });

  it("refuses a visitAt that is not an ISO-8601 instant", () => {
    for (const bad of ["2026-12-08", "yesterday", "", "2026-12-08 00:41:12", 1765154472000]) refusedPaths({ ...valid(), visitAt: bad });
  });

  it("refuses anything that is not a plain object", () => {
    for (const bad of [null, undefined, "x", 1, []]) assert.equal(parse(bad).success, false);
  });
});
