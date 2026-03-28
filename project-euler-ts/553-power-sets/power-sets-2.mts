import { BigintMath } from "../../utils-ts/modules/math/BigintMath.mjs";
import { Utils } from "../../utils-ts/modules/Utils.mjs";

const binomial = Utils.memoize(BigintMath.binomial);

export const graphsWithComponents = (upperBound: bigint, components: bigint) => {
	/*
	Returns the number of elements A in P(P({1, 2, ... `upperBound`})) such that the graph for A has `components` components.
	*/
	if(upperBound <= 0n) { return 0n; }

	if(components === 1n) {
		if(upperBound === 1n) { return 1n; }

		const all = 2n ** (2n ** upperBound - 1n) - 1n;
		let disconnected = 0n;
		for(let components = 2n; components <= upperBound; components ++) {
			disconnected += graphsWithComponents(upperBound, components);
		}
		return all - disconnected;
	}
	else {
		let count = 0n;
		for(let smallestElem = 1n; smallestElem + (components - 1n) <= upperBound; smallestElem ++) {
			count += graphsContaining1(upperBound - smallestElem + 1n, components);
		}
		return count;
	}
};

export const graphsContaining1 = (upperBound: bigint, components: bigint) => {
	/*
	Returns the number of elements A in P(P({1, 2, ... `upperBound`})) such that:
	- The graph for A has `components` components.
	- The union of the sets in A contains 1.
	*/
	let count = 0n;
	for(let componentUnionSize = 1n; componentUnionSize + (components - 1n) <= upperBound; componentUnionSize ++) {
		const componentUnionChoices = binomial(upperBound - 1n, componentUnionSize - 1n);
		const componentChoices = fullConnectedGraphs(componentUnionSize);
		const remainingChoices = graphsWithComponents(upperBound - componentUnionSize, components - 1n);

		count += componentUnionChoices * componentChoices * remainingChoices;
	}
	return count;
};

export const fullConnectedGraphs = (upperBound: bigint) => {
	/*
	Returns the number of elements A in P(P({1, 2, ... `upperBound`})) such that:
	- The graph for A is connected
	- The union of the sets in A is {1, 2, ... `upperBound`}.
	*/
	if(upperBound <= 0) { throw new Error("Unimplemented."); }
	if(upperBound === 1n) { return 1n; }

	const connected = graphsWithComponents(upperBound, 1n);
	let notFull = 0n;
	for(let size = 1n; size < upperBound; size ++) {
		notFull += binomial(upperBound, size) * fullConnectedGraphs(size);
	}
	return connected - notFull;
};

