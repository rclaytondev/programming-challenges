import { describe, it } from "mocha";
import { SqrtPlusRational } from "../SqrtPlusRational.mjs";
import { assert } from "chai";
import { Rational } from "../../../utils-ts/modules/math/Rational.mjs";

describe("SqrtPlusRational.equals", () => {
	it("returns true when both are the same rational number", () => {
		const num1 = new SqrtPlusRational(4, 1, 2, 11); // (1 sqrt(4) + 2) / 11 = 4/11
		const num2 = new SqrtPlusRational(1, 17, -13, 11); // (17 sqrt(1) - 13) / 11 = 4/11
		assert.isTrue(num1.equals(num2));
		assert.isTrue(num2.equals(num1));
	});
	it("returns false when both are different rational numbers", () => {
		const num1 = new SqrtPlusRational(4, 1, 2, 11); // (1 sqrt(4) + 2) / 11 = 4/11
		const num2 = new SqrtPlusRational(1, 17, -12, 11); // (17 sqrt(1) - 12) / 11 = 5/11
		assert.isFalse(num1.equals(num2));
		assert.isFalse(num2.equals(num1));
	});
	it("returns false when one is rational and the other is not", () => {
		const num1 = new SqrtPlusRational(1, 2, 3, 4);
		const num2 = new SqrtPlusRational(5, 2, 3, 4);
		assert.isFalse(num1.equals(num2));
		assert.isFalse(num2.equals(num1));
	});
	it("returns true when they have different numbers in the square root but are equal because the square root coefficient is 0", () => {
		const num1 = new SqrtPlusRational(3, 0, 7, 14); // 7/14 = 1/2
		const num2 = new SqrtPlusRational(5, 0, 8, 16); // 8/16 = 1/2
		assert.isTrue(num1.equals(num2));
		assert.isTrue(num2.equals(num1));
	});
	it("returns true when they have different numbers in the square root but are equal after simplifying the square root", () => {
		const num1 = new SqrtPlusRational(3, 2, 15, 17); // (2sqrt(3) + 15) / 17
		const num2 = new SqrtPlusRational(12, 1, 15, 17); // (1sqrt(12) + 15) / 17
		assert.isTrue(num1.equals(num2));
		assert.isTrue(num2.equals(num1));
	});
	it("returns false when they have the same number in the square root but different coefficients", () => {
		const num1 = new SqrtPlusRational(3, 4, 14, 18);
		const num2 = new SqrtPlusRational(3, 5, 14, 18);
		assert.isFalse(num1.equals(num2));
		assert.isFalse(num2.equals(num1));
	});
	it("returns false when they have the same number in the square root but different rational parts", () => {
		const num1 = new SqrtPlusRational(3, 4, 14, 18);
		const num2 = new SqrtPlusRational(3, 4, 15, 18);
		assert.isFalse(num1.equals(num2));
		assert.isFalse(num2.equals(num1));
	});
	it("returns true when everything about them looks different but they are numerically equal", () => {
		const num1 = new SqrtPlusRational(3, 8, 3, 6); // (8sqrt(3) + 3) / 6
		const num2 = new SqrtPlusRational(12, 400, 300, 600); // (400sqrt(12) + 300) / 600
		assert.isTrue(num1.equals(num2));
		assert.isTrue(num2.equals(num1));
	});
});

