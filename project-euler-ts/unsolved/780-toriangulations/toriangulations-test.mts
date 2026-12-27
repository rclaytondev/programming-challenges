import { describe, it } from "mocha";
import { Problem780, SqrtMultipleAdder } from "./toriangulations.mjs";
import { assert } from "chai";
import { DivisorCache } from "./DivisorCache.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";
import { GenUtils } from "../../../utils-ts/modules/core-extensions/GenUtils.mjs";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";

describe("Problem780.numToriangulations", () => {
	it("can compute the number of toriangulations with at most 4 triangles", () => {
		const toriangulations = Problem780.toriangulations(4, 1_000_000_007);
		assert.equal(toriangulations, 6);
	});
	
	it("can compute the number of toriangulations with at most 100 triangles", () => {
		const toriangulations = Problem780.toriangulations(100, 1_000_000_007);
		assert.equal(toriangulations, 8090);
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
		const duplicates = Problem780.duplicates(4, 1_000_000_007);
		assert.equal(duplicates, 2);
	});
	it("works for an input of 8", () => {
		const duplicates = Problem780.duplicates(8, 1_000_000_007);
		assert.equal(duplicates, 6);
	});
	it("works for an input of 10", () => {
		const duplicates = Problem780.duplicates(10, 1_000_000_007);
		assert.equal(duplicates, 6);
	});
	it("works for an input of 12", () => {
		const duplicates = Problem780.duplicates(12, 1_000_000_007);
		assert.equal(duplicates, 10);
	});
	it("works for an input of 26", () => {
		const duplicates = Problem780.duplicates(26, 1_000_000_007);
		assert.equal(duplicates, 28);
	});
	it("works for an input of 28", () => {
		const duplicates = Problem780.duplicates(28, 1_000_000_007);
		assert.equal(duplicates, 40);
	});
});

describe("DivisorCache", () => {
	it("computes the divisors of all the numbers from 1 to the upper bound, inclusive", () => {
		const cache = new DivisorCache(5);
		assert.deepEqual(cache.divisorsList, [
			[],
			[1],
			[1, 2],
			[1, 3],
			[1, 2, 4],
			[1, 5],
		]);
	});
});

describe("SqrtMultipleAdder.convergents", () => {
	it("can compute the convergents of sqrt(2)", () => {
		const convergents = [...GenUtils.slice(SqrtMultipleAdder.convergents(2), 0, 5)];
		assert.deepEqual(convergents, [
			new Rational(1),
			new Rational(3, 2),
			new Rational(7, 5),
			new Rational(17, 12),
			new Rational(41, 29),
		]);
	});
	it("can compute the convergents of sqrt(12)", () => {
		const convergents = [...GenUtils.slice(SqrtMultipleAdder.convergents(12), 0, 5)];
		assert.deepEqual(convergents, [
			new Rational(3),
			new Rational(7, 2),
			new Rational(45, 13),
			new Rational(97, 28),
			new Rational(627, 181),
		]);
	});
});

describe("SqrtMultipleAdder.sum", () => {
	it("computes the sum of the ceilings of multiples of a square root, giving the same result as the naive algorithm", () => {
		for(let numTerms = 1; numTerms < 75; numTerms ++) {
			for(let numberInSqrt = 1; numberInSqrt < 10; numberInSqrt ++) {
				const actual = SqrtMultipleAdder.sum(numberInSqrt, numTerms);
				const expected = SqrtMultipleAdder.naiveSum(numberInSqrt, numTerms);
				assert.equal(
					actual, expected,
					`When summing multiples of sqrt(${numberInSqrt}) with ${numTerms} terms, expected ${expected} but got ${actual}.`,
				);
			}
		}
	});
});

describe("Problem780.numsWithProduct", () => {
	it("returns the number of ordered pairs of positive integers whose product does not exceed the given maximum", () => {
		assert.equal(Problem780.numsWithProduct(1), 1);
		assert.equal(Problem780.numsWithProduct(2), 3);
		assert.equal(Problem780.numsWithProduct(3), 5);
		assert.equal(Problem780.numsWithProduct(4), 8);
		assert.equal(Problem780.numsWithProduct(5), 10);
		assert.equal(Problem780.numsWithProduct(6), 14);
		assert.equal(Problem780.numsWithProduct(7), 16);
	});
});

describe("Problem780.coprimePairs", () => {
	it("returns the number of ordered pairs of positive integers whose product does not exceed the given maximum", () => { 
		assert.equal(Problem780.coprimePairs(1), 1);
		assert.equal(Problem780.coprimePairs(2), 3);
		assert.equal(Problem780.coprimePairs(3), 5);
		assert.equal(Problem780.coprimePairs(4), 7);
		assert.equal(Problem780.coprimePairs(5), 9);
		assert.equal(Problem780.coprimePairs(6), 13);
		assert.equal(Problem780.coprimePairs(7), 15);
		assert.equal(Problem780.coprimePairs(8), 17);
		assert.equal(Problem780.coprimePairs(9), 19);
		assert.equal(Problem780.coprimePairs(10), 23);
	});
});
