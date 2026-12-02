#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/register.h"
#include "helper.hpp"

using namespace std;

// create a function that sends a string for whether it was successful in creating a user or not
string registerUser(const string& username, const string& password, int& id, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting insert for user: " << username << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        // how to do SQL in C++, sending these parameters of what SQL code you want to run and the parameters that you want to insert
        exec_p(txn, 
        "INSERT INTO users (user_name, pass_word) VALUES ($1, $2)",
        username, password
        );

        // If it worked - they chose a username that no one else had
        auto result = exec_p(txn,
        "SELECT id FROM users WHERE user_name = $1",
        username
        );

        id = stoi(result[0][0].c_str());

        // commit the insert
        txn.commit();

        return "success";
    } 
    catch (const pqxx::unique_violation& e) { // this is if it wasn't a valid username and it was already taken
        cerr << "[DB WARNING] Unique constraint violation: " << e.what() << endl;
        return "This user name is already taken. Please try again";
    }
    catch (const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "error";
    }
}
//fuction to register with Google register
string registerGoogleUser(const string& email, const string& googleSub, int& id, pqxx::connection& conn) {
    try{
        pqxx::work txn(conn);

        //Check if google account is already registered
        auto result = exec_p(txn,"SELECT id FROM users WHERE google_sub = $1",googleSub);
        if (!result.empty()) {
            return "This Google account is already registered. Please use Log In.";
        }

        //Check if email is already used in another account
        result = exec_p(txn, "SELECT id FROM users WHERE user_name = $1", email);
        if(!result.empty()){
            return "An account with this email already exists. Please use Log In with that email.";
        }

        //if not Registered? Then create the account
        result = exec_p(txn, "INSERT INTO users (user_name, google_sub) VALUES ($1, $2) RETURNING id", email, googleSub);

        id = stoi(result[0][0].c_str());

        txn.commit();

        return "success";
    }
    //Handle error and account could not be made, try fails. 
    catch (const exception& e) {
        cerr << "[DB ERROR] Google registration failed: " << e.what() << endl;
        return "error";
    }
}