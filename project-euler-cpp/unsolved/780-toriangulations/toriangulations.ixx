export module Problem780;

import std;
import Modular;
import MathUtils;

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


	long long divCeil(long long a, long long b) {
		return a / b + ((a % b == 0) ? 0 : 1);
	}
	long long triangleStep(long long y1, long long y2) {
		const auto [s1, s2] = MathUtils::bezout<long long>(y1, y2);
		const auto gcd = s1 * y1 + s2 * y2;
		const auto k1 = y1 / gcd;
		const auto k2 = y2 / gcd;
		const auto generator1 = y2 / std::gcd(y2, 1 - s1 * k1);
		const auto generator2 = y2 / std::gcd(y2, s1 * k2);
		return 2 * std::lcm(generator1, generator2);
	}
	export template<long long modulo>
	Modular<long long, modulo> nontrivialToriangulations(long long maxTriangles) {
		Modular<long long, modulo> toriangulations = 0;
		const long long halfTri = maxTriangles / 2;
		for (long long y1 = 1; y1 * y1 <= halfTri * halfTri; y1++) {
			for (long long y2 = 1; 3 * y1 * y1 * y2 * y2 <= halfTri * halfTri; y2++) {
				const long long triangleStep = Problem780::triangleStep(y1, y2);
				const long long first = std::ceil(std::sqrt(12.0) * y1 * y2);
				const long long firstMultiple = triangleStep * Problem780::divCeil(first, triangleStep);
				const long long lastMultiple = triangleStep * (maxTriangles / triangleStep);
				const long long numMultiples = (lastMultiple - firstMultiple) / triangleStep + 1;
				toriangulations += numMultiples;
			}
		}
		return 4LL * toriangulations;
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
