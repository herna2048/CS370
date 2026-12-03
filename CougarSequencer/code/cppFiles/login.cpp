#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include "../hFiles/account/login.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

string loginUser(const string& username, const string& password, user& u, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting select for user: " << username << endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        // how to do SQL in C++, sending these parameters of what SQL code you want to run and the parameters that you want to select
        auto result = exec_p(txn,
        "SELECT pass_word FROM users WHERE user_name = $1",
        username
        );

        //pulls salt from database
        auto result2 = exec_p(txn,
        "SELECT salt FROM users WHERE user_name = $1",
        username
        );

        //hashes inputted password
        string verify = hash_password(password, result2[0][0].c_str());

        // check to see if the user name exists
        if (result.empty() or result.size() == 0)
            return "This username is not valid. Please try again.";

        // check to see if the password corresponds with the username they selected
        if (verify == result[0][0].c_str()){
            auto id = exec_p(txn,
            "SELECT id FROM users WHERE user_name = $1",
            username
            );

            u.setId(stoi(id[0][0].c_str()));

            auto counter = exec_p(txn,
            "SELECT projectCounter FROM users WHERE id = $1",
            u.getId()
            );

            u.setCounter(stoi(counter[0][0].c_str()));

            return "success"; // If it worked - they choose a username that no one else had
        }
        
        return "This password is not valid. Please try again.";
    } 
 catch(const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        u.setId(1);
        u.setUsername("guestUser");
        u.setCounter(1);
        return "There was something wrong with your username or password. Please try again.";
    }
}
