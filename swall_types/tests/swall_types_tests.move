/*
#[test_only]
module swall_types::swall_types_tests;
// uncomment this line to import the module
// use swall_types::swall_types;

const ENotImplemented: u64 = 0;

#[test]
fun test_swall_types() {
    // pass
}

#[test, expected_failure(abort_code = ::swall_types::swall_types_tests::ENotImplemented)]
fun test_swall_types_fail() {
    abort ENotImplemented
}
*/

#[test_only]
module swall_types::swall_types_tests;
use swall_types::swall_types;
use sui::sui::SUI;
use std::debug;

#[test]
fun test_swall_types() {
    let type_name = swall_types::get_type_name<SUI>();
    debug::print(&type_name);
}

#[test]
fun test_swall_types_original() {
    let type_name = swall_types::get_type_name_original<SUI>();
    debug::print(&type_name);
}
