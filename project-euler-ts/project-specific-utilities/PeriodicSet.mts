import { ArrayUtils } from "../../utils-ts/modules/core-extensions/ArrayUtils.mjs";
import { MapUtils } from "../../utils-ts/modules/core-extensions/MapUtils.mjs";
import { MathUtils } from "../../utils-ts/modules/math/MathUtils.mjs";

const modNonzero = (num: number, modulo: number) => {
	const result = MathUtils.generalizedModulo(num, modulo);
	return (result === 0) ? modulo : result;
};

export class PeriodicSet {
	readonly period: number;
	readonly offsets: readonly number[]; // intended to be between 1 and `period`, inclusive.
	constructor(period: number, offsets: number[]) {
		if(period <= 0 || period !== Math.floor(period)) {
			throw new Error(`Cannot construct PeriodicSet: expected a positive integer period, but got ${period}.`);
		}
		this.period = period;
		if(offsets.some(o => o !== Math.floor(o))) {
			throw new Error(`Cannot construct PeriodicSet: expected integer offsets, but instead got ${offsets}.`);
		}
		this.offsets = [...new Set(offsets.map(n => modNonzero(n, period)))].sort((a, b) => a - b);
	}

	static fromIncludes(period: number, includes: (num: number) => boolean) {
		const offsets = [];
		for(let i = 1; i <= period; i ++) {
			if(includes(i)) { offsets.push(i); }
		}
		return new PeriodicSet(period, offsets);
	}

	static lastLeq(upperBound: number, remainder: number, modulo: number) {
		remainder = MathUtils.generalizedModulo(remainder, modulo);
		const result = modulo * Math.floor(upperBound / modulo) + remainder;
		return (result <= upperBound) ? result : result - modulo;
	}

	includes(num: number) {
		return this.offsets.includes(modNonzero(num, this.period));
	}
	*values() {
		for(let multiplier = 0; multiplier < Infinity; multiplier ++) {
			for(const offset of this.offsets) {
				yield multiplier * this.period + offset;
			}
		}
	}
	termsBelow(upperBound: number) {
		const result = [];
		for(const value of this.values()) {
			if(value > upperBound) { break; }
			result.push(value);
		}
		return result;
	}
	numTermsBelow(upperBound: number) {
		if(upperBound <= 0) { return 0; }
		const count = this.offsets.length * Math.floor(upperBound / this.period);
		upperBound %= this.period;
		return count + this.offsets.filter(n => n <= upperBound).length; // can be optimized
	}
	getTerm(index: number) {
		return this.offsets[index % this.offsets.length] + this.period * Math.floor(index / this.offsets.length);
	}


	density() {
		return this.offsets.length / this.period;
	}
	intersection(sequence: PeriodicSet): PeriodicSet {
		const gcd = MathUtils.gcd(this.period, sequence.period);

		const result = [];
		const groups1 = MapUtils.groupBy(this.offsets, n => n % gcd);
		const groups2 = MapUtils.groupBy(sequence.offsets, n => n % gcd);
		const [coef1] = MathUtils.bezoutCoefficients(this.period / gcd, sequence.period / gcd);
		for(const remainder of (groups1.size < groups2.size ? groups1.keys() : groups2.keys())) {
			const group1 = groups1.get(remainder);
			const group2 = groups2.get(remainder);
			if(!group1 || group1.length === 0 || !group2 || group2.length === 0) {
				continue;
			}
			for(const i of group1) {
				for(const j of group2) {
					result.push(i + (j - i) / gcd * this.period * coef1);
				}
			}
		}
		const lcm = this.period * sequence.period / gcd;
		return new PeriodicSet(lcm, result);
	}
	complement() {
		const offsets = new Set(this.offsets);
		return new PeriodicSet(
			this.period,
			ArrayUtils.range(1, this.period).filter(n => !offsets.has(n)),
		);
	}
	multiply(multiplier: number) {
		return new PeriodicSet(this.period * multiplier, this.offsets.map(o => o * multiplier));
	}
	filter(callback: (num: number) => boolean) {
		return new PeriodicSet(this.period, this.offsets.filter(callback));
	}

	toString() {
		return `PeriodicSet(${this.period}, [${this.offsets}])`;
	}
}
