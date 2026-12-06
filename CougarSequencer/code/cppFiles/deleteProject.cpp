#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/deleteProject.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string deleteProject(const string& song_name, user& u, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting delete for project: " << song_name << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);
        
        pqxx::result r = exec_p(txn,
        "DELETE FROM songs where song_name = $1 AND user_id = $2",
        song_name, u.getId()
        );

        if (r.affected_rows() == 0) return "Save failed: no matching project";

        txn.commit();

        return "success";
        
    } 
 catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with deleting your song.";
    }
}