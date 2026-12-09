#include <pqxx/pqxx>
#include <iostream>
#include <string>
#include <nlohmann/json.hpp>
#include "../hFiles/account/createProject.h"
#include "helper.hpp"
#include "../hFiles/account/encrypt.h"

using namespace std;

// create a function that sends a string for whether it was successful in creating a user or not
string createProject(user& u, project& p, pqxx::connection& conn) {
    try {
        cout << "[DEBUG] Starting Insert for project: " << p.getName() << " at user " << u.getUsername() << ": " << u.getId()<< endl;

        // to open a connection between the database and server
        pqxx::work txn(conn);

        if(u.getCounter() > 0){
            auto unique = exec_p(txn,
            "SELECT id FROM songs WHERE song_name = $1 AND user_id = $2",
            p.getName(), u.getId()
            );

            if(!unique.empty())
                throw pqxx::unique_violation("Song name taken");
        }

        // project grid from guest
        auto grid = exec_p(txn,
        "SELECT grid FROM songs WHERE id = $1",
        1
        );

        // convert into Cpp json
        string raw = grid[0][0].c_str();
        p.setGrid(json::parse(raw));

        // how to do SQL in C++, sending these parameters of what SQL code you want to run and the parameters that you want to insert
        auto result = exec_p(txn, 
        "INSERT INTO songs (user_id, song_name, bpm, grid) VALUES ($1, $2, $3, $4) RETURNING id",
        u.getId(), p.getName(), 60, p.getGrid().dump()
        );

        p.setId(stoi(result[0][0].c_str()));

        pqxx::result r = exec_p(txn,
        "UPDATE users SET projectCounter = $1 WHERE id = $2",
        (u.getCounter() + 1), u.getId()
        );
        
        if (r.affected_rows() == 0) return "Save failed: no matching project";

        u.setCounter(u.getCounter() + 1);

        // commit the insert
        txn.commit();

        return "success";
    } 
    catch (const pqxx::unique_violation& e) { // this is if it wasn't a valid username and it was already taken
        cerr << "[DB WARNING] Unique constraint violation: " << e.what() << endl;
        return "Please enter a different song name";
    }
    catch (const exception& e) { // if something went wrong with what was inserted by the user or other external factor
        cerr << "[DB ERROR] Query failed: " << e.what() << endl;
        return "error";
    }
}
