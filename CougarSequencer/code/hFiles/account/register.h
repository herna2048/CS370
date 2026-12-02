#pragma once
#include <string>

std::string registerUser(const std::string& username, const std::string& password, int& id, pqxx::connection& conn);

std::string registerGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);