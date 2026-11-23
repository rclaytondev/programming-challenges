import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";
import { Utils } from "../../../utils-ts/modules/Utils.mjs";
import { PeriodicSet } from "../../project-specific-utilities/PeriodicSet.mjs";
import { GeneratedIterable } from "../275-balanced-sculptures/GeneratedIterable.mjs";
import { CountArray } from "./CountArray.mjs";
import { DivisorCache } from "./DivisorCache.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";
import { StandardToriangulation } from "./toriangulation-types/StandardToriangulation.mjs";
import { Toriangulation } from "./toriangulation-types/Toriangulation.mjs";
import { TrivialToriangulation } from "./toriangulation-types/TrivialToriangulation.mjs";

export class Problem780 {
	static nontrivialToriangulations(maxTriangles: number, returnList: boolean): GeneratedIterable<DifferentYToriangulation> {
		/*
		Returns the number of toriangulations coming from orthogonal pairs of translational symmetries that have different y-values.
		*/
		maxTriangles = 2 * Math.floor(maxTriangles / 2);
		const toriangulations = new CountArray<DifferentYToriangulation>(returnList);
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const triangleStep = Problem780.triangleStep(y1, -y2);
				const first = Math.ceil(Math.sqrt(12) * y1 * y2);
				const firstMultiple = triangleStep * Math.ceil(first / triangleStep);
				const lastMultiple = PeriodicSet.lastLeq(maxTriangles, 0, triangleStep);
				const numMultiples = (lastMultiple - firstMultiple) / triangleStep + 1;
				toriangulations.pushAll(function*() {
					for(let triangles = lastMultiple; triangles >= firstMultiple; triangles -= triangleStep) {
						for(const triangleSign of [1, -1]) {
							for(const xSign of [1, -1] as const) {
								yield new DifferentYToriangulation(y1, -y2, triangles * triangleSign, xSign);
							}
						}
					}
				}, numMultiples * 4);
			}
		}
		const duplicates = Problem780.duplicates(maxTriangles, returnList);
		return GeneratedIterable.fromIterable(toriangulations, toriangulations.length).removeByHash(duplicates);
	}
	static triangleStep(y1: number, y2: number) {
		const [s1, _] = MathUtils.bezoutCoefficients(y1, y2);
		const gcd = MathUtils.gcd(y1, y2);
		const k1 = y1 / gcd;
		const k2 = y2 / gcd;
		const generator1 = y2 / MathUtils.gcd(y2, 1 - s1 * k1);
		const generator2 = y2 / MathUtils.gcd(y2, s1 * k2);
		return 2 * MathUtils.lcm(generator1, generator2);
	}
	static isToriangulationValid(y1: number, y2: number, xSign: 1 | -1, triangles: number) {
		const generator = Problem780.triangleStep(y1, y2);
		return triangles % generator === 0;
	}
	static naiveDuplicates(maxTriangles: number, returnList: boolean) {
		/*
		Returns the number of pairs of orthogonal translational symmetries ((x1, y1), (x2, y2)) of the standard tiling such that:
		- y1 > 0 and y2 < 0
		- (x1, y1) is not in the 60-degree bottom-right sector (including the boundary).
		*/
		maxTriangles = 2 * Math.floor(maxTriangles / 2);
		const duplicates = new CountArray<DifferentYToriangulation>(returnList);
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const triangleStep = Problem780.triangleStep(y1, -y2);
				const last = PeriodicSet.lastLeq(maxTriangles, 0, triangleStep);
				for(let triangles = last; (triangles / 2) ** 2 >= 3 * (y1 * y2) ** 2; triangles -= triangleStep) {
					for(const triangleSign of [1, -1]) {
						for(const xSign of [1, -1] as const) {
							if(DifferentYToriangulation.isDuplicate(y1, -y2, xSign, triangles * triangleSign)) {
								duplicates.push(new DifferentYToriangulation(y1, -y2, triangles * triangleSign, xSign));
							}
						}
					}
				}
			}
		}
		return GeneratedIterable.fromIterable(duplicates);
	}
	static duplicates(maxTriangles: number, returnList: boolean) {
		Problem780.cache = new DivisorCache(Math.ceil(Math.sqrt(3) * maxTriangles / 2));
		const duplicates = new CountArray<DifferentYToriangulation>(returnList);
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const duplicatesInRow = Problem780.duplicatesByRow(y1, -y2, maxTriangles, returnList);
				duplicates.pushAll(() => duplicatesInRow, duplicatesInRow.length);
			}
		}
		return GeneratedIterable.fromIterable(duplicates, duplicates.length);
	}
	static isTrianglesSmall(x1: Rational, y1: number, x2: Rational, y2: number, maxTriangles: number) {
		const widthSq = x1.squared().add(new Rational(3 * y1 ** 2, 4));
		const heightSq = x2.squared().add(new Rational(3 * y2 ** 2, 4));
		const areaSq = widthSq.multiply(heightSq);
		const maxAreaSq = new Rational(3 * maxTriangles ** 2, 16);
		return areaSq.isLessThanOrEqualTo(maxAreaSq);
	}
	static isDuplicateSymmetryPair(x1: Rational, y1: number, x2: Rational, y2: number) {
		if(y1 < 0) {
			[x1, y1, x2, y2] = [x2, y2, x1, y1];
		}
		return x1.isLessThan(new Rational(y1, 2));
	}
	static sum = 0;
	static count = 0;
	static divisorsInRange(min: number, max: number, num: number) {
		min = Math.max(Math.ceil(min), 1);
		max = Math.min(Math.floor(max), num);
		const divisors = Problem780.cache.divisors(num);
		if(max - min < 8) {
			let count = 0;
			Problem780.count ++;
			for(let i = min; i <= max; i ++) {
				Problem780.sum ++;
				if(num % i === 0) { count ++; }
			}
			return count;
		}
		else if(divisors.length < 60) {
			let count = 0;
			for(const divisor of Problem780.cache.divisors(num)) {
				if(divisor < min) { continue; }
				if(divisor > max) { break; }
				count ++;
			}
			return count;
		}
		else {
			const first = Utils.binarySearch(0, divisors.length - 1, i => divisors[i] - min, "first", "after");
			const last = Utils.binarySearch(0, divisors.length - 1, i => divisors[i] - max, "first", "before");
			return Math.max(0, last - first + 1);
		}
	}
	static duplicatesByRow(y1: number, y2: number, maxTriangles: number, returnList: boolean): GeneratedIterable<StandardToriangulation> | CountArray<StandardToriangulation> {
		const duplicates = new CountArray<StandardToriangulation>(returnList);
		const k1 = y1 / 2;
		const k2 = y2 / 2;
		const maxAreaSq = maxTriangles ** 2 * 3 / 16;
		const bound = maxAreaSq / 3 - 6 * (k1*k2) ** 2;
		const discriminant = bound ** 2 - 36 * (k1 * k2) ** 4;
		const min = Math.sqrt((bound - Math.sqrt(discriminant)) / (2 * k2 ** 2));
		const max = Math.sqrt((bound + Math.sqrt(discriminant)) / (2 * k2 ** 2));
		if(y1 % 2 === 0 && y2 % 2 === 0) {
			const yProduct = Math.abs(3 * (y1 / 2) * (y2 / 2));
			const sectorMax = y1 / 2;
			const numPositive = Problem780.divisorsInRange(min, Math.min(max, sectorMax - 1), yProduct);
			const numNegative = Problem780.divisorsInRange(min, max, yProduct);
			return new GeneratedIterable(function*() {
				for(const x1 of Problem780.cache.divisors(yProduct)) {
					if(x1 < min) { continue; }
					if(x1 > max) { break; }
					const x2 = yProduct / x1;
					if(x1 < sectorMax) {
						yield new StandardToriangulation(new Rational(x1), y1, new Rational(x2), y2);
					}
					yield new StandardToriangulation(new Rational(-x1), y1, new Rational(-x2), y2);
				}
			}, numPositive + numNegative);
		}
		else if(y1 % 2 === 0 && y2 % 2 !== 0) {
			const yProduct = Math.abs(3 * y1 * y2);
			for(const divisor1 of Problem780.cache.divisors(yProduct)) {
				if(divisor1 % 2 !== 0) { continue; }
				const x1 = divisor1 / 2;
				if(x1 < min) { continue; }
				if(x1 > max) { break; }
				const otherDivisor = yProduct / divisor1;
				if(otherDivisor % 2 === 0) { continue; }
				const x2 = new Rational((otherDivisor - 1) / 2).add(new Rational(1, 2));
				if(Problem780.isDuplicateSymmetryPair(new Rational(x1), y1, x2, y2)) {
					duplicates.pushLazy(() => new StandardToriangulation(new Rational(x1), y1, x2, y2));
				}
				duplicates.pushLazy(() => new StandardToriangulation(new Rational(-x1), y1, x2.opposite(), y2));
			}
		}
		else if(y1 % 2 !== 0 && y2 % 2 === 0) {
			return Problem780.duplicatesByRow(y2, y1, maxTriangles, returnList).map((tiling: StandardToriangulation) => 
				new StandardToriangulation(tiling.x2, tiling.y2, tiling.x1, tiling.y1),
			);
		}
		else {
			/* y1 and y2 are both odd */
			const HALF = new Rational(1, 2);
			const yProduct = Math.abs(3 * y1 * y2);
			for(const divisor1 of Problem780.cache.divisors(yProduct)) {
				const x1Floor = (divisor1 - 1) / 2;
				const x1 = new Rational(x1Floor).add(HALF);
				if(x1.toNumber() < min) { continue; }
				if(x1.toNumber() > max) { break; }
				const divisor2 = yProduct / divisor1;
				const x2Floor = (divisor2 - 1) / 2;
				const x2 = new Rational(x2Floor).add(HALF);
				if(!Problem780.isTrianglesSmall(x1, y1, x2, y2, maxTriangles)) {
					continue;
				}
				if(Problem780.isDuplicateSymmetryPair(x1, y1, x2, y2)) {
					duplicates.pushLazy(() => new StandardToriangulation(x1, y1, x2, y2));
				}
				duplicates.pushLazy(() => new StandardToriangulation(x1.opposite(), y1, x2.opposite(), y2));
			}
		}
		return duplicates;
	}

	static cache: DivisorCache;

	static trivialToriangulations(maxTriangles: number): GeneratedIterable<TrivialToriangulation> {
		const iterables = [];
		for(let triangles = 2; triangles <= maxTriangles; triangles += 2) {
			iterables.push(new GeneratedIterable(
				function*() {
					for(const a of MathUtils.divisors(triangles / 2)) {
						const b = (triangles / 2) / a;
						if(b % 2 === 1) {
							yield new TrivialToriangulation(a, (triangles / 2) / a, false);
							yield new TrivialToriangulation(a, (triangles / 2) / a, true);
						}
					}
				},
				2 * MathUtils.divisors(triangles / 2).filter(a => a % 2 === 1).length,
			));
		}
		return GeneratedIterable.concat(...iterables);
	}

	static toriangulations(triangles: number, returnList: boolean) {
		const trivial = Problem780.trivialToriangulations(triangles);
		const nontrivial = Problem780.nontrivialToriangulations(triangles, returnList);
		return GeneratedIterable.concat<Toriangulation>(trivial, nontrivial);
	}
}
