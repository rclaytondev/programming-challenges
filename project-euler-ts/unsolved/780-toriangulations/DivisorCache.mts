export class DivisorCache {
	divisorsList: number[][];

	constructor(upperBound: number) {
		const divisorsList: number[][] = [[]];
		for(let i = 1; i <= upperBound; i ++) {
			divisorsList.push([1]);
		}
		for(let i = 2; i <= upperBound; i ++) {
			for(let j = i; j <= upperBound; j += i) {
				divisorsList[j].push(i);
			}
		}
		this.divisorsList = divisorsList;
	}

	divisors(num: number) {
		if(!(0 < num && num < this.divisorsList.length)) {
			throw new Error(`${num} was out of range of the DivisorCache.`);
		}
		return this.divisorsList[num];
	}
}
