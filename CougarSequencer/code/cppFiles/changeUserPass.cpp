#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/changeUserPass.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string changeUserPass(const string& choice, const string& answer, user& u, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting update for user: " << u.getUsername() << endl;

        string column = answer;

        // to open a connection between the database and server
        pqxx::work txn(conn);
        
        if(choice == "pass_word"){
            //pulls salt from database
            auto result = exec_p(txn,
            "SELECT salt FROM users WHERE user_name = $1",
            u.getUsername()
            );

            //hashes inputted password
            column = hash_password(answer, result[0][0].c_str());
        }
        
        string sql = "UPDATE users SET " + choice + " = $1 WHERE user_name = $2";

        pqxx::result r = txn.exec_params(sql,
        column, u.getUsername()
        );

        if (r.affected_rows() == 0) return "Update failed: no matching user";
        
        txn.commit();  
        
        if(choice == "user_name")
            u.setUsername(answer);

        return "success";

    } 
    catch (const pqxx::unique_violation& e) { // this is if it wasn't a valid username and it was already taken
        cerr << "[DB WARNING] Unique constraint violation: " << e.what() << endl;
        return "This user name is already taken. Please try again";
        
    }
    catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "There was something wrong with your request. Please try again.";
    }
}
