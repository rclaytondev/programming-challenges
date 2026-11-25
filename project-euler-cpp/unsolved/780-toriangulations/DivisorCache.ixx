export module DivisorCache;

import std;

export template<typename N>
class DivisorCache {
private:
	std::map<N, std::vector<N>> divisorsMap;

public:
	DivisorCache(N upperBound) : divisorsMap({}) {
		for (N i = 1; i <= upperBound; i++) {
			divisorsMap.try_emplace(i, std::initializer_list<N>{ 1 });
		}
		for (N i = 2; i <= upperBound; i++) {
			for (N j = i; j <= upperBound; j += i) {
				divisorsMap.at(j).push_back(i);
			}
		}
	}

	std::vector<N> divisors(N num) {
		auto it = this->divisorsMap.find(num);
		if (it == this->divisorsMap.end()) {
			throw std::invalid_argument("Cannot find number of divisors because the given number was not stored in the DivisorsCache.");
		}
		return it->second;
	}
};