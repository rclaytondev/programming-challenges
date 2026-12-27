import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";
import { Utils } from "../../../utils-ts/modules/Utils.mjs";
import { PeriodicSet } from "../../project-specific-utilities/PeriodicSet.mjs";
import { Problem64 } from "../../solved/64-odd-period-square-roots/odd-period-square-roots.mjs";
import { GeneratedIterable } from "../275-balanced-sculptures/GeneratedIterable.mjs";
import { CountArray } from "./CountArray.mjs";
import { DivisorCache } from "./DivisorCache.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";

export class SqrtMultipleAdder {
	static *convergents(numberInSqrt: number) {
		const denominators = Problem64.continuedFraction(numberInSqrt);
		const [denom0] = denominators.next().value!;
		const [denom1] = denominators.next().value!;
		let previous = new Rational(denom0);
		let current = new Rational(denom1 * denom0 + 1, denom1);
		yield previous;
		yield current;
		for(const [denominator] of denominators) {
			const next = new Rational(
				denominator * current.numerator + previous.numerator,
				denominator * current.denominator + previous.denominator,
			);
			yield next;
			[previous, current] = [current, next];
		}
	}

	static getConvergent(numberInSqrt: number, minDenominator: number) {
		for(const convergent of SqrtMultipleAdder.convergents(numberInSqrt)) {
			const overApproximation = convergent.numerator ** 2 >= numberInSqrt * convergent.denominator ** 2;
			if(overApproximation && convergent.denominator >= minDenominator) {
				return convergent;
			}
		}
		throw new Error("Unreachable.");
	}

	static naiveSum(numberInSqrt: number, numTerms: number) {
		const sqrt = Math.sqrt(numberInSqrt);
		let sum = 0;
		for(let n = 1; n <= numTerms; n ++) {
			sum += Math.ceil(sqrt * n);
		}
		return sum;
	}

	static sum(numberInSqrt: number, numTerms: number) {
		const sqrt = Math.round(Math.sqrt(numberInSqrt));
		if(sqrt ** 2 === numberInSqrt) {
			return sqrt * numTerms * (numTerms + 1) / 2;
		}

		const convergent = SqrtMultipleAdder.getConvergent(numberInSqrt, numTerms + 1);
		return SqrtMultipleAdder.rationalSum(convergent, numTerms, "ceil");
	}

	static naiveRationalSum(coef: Rational, numTerms: number, mode: "floor" | "ceil") {
		let sum = 0;
		for(let n = 1; n <= numTerms; n ++) {
			sum += coef.multiply(new Rational(n))[mode]();
		}
		return sum;
	}

	static rationalSum(coef: Rational, numTerms: number, mode: "floor" | "ceil"): number {
		if(numTerms < 1) { return 0; }

		const floor = coef.floor();
		if(floor > 0) {
			const remainder = coef.subtract(new Rational(floor));
			return floor * numTerms * (numTerms + 1) / 2 + SqrtMultipleAdder.rationalSum(remainder, numTerms, mode);
		}
		if(coef.numerator === 0) {
			return 0;
		}
		if(mode === "floor") {
			const multiples = Math.floor(numTerms / coef.denominator);
			return SqrtMultipleAdder.rationalSum(coef, numTerms, "ceil") - numTerms + multiples;
		}
		const max = coef.multiply(new Rational(numTerms + 1)).ceil() - 1;
		const term1 = numTerms * (max + 1);
		const term2 = SqrtMultipleAdder.rationalSum(coef.inverse(), max, "floor");
		return term1 - term2;
	}
}

export class Problem780 {
	static numsWithProduct(maxProduct: number) {
		let count = 0;
		for(let i = 1; i * i <= maxProduct; i ++) {
			count += 2 * (Math.floor(maxProduct / i) - i + 1);
		}
		return count - Math.floor(Math.sqrt(maxProduct));
	}
	static coprimePairs(maxProduct: number): number {
		// TODO: memoize if necessary (it probably is necessary)
		if(maxProduct <= 0) { return 0; }
		const allPairs = Problem780.numsWithProduct(maxProduct);
		let notCoprime = 0;
		for(let gcd = 2; gcd * gcd <= maxProduct; gcd ++) {
			notCoprime += Problem780.coprimePairs(Math.floor(maxProduct / (gcd * gcd)));
		}
		return allPairs - notCoprime;
	}

