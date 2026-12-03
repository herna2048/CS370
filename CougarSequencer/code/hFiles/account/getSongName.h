#pragma once
#include <string>
#include "../userId.h"

std::string getSongName(const int& id, vector<string>& songNames, pqxx::connection& conn);