import { Vector } from "../../../../utils-ts/modules/geometry/Vector.mjs";
import { MathUtils } from "../../../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../../../utils-ts/modules/math/Rational.mjs";
import { SqrtPlusRational } from "../../../project-specific-utilities/SqrtPlusRational.mjs";
import { Toriangulation } from "./Toriangulation.mjs";

export class DifferentYToriangulation extends Toriangulation {
	y1: number;
	y2: number;
	triangles: number;
	xSign: 1 | -1;

	constructor(y1: number, y2: number, triangles: number, xSign: 1 | -1) {
		const gcd = MathUtils.gcd(y1, y2);
		const [xStep, x1, x2] = DifferentYToriangulation.getXStep(y1, y2, xSign, triangles);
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
				const [_xStep, actualX1, actualX2] = DifferentYToriangulation.getXStep(yRow1, yRow2, xSign, triangles * triangleSign);
				if(actualX1.equalsRational(x1) && actualX2.equalsRational(x2)) {
					return new DifferentYToriangulation(yRow1, yRow2, triangles * triangleSign, xSign);
				}
			}
		}
		throw new Error("Could not find a set of parameters that produced the given pair of symmetries.");
	}

	static discriminant(y1: number, y2: number, triangles: number) {
		return (triangles / 2) ** 2 - 3 * (y1 * y2) ** 2;
	}
	static getXStep(y1: number, y2: number, xSign: 1 | -1, triangles: number, discriminant?: number) {
		discriminant ??= DifferentYToriangulation.discriminant(y1, y2, triangles);
		const x1 = new SqrtPlusRational(discriminant, xSign, -(triangles / 2), 2 * y2);
		const x2 = new SqrtPlusRational(discriminant, xSign, (triangles / 2), 2 * y1);
		const [s1, s2] = MathUtils.bezoutCoefficients(y1, y2);
		const x = x1.multiplyByInteger(s1).add(x2.multiplyByInteger(s2));
		return [x, x1, x2] as [SqrtPlusRational, SqrtPlusRational, SqrtPlusRational];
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
	static isStandard(y1: number, y2: number, xSign: 1 | -1, triangles: number) {
		const [_x, x1, x2] = DifferentYToriangulation.getXStep(y1, y2, xSign, triangles);
		return (
			DifferentYToriangulation.isSymmetryStandard(x1, y1)
			&& DifferentYToriangulation.isSymmetryStandard(x2, y2)
		);
	}
	static isDuplicate(y1: number, y2: number, xSign: 1 | -1, triangles: number) {
		if(!DifferentYToriangulation.isStandard(y1, y2, xSign, triangles)) {
			return false;
		}
		const [_x, x1, _x2] = DifferentYToriangulation.getXStep(y1, y2, xSign, triangles);
		return !(y1 > 0 && y2 < 0 && x1.geq(new Rational(y1, 2)));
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
		const [_xStep, x1, _x2] = DifferentYToriangulation.getXStep(this.y1, this.y2, this.xSign, this.triangles);
		return x1.squared().addRational(new Rational(3 * this.y1 * this.y1, 4));
	}
	heightSq() {
		const [_xStep, _x1, x2] = DifferentYToriangulation.getXStep(this.y1, this.y2, this.xSign, this.triangles);
		return x2.squared().addRational(new Rational(3 * this.y2 * this.y2, 4));
	}

	rotate60() {
		const [, x1, x2] = DifferentYToriangulation.getXStep(this.y1, this.y2, this.xSign, this.triangles);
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
				const [, actualX1, actualX2] = DifferentYToriangulation.getXStep(y1, y2, xSign, this.triangles * triSign);
				if(expectedX1.equals(actualX1) && expectedX2.equals(actualX2)) {
					return new DifferentYToriangulation(y1, y2, this.triangles * triSign, xSign);
				}
			}
		}
		throw new Error("Cannot rotate different-y toriangulation by 60 degrees.");
	}
}
