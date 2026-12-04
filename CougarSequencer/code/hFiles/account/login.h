#pragma once
#include <string>
#include "../userId.h"

std::string loginUser(const std::string& username, const std::string& password, user& u, pqxx::connection& conn);

//Google OAuth login 
std::string loginGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);