describe("SqrtPlusRational.toString - simplify mode", () => {
	it("formats it as an integer when the number is an integer", () => {
		const num = new SqrtPlusRational(9, 2, 4, 5); // (2sqrt9 + 4) / 5
		const str = num.toString(true);
		assert.equal(str, "2");
	});
	it("formats it as a rational when the number is rational", () => {
		const num = new SqrtPlusRational(9, 2, 4, 7); // (2sqrt9 + 4) / 7
		const str = num.toString(true);
		assert.equal(str, "10/7");
	});
	it("formats it as a rational with a positive numerator when the number is rational", () => {
		const num = new SqrtPlusRational(9, 2, 4, -7); // (2sqrt9 + 4) / 7
		const str = num.toString(true);
		assert.equal(str, "-10/7");
	});

	it("omits the square root coefficient if it is 1", () => {
		const num = new SqrtPlusRational(3, 1, 5, 7);
		const str = num.toString(true);
		assert.equal(str, "(sqrt3 + 5) / 7");
	});
	it("formats the square root coefficient as a minus sign if it is -1", () => {
		const num = new SqrtPlusRational(3, -1, 5, 7);
		const str = num.toString(true);
		assert.equal(str, "(-sqrt3 + 5) / 7");
	});
	it("omits the rational part if it is 0", () => {
		const num = new SqrtPlusRational(3, 2, 0, 7);
		const str = num.toString(true);
		assert.equal(str, "(2sqrt3) / 7");
	});
	it("formats the rational part with a minus sign if it is negative", () => {
		const num = new SqrtPlusRational(3, 2, -5, 7);
		const str = num.toString(true);
		assert.equal(str, "(2sqrt3 - 5) / 7");
	});
	it("omits the denominator if it is 1", () => {
		const num = new SqrtPlusRational(3, 2, 5, 1);
		const str = num.toString(true);
		assert.equal(str, "2sqrt3 + 5");
	});
	it("rewrites it so the denominator is positive", () => {
		const num = new SqrtPlusRational(3, 2, 5, -7);
		const str = num.toString(true);
		assert.equal(str, "(-2sqrt3 - 5) / 7");
	});
	it("simplifies the square root and divides out any common factors", () => {
		const num = new SqrtPlusRational(12, 7, 14, 28);
		const str = num.toString(true);
		assert.equal(str, "(sqrt3 + 1) / 2");
	});
});

describe("SqrtPlusRational.compare", () => {
	it("returns -1 if the SqrtPlusRational is smaller", () => {
		const sqrtPlusRational = new SqrtPlusRational(2, 3, 1, 4);
		const rational = new Rational(4, 3);
		assert.equal(sqrtPlusRational.compare(rational), -1);
	});
	it("returns 1 if the SqrtPlusRational is larger", () => {
		const sqrtPlusRational = new SqrtPlusRational(2, 3, 1, 4);
		const rational = new Rational(1, 1);
		assert.equal(sqrtPlusRational.compare(rational), 1);
	});
	it("returns 0 if the SqrtPlusRational is larger", () => {
		const sqrtPlusRational = new SqrtPlusRational(4, 3, 1, 4);
		const rational = new Rational(7, 4);
		assert.equal(sqrtPlusRational.compare(rational), 0);
	});
	it("works when the denominator is negative and the SqrtPlusRational is smaller", () => {
		const sqrtPlusRational = new SqrtPlusRational(2, 3, 1, -4);
		const rational = new Rational(-1, 1);
		assert.equal(sqrtPlusRational.compare(rational), -1);
	});
	it("works when the denominator is negative and the SqrtPlusRational is larger", () => {
		const sqrtPlusRational = new SqrtPlusRational(2, 3, 1, -4);
		const rational = new Rational(-4, 3);
		assert.equal(sqrtPlusRational.compare(rational), 1);
	});
	it("works when the signs are different after isolating the square root", () => {
		const sqrtPlusRational = new SqrtPlusRational(121, 1, 14, -10);
		const rational = new Rational(1, 2);
		assert.equal(sqrtPlusRational.compare(rational), -1);
	});
	it("works when both sides are negative after isolating the square root", () => {
		const sqrtPlusRational = new SqrtPlusRational(169, -1, 14, -2);
		const rational = new Rational(3, 2);
		assert.equal(sqrtPlusRational.compare(rational), -1);
	});
});

describe("SqrtPlusRational.multiplyByRational", () => {
	it("multiplies by the given rational number", () => {
		const sqrtPlusRational = new SqrtPlusRational(3, 5, 6, 8);
		const multiplied = sqrtPlusRational.multiplyByRational(new Rational(2, 3));
		assert.equal(multiplied.numberInSqrt, 3);
		assert.equal(multiplied.sqrtCoefficient, 10);
		assert.equal(multiplied.rationalPart, 12);
		assert.equal(multiplied.denominator, 24);
	});
});

describe("SqrtPlusRational.isInteger", () => {
	it("returns whether the SqrtPlusRational is an integer", () => {
		const sqrtPlusRational = new SqrtPlusRational(73, 0, -352, 64);
		assert.isFalse(sqrtPlusRational.isInteger());
	});
});
