import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";
import { PeriodicSet } from "../../project-specific-utilities/PeriodicSet.mjs";
import { SqrtPlusRational } from "../../project-specific-utilities/SqrtPlusRational.mjs";
import { HashMap } from "../../solved/327-rooms-of-doom/HashMap.mjs";
import { GeneratedIterable } from "../275-balanced-sculptures/GeneratedIterable.mjs";
import { CountArray } from "./CountArray.mjs";

export abstract class Toriangulation {
	/* Used for visualization. */
	xOffsets: number[];
	xStep: number;
	symmetry1: Vector;
	symmetry2: Vector;

	constructor(xOffsets: number[], xStep: number, symmetry1: Vector, symmetry2: Vector) {
		this.xOffsets = xOffsets;
		this.xStep = xStep;
		this.symmetry1 = symmetry1;
		this.symmetry2 = symmetry2;
	}

	abstract getDisplayText(): string;
	abstract getTriangles(): number;
	abstract widthSq(): SqrtPlusRational;
	abstract heightSq(): SqrtPlusRational;
}

export class DifferentYToriangulation extends Toriangulation {
	y1: number;
	y2: number;
	triangles: number;
	xSign: 1 | -1;

	constructor(y1: number, y2: number, triangles: number, xSign: 1 | -1) {
		const gcd = MathUtils.gcd(y1, y2);
		const [xStep, x1, x2] = Problem780.getXStep(y1, y2, xSign, triangles);
		super(
			new Array(gcd).fill(0).map((_, i) => (i % 2) / 2),
			xStep.toNumber(),
			new Vector(x1.toNumber(), y1),
			new Vector(x2.toNumber(), y2),
		);

		this.y1 = y1;
		this.y2 = y2;
		this.triangles = triangles;
		this.xSign = xSign;
	}
	static fromStandard(x1: Rational, yRow1: number, x2: Rational, yRow2: number) {
		const widthSq = x1.squared().add(new Rational(3 * yRow1 ** 2, 4));
		const heightSq = x2.squared().add(new Rational(3 * yRow2 ** 2, 4));
		const areaSq = widthSq.multiply(heightSq);
		const trianglesSq = areaSq.multiply(new Rational(16, 3)).toInteger();
		if(!MathUtils.isSquare(trianglesSq)) {
			throw new Error("Cannot construct toriangulation from standard symmetry pair - the number of triangles was not an integer.");
		}
		const triangles = Math.sqrt(trianglesSq);
		if(triangles % 2 !== 0) {
			throw new Error("Cannot construct toriangulation from standard symmetry pair - the number of triangles was not even.");
		}
		for(const xSign of [1, -1] as const) {
			for(const triangleSign of [1, -1]) {
				const [_xStep, actualX1, actualX2] = Problem780.getXStep(yRow1, yRow2, xSign, triangles * triangleSign);
				if(actualX1.equalsRational(x1) && actualX2.equalsRational(x2)) {
					return new DifferentYToriangulation(yRow1, yRow2, triangles * triangleSign, xSign);
				}
			}
		}
		throw new Error("Could not find a set of parameters that produced the given pair of symmetries.");
	}

	getDisplayText(): string {
		return `DifferentY: y1=${this.y1}, y2=${this.y2}, m=${this.triangles / 2}, sign=${this.xSign}`;
	}
	getTriangles() {
		return Math.abs(this.triangles);
	}

	toString() {
		return `(${this.y1}, ${this.y2}, ${this.triangles}, ${this.xSign})`;
	}

	widthSq() {
		const [_xStep, x1, _x2] = Problem780.getXStep(this.y1, this.y2, this.xSign, this.triangles);
		return x1.squared().addRational(new Rational(3 * this.y1 * this.y1, 4));
	}
	heightSq() {
		const [_xStep, _x1, x2] = Problem780.getXStep(this.y1, this.y2, this.xSign, this.triangles);
		return x2.squared().addRational(new Rational(3 * this.y2 * this.y2, 4));
	}

