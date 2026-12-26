// Home Insight for real estate agents, RE-P2 (v0.50.0): the mailed invitation's scan, the start page's sign-in
// request, the mail piece on the homeowner-hub booking request, and the loan balance's state on the net-sheet look.
//
// Spec: RELLO-HOME-INSIGHT RE-AGENTS-SPEC-261213 revision 14, RE-P2 and the Signals row of the contract table.
// Used by RE-30 (Rello's handlers) and RE-27b (Home Scout's sends, after RE-30 is live).
//
//   home-scout.mail_invitation_opened      a scan of the QR code on a mailed piece. ANONYMOUS: the piece (and its
//                                          campaign), never a person.
//   home-scout.homeowner_signup_requested  someone asked for a sign-in link on an agent's public start page. Nothing is
//                                          confirmed and anyone can type any address, so it is leadless too (KA 4395).
//   signal.tool.book-a-call.requested      (source "homeowner-hub") now with an optional pieceId (H-1992).
//   home-scout.homeowner_net_sheet_viewed  now with an optional balanceState (RE-10).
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
  homeScoutHomeownerNetSheetViewedDataSchema,
  homeScoutHubBookingRequestDataSchema,
} = pkg;

const OPENED = "home-scout.mail_invitation_opened";
const REQUESTED = "home-scout.homeowner_signup_requested";
const PRECEDENT = "home-scout.farm_page_opened";
const PIECE = "cmpiece000000000000000001";
const CAMPAIGN = "cmcampaign0000000000000001";
/** Instants that are not ISO-8601 in UTC: a date alone, an offset, a local time, words, a number, an empty string. */
const NOT_ISO_UTC = ["2026-12-15", "2026-12-15T10:00:00-07:00", "2026-12-15T10:00:00", "yesterday", 1765792800000, ""];

const keyset = () =>
  JSON.parse(readFileSync(new URL("../dist/signal-registry-keyset.json", import.meta.url), "utf8"));

for (const KEY of [OPENED, REQUESTED]) {
  describe(`${KEY} · registered lead-less: SYSTEM, weight 1, no goal shift`, () => {
    it("🔴 resolves to its own exact entry (not a family member)", () => {
      assert.ok(EXACT_REGISTRY[KEY], `${KEY} is not in EXACT_REGISTRY`);
      assert.equal(EXACT_REGISTRY[KEY].type, KEY);
      assert.equal(normalizeSignalType(KEY), KEY);
      assert.equal(lookupExact(KEY), EXACT_REGISTRY[KEY]);
      assert.equal(lookupFamily(KEY), undefined);
    });

    it("🔴 SYSTEM, weight 1, no priority, not goal-shifting, active, no overrides", () => {
      const entry = EXACT_REGISTRY[KEY];
      assert.ok(entry);
      assert.equal(entry.category, "SYSTEM");
      assert.equal(entry.weight, 1);
      assert.equal(entry.priority, undefined);
      assert.equal(entry.goalShiftSemantics, false);
      assert.equal(entry.lifecycle, "active");
      assert.equal(entry.narrativeMaterialOverride, undefined);
      assert.equal(entry.ablyBroadcastOverride, undefined);
      assert.equal(entry.tier, undefined);
      assert.equal(isGoalShiftSignal(KEY), false);
    });

    it("🔴 can never feed a lead: not narrative-material, not broadcast", () => {
      const entry = EXACT_REGISTRY[KEY];
      assert.ok(entry);
      assert.equal(isNarrativeMaterial(entry.category, entry.weight), false);
      assert.equal(shouldAblyBroadcast(entry.priority), false);
    });

    it(`🔴 is the same entry as ${PRECEDENT} apart from its key`, () => {
      const entry = EXACT_REGISTRY[KEY];
      assert.ok(entry);
      assert.deepEqual({ ...entry, type: null }, { ...EXACT_REGISTRY[PRECEDENT], type: null });
    });

    it("🔴 is an active key and in the dist keyset", () => {
      assert.ok(listActiveSignalTypes().includes(KEY));
      assert.ok(keyset().exactKeys.includes(KEY));
      assert.equal(keyset().familyPrefixes.some((p) => KEY.startsWith(p)), false);
    });
  });
}

