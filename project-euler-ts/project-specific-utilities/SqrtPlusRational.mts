import { MathUtils } from "../../utils-ts/modules/math/MathUtils.mjs";
import { Rational } from "../../utils-ts/modules/math/Rational.mjs";

export class SqrtPlusRational {
	readonly numberInSqrt: number;
	readonly sqrtCoefficient: number;
	readonly rationalPart: number;
	readonly denominator: number;

	constructor(numberInSqrt: number, sqrtCoefficient: number, rationalPart: number, denominator: number) {
		this.numberInSqrt = Math.floor(numberInSqrt);
		this.sqrtCoefficient = Math.floor(sqrtCoefficient);
		this.rationalPart = Math.floor(rationalPart);
		this.denominator = Math.floor(denominator);
	}
	toNumber() {
		return (this.sqrtCoefficient * Math.sqrt(this.numberInSqrt) + this.rationalPart) / this.denominator;
	}
	toString(simplify: boolean = false) {
		if(simplify) {
			if(this.isRational()) {
				const rational = this.toRational();
				return rational.denominator === 1 ? `${rational.numerator}` : rational.toString();
			}
			const simplified = this.simplifySqrt();
			const coef = simplified.sqrtCoefficient === 1 ? "" : simplified.sqrtCoefficient === -1 ? "-" : `${simplified.sqrtCoefficient}`;
			const rationalPart = simplified.rationalPart === 0 ? "" : simplified.rationalPart > 0 ? ` + ${simplified.rationalPart}` : ` - ${-simplified.rationalPart}`;
			const numerator = `${coef}sqrt${simplified.numberInSqrt}${rationalPart}`;
			if(simplified.denominator === 1) {
				return numerator;
			}
			return `(${numerator}) / ${simplified.denominator}`;
		}
		else {
			const firstTerm = (this.sqrtCoefficient === 1) ? `sqrt(${this.numberInSqrt})` : `${this.sqrtCoefficient}sqrt(${this.numberInSqrt})`;
			const numerator = (
				(this.rationalPart === 0) ? firstTerm
				: (this.rationalPart < 0) ? `${firstTerm} - ${-this.rationalPart}`
				: `${firstTerm} + ${this.rationalPart}`
			);
			return (
				(this.denominator === 1) ? numerator :
				(this.rationalPart === 0) ? `${numerator} / ${this.denominator}`
				: `(${numerator}) / ${this.denominator}`
			);
		}
	}
	simplify() {
		if(this.sqrtCoefficient === 0 && this.rationalPart === 0) {
			return new SqrtPlusRational(this.numberInSqrt, 0, 0, 1);
		}
		const gcd = [this.sqrtCoefficient, this.rationalPart, this.denominator].reduce(
			(a, b) => (a === 0) ? b : ((b === 0) ? a : MathUtils.gcd(a, b)),
		);
		const sign = Math.sign(this.denominator / gcd);
		return new SqrtPlusRational(
			this.numberInSqrt,
			sign * this.sqrtCoefficient / gcd,
			sign * this.rationalPart / gcd,
			sign * this.denominator / gcd,
		);
	}
	simplifySqrt() {
		const factorization = MathUtils.factorize(this.numberInSqrt);
		let newInSqrt = 1;
		let newCoef = this.sqrtCoefficient;
		for(const [prime, exponent] of factorization) {
			newInSqrt *= prime ** (exponent % 2);
			newCoef *= prime ** Math.floor(exponent / 2);
		}
		return new SqrtPlusRational(newInSqrt, newCoef, this.rationalPart, this.denominator).simplify();
	}

