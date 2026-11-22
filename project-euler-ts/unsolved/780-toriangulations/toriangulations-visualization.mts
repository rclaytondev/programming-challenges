import { CanvasIO } from "../../../utils-ts/modules/CanvasIO.mjs";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { SqrtPlusRational } from "../../project-specific-utilities/SqrtPlusRational.mjs";
import { DifferentYToriangulation } from "./toriangulation-types/DifferentYToriangulation.mjs";
import { Toriangulation } from "./toriangulation-types/Toriangulation.mjs";
import { Problem780 } from "./toriangulations.mjs";

type Mode = "rotated" | "unrotated" | "overlay";

export class Problem780Visualizer {
	static TRIANGLE_WIDTH = 50;
	static ROW_HEIGHT = Problem780Visualizer.TRIANGLE_WIDTH * (Math.sqrt(3) / 2);
	static RECTANGLE_LINE_WIDTH = 4;

	static CANVAS_WIDTH = 400;
	static CANVAS_HEIGHT = 400;
	
	static triangleRow(x: number, y: number, triangles: number, canvasIO: CanvasIO) {
		canvasIO!.strokeLine(
			x, y,
			x + triangles * Problem780Visualizer.TRIANGLE_WIDTH, y,
		);
		canvasIO!.strokeLine(
			x, y + Problem780Visualizer.ROW_HEIGHT,
			x + triangles * Problem780Visualizer.TRIANGLE_WIDTH, y + Problem780Visualizer.ROW_HEIGHT,
		);

		for(let i = 0; i < triangles; i ++) {
			canvasIO!.strokePoly(
				x + i * Problem780Visualizer.TRIANGLE_WIDTH, y + Problem780Visualizer.ROW_HEIGHT,
				x + (i + 1/2) * Problem780Visualizer.TRIANGLE_WIDTH, y,
				x + (i + 1) * Problem780Visualizer.TRIANGLE_WIDTH, y + Problem780Visualizer.ROW_HEIGHT,
			);
		}
	}

	static initializeCanvas() {
		const canvasIO = new CanvasIO();
		canvasIO.canvas.style.margin = "25px";
		canvasIO.setDimensions(Problem780Visualizer.CANVAS_WIDTH, Problem780Visualizer.CANVAS_HEIGHT);
		document.body.appendChild(canvasIO.canvas);
		return canvasIO;
	}