describe("home-scout.mail_invitation_opened · strict payload: the piece and the time, no identity", () => {
  const FULL = { openedAt: "2026-12-15T15:04:05.000Z", pieceId: PIECE, campaignId: CAMPAIGN };
  const parse = (v) => pkg.homeScoutMailInvitationOpenedDataSchema.safeParse(v);

  it("🔴 exports the type constant", () => {
    assert.equal(pkg.HOME_SCOUT_MAIL_INVITATION_OPENED_SIGNAL_TYPE, OPENED);
  });

  it("🔴 accepts the body whole, unchanged, and without the campaign", () => {
    assert.deepEqual(parse(FULL).data, FULL);
    const { campaignId: _c, ...bare } = FULL;
    assert.deepEqual(parse(bare).data, bare);
  });

  it("🔴 refuses anything that could name the person, or an unknown key", () => {
    for (const extra of ["tenantId", "leadId", "email", "phone", "ownerName", "address", "inviteToken", "agentSlug", "somethingElse"]) {
      assert.equal(parse({ ...FULL, [extra]: "x" }).success, false, `accepted ${extra}`);
    }
  });

  it("🔴 refuses a missing or empty pieceId, an empty or null campaignId, and a missing time", () => {
    const { pieceId: _p, ...noPiece } = FULL;
    const { openedAt: _o, ...noTime } = FULL;
    assert.equal(parse(noPiece).success, false);
    assert.equal(parse({ ...FULL, pieceId: "" }).success, false);
    assert.equal(parse({ ...FULL, campaignId: "" }).success, false);
    assert.equal(parse({ ...FULL, campaignId: null }).success, false);
    assert.equal(parse(noTime).success, false);
  });

  it("🔴 refuses an openedAt that is not an ISO-8601 UTC instant", () => {
    for (const bad of NOT_ISO_UTC) assert.equal(parse({ ...FULL, openedAt: bad }).success, false, String(bad));
  });
});

describe("home-scout.homeowner_signup_requested · strict payload: no email, address or nonce", () => {
  const FULL = { requestedAt: "2026-12-15T15:04:05.000Z", agentSlug: "sample-agent", campaignId: CAMPAIGN };
  const parse = (v) => pkg.homeScoutHomeownerSignupRequestedDataSchema.safeParse(v);

  it("🔴 exports the type constant", () => {
    assert.equal(pkg.HOME_SCOUT_HOMEOWNER_SIGNUP_REQUESTED_SIGNAL_TYPE, REQUESTED);
  });

  it("🔴 accepts the body whole, unchanged, and without the campaign", () => {
    assert.deepEqual(parse(FULL).data, FULL);
    const { campaignId: _c, ...bare } = FULL;
    assert.deepEqual(parse(bare).data, bare);
  });

  it("🔴 refuses what the person typed, an identity, the link's nonce, a piece, or an unknown key", () => {
    for (const extra of ["tenantId", "leadId", "email", "address", "phone", "name", "nonce", "clientRequestId", "pieceId", "somethingElse"]) {
      assert.equal(parse({ ...FULL, [extra]: "x" }).success, false, `accepted ${extra}`);
    }
  });

  it("🔴 refuses a missing or empty required field, and an empty or null campaignId", () => {
    for (const k of ["requestedAt", "agentSlug"]) {
      const { [k]: _drop, ...rest } = FULL;
      assert.equal(parse(rest).success, false, `missing ${k}`);
      assert.equal(parse({ ...FULL, [k]: "" }).success, false, `empty ${k}`);
    }
    assert.equal(parse({ ...FULL, campaignId: "" }).success, false);
    assert.equal(parse({ ...FULL, campaignId: null }).success, false);
  });

  it("🔴 refuses a requestedAt that is not an ISO-8601 UTC instant", () => {
    for (const bad of NOT_ISO_UTC) assert.equal(parse({ ...FULL, requestedAt: bad }).success, false, String(bad));
  });
});

