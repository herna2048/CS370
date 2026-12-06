#pragma once
#include <string>
#include "../userId.h"

std::string changeProject(const std::string& song_name, const std::string& old_song_name, user& u, pqxx::connection& conn);