	static visualize(tiling: Toriangulation, mode: Mode) {
		const canvasIO = Problem780Visualizer.initializeCanvas();
		const symmetry1Row = new Vector(tiling.symmetry1.x, tiling.symmetry1.y * Math.sqrt(3) / 2);
		const symmetry2Row = new Vector(tiling.symmetry2.x, tiling.symmetry2.y * Math.sqrt(3) / 2);
		const translations = (mode === "overlay") ? [new Vector(0, 0), symmetry1Row, symmetry2Row] : [new Vector(0, 0)];
		const center = symmetry1Row.add(symmetry2Row).multiply(Problem780Visualizer.TRIANGLE_WIDTH / 2);
		canvasIO.fillCanvas("rgb(250, 250, 250)");
		const colors = [
			"rgb(0, 0, 0)",
			"rgba(255, 0, 0, 0.5)",
			"rgba(0, 128, 255, 0.5)",
		];
		const WIDTHS = [2, 1, 1];
		for(const [i, translation] of translations.entries()) {
			const onscreen = translation.multiply(Problem780Visualizer.TRIANGLE_WIDTH);
			canvasIO.ctx.save();
			canvasIO.ctx.translate(canvasIO.canvas.width / 2, canvasIO.canvas.height / 2);
			canvasIO.ctx.translate(onscreen.x, onscreen.y);
			if(mode === "rotated") {
				const angle = symmetry1Row.angle();
				canvasIO.ctx.rotate(-angle);
			}
			canvasIO.ctx.strokeStyle = colors[i];
			canvasIO.ctx.lineWidth = WIDTHS[i];
			Problem780Visualizer.drawTriangles(tiling, canvasIO, center);
			if(translation.equals(0, 0)) {
				Problem780Visualizer.drawRect(canvasIO, symmetry1Row, symmetry2Row, center);
			}
			canvasIO.ctx.restore();
		}

		Problem780Visualizer.displayText(tiling, canvasIO, mode);
		return canvasIO;
	}
	private static drawTriangles(tiling: Toriangulation, canvasIO: CanvasIO, onscreenCenter: Vector) {
		const screenOffsetX = Math.ceil(canvasIO.width() / Problem780Visualizer.TRIANGLE_WIDTH);
		const screenOffsetY = Math.ceil(canvasIO.height() / Problem780Visualizer.ROW_HEIGHT);
		for(const [i, xOffset] of tiling.xOffsets.entries()) {
			for(let j = 0; i + tiling.xOffsets.length * j <= 2 * screenOffsetY; j ++) {
				const rowWidth = 2 * screenOffsetX;
				const x = MathUtils.generalizedModulo(xOffset + tiling.xStep * j, 1) - screenOffsetX;
				const y = (i + tiling.xOffsets.length * j) - screenOffsetY;
				const onscreenX = -onscreenCenter.x + Problem780Visualizer.TRIANGLE_WIDTH * (1/2 + x);
				const onscreenY = -onscreenCenter.y + y * Problem780Visualizer.ROW_HEIGHT;
				Problem780Visualizer.triangleRow(onscreenX, onscreenY, rowWidth, canvasIO);
			}
		}
	}
	private static drawRect(canvasIO: CanvasIO, symmetry1Row: Vector, symmetry2Row: Vector, onscreenCenter: Vector) {
		canvasIO.ctx.strokeStyle = "orange";
		canvasIO.ctx.lineWidth = Problem780Visualizer.RECTANGLE_LINE_WIDTH;
		const offset = onscreenCenter.multiply(-1);

		const vertex1 = offset;
		const vertex2 = offset.add(symmetry1Row.multiply(Problem780Visualizer.TRIANGLE_WIDTH));
		const vertex3 = offset.add(symmetry1Row.add(symmetry2Row).multiply(Problem780Visualizer.TRIANGLE_WIDTH));
		const vertex4 = offset.add(symmetry2Row.multiply(Problem780Visualizer.TRIANGLE_WIDTH));

		canvasIO.strokePoly(vertex1, vertex2, vertex3, vertex4);

		canvasIO.ctx.fillStyle = "red";
		canvasIO.fillCircle(vertex1.x, vertex1.y, 10);

		canvasIO.ctx.fillStyle = "green";
		canvasIO.fillCircle(vertex2.x, vertex2.y, 5);

		canvasIO.ctx.fillStyle = "blue";
		canvasIO.fillCircle(vertex4.x, vertex4.y, 5);
	}
	private static displayText(tiling: Toriangulation, canvasIO: CanvasIO, mode: Mode) {
		const FONT_SIZE = 13;
		canvasIO.ctx.fillStyle = "rgb(40, 40, 40)";
		canvasIO.ctx.fillRect(0, 0, canvasIO.canvas.width, FONT_SIZE + 10);

		const text = `${tiling.getDisplayText()} (${mode})`;
		canvasIO.ctx.fillStyle = "rgb(255, 255, 255)";
		canvasIO.ctx.textAlign = "left";
		canvasIO.ctx.textBaseline = "top";
		canvasIO.ctx.font = `${FONT_SIZE}px monospace`;
		canvasIO.ctx.fillText(text, 5, 5);
	}

	static render(y1: number, y2: number, triangles: number, xSign: 1 | -1, mode: Mode) {
		const toriangulation = new DifferentYToriangulation(y1, y2, triangles, xSign);
		document.body.appendChild(Problem780Visualizer.visualize(toriangulation, mode).canvas);
	}

