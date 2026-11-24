module;

#include <boost/test/unit_test.hpp>

export module Problem780Test;

import Problem780;

BOOST_AUTO_TEST_SUITE(Problem780_trivialToriangulations)

BOOST_AUTO_TEST_CASE(it_agrees_with_the_old_TypeScript_algorithm_for_an_input_of_100) {
	auto answer = Problem780::trivialToriangulations<1'000'000'007>(100);
	BOOST_CHECK_EQUAL(answer, 240LL);
}

BOOST_AUTO_TEST_SUITE_END()

BOOST_AUTO_TEST_SUITE(Problem780_nontrivialToriangulations)

BOOST_AUTO_TEST_CASE(it_agrees_with_the_old_TypeScript_algorithm_for_an_input_of_100) {
	auto answer = Problem780::nontrivialToriangulations<1'000'000'007>(100);
	BOOST_CHECK_EQUAL(answer, 8080LL);
}

BOOST_AUTO_TEST_SUITE_END()

BOOST_AUTO_TEST_SUITE(Problem780_toriangulations)

BOOST_AUTO_TEST_CASE(it_works_for_an_input_of_100) {
	auto answer = Problem780::toriangulations<1'000'000'007>(100);
	BOOST_CHECK_EQUAL(answer, 8090LL);
}

BOOST_AUTO_TEST_SUITE_END()
