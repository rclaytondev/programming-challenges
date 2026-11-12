export class CountArray<T> {
	#items: T[] | number = [];

	constructor(storeItems: boolean) {
		this.#items = storeItems ? [] : 0;
	}

	push(...items: T[]) {
		if(typeof this.#items === "number") {
			this.#items += items.length;
		}
		else {
			this.#items.push(...items);
		}
	}
	pushLazy(getItem: () => T) {
		if(typeof this.#items === "number") {
			this.#items ++;
		}
		else {
			this.#items.push(getItem());
		}
	}
	pushAll(getItems: () => Iterable<T>, count: number) {
		if(typeof this.#items === "number") {
			this.#items += count;
		}
		else {
			this.#items.push(...getItems());
		}
	}

	get length() {
		return (typeof this.#items === "number") ? this.#items : this.#items.length;
	}

	*[Symbol.iterator]() {
		if(this.#items === 0) { return; }
		if(typeof this.#items === "number") {
			throw new Error("Cannot iterate over CountArray because only the length, not the values, were stored.");
		}
		yield* this.#items;
	}
}
