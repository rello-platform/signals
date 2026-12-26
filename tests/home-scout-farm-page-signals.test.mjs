// Farms F-P1 (v0.48.0): the farm homeowner page's two signals, and `farmId` on
// the homeowner-hub booking request.
//
// Spec: RELLO-HOME-INSIGHT FARMS-SPEC-261211 §4.2 (signals row), §6 F-P1, and
// the units that use them: F-12 (Home Scout's public page `/{agentSlug}/h/{token}`
// emits them) and F-13 (Rello's handlers).
//
//   home-scout.farm_page_opened  a scan of the mailer's QR code opened the public
//                                page. ANONYMOUS: "Scanning the code doesn't tell
//                                Jordan who you are". The token only, no lead.
//   home-scout.farm_page_saved   the homeowner confirmed "Save my home page" (the
//                                one-use emailed link). The envelope carries the
//                                farm lead; not a request, not a marketing consent.
//   signal.tool.book-a-call.requested (source "homeowner-hub")
//                                the existing HI-59 booking request, now with an
//                                optional farmId (F-13: "the request/booking ...
//                                now carrying farmId").
//
// Until this version neither farm key was registered, and Rello's category
// resolver throws UnregisteredSignalTypeError for a type no entry names (Rello
// src/lib/signals/category.ts).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// A namespace import, so a name this version adds is `undefined` before it exists and each test fails on its own
// assertion (red first), instead of the whole file failing to load.
import * as pkg from "../dist/index.js";

const {
  EXACT_REGISTRY,
  FAMILY_REGISTRY,
  isGoalShiftSignal,
  isNarrativeMaterial,
  listActiveSignalTypes,
  lookupExact,
  lookupFamily,
  normalizeSignalType,
  shouldAblyBroadcast,
  HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE,
  HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE,
  HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE,
  homeScoutFarmPageOpenedDataSchema,
  homeScoutFarmPageSavedDataSchema,
  homeScoutHubBookingRequestDataSchema,
} = pkg;

const OPENED = "home-scout.farm_page_opened";
const SAVED = "home-scout.farm_page_saved";
const keyset = () =>
  JSON.parse(readFileSync(new URL("../dist/signal-registry-keyset.json", import.meta.url), "utf8"));

describe("home-scout.farm_page_opened · registered lead-less: SYSTEM, weight 1, no goal shift", () => {
  it("🔴 is an exact registered key that normalizes to itself (not a family member)", () => {
    assert.ok(EXACT_REGISTRY[OPENED], `${OPENED} is not in EXACT_REGISTRY`);
    assert.equal(EXACT_REGISTRY[OPENED].type, OPENED);
    assert.equal(normalizeSignalType(OPENED), OPENED);
    assert.ok(lookupExact(OPENED));
    assert.equal(lookupFamily(OPENED), undefined);
  });

  it("🔴 SYSTEM, weight 1, no priority, not goal-shifting, active, no overrides", () => {
    const entry = EXACT_REGISTRY[OPENED];
    assert.ok(entry);
    assert.equal(entry.category, "SYSTEM");
    assert.equal(entry.weight, 1);
    assert.equal(entry.priority, undefined);
    assert.equal(entry.goalShiftSemantics, false);
    assert.equal(entry.lifecycle, "active");
    assert.equal(entry.narrativeMaterialOverride, undefined);
    assert.equal(entry.ablyBroadcastOverride, undefined);
    assert.equal(entry.tier, undefined);
    assert.equal(isGoalShiftSignal(OPENED), false);
  });

  it("🔴 can never feed a lead: not narrative-material, not broadcast", () => {
    const entry = EXACT_REGISTRY[OPENED];
    assert.ok(entry);
    assert.equal(isNarrativeMaterial(entry.category, entry.weight), false);
    assert.equal(shouldAblyBroadcast(entry.priority), false);
  });

  it("🔴 has the shape of the lead-less precedent it follows on every axis (home-scout.pfp_intake_dead)", () => {
    const scan = EXACT_REGISTRY[OPENED];
    const precedent = EXACT_REGISTRY["home-scout.pfp_intake_dead"];
    assert.ok(scan && precedent);
    for (const k of ["category", "weight", "priority", "goalShiftSemantics", "lifecycle", "tier"]) {
      assert.equal(scan[k], precedent[k], k);
    }
  });

  it("🔴 is an active key and in the dist keyset", () => {
    assert.ok(listActiveSignalTypes().includes(OPENED));
    assert.ok(keyset().exactKeys.includes(OPENED));
    assert.equal(keyset().familyPrefixes.some((p) => OPENED.startsWith(p)), false);
  });
});

