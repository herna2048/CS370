#pragma once
#include <string>
#include "../userId.h"
#include "../crow_all.h"

crow::response serverFile(const string& path);

std::size_t WriteCallback(void* contents, size_t size, size_t nmemb, string* output);

bool verifyGoogleToken(const string& credential, string& email, string& googleSub);

//Google OAuth login and register
std::string loginGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);

std::string registerGoogleUser(const std::string& email, const std::string& googleSub, int& id, pqxx::connection& conn);