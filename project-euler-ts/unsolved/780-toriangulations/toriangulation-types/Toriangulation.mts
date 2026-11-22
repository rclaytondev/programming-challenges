import { Vector } from "../../../../utils-ts/modules/geometry/Vector.mjs";
import { SqrtPlusRational } from "../../../project-specific-utilities/SqrtPlusRational.mjs";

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
