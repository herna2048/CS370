#include <iostream>
#include <string>
#include <random> //Random number generator for salt 

std::string generate_salt();

std::string hash_password(const std::string& password, const std::string& salt);