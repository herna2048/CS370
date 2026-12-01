#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/saveProject.h"
#include "helper.hpp"

using namespace std;

string saveProject(project& p, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting update for project: " << p.getName() << ": " << p.getUserId() << " at user " << p.getUserUsername() << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        // project id
        exec_p(txn,
        "UPDATE songs SET bpm = $1, grid = $2::jsonb WHERE id = $3 AND user_id = $4",
        p.getBpm(), p.getGrid().dump(), p.getId(), p.getUserId()
        );
        
        txn.commit();

        return "success";
    }
    catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with your request. Please try again.";
    }
}
