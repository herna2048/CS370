#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/getSongName.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string getSongName(const int& id, vector<string>& songNames, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting select for user: " << id << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        // how to do SQL in C++, sending these parameters of what SQL code you want to run and the parameters that you want to select
        auto songs = exec_p(txn,
        "SELECT song_name FROM songs WHERE user_id = $1",
        id
        );

        // check to see if the user name exists
        if (songs.empty() or songs.size() == 0)
            return "This id is not valid. Please try again.";

        for (const auto& s : songs)
            songNames.push_back(s["song_name"].as<string>());

        return "success";
    } 
 catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "This id is not valid. Please try again";
    }
}
