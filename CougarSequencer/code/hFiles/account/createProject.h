#pragma once
#include <string>
#include "../userId.h"

std::string createProject(user& u, project& p, pqxx::connection& conn);