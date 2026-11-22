import { describe, it } from "mocha";
import { Problem780 } from "./toriangulations.mjs";
import { assert } from "chai";
import { DivisorCache } from "./DivisorCache.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";

describe("Problem780.numToriangulations", () => {
	it("can compute the number of toriangulations with at most 4 triangles", () => {
		const toriangulations = Problem780.toriangulations(4, true);
		toriangulations.assertCorrectLength();
		assert.equal(toriangulations.length, 6);
	});
	
	it("can compute the number of toriangulations with at most 100 triangles", () => {
		const toriangulations = Problem780.toriangulations(100, true);
		toriangulations.assertCorrectLength();
		assert.equal(toriangulations.length, 8090);
	});
	
	it("works when computing the number of toriangulations, not the list of all toriangulations", () => {
		const toriangulations = Problem780.toriangulations(100, false);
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

describe("Problem780.duplicates", () => {
	it("works for an input of 4", () => {
		const duplicates = Problem780.duplicates(4, true);
		assert.equal(duplicates.length, 2);
	});
	it("works for an input of 8", () => {
		const duplicates = Problem780.duplicates(8, true);
		assert.equal(duplicates.length, 6);
	});
	it("works for an input of 10", () => {
		const duplicates = Problem780.duplicates(10, true);
		assert.equal(duplicates.length, 6);
	});
	it("works for an input of 12", () => {
		const duplicates = Problem780.duplicates(12, true);
		assert.equal(duplicates.length, 10);
	});
	it("works for an input of 26", () => {
		const duplicates = Problem780.duplicates(26, true);
		assert.equal(duplicates.length, 28);
	});
	it("works for an input of 28", () => {
		const duplicates = Problem780.duplicates(28, true);
		assert.equal(duplicates.length, 40);
	});
});

describe("DivisorCache", () => {
	it("computes the divisors of all the numbers from 1 to the upper bound, inclusive", () => {
		const cache = new DivisorCache(5);
		assert.deepEqual(cache.divisorsMap, new Map([
			[1, [1]],
			[2, [1, 2]],
			[3, [1, 3]],
			[4, [1, 2, 4]],
			[5, [1, 5]],
		]));
	});
});
