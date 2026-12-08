#pragma once
#include <string>
#include "../userId.h"

std::string loginUser(const std::string& username, const std::string& password, user& u, pqxx::connection& conn);

std::string loginGoogleUser(const std::string& googleSub, user& u, pqxx::connection& conn);