	static visualizeAll(triangles: number, flat: boolean) {
		const toriangulations = Problem780.toriangulations(triangles, true);
		toriangulations.assertCorrectLength();
		const label = `Tilings with at most ${triangles} triangles`; 
		const group = Problem780Visualizer.groupBySize([...toriangulations], label);
		document.body.appendChild((flat ? group.flat() : group).render());
	}
	static visualizeDuplicates(triangles: number, flat: boolean) {
		const toriangulations = Problem780.duplicates(triangles, true);
		const label = `Standard tilings with at most ${triangles} triangles, with the first symmetry not in the bottom-right 60-degree sector`;
		const group = Problem780Visualizer.groupBySize([...toriangulations], label);
		document.body.appendChild((flat ? group.flat() : group).render());
	}
	static groupBySize(toriangulations: Toriangulation[], label: string) {
		const bySize = new Map<number, Toriangulation[]>();
		for(const toriangulation of toriangulations) {
			const triangles = toriangulation.getTriangles();
			if(bySize.has(triangles)) {
				bySize.get(triangles)!.push(toriangulation);
			}
			else {
				bySize.set(triangles, [toriangulation]);
			}
		}

		return new ToriangulationGroup(
			[...bySize.keys()].sort((a, b) => a - b).map(size => 
				Problem780Visualizer.groupByDimensions(bySize.get(size)!, `Tilings with ${size} triangles`),
			),
			label,
		);
	}
	static groupByDimensions(toriangulations: Toriangulation[], label: string) {
		type Dimensions = { widthSq: SqrtPlusRational, heightSq: SqrtPlusRational };
		const byDimensions = new Map<Dimensions, Toriangulation[]>();
		outerLoop: for(const toriangulation of toriangulations) {
			const widthSq = toriangulation.widthSq();
			const heightSq = toriangulation.heightSq();
			for(const [dimensions, group] of byDimensions) {
				if(widthSq.equals(dimensions.widthSq) && heightSq.equals(dimensions.heightSq)) {
					group.push(toriangulation);
					continue outerLoop;
				}
			}

			byDimensions.set({ widthSq, heightSq }, [toriangulation]);
		}

		return new ToriangulationGroup(
			[...byDimensions]
			.sort(([_d1, group1], [_d2, group2]) => group1.length - group2.length)
			.map(([{ widthSq, heightSq }, group]) => new ToriangulationGroup(
				group,
				`Width = sqrt(${widthSq.toString(true)}), Height = sqrt(${heightSq.toString(true)})`,
			)),
			label,
		);
	}
}

export class ToriangulationGroup {
	elements: (Toriangulation | ToriangulationGroup)[];
	label: string;

	constructor(elements: (Toriangulation | ToriangulationGroup)[], label: string) {
		this.elements = elements;
		this.label = label;
	}

	size() {
		let size = 0;
		for(const element of this.elements) {
			if(element instanceof Toriangulation) {
				size ++;
			}
			else {
				size += element.size();
			}
		}
		return size;
	}
	flat(): ToriangulationGroup {
		const newElements = [];
		for(const element of this.elements) {
			if(element instanceof Toriangulation) {
				newElements.push(element);
			}
			else {
				newElements.push(...element.flat().elements);
			}
		}
		return new ToriangulationGroup(newElements, this.label);
	}

	render() {
		const container = document.createElement("div");
		container.classList.add("group", "collapsed");
		container.appendChild(this.renderHeader());
		container.querySelector(".group-header")!.addEventListener("click", () => this.toggleCollapsed(container));
		return container;
	}
	renderHeader() {
		const header = document.createElement("div");
		header.classList.add("group-header");
		header.innerHTML = `${this.label} (${this.size()} tilings)`;
		return header;
	}

	body: HTMLElement | null = null;
	renderBody() {
		if(this.body) { return this.body; }
		const body = document.createElement("div");
		body.classList.add("group-body");
		for(const element of this.elements) {
			if(element instanceof Toriangulation) {
				body.appendChild(Problem780Visualizer.visualize(element, "overlay").canvas);
			}
			else {
				body.appendChild(element.render());
			}
		}
		this.body = body;
		return body;
	}

	toggleCollapsed(container: HTMLElement) {
		if(container.classList.contains("collapsed")) {
			container.classList.remove("collapsed");
			if(!container.querySelector(".group-body")) {
				container.appendChild(this.renderBody());
			}
		}
		else {
			container.classList.add("collapsed");
		}
	}
}

Problem780Visualizer.visualizeDuplicates(30, true);