	static nontrivialToriangulations(maxTriangles: number, modulo: number): number {
		/*
		Returns the number of toriangulations coming from orthogonal pairs of translational symmetries that have different y-values.
		*/
		maxTriangles = 2 * Math.floor(maxTriangles / 2);
		let toriangulations = 0;
		toriangulations += 4 * Problem780.numsWithProduct(Math.floor(maxTriangles / Math.sqrt(12)));
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const triangleStep = Problem780.triangleStep(y1, -y2);
				const first = Math.ceil(Math.sqrt(12) * y1 * y2);
				const firstMultiple = triangleStep * Math.ceil(first / triangleStep);
				const lastMultiple = PeriodicSet.lastLeq(maxTriangles, 0, triangleStep);
				const numMultiples = (lastMultiple - firstMultiple) / triangleStep;
				toriangulations += numMultiples * 4;
				toriangulations %= modulo;
			}
		}
		const duplicates = Problem780.duplicates(maxTriangles, modulo);
		return MathUtils.generalizedModulo(toriangulations - duplicates, modulo);
	}
	static triangleStep(y1: number, y2: number) {
		const [s1, s2] = MathUtils.bezoutCoefficients(y1, y2);
		const gcd = s1 * y1 + s2 * y2;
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
	static duplicates(maxTriangles: number, modulo: number) {
		Problem780.cache = new DivisorCache(Math.ceil(Math.sqrt(3) * maxTriangles / 2));
		let duplicates = 0;
		for(let y1 = 1; 3 * y1 ** 2 <= (maxTriangles / 2) ** 2; y1 ++) {
			for(let y2 = 1; 3 * (y1 * y2) ** 2 <= (maxTriangles / 2) ** 2; y2 ++) {
				const duplicatesInRow = Problem780.duplicatesByRow(y1, -y2, maxTriangles, modulo);
				duplicates += duplicatesInRow;
				duplicates %= modulo;
			}
		}
		return duplicates;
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
	static duplicatesByRow(y1: number, y2: number, maxTriangles: number, modulo: number): number {
		if(y1 % 2 !== 0 && y2 % 2 === 0) {
			return Problem780.duplicatesByRow(y2, y1, maxTriangles, modulo);
		}
		let duplicates = 0;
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
			return (numPositive + numNegative) % modulo;
		}
		else if(y1 % 2 === 0 && y2 % 2 !== 0) {
			const yProduct = Math.abs(3 * y1 * y2);
			let oddProduct = yProduct;
			while(oddProduct % 2 === 0) { oddProduct /= 2; }
			for(const oddDivisor of Problem780.cache.divisors(oddProduct)) {
				const x1 = (yProduct / oddDivisor) / 2;
				if(x1 > max) { continue; }
				if(x1 < min) { break; }
				const x2 = new Rational((oddDivisor - 1) / 2).add(new Rational(1, 2));
				if(Problem780.isDuplicateSymmetryPair(new Rational(x1), y1, x2, y2)) {
					duplicates ++;
				}
				duplicates ++;
			}
		}
		else {
			/* y1 and y2 are both odd */
			const yProduct = Math.abs(3 * y1 * y2);
			for(const divisor1 of Problem780.cache.divisors(yProduct)) {
				const x1Floor = (divisor1 - 1) / 2;
				const x1 = new Rational(2 * x1Floor + 1, 2);
				if(x1.toNumber() < min) { continue; }
				if(x1.toNumber() > max) { break; }
				const divisor2 = yProduct / divisor1;
				const x2Floor = (divisor2 - 1) / 2;
				const x2 = new Rational(2 * x2Floor + 1, 2);
				if(Problem780.isDuplicateSymmetryPair(x1, y1, x2, y2)) {
					duplicates ++;
				}
				duplicates ++;
			}
		}
		return duplicates % modulo;
	}

	static cache: DivisorCache;

	static oddDivisorSum(upperBound: number, modulo: number) {
		let sum = 0;
		for(let i = 1; i <= upperBound; i += 2) {
			sum += Math.floor(upperBound / i);
			sum %= modulo;
		}
		return sum;
	}
	static trivialToriangulations(maxTriangles: number, modulo: number) {
		return 2 * Problem780.oddDivisorSum(maxTriangles / 2, modulo) % modulo;
	}

	static toriangulations(triangles: number, modulo: number) {
		const trivial = Problem780.trivialToriangulations(triangles, modulo);
		const nontrivial = Problem780.nontrivialToriangulations(triangles, modulo);
		return (trivial + nontrivial) % modulo;
	}
}
