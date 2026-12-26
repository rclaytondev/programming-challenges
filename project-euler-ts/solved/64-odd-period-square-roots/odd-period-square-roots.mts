import { ArrayUtils } from "../../../utils-ts/modules/core-extensions/ArrayUtils.mjs";
import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { SqrtPlusRational } from "../../project-specific-utilities/SqrtPlusRational.mjs";

export class Problem64 {
	static *continuedFraction(numberInSqrt: number) {
		let current = new SqrtPlusRational(numberInSqrt, 1, 0, 1);
		while(true) {
			const floor = Math.floor(current.toNumber());
			const fractionalPart = current.addInteger(-floor);
			const next = fractionalPart.inverse().simplify();
			current = next;
			yield [floor, current] as [number, SqrtPlusRational];
		}
	}

	static sqrtContinuedFractionPeriod(numberInSqrt: number) {
		const results: SqrtPlusRational[] = [];
		for(const [_denominator, sqrtPlusRational] of Problem64.continuedFraction(numberInSqrt)) {
			const index = results.findIndex(s => s.equals(sqrtPlusRational));
			if(index !== -1) {
				return results.length - index;
			}
			results.push(sqrtPlusRational);
		}
		throw new Error("Unreachable.");
	}

	static solve() {
		return ArrayUtils.range(2, 10000).filter(n => !MathUtils.isSquare(n) && Problem64.sqrtContinuedFractionPeriod(n) % 2 === 1).length;
	}
}
