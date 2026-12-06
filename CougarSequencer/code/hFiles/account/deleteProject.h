#pragma once
#include <string>
#include "../userId.h"

std::string deleteProject(const std::string& song_name, user& u, pqxx::connection& conn);