#include <iostream>
#include <memory>
#include <pqxx/pqxx> // client for PostGreSQL
#include <exception> // for throwing exceptions
#include <string>
#include <nlohmann/json.hpp>

#include "../hFiles/crow_all.h" // API
#include "../hFiles/userId.h"
// #include "../hFiles/dbLogin.h" local login
#include "../hFiles/greeter.h"
#include "../hFiles/account/register.h"
#include "../hFiles/account/login.h"
#include "../hFiles/account/changeUserPass.h"
#include "../hFiles/account/deleteUser.h"
#include "../hFiles/account/createProject.h"
#include "../hFiles/account/openProject.h"
#include "../hFiles/account/saveProject.h"
#include "../hFiles/account/changeProject.h"
#include "../hFiles/account/deleteProject.h"
#include "../hFiles/account/getSongName.h"
#include "../hFiles/account/encrypt.h"
#include "../hFiles/account/googleAuth.h"

using namespace std;

// All of the rules for the crow for POST, GET, etc...
struct CORSRules {
    struct context {};
    void before_handle(crow::request&, crow::response&, context&) {}
    void after_handle(crow::request&, crow::response& res, context&) {
        res.add_header("Access-Control-Allow-Origin", "*");
        res.add_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
        res.add_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }
};

string connStr = "postgresql://postgres.zvwugmuogzjfvtmgyzvv:CoolUser1Secretpassword123@aws-2-us-east-1.pooler.supabase.com:6543/postgres";

int main() {

// Connect to the PostGreSQL server either locally or through web
// string connStr = dbLogin(); 
user u(1, "guestUser", 1);
  
try {
pqxx::connection conn(connStr);

// creating the app for the crow in order to connect to the server
crow::App<CORSRules> app;

//homepage for https
CROW_ROUTE(app, "/")
([]() {
    return serverFile("homePage.html");
});

// the get for the greeter button, when you push it, you send out a request which this function then sends back through res["greeter"], reads data
CROW_ROUTE(app, "/api/greeter").methods(crow::HTTPMethod::GET)
([]() {
    crow::json::wvalue res;
    // Call function defined in greeter.cpp
    res["greeter"] = createGreeting(); // Returns your greeting string
    return crow::response(200, res);
});
        
// the POST for when you request to submit data for the database to insert in username and password
CROW_ROUTE(app, "/api/register").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("username") || !body.has("password")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }

    u.setUsername(body["username"].s());
    u.setId(body["id"].i());
    u.setCounter(body["counter"].i());

    crow::json::wvalue res;
    // Call function defined in register.cpp
    res["register"] = registerUser(u.getUsername(), body["password"].s(), u, conn);
    res["id"] = u.getId();
    res["counter"] =  u.getCounter();

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/login").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("username") || !body.has("password")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }

    u.setUsername(body["username"].s());
    u.setId(body["id"].i());

    crow::json::wvalue res;
    // Call function defined in login.cpp
    res["login"] = loginUser(u.getUsername(), body["password"].s(), u, conn);
    res["id"] = u.getId();
    res["counter"] =  u.getCounter();

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// Endpoint for registering users through Google
CROW_ROUTE(app, "/api/google/register").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {

    // Read the JSON data sent by the frontend
    auto body = crow::json::load(req.body);

    // Make sure the Google credential was provided
    if (!body || !body.has("credential")) {
        return crow::response(400, "{\"error\":\"Missing Google credential\"}");
    }

    // Retrieve the credential sent by Google
    string credential = body["credential"].s();

    // Variables that will store Google's verified account information
    string googleSub;

    // Verify the credential before allowing registration
    if (!verifyGoogleToken(credential, googleSub, u)) {
        return crow::response(401, "{\"error\":\"Google verification failed\"}");
    }

    // Register the verified Google account in PostgreSQL
    crow::json::wvalue res;

    string result = registerGoogleUser(googleSub, u, conn);
    
    res["register"] = result;

    // If registration succeeded, return the database user ID
    if (result == "success") {
        res["id"] = u.getId();
        res["username"] = u.getUsername();
        res["counter"] =  u.getCounter();
    }

    return crow::response(200, res);//success
});

