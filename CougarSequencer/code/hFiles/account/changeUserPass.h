#pragma once
#include <string>
#include "../userId.h"

std::string changeUserPass(const std::string& choice, const std::string& answer, user& u, pqxx::connection& conn);