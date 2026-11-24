module;

#include <boost/test/unit_test.hpp>
#include <boost/numeric/ublas/matrix.hpp>
#include <boost/numeric/ublas/assignment.hpp>

export module MathUtilsTest;

import MathUtils;

using boost::numeric::ublas::matrix;

BOOST_AUTO_TEST_SUITE(MathUtils_primes)
BOOST_AUTO_TEST_CASE(can_compute_primes_up_to_30) {
	std::vector<int> actual{ MathUtils::primes(30) };
	std::vector<int> expected{ 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 };
	BOOST_CHECK_EQUAL_COLLECTIONS(actual.begin(), actual.end(), expected.begin(), expected.end());
}
BOOST_AUTO_TEST_SUITE_END()

BOOST_AUTO_TEST_SUITE(MathUtils_pow)
BOOST_AUTO_TEST_CASE(can_compute_zeroth_integer_powers_correctly) {
	int result = MathUtils::pow(3, 0);
	BOOST_CHECK_EQUAL(result, 1);
}
BOOST_AUTO_TEST_CASE(can_compute_first_integer_powers_correctly) {
	int result = MathUtils::pow(3, 1);
	BOOST_CHECK_EQUAL(result, 3);
}
BOOST_AUTO_TEST_CASE(can_compute_second_integer_powers_correctly) {
	int result = MathUtils::pow(3, 2);
	BOOST_CHECK_EQUAL(result, 9);
}
BOOST_AUTO_TEST_CASE(can_compute_third_integer_powers_correctly) {
	int result = MathUtils::pow(3, 3);
	BOOST_CHECK_EQUAL(result, 27);
}
BOOST_AUTO_TEST_CASE(can_compute_fourth_integer_powers_correctly) {
	int result = MathUtils::pow(3, 4);
	BOOST_CHECK_EQUAL(result, 81);
}
BOOST_AUTO_TEST_CASE(can_compute_fifth_integer_powers_correctly) {
	int result = MathUtils::pow(3, 5);
	BOOST_CHECK_EQUAL(result, 243);
}
BOOST_AUTO_TEST_CASE(can_compute_sixth_integer_powers_correctly) {
	int result = MathUtils::pow(3, 6);
	BOOST_CHECK_EQUAL(result, 729);
}
BOOST_AUTO_TEST_CASE(can_compute_seventh_integer_powers_correctly) {
	int result = MathUtils::pow(3, 7);
	BOOST_CHECK_EQUAL(result, 2187);
}
BOOST_AUTO_TEST_CASE(can_compute_eighth_integer_powers_correctly) {
	int result = MathUtils::pow(3, 8);
	BOOST_CHECK_EQUAL(result, 6561);
}
BOOST_AUTO_TEST_SUITE_END()

BOOST_AUTO_TEST_SUITE(MathUtils_matrixPow)

BOOST_AUTO_TEST_CASE(it_correctly_computes_the_power_of_the_matrix) {
	matrix<int> mat(2, 2);
	mat <<= 2, 3,
			6, 4;
	matrix<int> power = MathUtils::matrixPow(mat, 3);
	matrix<int> expected(2, 2);
	expected <<= 152, 138,
				 276, 244;
	bool equal = (power == expected);
	BOOST_CHECK(equal);
}

BOOST_AUTO_TEST_SUITE_END()



BOOST_AUTO_TEST_SUITE(MathUtils_isPrime)
BOOST_AUTO_TEST_CASE(can_compute_primes_up_to_30) {
	std::vector<int> actual;
	for (int i = 0; i <= 30; i++) {
		if (MathUtils::isPrime(i)) {
			actual.push_back(i);
		}
	}
	std::vector<int> expected{ 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 };
	BOOST_CHECK_EQUAL_COLLECTIONS(actual.begin(), actual.end(), expected.begin(), expected.end());
}
BOOST_AUTO_TEST_SUITE_END()



BOOST_AUTO_TEST_SUITE(MathUtils_mod)

BOOST_AUTO_TEST_CASE(it_returns_a_nonnegative_value_strictly_less_than_the_modulo_which_is_congruent_to_the_input) {
	BOOST_CHECK_EQUAL(MathUtils::mod(0, 4), 0);
	BOOST_CHECK_EQUAL(MathUtils::mod(-1, 4), 3);
	BOOST_CHECK_EQUAL(MathUtils::mod(-2, 4), 2);
	BOOST_CHECK_EQUAL(MathUtils::mod(-3, 4), 1);
	BOOST_CHECK_EQUAL(MathUtils::mod(-4, 4), 0);
	BOOST_CHECK_EQUAL(MathUtils::mod(-5, 4), 3);
	BOOST_CHECK_EQUAL(MathUtils::mod(-6, 4), 2);
	BOOST_CHECK_EQUAL(MathUtils::mod(-7, 4), 1);
	BOOST_CHECK_EQUAL(MathUtils::mod(-8, 4), 0);
}

BOOST_AUTO_TEST_SUITE_END()


BOOST_AUTO_TEST_SUITE(MathUtils_bezout)

BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_one_of_the_numbers_is_1) {
	auto [s, t] = MathUtils::bezout<int>(15, 1);
	BOOST_CHECK_EQUAL(15 * s + t, 1);
}
BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_the_numbers_are_coprime) {
	int a = 3 * 11;
	int b = 5 * 13 * 17;
	auto [s, t] = MathUtils::bezout<int>(a, b);
	BOOST_CHECK_EQUAL(a * s + b * t, 1);
}
BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_the_numbers_are_not_coprime) {
	int a = 3 * 5 * 7;
	int b = 5 * 7 * 19;
	auto [s, t] = MathUtils::bezout<int>(a, b);
	BOOST_CHECK_EQUAL(a * s + b * t, 5 * 7);
}
BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_the_first_number_is_negative) {
	int a = -(3 * 11);
	int b = 5 * 13 * 17;
	auto [s, t] = MathUtils::bezout<int>(a, b);
	BOOST_CHECK_EQUAL(a * s + b * t, 1);
}
BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_the_second_number_is_negative) {
	int a = 3 * 11;
	int b = -(5 * 13 * 17);
	auto [s, t] = MathUtils::bezout<int>(a, b);
	BOOST_CHECK_EQUAL(a * s + b * t, 1);
}
BOOST_AUTO_TEST_CASE(it_works_for_an_input_where_both_numbers_are_negative) {
	int a = -(3 * 11);
	int b = -(5 * 13 * 17);
	auto [s, t] = MathUtils::bezout<int>(a, b);
	BOOST_CHECK_EQUAL(a * s + b * t, 1);
}

BOOST_AUTO_TEST_SUITE_END()