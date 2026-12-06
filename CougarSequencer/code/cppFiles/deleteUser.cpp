#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/deleteUser.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string deleteUser(user& u, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting delete for user: " << u.getUsername() << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        pqxx::result r1 = exec_p(txn,
        "DELETE FROM songs where user_id = $1",
        u.getId()
        );

        pqxx::result r2 = exec_p(txn,
        "DELETE FROM users where id = $1",
        u.getId()
        );
        
        if (r1.affected_rows() == 0 || r2.affected_rows() == 0) return "Save failed: no matching project";

        txn.commit();

        return "success";
        
    } 
 catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with deleting your account.";
    }
}