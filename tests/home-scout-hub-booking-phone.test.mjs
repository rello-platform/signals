// Farms F-12 (v0.49.0, Platform KA prompt 3387): the farm page's "Ask Jordan about financing" card asks for a phone and a
// preferred time, and the homeowner-hub booking request must carry both to Rello (FARM-PAGE-CONTRACT-261211.md, "The
// request card": "add optional `phone` and `preferredTime` to `homeScoutHubBookingRequestDataSchema`"; FARMS-SPEC-261211
// KA 645 rulings on F-12, item 2). Rello's booking handler reads them in F-13.
//
//   phone          OPTIONAL: exactly 10 digits, as Home Scout normalizes it (HS src/lib/farm-page/calc.ts
//                  `tenDigitPhone`: formatting stripped, a leading 1 dropped). Nothing else: no punctuation, no +1.
//   preferredTime  OPTIONAL: a non-empty string with no leading or trailing whitespace, at most 200 characters (the
//                  contract sets no rule for this field; 200 is its bound for text elsewhere: "Text is ≤ 200 characters").
//                  Home Scout sends one of its card's choices ("Weekday mornings", "Weekday evenings", "Weekends").
//
// Every other key is still refused (`.strict()`), and a payload without the two fields parses as before.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as pkg from "../dist/index.js";

const { homeScoutHubBookingRequestDataSchema, EXACT_REGISTRY, FAMILY_REGISTRY, listActiveSignalTypes } = pkg;

// Exactly what Home Scout builds today (HS src/lib/homeowner-hub/booking-request.ts buildHubBookingSignal), plus a farm.
const TODAY = { source: "homeowner-hub", hostAgentId: "agent_host_1", agentId: "agent_page_1" };
const FARM = { ...TODAY, farmId: "cmfarm0000000000000000001" };
const parse = (v) => homeScoutHubBookingRequestDataSchema.safeParse(v);

describe("signal.tool.book-a-call.requested (homeowner-hub) · optional phone and preferredTime (Farms F-12)", () => {
  it("🔴 accepts a farm card's request with phone + preferredTime, and keeps both values unchanged", () => {
    const r = parse({ ...FARM, phone: "8015550100", preferredTime: "Weekday evenings" });
    assert.equal(r.success, true, JSON.stringify(r.error?.issues ?? null));
    assert.equal(r.data.phone, "8015550100");
    assert.equal(r.data.preferredTime, "Weekday evenings");
  });

  it("🔴 accepts each field alone, and each of Home Scout's three choices", () => {
    assert.equal(parse({ ...TODAY, phone: "8015550100" }).success, true);
    for (const t of ["Weekday mornings", "Weekday evenings", "Weekends"]) {
      assert.equal(parse({ ...TODAY, preferredTime: t }).success, true, t);
    }
  });

  it("absent fields pass: today's wire and a farm booking parse as before", () => {
    assert.equal(parse(TODAY).success, true);
    assert.equal(parse(FARM).success, true);
    assert.equal(parse({ ...TODAY, meetingTypeSlug: "intro-call" }).success, true);
  });

  it("refuses a phone that is not exactly 10 digits", () => {
    for (const phone of [
      "801555010", // 9 digits
      "18015550100", // 11 digits (Home Scout drops the leading 1 before sending)
      "801555010a", // a letter
      "(801) 555-0100", // punctuation and a space
      "801-555-0100",
      "+18015550100",
      " 8015550100",
      "8015550100 ",
      "８０１５５５０１００", // full-width digits
      "",
    ]) {
      assert.equal(parse({ ...TODAY, phone }).success, false, JSON.stringify(phone));
    }
    assert.equal(parse({ ...TODAY, phone: 8015550100 }).success, false, "a number, not a string");
    assert.equal(parse({ ...TODAY, phone: null }).success, false, "null");
  });

  it("refuses an empty, padded, over-long or non-string preferredTime", () => {
    for (const preferredTime of ["", " ", " Weekends", "Weekends ", "x".repeat(201)]) {
      assert.equal(parse({ ...TODAY, preferredTime }).success, false, JSON.stringify(preferredTime.slice(0, 20)));
    }
    assert.equal(parse({ ...TODAY, preferredTime: "x".repeat(200) }).success, true, "200 characters is the bound");
    assert.equal(parse({ ...TODAY, preferredTime: 9 }).success, false, "a number");
    assert.equal(parse({ ...TODAY, preferredTime: null }).success, false, "null");
  });

  it("stays strict for every other key: no tenant, lead, email or name rides along", () => {
    const withBoth = { ...FARM, phone: "8015550100", preferredTime: "Weekends" };
    for (const extra of ["tenantId", "leadId", "email", "name", "phoneNumber", "preferred_time"]) {
      assert.equal(parse({ ...withBoth, [extra]: "x" }).success, false, extra);
    }
  });

  it("is still not a registry key, and the counts did not move (no new signal type)", () => {
    assert.equal(EXACT_REGISTRY["signal.tool.book-a-call.requested"], undefined);
    // v0.50.0 (RE-P2, +2 exact): home-scout.mail_invitation_opened + .homeowner_signup_requested, so 390 → 392, 382 → 384 (the phone fields moved nothing).
    assert.equal(Object.keys(EXACT_REGISTRY).length, 392);
    assert.equal(listActiveSignalTypes().length, 384);
    assert.equal(Object.keys(FAMILY_REGISTRY).length, 26);
  });
});
