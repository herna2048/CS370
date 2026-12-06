#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/changeProject.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string changeProject(const string& song_name, const string& old_song_name, user& u, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting update for user: " << u.getUsername() << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        pqxx::result r = exec_p(txn, 
        "UPDATE songs SET song_name = $1 WHERE user_id = $2 AND song_name = $3",
        song_name, u.getId(), old_song_name
        );

        if (r.affected_rows() == 0) return "Update failed: no matching user";
        
        txn.commit();  

        return "success";

    } 
    catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with your request. Please try again.";
    }
}
