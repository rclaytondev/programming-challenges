import { ArrayUtils } from "../../../utils-ts/modules/core-extensions/ArrayUtils.mjs";
import { SqrtPlusRational } from "../../project-specific-utilities/SqrtPlusRational.mjs";

export const sqrtContinuedFractionPeriod = (numberInSqrt: number) => {
	const start = new SqrtPlusRational(numberInSqrt, 1, 0, 1);
	const results = [start];
	while(true) {
		const current = results[results.length - 1];
		const fractionalPart = current.addInteger(-Math.floor(current.toNumber()));
		const next = fractionalPart.inverse().simplify();
		const lastEqual = results.findLastIndex(r => r.equals(next));
		if(lastEqual !== -1) {
			return results.length - lastEqual;
		}
		results.push(next);
	}
};

const isSquare = (n: number) => Math.floor(Math.sqrt(n)) ** 2 === n;

export const solve = () => ArrayUtils.range(2, 10000).filter(n => !isSquare(n) && sqrtContinuedFractionPeriod(n) % 2 === 1).length;
