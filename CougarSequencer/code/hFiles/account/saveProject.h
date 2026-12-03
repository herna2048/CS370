#pragma once
#include <string>
#include "../userId.h"

std::string saveProject(project& p, pqxx::connection& conn);