	rotate60() {
		const [, x1, x2] = Problem780.getXStep(this.y1, this.y2, this.xSign, this.triangles);
		if(!x1.isRational() || !x2.isRational()) {
			throw new Error("Cannot rotate different-y toriangulation by 60 degrees.");
		}
		const x1Rat = x1.toRational();
		const x2Rat = x2.toRational();
		const y1 = (x1Rat.numerator + this.y1) / 2;
		const y2 = (x2Rat.numerator + this.y2) / 2;
		if(y1 % 1 !== 0 || y2 % 1 !== 0) {
			throw new Error("Cannot rotate different-y toriangulation by 60 degrees.");
		}
		const expectedX1 = x1.multiplyByRational(new Rational(1, 2)).subtractRational(new Rational(3 * this.y1, 4));
		const expectedX2 = x2.multiplyByRational(new Rational(1, 2)).subtractRational(new Rational(3 * this.y2, 4));
		for(const triSign of [-1, 1]) {
			for(const xSign of [-1, 1] as const) {
				const [, actualX1, actualX2] = Problem780.getXStep(y1, y2, xSign, this.triangles * triSign);
				if(expectedX1.equals(actualX1) && expectedX2.equals(actualX2)) {
					return new DifferentYToriangulation(y1, y2, this.triangles * triSign, xSign);
				}
			}
		}
		throw new Error("Cannot rotate different-y toriangulation by 60 degrees.");
	}
}

export class StandardToriangulation extends DifferentYToriangulation {
	x1: Rational;
	x2: Rational;

	constructor(x1: Rational, yRow1: number, x2: Rational, yRow2: number) {
		const toriangulation = DifferentYToriangulation.fromStandard(x1, yRow1, x2, yRow2);
		super(toriangulation.y1, toriangulation.y2, toriangulation.triangles, toriangulation.xSign);
		this.x1 = x1;
		this.x2 = x2;
	}

	getDisplayText(): string {
		return `Standard: (${this.x1.toNumber()}, ${this.y1}) and (${this.x2.toNumber()}, ${this.y2}) with m=${this.triangles / 2}`;
	}
}

export class TrivialToriangulation extends Toriangulation {
	rowLength: number;
	rows: number;
	rotate90: boolean;

	constructor(rowLength: number, rows: number, rotate90: boolean = false) {
		const offsets = ((rows % 2 === 0)
			? new Array(Math.abs(rows)).fill(0).map((v, i) => i % 2 === 0 ? 1/2 : 0)
			: new Array(Math.abs(rows)).fill(0)
		);
		if(rotate90) {
			super(
				offsets,
				0,
				new Vector(0, rows),
				new Vector(rowLength, 0),
			);
		}
		else {
			super(
				offsets,
				0,
				new Vector(rowLength, 0),
				new Vector(0, rows),
			);
		}
		this.rowLength = rowLength;
		this.rows = rows;
		this.rotate90 = rotate90;
	}

	getDisplayText(): string {
		return `Trivial: width=${this.rowLength}, height=${this.rows} * sqrt(3)/2`;
	}
	getTriangles() {
		return 2 * this.rowLength * this.rows;
	}

