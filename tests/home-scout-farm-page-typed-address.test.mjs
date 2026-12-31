// The typed web address (v0.52.0): a farm's mailer prints the home's own web address beside the QR code, and somebody
// types it. `home-scout.farm_page_opened` takes a second payload for that opening: no page token, because Home Scout
// never has the code of a page that was opened by its address. The code's own payload is unchanged.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as pkg from "../dist/index.js";

const { homeScoutFarmPageOpenedDataSchema, EXACT_REGISTRY } = pkg;
const AT = "2026-12-31T15:04:05.000Z";
const TYPED = { openedAt: AT, farmHomeId: "cmja1b2c3000008l4f7g8h9k2", openedBy: "address" };
const CODE = { openedAt: AT, pageToken: "q3VxH9cJ2mWb7sLk4TzR1A" };
const ok = (v) => homeScoutFarmPageOpenedDataSchema.safeParse(v).success;

describe("home-scout.farm_page_opened by a typed web address", () => {
  it("🔴 accepts the home's id, the time and that it was the address", () => {
    assert.equal(ok(TYPED), true);
    assert.deepEqual(homeScoutFarmPageOpenedDataSchema.parse(TYPED), TYPED);
  });

  it("the code's payload is accepted exactly as before, and comes back unchanged", () => {
    assert.equal(ok(CODE), true);
    assert.deepEqual(homeScoutFarmPageOpenedDataSchema.parse(CODE), CODE);
  });

  it("🔴 one opening is one or the other: the printed code never rides a typed opening, nor its fields a scan", () => {
    assert.equal(ok(TYPED), true);
    assert.equal(ok({ ...TYPED, pageToken: CODE.pageToken }), false, "typed with the code");
    assert.equal(ok({ ...CODE, farmHomeId: TYPED.farmHomeId }), false, "a scan with a home id");
    assert.equal(ok({ ...CODE, openedBy: "address" }), false, "a scan that says address");
    assert.equal(ok({ openedAt: AT, farmHomeId: TYPED.farmHomeId }), false, "a home id without how it was opened");
  });

  it("🔴 refuses a missing or empty field, another way of opening, and a time that is not a UTC instant", () => {
    assert.equal(ok(TYPED), true);
    for (const k of Object.keys(TYPED)) {
      const { [k]: _drop, ...rest } = TYPED;
      assert.equal(ok(rest), false, `missing ${k}`);
      assert.equal(ok({ ...TYPED, [k]: "" }), false, `empty ${k}`);
      assert.equal(ok({ ...TYPED, [k]: null }), false, `null ${k}`);
    }
    for (const openedBy of ["code", "scan", "ADDRESS", "typed"]) assert.equal(ok({ ...TYPED, openedBy }), false, openedBy);
    assert.equal(ok({ ...TYPED, openedAt: "2026-12-31" }), false, "a day");
  });

  it("🔴 takes only the shape of a home's id: no name, email, street, typed address or page token goes through it", () => {
    assert.equal(ok(TYPED), true);
    assert.equal(TYPED.farmHomeId.length, 25);
    for (const farmHomeId of [
      "Ava Example",
      "ava@example.test",
      "caroline@example.test",
      "C123456", // zod's own .cuid() takes this one
      "cedar",
      "1482 E Maple Hollow Dr",
      "1482-maple",
      CODE.pageToken,
      "fh_1",
      TYPED.farmHomeId.toUpperCase(),
      `C${TYPED.farmHomeId.slice(1)}`,
      `d${TYPED.farmHomeId.slice(1)}`,
      TYPED.farmHomeId.slice(0, 24),
      `${TYPED.farmHomeId}a`,
      ` ${TYPED.farmHomeId}`,
      `${TYPED.farmHomeId}\n`,
      `${TYPED.farmHomeId.slice(0, 24)}-`,
      `${TYPED.farmHomeId}\nAva Example`,
    ]) {
      assert.equal(ok({ ...TYPED, farmHomeId }), false, `accepted ${JSON.stringify(farmHomeId)}`);
    }
  });

  it("🔴 has no field for what was typed, nor for anything that could name the person or route to a lead", () => {
    assert.equal(ok(TYPED), true);
    for (const extra of ["typed", "webAddress", "address", "street", "leadId", "tenantId", "email", "phone", "ownerName", "farmId", "parcelKey", "agentSlug"]) {
      assert.equal(ok({ ...TYPED, [extra]: "x" }), false, `accepted ${extra}`);
    }
  });

  it("is the same registered signal: SYSTEM, leadless, weight 1", () => {
    const entry = EXACT_REGISTRY["home-scout.farm_page_opened"];
    assert.equal(entry.category, "SYSTEM");
    assert.equal(entry.weight, 1);
    assert.equal(entry.goalShiftSemantics, false);
  });
});
