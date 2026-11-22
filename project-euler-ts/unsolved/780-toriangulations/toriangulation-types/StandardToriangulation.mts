import { Rational } from "../../../../utils-ts/modules/math/Rational.mjs";
import { DifferentYToriangulation } from "./DifferentYToriangulation.mjs";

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
