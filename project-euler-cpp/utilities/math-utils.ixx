module;

#include <boost/numeric/ublas/matrix.hpp>

export module MathUtils;

import std;

using boost::numeric::ublas::matrix;

namespace MathUtils {
	export std::vector<int> digitsReversed(int num) {
		std::vector<int> digits;
		while (num != 0) {
			digits.push_back(num % 10);
			num /= 10;
		}
		return digits;
	}
	export std::vector<int> digits(int num) {
		std::vector<int> reversed{ MathUtils::digitsReversed(num) };
		return std::vector<int> { reversed.rbegin(), reversed.rend() };
	}

	export template<typename T, typename N, auto multiply>
	T pow(T base, N exponent, T identity) {
		T power = base;
		T result = identity;
		for (N exp = 1; exp <= exponent; exp *= 2) {
			N bitwiseAnd = exponent & exp;
			if (bitwiseAnd != 0) {
				result = multiply(result, power);
			}
			power = multiply(power, power);
		}
		return result;
	}
	export template<typename T, typename N, auto multiply>
	T pow(T base, N exponent) {
		return MathUtils::pow<T, N, multiply>(base, exponent, 1);
	}
	export template<typename T, typename N>
	T pow(T base, N exponent) {
		// Used for computing integer powers (std::pow is for floats and can lose precision).
		return MathUtils::pow < T, N, std::multiplies<T>{} > (base, exponent);
	}
	export template<typename N, typename M>
	matrix<N> matrixPow(matrix<N> mat, M exponent) {
		matrix<N> identity = boost::numeric::ublas::identity_matrix<N>(mat.size1());
		return MathUtils::pow<matrix<N>, M, [](matrix<N> m1, matrix<N> m2) {
			matrix<N> product = boost::numeric::ublas::zero_matrix(m1.size1(), m2.size2());
			product = boost::numeric::ublas::prod(m1, m2);
			return product;
		}>(mat, exponent, identity);
	}

	export template<typename N>
	N mod(N num, N modulo) {
		if (num < 0) {
			if (num % modulo == 0) { return num % modulo; }
			return modulo - ((-num) % modulo);
		}
		return num % modulo;
	}

	export template<typename T>
		requires std::integral<T>
	std::vector<T> primes(T upperBound) {
		std::vector<bool> foundFactors(upperBound + 1, false);
		std::vector<T> primes;
		for (T i = 2; i <= upperBound; i++) {
			const bool isPrime = !foundFactors[i];
			if (isPrime) {
				primes.push_back(i);
				for (T j = i * i; j <= upperBound; j += i) {
					foundFactors[j] = true;
				}
			}
		}
		return primes;
	}
	export template<typename T>
		requires std::integral<T>
	bool isPrime(T num) {
		if (num <= 1) { return false; }
		for (T i = 2; i * i <= num; i ++) {
			if (num % i == 0) {
				return false;
			}
		}
		return true;
	}

	export template<typename N>
		requires std::integral<N>
	std::set<N> divisors(N num) {
		std::set<N> divisors;
		for (N d = 1; d * d <= num; d++) {
			if (num % d == 0) {
				divisors.insert(d);
				divisors.insert(num / d);
			}
		}
		return divisors;
	}

	template<typename N>
	std::pair<N, N> bezoutHelper(N num1, N num2) {
		if (num1 < num2) {
			N remainder = num2 % num1;
			if (remainder == 0) {
				return std::make_pair(1, 0);
			}
			auto [coef1, coef2] = MathUtils::bezoutHelper(num1, remainder);
			return std::make_pair(coef1 - (num2 / num1) * coef2, coef2);
		}
		else {
			N remainder = num1 % num2;
			if (remainder == 0) {
				return std::make_pair(0, 1);
			}
			auto [coef1, coef2] = MathUtils::bezoutHelper(remainder, num2);
			return std::make_pair(coef1, coef2 - (num1 / num2) * coef1);
		}
	}
	export template<typename N>
	std::pair<N, N> bezout(N num1, N num2) {
		if (num1 == 0 || num2 == 0) {
			throw std::invalid_argument("Cannot compute Bezout coefficients when one of the inputs is zero.");
		}
		auto [coef1, coef2] = MathUtils::bezoutHelper(std::abs(num1), std::abs(num2));
		N sign1 = (num1 > 0) ? 1 : -1;
		N sign2 = (num2 > 0) ? 1 : -1;
		return std::make_pair(coef1 * sign1, coef2 * sign2);
	}
}

export template<typename N>
bool operator==(const matrix<N>& m1, const matrix<N>& m2) {
	if (m1.size1() != m2.size1() || m1.size2() != m2.size2()) {
		return false;
	}

	for (int i = 0; i < m1.size1(); i++) {
		for (int j = 0; j < m2.size2(); j++) {
			if (m1(i, j) != m2(i, j)) {
				return false;
			}
		}
	}
	return true;
}

export template<typename N>
std::ostream& operator<<(std::ostream& os, const matrix<N>& mat) {
	os << "\n";
	for (int i = 0; i < mat.size1(); i++) {
		for (int j = 0; j < mat.size2(); j++) {
			os << mat(i, j) << ", ";
		}
		os << "\n";
	}
	os << "\n";
	return os;
}
