#pragma once
#include <string>
#include "../userId.h"

std::string registerUser(const std::string& username, const std::string& password, user& u, pqxx::connection& conn);

std::string registerGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);
