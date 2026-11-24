export module Problem780;

import Modular;

namespace Problem780 {
	export template<long long modulo>
	Modular<long long, modulo> oddDivisorSum(long long upperBound) {
		Modular<long long, modulo> sum = 0;
		for (long long i = 1; i <= upperBound; i += 2) {
			sum += upperBound / i;
		}
		return sum;
	}
	export template<long long modulo>
	Modular<long long, modulo> trivialToriangulations(long long maxTriangles) {
		return Problem780::oddDivisorSum<modulo>(maxTriangles / 2) * 2LL;
	}


	export template<long long modulo>
	Modular<long long, modulo> nontrivialToriangulations(long long maxTriangles) {
		Modular<long long, modulo> toriangulations = 0;
		// TODO: implement
		return toriangulations;
	}


	export template<long long modulo>
	Modular<long long, modulo> duplicates(long long maxTriangles) {
		// TOOD: implement
		return 0LL;
	}


	export template<long long modulo>
	Modular<long long, modulo> toriangulations(long long maxTriangles) {
		auto trivial = Problem780::trivialToriangulations<modulo>(maxTriangles);
		auto nontrivial = Problem780::nontrivialToriangulations<modulo>(maxTriangles);
		auto overcounted = Problem780::duplicates<modulo>(maxTriangles);
		return trivial + nontrivial - overcounted;
	}
}