describe("home-scout.farm_page_opened · strict payload: the token and the time, no identity", () => {
  const FULL = { openedAt: "2026-12-11T15:04:05.000Z", pageToken: "q3VxH9cJ2mWb7sLk4TzR1A" };
  const parse = (v) => homeScoutFarmPageOpenedDataSchema.safeParse(v);

  it("🔴 exports the type constant", () => {
    assert.equal(HOME_SCOUT_FARM_PAGE_OPENED_SIGNAL_TYPE, OPENED);
  });

  it("🔴 accepts the token and the time", () => {
    assert.equal(parse(FULL).success, true);
  });

  it("🔴 refuses anything that could name the person or route to a lead", () => {
    for (const extra of [
      { leadId: "l" },
      { tenantId: "t" },
      { email: "a@b.c" },
      { phone: "8015550100" },
      { ownerName: "x" },
      { farmId: "f" },
      { parcelKey: "p" },
      { agentSlug: "ben" },
    ]) {
      assert.equal(parse({ ...FULL, ...extra }).success, false, `accepted ${Object.keys(extra)[0]}`);
    }
  });

  it("🔴 refuses a missing or empty field, and a time that is not an ISO-8601 UTC instant", () => {
    for (const k of ["openedAt", "pageToken"]) {
      const { [k]: _drop, ...rest } = FULL;
      assert.equal(parse(rest).success, false, `missing ${k}`);
      assert.equal(parse({ ...FULL, [k]: "" }).success, false, `empty ${k}`);
    }
    assert.equal(parse({ ...FULL, openedAt: "2026-12-11" }).success, false);
  });
});

describe("home-scout.farm_page_saved · registered lead-routed: BEHAVIORAL, weight 5, MEDIUM", () => {
  it("🔴 is an exact registered key that normalizes to itself (not a family member)", () => {
    assert.ok(EXACT_REGISTRY[SAVED], `${SAVED} is not in EXACT_REGISTRY`);
    assert.equal(EXACT_REGISTRY[SAVED].type, SAVED);
    assert.equal(normalizeSignalType(SAVED), SAVED);
    assert.ok(lookupExact(SAVED));
    assert.equal(lookupFamily(SAVED), undefined);
  });

  it("🔴 BEHAVIORAL, weight 5, MEDIUM, goal-shifting, active, no overrides; never SYSTEM (it is routed to the lead)", () => {
    const entry = EXACT_REGISTRY[SAVED];
    assert.ok(entry);
    assert.equal(entry.category, "BEHAVIORAL");
    assert.notEqual(entry.category, "SYSTEM");
    assert.equal(entry.weight, 5);
    assert.equal(entry.priority, "MEDIUM");
    assert.equal(entry.goalShiftSemantics, true);
    assert.equal(entry.lifecycle, "active");
    assert.equal(entry.narrativeMaterialOverride, undefined);
    assert.equal(entry.ablyBroadcastOverride, undefined);
    assert.equal(isGoalShiftSignal(SAVED), true);
  });

  it("🔴 is narrative-material by the derived rule (the timeline row) and not broadcast at MEDIUM", () => {
    const entry = EXACT_REGISTRY[SAVED];
    assert.ok(entry);
    assert.equal(isNarrativeMaterial(entry.category, entry.weight), true);
    assert.equal(shouldAblyBroadcast(entry.priority), false);
  });

  it("🔴 matches the homeowner's-own-act precedent on every axis (home-scout.homeowner_loan_corrected)", () => {
    const saved = EXACT_REGISTRY[SAVED];
    const precedent = EXACT_REGISTRY["home-scout.homeowner_loan_corrected"];
    assert.ok(saved && precedent);
    for (const k of ["category", "weight", "priority", "goalShiftSemantics", "lifecycle"]) {
      assert.equal(saved[k], precedent[k], k);
    }
  });

  it("🔴 is an active key and in the dist keyset", () => {
    assert.ok(listActiveSignalTypes().includes(SAVED));
    assert.ok(keyset().exactKeys.includes(SAVED));
  });
});

