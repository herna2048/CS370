#pragma once
#include <string>
#include "../userId.h"

std::string deleteUser(user& u, pqxx::connection& conn);