// `home-scout.homeowner_net_sheet_viewed` — Home Insight HI-76 (v0.47.0).
//
// A homeowner signed in to their Home Insight page gets a Seller Net-Sheet
// result ("what they'd walk away with"). Home Scout sends this once per
// homeowner per UTC day (idempotency key `hi-net-sheet-viewed:<leadId>:<day>`);
// Rello writes the timeline row "Looked at what they'd walk away with", adds a
// Five Before 9 reason and alerts the agent and the loan officer (spec
// RELLO-HOME-INSIGHT §10a items 5 + 13, the HI-76 block).
//
// Until this version the type was unregistered, and Rello's category resolver
// throws UnregisteredSignalTypeError for it (Rello src/lib/signals/category.ts).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  EXACT_REGISTRY,
  FAMILY_REGISTRY,
  isGoalShiftSignal,
  isNarrativeMaterial,
  listActiveSignalTypes,
  lookupExact,
  lookupFamily,
  normalizeSignalType,
  shouldAblyBroadcast,
  HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE,
  homeScoutHomeownerNetSheetViewedDataSchema,
} from "../dist/index.js";

const KEY = "home-scout.homeowner_net_sheet_viewed";

describe("home-scout.homeowner_net_sheet_viewed · registered READINESS, weight 6, HIGH", () => {
  it("🔴 is an exact registered key that normalizes to itself (not a family member)", () => {
    assert.ok(EXACT_REGISTRY[KEY], `${KEY} is not in EXACT_REGISTRY`);
    assert.equal(EXACT_REGISTRY[KEY].type, KEY);
    assert.equal(normalizeSignalType(KEY), KEY);
    assert.ok(lookupExact(KEY));
    assert.equal(lookupFamily(KEY), undefined);
  });

  it("🔴 READINESS, weight 6, HIGH, goal-shifting, active, no overrides", () => {
    const entry = EXACT_REGISTRY[KEY];
    assert.ok(entry);
    assert.equal(entry.category, "READINESS");
    assert.equal(entry.weight, 6);
    assert.equal(entry.priority, "HIGH");
    assert.equal(entry.goalShiftSemantics, true);
    assert.equal(entry.lifecycle, "active");
    assert.equal(entry.narrativeMaterialOverride, undefined);
    assert.equal(entry.ablyBroadcastOverride, undefined);
    assert.equal(isGoalShiftSignal(KEY), true);
  });

  it("🔴 is narrative-material by the derived rule and broadcasts at HIGH", () => {
    const entry = EXACT_REGISTRY[KEY];
    assert.ok(entry);
    assert.equal(isNarrativeMaterial(entry.category, entry.weight), true);
    assert.equal(shouldAblyBroadcast(entry.priority), true);
  });

  it("🔴 matches the net-sheet result signal it sits beside on every axis but priority", () => {
    const look = EXACT_REGISTRY[KEY];
    const calc = EXACT_REGISTRY["home-scout.net_sheet_calculated"];
    assert.ok(look && calc);
    assert.equal(look.category, calc.category);
    assert.equal(look.weight, calc.weight);
    assert.equal(look.goalShiftSemantics, calc.goalShiftSemantics);
  });

  it("🔴 is an active key and in the dist keyset (the cross-language net)", () => {
    assert.ok(listActiveSignalTypes().includes(KEY));
    const keyset = JSON.parse(readFileSync(new URL("../dist/signal-registry-keyset.json", import.meta.url), "utf8"));
    assert.ok(keyset.exactKeys.includes(KEY));
    assert.equal(keyset.familyPrefixes.some((p) => KEY.startsWith(p)), false);
  });

  it("the registry grew by exactly this key: 387 → 388 exact, 379 → 380 active, families unchanged at 26; v0.48.0 then 390 / 382; v0.50.0 then 392 / 384; v0.51.0 393 / 385", () => {
    // v0.48.0 (Farms F-P1, +2 exact): home-scout.farm_page_opened + .farm_page_saved, so 388 → 390, 380 → 382.
    // v0.50.0 (RE-P2, +2 exact): home-scout.mail_invitation_opened + .homeowner_signup_requested, so 390 → 392, 382 → 384.
    assert.equal(Object.keys(EXACT_REGISTRY).length, 393);
    assert.equal(listActiveSignalTypes().length, 385);
    assert.equal(Object.keys(FAMILY_REGISTRY).length, 26);
  });
});

describe("home-scout.homeowner_net_sheet_viewed · strict payload (Home Scout's v1 contract)", () => {
  const FULL = {
    viewedAt: "2026-12-10T17:30:00.000Z",
    agentSlug: "ben",
    interactionId: "cmb0x1y2z3a4b5c6d7e8f9g0h",
    toolSource: "homeowner-hub",
    estimatedSalePrice: 450000,
    netProceeds: 123456,
  };
  const parse = (v) => homeScoutHomeownerNetSheetViewedDataSchema.safeParse(v);

  it("🔴 exports the type constant", () => {
    assert.equal(HOME_SCOUT_HOMEOWNER_NET_SHEET_VIEWED_SIGNAL_TYPE, KEY);
  });

  it("🔴 accepts the full payload, and the payload without either figure (missing figures are left out)", () => {
    assert.equal(parse(FULL).success, true);
    const { estimatedSalePrice: _s, netProceeds: _n, ...bare } = FULL;
    assert.equal(parse(bare).success, true);
    assert.equal(parse({ ...bare, netProceeds: -12000 }).success, true, "owing more than the sale clears is a real figure");
  });

  it("🔴 refuses a tenant or lead in the payload (the tenant is the ApiKey's, the lead the envelope's)", () => {
    assert.equal(parse({ ...FULL, tenantId: "t" }).success, false);
    assert.equal(parse({ ...FULL, leadId: "l" }).success, false);
  });

  it("🔴 refuses a missing or empty required field", () => {
    for (const k of ["viewedAt", "agentSlug", "interactionId", "toolSource"]) {
      const { [k]: _drop, ...rest } = FULL;
      assert.equal(parse(rest).success, false, `missing ${k}`);
      assert.equal(parse({ ...FULL, [k]: "" }).success, false, `empty ${k}`);
    }
  });

  it("🔴 refuses a viewedAt that is not an ISO-8601 UTC instant", () => {
    assert.equal(parse({ ...FULL, viewedAt: "yesterday" }).success, false);
    assert.equal(parse({ ...FULL, viewedAt: "2026-12-10" }).success, false);
  });

  it("🔴 refuses a figure that is not a finite number (never a string, null or NaN)", () => {
    assert.equal(parse({ ...FULL, netProceeds: "123456" }).success, false);
    assert.equal(parse({ ...FULL, netProceeds: null }).success, false);
    assert.equal(parse({ ...FULL, estimatedSalePrice: Number.NaN }).success, false);
    assert.equal(parse({ ...FULL, estimatedSalePrice: Number.POSITIVE_INFINITY }).success, false);
  });
});