// Google OAuth login route
CROW_ROUTE(app, "/api/google/login").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {

    // Convert the incoming request into JSON
    auto body = crow::json::load(req.body);

    if (!body) {
        return crow::response(400, "Invalid JSON request.");
    }

    // Get the Google credential sent by login.js.
    string credential = body["credential"].s();

    // Variables to store the verified Google account information
    string googleSub;

    // Verify the credential using our existing Google token function
    if (!verifyGoogleToken(credential, googleSub, u)) {
        return crow::response(401, "Google verification failed.");
    }

    // Prepare the response for login.js.
    crow::json::wvalue res;

    // Look for the Google account in our database
    string result =  loginGoogleUser(googleSub, u, conn);

    res["login"] = result;

    if (result == "success") {
        res["id"] = u.getId();
        res["username"] = u.getUsername();
        res["counter"] =  u.getCounter();
    }

    return crow::response(res); //send to JS
});

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/changeUserPass").methods(crow::HTTPMethod::PUT)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("choice") || !body.has("answer")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }

    crow::json::wvalue res;
    // Call function defined in changeUserPass.cpp
    res["changeUserPass"] = changeUserPass(body["choice"].s(), body["answer"].s(), u, conn);

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/deleteUser").methods(crow::HTTPMethod::DELETE)
([&conn, &u]() {
    crow::json::wvalue res;
    // Call function defined in deleteUser.cpp

    res["deleteUser"] = deleteUser(u, conn);

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the PUT for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/logOut").methods(crow::HTTPMethod::PUT)
([&u](const crow::request& req) {
    auto body = crow::json::load(req.body);

    u.setUsername(body["username"].s());
    u.setId(body["id"].i());
    u.setCounter(body["counter"].i());

    crow::json::wvalue res;
    res["status"] = "updated";
    return crow::response(200, res);;
});

// the POST for when you request to submit data for the database to insert in username and password
CROW_ROUTE(app, "/api/createProject").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("song_name")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }

    project p(u, body["song_name"].s());

    // Call the specific Postgres and CPP JSON
    nlohmann::json out;

    // Call function defined in saveProject.cpp
    out["createProject"] = createProject(u, p, conn);
    if(out["createProject"] == "success") {
        out["openProject"] = openProject(p, conn);
        out["bpm"] = p.getBpm();
        out["grids"] = p.getGrid();
        out["id"] = p.getId();
        out["counter"] = u.getCounter();
    }
    else out["openProject"] = out["createProject"];

    crow::response res(out.dump());
    res.add_header("Content-Type", "application/json");
    return res;
});

// the POST for when you request the data for the database for the specific song
CROW_ROUTE(app, "/api/openProject").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);

    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("song_name")) {
        return crow::response(400, "{\"error\": \"Missing song name field\"}");
    }

    project p(u, body["song_name"].s());
  
    // Call the specific Postgres and CPP JSON
    nlohmann::json out;

    // Call function defined in saveProject.cpp
    out["openProject"] = openProject(p, conn);
    out["bpm"] = p.getBpm();
    out["grids"] = p.getGrid();
    out["id"] = p.getId();

    crow::response res(out.dump());
    res.add_header("Content-Type", "application/json");
    return res;
});

// the POST for when you request to submit data for the database for the specific song
CROW_ROUTE(app, "/api/saveProject").methods(crow::HTTPMethod::PUT)
([&conn, &u](const crow::request& req) {
    auto body = json::parse(req.body);

    // check to see if there is a body and it contains what we had sent over in the js
    if (body.empty()) {
        return crow::response(400, "{\"error\": \"Missing song name field\"}");
    }

    project p(u, body["song_name"]);
    p.setBpm(body["bpm"]);
    p.setGrid(body["grid"]);
    p.setId(body["id"]);

    // Call the specific Postgres and CPP JSON
    crow::json::wvalue res;

    // Call function defined in saveProject.cpp
    res["saveProject"] = saveProject(p, conn);

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the POST for when you request to submit data for the database for the specific song
CROW_ROUTE(app, "/api/changeProject").methods(crow::HTTPMethod::PUT)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);

    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("song_name") || !body.has("old_song_name")) {
        return crow::response(400, "{\"error\": \"Missing song name field\"}");
    }

    // Call the specific Postgres and CPP JSON
    crow::json::wvalue res;

    // Call function defined in changeProject.cpp
    res["changeProject"] = changeProject(body["song_name"].s(), body["old_song_name"].s(), u, conn);

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/deleteProject").methods(crow::HTTPMethod::DELETE)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("song_name")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }

    crow::json::wvalue res;
    // Call function defined in changeUserPass.cpp
    res["deleteProject"] = deleteProject(body["song_name"].s(), u, conn);

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/getSongName").methods(crow::HTTPMethod::POST)
([&conn](const crow::request& req) {
    auto body = crow::json::load(req.body);
    // check to see if there is a body and it contains what we had sent over in the js
    if (!body || !body.has("id")) {
        return crow::response(400, "{\"error\": \"Missing name field\"}");
    }
    
    // Call function defined in getSongName.cpp
    nlohmann::json out;
    vector<string> names;

    out["getSongName"] = getSongName(body["id"].i(), names, conn);
    out["songs"] = names;

    crow::response res(out.dump());
    res.add_header("Content-Type", "application/json");
    return res;
});

// Serve HTML, CSS, JavaScript, and image files
CROW_ROUTE(app, "/<path>")
([](const std::string& path) {
    return serverFile(path);
});

// initializing the response code to be 204 for no content
CROW_ROUTE(app, "/<path>").methods(crow::HTTPMethod::OPTIONS)
([](crow::response& res, std::string) {
    res.code = 204;
    res.end();
});

app.port(18080).run();

// if the connection isn't valid
}
catch (const pqxx::broken_connection&) {
    pqxx::connection conn(connStr);   // reconnect, then retry the query
}
catch (const std::exception &e) {
cerr << e.what() << endl;
return 1;
}
}
