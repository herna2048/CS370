#pragma once
#include <string>
#include "../userId.h"

std::size_t WriteCallback(void* contents, size_t size, size_t nmemb, string* output);

bool verifyGoogleToken(const string& credential, string& email, string& googleSub);