	add(sqrtPlusRational: SqrtPlusRational) {
		if(this.numberInSqrt !== sqrtPlusRational.numberInSqrt) {
			throw new Error("Cannot add numbers in different quadratic fields as the result will not be representable in this format.");
		}

		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * sqrtPlusRational.denominator + sqrtPlusRational.sqrtCoefficient * this.denominator,
			this.rationalPart * sqrtPlusRational.denominator + sqrtPlusRational.rationalPart * this.denominator,
			this.denominator * sqrtPlusRational.denominator,
		);
	}
	opposite() {
		return new SqrtPlusRational(
			this.numberInSqrt,
			-this.sqrtCoefficient,
			-this.rationalPart,
			this.denominator,
		);
	}
	subtract(sqrtPlusRational: SqrtPlusRational) {
		return this.add(sqrtPlusRational.opposite());
	}
	subtractRational(rational: Rational) {
		return this.addRational(rational.opposite());
	}
	inverse() {
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * this.denominator,
			-this.rationalPart * this.denominator,
			this.sqrtCoefficient ** 2 * this.numberInSqrt - this.rationalPart ** 2,
		);
	}
	addInteger(integer: number) {
		if(integer !== Math.floor(integer)) {
			throw new Error("Expected input to be an integer.");
		}
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient,
			this.rationalPart + integer * this.denominator,
			this.denominator,
		);
	}
	addRational(rational: Rational) {
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * rational.denominator,
			this.rationalPart * rational.denominator + rational.numerator * this.denominator,
			this.denominator * rational.denominator,
		);
	}
	multiplyByInteger(integer: number) {
		if(integer !== Math.floor(integer)) {
			throw new Error("Expected input to be an integer.");
		}
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * integer,
			this.rationalPart * integer,
			this.denominator,
		);
	}
	multiplyByRational(rational: Rational) {
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * rational.numerator,
			this.rationalPart * rational.numerator,
			this.denominator * rational.denominator,
		);
	}
	multiply(other: SqrtPlusRational) {
		if(other.numberInSqrt !== this.numberInSqrt) {
			throw new Error(`Cannot multiply two SqrtPlusRationals with different numbers under the square root (${this.numberInSqrt} vs ${other.numberInSqrt})`);
		}
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * other.rationalPart + this.rationalPart * other.sqrtCoefficient,
			this.sqrtCoefficient * other.sqrtCoefficient * this.numberInSqrt + this.rationalPart * other.rationalPart,
			this.denominator * other.denominator,
		);
	}
	divideByRational(num: Rational) {
		if(num.numerator === 0) {
			throw new Error("Cannot divide by zero.");
		}
		return new SqrtPlusRational(
			this.numberInSqrt,
			this.sqrtCoefficient * num.denominator,
			this.rationalPart * num.denominator,
			this.denominator * num.numerator,
		);
	}
	squared() {
		return this.multiply(this);
	}

	isRational() {
		return this.sqrtCoefficient === 0 || Math.floor(Math.sqrt(this.numberInSqrt)) ** 2 === this.numberInSqrt;
	}
	toRational() {
		return new Rational(
			this.sqrtCoefficient * Math.floor(Math.sqrt(this.numberInSqrt)) + this.rationalPart,
			this.denominator,
		);
	}
	equals(sqrtPlusRational: SqrtPlusRational) {
		const num1 = this.simplifySqrt();
		const num2 = sqrtPlusRational.simplifySqrt();
		const rational1 = num1.isRational();
		const rational2 = num2.isRational();
		if(rational1 && rational2) {
			return num1.toRational().equals(num2.toRational());
		}
		else if(rational1 !== rational2) { return false; }

		const sameSqrt = num1.sqrtCoefficient === num2.sqrtCoefficient;
		const sameCoef = new Rational(num1.sqrtCoefficient, num1.denominator).equals(new Rational(num2.sqrtCoefficient, num2.denominator));
		const sameRational = new Rational(num1.rationalPart, num1.denominator).equals(new Rational(num2.rationalPart, num2.denominator));
		return (sameSqrt && sameCoef && sameRational);
	}
	equalsRational(rational: Rational) {
		return this.isRational() && this.toRational().equals(rational);
	}

	compare(rational: Rational) {
		const sign = Math.sign(this.denominator); // if denominator<0, multiplying by it reverses the order
		const rearranged = new Rational(this.denominator * rational.numerator, rational.denominator).subtract(new Rational(this.rationalPart));
		const lhsSign = Math.sign(this.sqrtCoefficient);
		const rhsSign = rearranged.sign();
		if(lhsSign !== rhsSign) {
			return sign * Math.sign(lhsSign - rhsSign);
		}
		return sign * lhsSign * new Rational(this.sqrtCoefficient ** 2 * this.numberInSqrt).compare(rearranged.multiply(rearranged));
	}
	greaterThan(rational: Rational) {
		return this.compare(rational) > 0;
	}
	geq(rational: Rational) {
		return this.compare(rational) >= 0;
	}
	lessThan(rational: Rational) {
		return this.compare(rational) < 0;
	}
	leq(rational: Rational) {
		return this.compare(rational) <= 0;
	}

	isInteger() {
		const sqrt = Math.floor(Math.sqrt(this.numberInSqrt));
		if(sqrt ** 2 === this.numberInSqrt) {
			return (this.rationalPart + this.sqrtCoefficient * sqrt) % this.denominator === 0;
		}
		return this.sqrtCoefficient === 0 && this.rationalPart % this.denominator === 0;
	}
}
