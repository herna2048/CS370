#pragma once
#include <string>
#include <pqxx/pqxx>

std::string loginUser(const std::string& username, const std::string& password, int& id, pqxx::connection& conn);

//Google OAuth login 
std::string loginGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);