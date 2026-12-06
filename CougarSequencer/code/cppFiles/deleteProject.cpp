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
        
        pqxx::result r1 = exec_p(txn,
        "DELETE FROM songs where song_name = $1 AND user_id = $2",
        song_name, u.getId()
        );

        pqxx::result r2 = exec_p(txn,
        "UPDATE users SET projectCounter = $1 WHERE id = $2",
        (u.getCounter() - 1), u.getId()
        );
        
        if (r1.affected_rows() == 0 || r2.affected_rows() == 0) return "Delete failed: no matching project";

        u.setCounter(u.getCounter() - 1);

        txn.commit();

        return "success";
        
    } 
 catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with deleting your song.";
    }
}