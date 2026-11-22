import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";
import { PeriodicSet } from "../../project-specific-utilities/PeriodicSet.mjs";
import { GeneratedIterable } from "../275-balanced-sculptures/GeneratedIterable.mjs";
import { CountArray } from "./CountArray.mjs";
import { DivisorCache } from "./DivisorCache.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";

export class Problem780 {
	static nontrivialToriangulations(maxTriangles: number) {
		/*
		Returns the number of toriangulations coming from orthogonal pairs of translational symmetries that have different y-values.
		*/
		maxTriangles = 2 * Math.floor(maxTriangles / 2);
		let toriangulations = 0;
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const triangleStep = Problem780.triangleStep(y1, -y2);
				const first = Math.ceil(Math.sqrt(12) * y1 * y2);
				const firstMultiple = triangleStep * Math.ceil(first / triangleStep);
				const lastMultiple = PeriodicSet.lastLeq(maxTriangles, 0, triangleStep);
				const numMultiples = (lastMultiple - firstMultiple) / triangleStep + 1;
				toriangulations += numMultiples * 4;
			}
		}
		const duplicates = Problem780.duplicates(maxTriangles);
		return toriangulations - duplicates;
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
	static duplicates(maxTriangles: number) {
		Problem780.cache = new DivisorCache(Math.ceil(Math.sqrt(3) * maxTriangles / 2));
		let duplicates = 0;
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const duplicatesInRow = Problem780.duplicatesByRow(y1, -y2, maxTriangles);
				duplicates += duplicatesInRow;
			}
		}
		return duplicates;
	}
	static isDuplicateSymmetryPair(x1: Rational, y1: number, x2: Rational, y2: number, maxTriangles: number) {
		if(y1 < 0) {
			[x1, y1, x2, y2] = [x2, y2, x1, y1];
		}
		const widthSq = x1.squared().add(new Rational(3 * y1 ** 2, 4));
		const heightSq = x2.squared().add(new Rational(3 * y2 ** 2, 4));
		const areaSq = widthSq.multiply(heightSq);
		const maxAreaSq = new Rational(3 * maxTriangles ** 2, 16);
		return (
			areaSq.isLessThanOrEqualTo(maxAreaSq)
			&& x1.isLessThan(new Rational(y1, 2))
		);
	}
	static duplicatesByRow(y1: number, y2: number, maxTriangles: number): number {
		let duplicates = 0;
		if(y1 % 2 === 0 && y2 % 2 === 0) {
			const yProduct = Math.abs(3 * (y1 / 2) * (y2 / 2));
			for(const x1 of Problem780.cache.divisors(yProduct)) {
				const x2 = yProduct / x1;
				if(Problem780.isDuplicateSymmetryPair(new Rational(x1), y1, new Rational(x2), y2, maxTriangles)) {
					duplicates ++;
				}
				if(Problem780.isDuplicateSymmetryPair(new Rational(-x1), y1, new Rational(-x2), y2, maxTriangles)) {
					duplicates ++;
				}
			}
		}
		else if(y1 % 2 === 0 && y2 % 2 !== 0) {
			const yProduct = Math.abs(3 * y1 * y2);
			for(const divisor1 of Problem780.cache.divisors(yProduct)) {
				if(divisor1 % 2 !== 0) { continue; }
				const x1 = divisor1 / 2;
				const otherDivisor = yProduct / divisor1;
				if(otherDivisor % 2 === 0) { continue; }
				const x2 = new Rational((otherDivisor - 1) / 2).add(new Rational(1, 2));
				if(Problem780.isDuplicateSymmetryPair(new Rational(x1), y1, x2, y2, maxTriangles)) {
					duplicates ++;
				}
				if(Problem780.isDuplicateSymmetryPair(new Rational(-x1), y1, x2.opposite(), y2, maxTriangles)) {
					duplicates ++;
				}
			}
		}
		else if(y1 % 2 !== 0 && y2 % 2 === 0) {
			return Problem780.duplicatesByRow(y2, y1, maxTriangles);
		}
		else {
			/* y1 and y2 are both odd */
			const HALF = new Rational(1, 2);
			const yProduct = Math.abs(3 * y1 * y2);
			for(const divisor1 of Problem780.cache.divisors(yProduct)) {
				const x1Floor = (divisor1 - 1) / 2;
				const divisor2 = yProduct / divisor1;
				const x2Floor = (divisor2 - 1) / 2;
				const x1 = new Rational(x1Floor).add(HALF);
				const x2 = new Rational(x2Floor).add(HALF);
				if(Problem780.isDuplicateSymmetryPair(x1, y1, x2, y2, maxTriangles)) {
					duplicates ++;
				}
				if(Problem780.isDuplicateSymmetryPair(x1.opposite(), y1, x2.opposite(), y2, maxTriangles)) {
					duplicates ++;
				}
			}
		}
		return duplicates;
	}

	static cache: DivisorCache;

	static trivialToriangulations(maxTriangles: number) {
		let toriangulations = 0;
		for(let triangles = 2; triangles <= maxTriangles; triangles += 2) {
			toriangulations += 2 * MathUtils.divisors(triangles / 2).filter(a => a % 2 === 1).length;
		}
		return toriangulations;
	}

	static toriangulations(triangles: number) {
		const trivial = Problem780.trivialToriangulations(triangles);
		const nontrivial = Problem780.nontrivialToriangulations(triangles);
		return trivial + nontrivial;
	}
}
