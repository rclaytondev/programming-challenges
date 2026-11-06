import { describe, it } from "mocha";
import { DifferentYToriangulation, Problem780 } from "./toriangulations.mjs";
import { assert } from "chai";

describe("Problem780.numToriangulations", () => {
	it("can compute the number of toriangulations with at most 4 triangles", () => {
		const toriangulations = Problem780.toriangulations(4, "upper-bound", true);
		toriangulations.assertCorrectLength();
		assert.equal(toriangulations.length, 6);
	});
	it("can compute the number of toriangulations with 6 triangles", () => {
		const toriangulations = Problem780.toriangulations(6, "exact", true);
		toriangulations.assertCorrectLength();
		assert.equal(toriangulations.length, 8);
	});
	
	it("can compute the number of toriangulations with at most 100 triangles", () => {
		const toriangulations = Problem780.toriangulations(100, "upper-bound", true);
		toriangulations.assertCorrectLength();
		assert.equal(toriangulations.length, 8090);
	});
});

describe("DifferentYToriangulation.rotate60", () => {
	it("returns the parameters for a different-y toriangulation obtained by rotating the symmetries 60 degrees clockwise", () => {
		const toriangulation = new DifferentYToriangulation(-1, -5, -28, 1);
		const rotated = toriangulation.rotate60();
		assert.equal(rotated.y1, -3);
		assert.equal(rotated.y2, -1);
		assert.equal(rotated.triangles, -28);
		assert.equal(rotated.xSign, -1);
	});
});

describe("Problem780.isToriangulationValid", () => {
	it("returns false when the parameters do not produce symmetries of a tiling", () => {
		assert.isFalse(Problem780.isToriangulationValid(2, -2, 1, 22));
	});
});