	widthSq() {
		if(this.rotate90) {
			return new SqrtPlusRational(1, 0, 3 * this.rows ** 2, 4);
		}
		else {
			return new SqrtPlusRational(1, 0, this.rowLength ** 2, 1);
		}
	}
	heightSq() {
		if(this.rotate90) {
			return new SqrtPlusRational(1, 0, this.rowLength ** 2, 1);
		}
		else {
			return new SqrtPlusRational(1, 0, 3 * this.rows ** 2, 4);
		}
	}
}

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
				}, numMultiples);
			}
		}
		const duplicates = Problem780.duplicates(maxTriangles, returnList);
		return GeneratedIterable.fromIterable(toriangulations, toriangulations.length).removeByHash(duplicates);
	}
	static discriminant(y1: number, y2: number, triangles: number) {
		return (triangles / 2) ** 2 - 3 * (y1 * y2) ** 2;
	}
	static getXStep(y1: number, y2: number, xSign: 1 | -1, triangles: number, discriminant?: number) {
		discriminant ??= Problem780.discriminant(y1, y2, triangles);
		const x1 = new SqrtPlusRational(discriminant, xSign, -(triangles / 2), 2 * y2);
		const x2 = new SqrtPlusRational(discriminant, xSign, (triangles / 2), 2 * y1);
		const [s1, s2] = MathUtils.bezoutCoefficients(y1, y2);
		const x = x1.multiplyByInteger(s1).add(x2.multiplyByInteger(s2));
		return [x, x1, x2] as [SqrtPlusRational, SqrtPlusRational, SqrtPlusRational];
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
							if(Problem780.isDuplicate(y1, -y2, xSign, triangles * triangleSign)) {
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
		const symmetries = new HashMap<SqrtPlusRational, [Rational, number]>([], s => s.toString(true));
		for(let yRow = 1; 3 * yRow ** 2 <= (maxTriangles / 2) ** 2; yRow ++) {
			const startXNum = (yRow % 2 === 0) ? 2 : 1;
			for(let xNum = startXNum; xNum ** 2 + 3 * yRow ** 2 <= 3 * maxTriangles ** 2; xNum += 2) {
				for(const xSign of [1, -1]) {
					const x = new Rational(xNum * xSign, 2);
					const xDiff = x.subtract(new Rational(yRow, 2)).toInteger();
					if(MathUtils.gcd(xDiff, yRow) !== 1) { continue; }
					const y = new SqrtPlusRational(3, yRow, 0, 2);
					const ratio = y.divideByRational(x);
					symmetries.set(ratio, [x, yRow]);
				}
			}
		}


		const toriangulations = new CountArray<DifferentYToriangulation>(returnList);
		const maxAreaSq = new Rational(3 * maxTriangles ** 2, 16);
		for(const [ratio1, symmetry1] of symmetries.entries()) {
			const ratio2 = ratio1.opposite().inverse();
			const symmetry2 = symmetries.get(ratio2);
			const [x1, y1] = symmetry1;
			if(!symmetry2) { continue; }
			const duplicate = (x1.isLessThan(new Rational(y1, 2)));
			if(!duplicate) { continue; }
			const [x2, y2] = symmetry2;
			const widthSq = x1.squared().add(new Rational(3 * y1 ** 2, 4));
			const heightSq = x2.squared().add(new Rational(3 * y2 ** 2, 4));
			const areaSq = widthSq.multiply(heightSq);
			const maxMultiplier = Math.floor(Math.sqrt(maxAreaSq.divide(areaSq).floor()));
			const count = Problem780.divisorCountSum(maxMultiplier);
			toriangulations.pushAll(function*() {
				for(let k1 = 1; k1 <= maxMultiplier; k1 ++) {
					for(let k2 = 1; k2 * k1 <= maxMultiplier; k2 ++) {
						const sign1 = Math.sign(y1);
						const sign2 = -Math.sign(y2);
						yield new StandardToriangulation(
							x1.multiply(new Rational(sign1 * k1)), y1 * k1 * sign1,
							x2.multiply(new Rational(sign2 * k2)), y2 * k2 * sign2,
						);
					}
				}
			}, count);
		}
		return GeneratedIterable.fromIterable(toriangulations, toriangulations.length);
	}
	static divisorCountSum(num: number) {
		let count = 0;
		for(let i = 1; i <= num; i ++) {
			count += Math.floor(num / i);
		}
		return count;
	}


	static isStandard(y1: number, y2: number, xSign: 1 | -1, triangles: number) {
		const [_x, x1, x2] = Problem780.getXStep(y1, y2, xSign, triangles);
		return (
			Problem780.isSymmetryStandard(x1, y1)
			&& Problem780.isSymmetryStandard(x2, y2)
		);
	}
	static isSymmetryStandard(x: SqrtPlusRational, y: number) {
		/* Returns whether (x, y) is a symmetry of the standard triangular tiling of the plane. */
		if(y % 2 === 0) {
			return x.isRational() && x.toRational().isInteger();
		}
		else {
			return x.isRational() && x.toRational().subtract(new Rational(1, 2)).isInteger();
		}
	}
	static isDuplicate(y1: number, y2: number, xSign: 1 | -1, triangles: number) {
		if(!Problem780.isStandard(y1, y2, xSign, triangles)) {
			return false;
		}
		const [_x, x1, _x2] = Problem780.getXStep(y1, y2, xSign, triangles);
		return !(y1 > 0 && y2 < 0 && x1.geq(new Rational(y1, 2)));
	}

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
