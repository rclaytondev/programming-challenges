import { Vector } from "../../../../utils-ts/modules/geometry/Vector.mjs";
import { SqrtPlusRational } from "../../../project-specific-utilities/SqrtPlusRational.mjs";
import { Toriangulation } from "./Toriangulation.mjs";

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
