// Platform 6278: PathfinderPro sends this when a buyer asks to be called off a shared bank-statement comparison.
// Rello throws for a type no registry entry names, so it must be registered, classed as its sister is.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EXACT_REGISTRY, isGoalShiftSignal, listActiveSignalTypes, normalizeSignalType } from "../dist/index.js";

const TYPE = "pathfinder-pro.bankstatement_scenario_borrower_interest";

describe(TYPE, () => {
  it("is registered, active and classed exactly as pathfinder-pro.borrower_interest", () => {
    const { type, ...axes } = EXACT_REGISTRY[TYPE];
    const { type: _sister, ...sister } = EXACT_REGISTRY["pathfinder-pro.borrower_interest"];
    assert.equal(type, TYPE);
    assert.deepEqual(axes, sister);
    assert.equal(normalizeSignalType(TYPE), TYPE);
    assert.equal(isGoalShiftSignal(TYPE), true);
    assert.ok(listActiveSignalTypes().includes(TYPE));
  });
});
