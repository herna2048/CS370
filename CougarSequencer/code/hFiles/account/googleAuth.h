#pragma once
#include <string>
#include "../userId.h"
#include "../crow_all.h"

crow::response serverFile(const string& path);

std::size_t WriteCallback(void* contents, size_t size, size_t nmemb, string* output);

bool verifyGoogleToken(const string& credential, string& googleSub, user& u);