describe("home-scout.farm_page_saved · strict payload", () => {
  const FULL = { savedAt: "2026-12-11T15:09:00.000Z", agentSlug: "ben", farmId: "cmfarm0000000000000000001" };
  const parse = (v) => homeScoutFarmPageSavedDataSchema.safeParse(v);

  it("🔴 exports the type constant", () => {
    assert.equal(HOME_SCOUT_FARM_PAGE_SAVED_SIGNAL_TYPE, SAVED);
  });

  it("🔴 accepts the payload", () => {
    assert.equal(parse(FULL).success, true);
  });

  it("🔴 refuses a tenant or lead in the payload (the tenant is the ApiKey's, the lead the envelope's), and a contact", () => {
    for (const extra of [{ tenantId: "t" }, { leadId: "l" }, { email: "a@b.c" }, { phone: "8015550100" }]) {
      assert.equal(parse({ ...FULL, ...extra }).success, false, `accepted ${Object.keys(extra)[0]}`);
    }
  });

  it("🔴 refuses a missing or empty required field, and a time that is not an ISO-8601 UTC instant", () => {
    for (const k of ["savedAt", "agentSlug", "farmId"]) {
      const { [k]: _drop, ...rest } = FULL;
      assert.equal(parse(rest).success, false, `missing ${k}`);
      assert.equal(parse({ ...FULL, [k]: "" }).success, false, `empty ${k}`);
    }
    assert.equal(parse({ ...FULL, savedAt: "yesterday" }).success, false);
  });
});

describe("signal.tool.book-a-call.requested (homeowner-hub) · strict payload, optional farmId", () => {
  // Exactly what Home Scout builds today (HS src/lib/homeowner-hub/booking-request.ts buildHubBookingSignal).
  const TODAY = { source: "homeowner-hub", hostAgentId: "agent_host_1", agentId: "agent_page_1" };
  const parse = (v) => homeScoutHubBookingRequestDataSchema.safeParse(v);

  it("🔴 exports the type constant Home Scout and Rello already use", () => {
    assert.equal(HOME_SCOUT_HUB_BOOKING_REQUEST_SIGNAL_TYPE, "signal.tool.book-a-call.requested");
  });

  it("🔴 accepts today's wire unchanged, with and without a meeting type", () => {
    assert.equal(parse(TODAY).success, true);
    assert.equal(parse({ ...TODAY, meetingTypeSlug: "intro-call" }).success, true);
  });

  it("🔴 accepts a farm page's booking with its farmId, and refuses an empty one", () => {
    assert.equal(parse({ ...TODAY, farmId: "cmfarm0000000000000000001" }).success, true);
    assert.equal(parse({ ...TODAY, farmId: "" }).success, false);
  });

  it("🔴 refuses a booking with no host, or not from the homeowner hub", () => {
    const { hostAgentId: _h, ...hostless } = TODAY;
    assert.equal(parse(hostless).success, false);
    assert.equal(parse({ ...TODAY, hostAgentId: "" }).success, false);
    assert.equal(parse({ ...TODAY, source: "tool-page" }).success, false);
  });

  it("🔴 refuses a tenant or lead in the payload", () => {
    assert.equal(parse({ ...TODAY, tenantId: "t" }).success, false);
    assert.equal(parse({ ...TODAY, leadId: "l" }).success, false);
  });

  it("is not a new registry key: the type still resolves through the `signal.tool.` family", () => {
    assert.equal(EXACT_REGISTRY["signal.tool.book-a-call.requested"], undefined);
    assert.ok(lookupFamily("signal.tool.book-a-call.requested"));
  });
});

describe("the registry grew by exactly the two farm keys", () => {
  it("388 → 390 exact, 380 → 382 active, families unchanged at 26; v0.50.0 then 392 / 384; v0.51.0 393 / 385", () => {
    // v0.50.0 (RE-P2, +2 exact): home-scout.mail_invitation_opened + .homeowner_signup_requested, so 390 → 392, 382 → 384.
    assert.equal(Object.keys(EXACT_REGISTRY).length, 393);
    assert.equal(listActiveSignalTypes().length, 385);
    assert.equal(Object.keys(FAMILY_REGISTRY).length, 26);
    assert.equal(keyset().exactKeys.length, 385);
  });
});
