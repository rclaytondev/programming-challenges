export module Problem780;

import std;
import Modular;
import MathUtils;
import DivisorCache;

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


	DivisorCache<long long> cache{ 1 };

	long long divisorsInRange(long long min, long long max, long long num) {
		const long long LINEAR_SEARCH_CUTOFF = 8;

		long long count = 0;
		if (max - min < LINEAR_SEARCH_CUTOFF) {
			for (long long i = std::max(1LL, min); i <= max; i++) {
				if (num % i == 0) { count++; }
			}
		}
		else {
			for (const auto divisor : Problem780::cache.divisors(num)) {
				if (divisor < min) { continue; }
				if (divisor > max) { break; }
				count++;
			}
		}
		return count;
	}
	long long divisorsInRange(double min, double max, long long num) {
		return Problem780::divisorsInRange(static_cast<long long>(std::ceil(min)), static_cast<long long>(std::floor(max)), num);
	}

	long long remove2s(long long num) {
		while (num % 2 == 0) { num /= 2; }
		return num;
	}
	
	export template<long long modulo>
	Modular<long long, modulo> duplicatesByRow(long long y1, long long y2, long long maxTriangles) {
		const double k1 = y1 / 2.0;
		const double k2 = y2 / 2.0;
		const double maxAreaSq = 3.0 * static_cast<double>(maxTriangles * maxTriangles) / 16.0;
		const double bound = maxAreaSq / 3.0 - 6.0 * (k1 * k1 * k2 * k2);
		const double discriminant = bound * bound - 36.0 * (k1 * k1 * k1 * k1) * (k2 * k2 * k2 * k2);
		const double min = std::sqrt((bound - std::sqrt(discriminant)) / (2 * k2 * k2));
		const double max = std::sqrt((bound + std::sqrt(discriminant)) / (2 * k2 * k2));
		if (y1 % 2 == 0 && y2 % 2 == 0) {
			const long long yProduct = std::abs(3 * (y1 / 2) * (y2 / 2));
			const long long numPositive = Problem780::divisorsInRange(min, std::min<double>(max, y1 / 2 - 1), yProduct);
			const long long numNegative = Problem780::divisorsInRange(min, max, yProduct);
			return Modular<long long, modulo>{ numPositive + numNegative };
		}
		else if ((y1 % 2 == 0) != (y2 % 2 == 0)) {
			const long long yProduct = std::abs(3 * y1 * y2);
			const long long oddProduct = Problem780::remove2s(yProduct);
			long long count = 0;
			if (y1 % 2 == 0) {
				for (const long long oddDivisor : Problem780::cache.divisors(oddProduct)) {
					const long long x1 = (yProduct / oddDivisor) / 2;
					if (x1 > max) { continue; }
					if (x1 < min) { break; }

					count++;
					if (x1 < y1 / 2) { count++; }
				}

			}
			else {
				for (const long long oddDivisor : Problem780::cache.divisors(oddProduct)) {
					const long long x1Floor = (oddDivisor - 1) / 2;
					if (2 * x1Floor + 1 < 2 * min) { continue; }
					if (2 * x1Floor + 1 > 2 * max) { break; }

					count++;
					if (2 * x1Floor + 1 < y1) { count++; }
				}
			}
			return count;
		}
		else {
			/* y1 and y2 are both odd */
			const long long yProduct = std::abs(3 * y1 * y2);
			long long count = 0;
			for (const long long divisor1 : Problem780::cache.divisors(yProduct)) {
				const long long x1Floor = (divisor1 - 1) / 2;
				if (2 * x1Floor + 1 < 2 * min) { continue; }
				if (2 * x1Floor + 1 > 2 * max) { break; }

				count++;
				if (2 * x1Floor + 1 < y1) { count++; }
			}
			return count;
		}
	}
	export template<long long modulo>
	Modular<long long, modulo> duplicates(long long maxTriangles) {
		Problem780::cache = DivisorCache<long long>{ maxTriangles };
		Modular<long long, modulo> duplicates = 0;
		const long long halfTri = maxTriangles / 2;
		for (long long y1 = 1; y1 * y1 <= halfTri * halfTri; y1++) {
			for (long long y2 = 1; 3 * y1 * y1 * y2 * y2 <= halfTri * halfTri; y2++) {
				duplicates += Problem780::duplicatesByRow<modulo>(y1, -y2, maxTriangles);
			}
		}
		return duplicates;
	}


	export template<long long modulo>
	Modular<long long, modulo> toriangulations(long long maxTriangles) {
		auto trivial = Problem780::trivialToriangulations<modulo>(maxTriangles);
		auto nontrivial = Problem780::nontrivialToriangulations<modulo>(maxTriangles);
		auto overcounted = Problem780::duplicates<modulo>(maxTriangles);
		return trivial + nontrivial - overcounted;
	}

	
	export void run() {
		auto answer = Problem780::toriangulations<1'000'000'007>(500'000);
		std::cout << "Answer: " << answer << "\n";
	}
}
