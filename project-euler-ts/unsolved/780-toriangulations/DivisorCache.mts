export class DivisorCache {
	divisorsMap: Map<number, number[]>;

	constructor(upperBound: number) {
		const divisorsMap = new Map<number, number[]>();
		for(let i = 1; i <= upperBound; i ++) {
			divisorsMap.set(i, [1]);
		}
		for(let i = 2; i <= upperBound; i ++) {
			for(let j = i; j <= upperBound; j += i) {
				divisorsMap.get(j)!.push(i);
			}
		}
		this.divisorsMap = divisorsMap;
	}

	divisors(num: number) {
		if(!this.divisorsMap.has(num)) {
			throw new Error(`${num} was out of range of the DivisorCache.`);
		}
		return this.divisorsMap.get(num)!;
	}
}