describe("signal.tool.book-a-call.requested (homeowner-hub) · optional pieceId", () => {
  const TODAY = { source: "homeowner-hub", hostAgentId: "agent_host_1", agentId: "agent_page_1" };
  const FARM = { ...TODAY, meetingTypeSlug: "intro-call", farmId: "cmfarm0000000000000000001", phone: "8015550100", preferredTime: "Weekends" };
  const parse = (v) => homeScoutHubBookingRequestDataSchema.safeParse(v);

  it("every v0.49.0 body still parses, unchanged", () => {
    assert.deepEqual(parse(TODAY).data, TODAY);
    assert.deepEqual(parse(FARM).data, FARM);
  });

  it("🔴 accepts a booking from a session saved through a mail piece, with and without a farm", () => {
    assert.deepEqual(parse({ ...TODAY, pieceId: PIECE }).data, { ...TODAY, pieceId: PIECE });
    assert.deepEqual(parse({ ...FARM, pieceId: PIECE }).data, { ...FARM, pieceId: PIECE });
  });

  it("refuses an empty, null or non-string pieceId, and is still strict for every other key", () => {
    for (const bad of ["", null, 7]) assert.equal(parse({ ...TODAY, pieceId: bad }).success, false, String(bad));
    for (const extra of ["tenantId", "leadId", "email", "campaignId", "piece_id"]) {
      assert.equal(parse({ ...TODAY, [extra]: "x" }).success, false, `accepted ${extra}`);
    }
  });
});

describe("home-scout.homeowner_net_sheet_viewed · optional balanceState", () => {
  const BARE = { viewedAt: "2026-12-15T17:30:00.000Z", agentSlug: "sample-agent", interactionId: "cminteraction00000000001", toolSource: "homeowner-hub" };
  const FULL = { ...BARE, estimatedSalePrice: 450000, netProceeds: 123456 };
  const parse = (v) => homeScoutHomeownerNetSheetViewedDataSchema.safeParse(v);

  it("every v0.49.0 body still parses, unchanged (balanceState absent)", () => {
    assert.deepEqual(parse(FULL).data, FULL);
    assert.deepEqual(parse(BARE).data, BARE);
  });

  for (const state of ["entered", "not_entered", "cleared"]) {
    it(`🔴 accepts balanceState "${state}"`, () => {
      assert.deepEqual(parse({ ...BARE, balanceState: state }).data, { ...BARE, balanceState: state });
    });
  }

  it("refuses any other string, Home Scout's internal number codes, null and empty", () => {
    for (const bad of ["unknown", "Entered", "not-entered", "ENTERED", "", 0, 1, 2, null, true]) {
      assert.equal(parse({ ...FULL, balanceState: bad }).success, false, String(bad));
    }
  });

  it("is still strict: a tenant, lead, balance or unknown key is refused", () => {
    for (const extra of ["tenantId", "leadId", "email", "mortgageBalance", "balance_state"]) {
      assert.equal(parse({ ...FULL, [extra]: "x" }).success, false, `accepted ${extra}`);
    }
  });
});

describe("the registry grew by exactly the two RE-P2 keys", () => {
  it("🔴 390 → 392 exact, 382 → 384 active, families unchanged at 26; v0.51.0 393 / 385", () => {
    assert.equal(Object.keys(EXACT_REGISTRY).length, 393);
    assert.equal(listActiveSignalTypes().length, 385);
    assert.equal(Object.keys(FAMILY_REGISTRY).length, 26);
    assert.equal(keyset().exactKeys.length, 385);
  });
});
