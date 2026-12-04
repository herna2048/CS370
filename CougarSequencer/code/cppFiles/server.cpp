#include <iostream>
#include <memory>
#include <pqxx/pqxx> // client for PostGreSQL
#include <exception> // for throwing exceptions
#include <string>
#include <fstream>
#include <sstream>
#include <curl/curl.h>
#include <nlohmann/json.hpp>
#include "../hFiles/crow_all.h" // API
#include "../hFiles/userId.h"
#include "../hFiles/dbLogin.h"
#include "../hFiles/greeter.h"
#include "../hFiles/account/register.h"
#include "../hFiles/account/login.h"
#include "../hFiles/account/createProject.h"
#include "../hFiles/account/openProject.h"
#include "../hFiles/account/saveProject.h"
#include "../hFiles/account/getSongName.h"
#include "../hFiles/account/encrypt.h"

using namespace std;

//Receives Google's verification service response
size_t WriteCallback(void* contents, size_t size, size_t nmemb, string* output){
    size_t totalSize = size * nmemb;
    output->append((char*)contents, totalSize);
    return totalSize;
}

//function verifies Google credential and retrieves users information. Returns true if valid, false if invalid
bool verifyGoogleToken(const string& credential, string& email, string& googleSub) {
    CURL* curl = curl_easy_init();//curl so C++ can communicate with Google

    if (!curl) {//if the curl fails to initalize, functions stops here.
        return false;
    }
    string response;

    //verify ID Tokens
    string url="https://oauth2.googleapis.com/tokeninfo";
    // Encode the credential so it can safely be included in the URL.
char* escapedCredential = curl_easy_escape(curl, credential.c_str(), 0);

if (!escapedCredential) {
    curl_easy_cleanup(curl);
    return false;
}

// Construct the Google verification URL.
string requestUrl = url + "?id_token=" + escapedCredential;

// We no longer need the temporary encoded string.
curl_free(escapedCredential);

// Tell CURL where to send the request.
curl_easy_setopt(curl, CURLOPT_URL, requestUrl.c_str());

    // Set the function that collects Google's response.
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteCallback);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &response);

    // Require valid HTTPS certificates.
    curl_easy_setopt(curl, CURLOPT_SSL_VERIFYPEER, 1L);
    curl_easy_setopt(curl, CURLOPT_SSL_VERIFYHOST, 2L);

    // Prevent the request from waiting indefinitely.
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, 10L);

    CURLcode result = curl_easy_perform(curl); // Send the request to Google.

    // Retrieve Google's HTTP response code.
    long responseCode = 0;
    curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &responseCode);
    curl_easy_cleanup(curl);  // Release CURL resources.

    // Reject failed requests or unsuccessful HTTP responses.
    // Reject failed requests or unsuccessful HTTP responses.
    if (result != CURLE_OK || responseCode != 200) {
        cerr << "Google request error: " << curl_easy_strerror(result) << endl;
        cerr << "Google HTTP response code: " << responseCode << endl;
        cerr << "Google response: " << response << endl;
     return false;
    }

    // Convert Google's JSON response into a Crow JSON object.
    auto data = crow::json::load(response);

    // Make sure all required fields exist.
    if (!data ||
        !data.has("email") ||
        !data.has("sub") ||//Googlee Account ID
        !data.has("aud") ||
        !data.has("iss") ||//issuer
        !data.has("exp") ||//expiration
        !data.has("email_verified")) {
        return false;
    }

    // Confirm that Google issued this token.
    if (data["iss"].s() != "https://accounts.google.com") {
        return false;
    }

    // Checks Client ID is matches servers
    if (data["aud"].s() != "969211565481-c4o1ginpkcdf54l5s5r0a534qvfh4957.apps.googleusercontent.com") {
        return false;
    }

    // Only accept accounts with verified email addresses from Google.
    if (data["email_verified"].s() != "true") {
        return false;
    }

    // Make sure the token has not expired.
    try {
        long long expiration = stoll(data["exp"].s());

        if (expiration <= time(nullptr)) {
            return false;
        }
    }
    catch (const exception& e) {
        return false;
    }

    // Store data from Google
    email = data["email"].s();
    googleSub = data["sub"].s();//Googles Account ID

    return true;
}

// The users information
class user {
    public:
        int id = 0;
        string username = "guestUser";  
        string password = "NoPassWord";
};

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

//Serves HTML, CSS, JS and image files
crow::response serverFile(const string& path){
    //Security prevents traversal through directory
    if(path.find("..")!= string::npos || path.find('\\')!= string::npos){
        return crow::response(403, "Forbidden");
    }
    string filename;

    //Acces HTML files
    if (path == "homePage.html" || path.rfind("account/", 0) == 0 || path.rfind("guest", 0) == 0 || path.rfind("instruments", 0) ==0) {
        filename = "htmlFiles/" + path;
    }

    //other files under code
    else if(path.rfind("cssFiles/", 0) == 0|| path.rfind("jsFiles/", 0)==0 || path.rfind("images/", 0) == 0) {
        filename = path;
    }

    else{
        return crow::response(404, "File not found");
    }

    ifstream file(filename, ios::binary);
    cout << "Trying to open: " << filename << endl;

    if(!file.is_open()){
        return crow::response(404, "File not found");
    }

    stringstream buffer;
    buffer << file.rdbuf();

    crow::response res(buffer.str());

    //set appropriate content type
    if(filename.find(".html") != string::npos){
        res.set_header("Content-Type", "text/html");
    } 

    else if(filename.find(".css") != string::npos){
        res.set_header("Content-Type", "text/css");
    } 

    else if(filename.find(".js") != string::npos){
        res.set_header("Content-Type", "application/javascript");
    } 

    else if(filename.find(".png") != string::npos){
        res.set_header("Content-Type", "image/png");
    } 

    else if(filename.find(".jpg") != string::npos || filename.find(".jpeg") != string::npos) {
        res.set_header("Content-Type", "image/jpeg");
    }

    return res;

}

int main() {

// Connect to the PostGreSQL server 
string connStr = dbLogin();
user u(1, "guestUser", 1);
  
try {
pqxx::connection conn(connStr);

// creating the app for the crow in order to connect to the server
crow::App<CORSRules> app;

// initializing the response code to be 204 for no content
CROW_ROUTE(app, "/<path>").methods(crow::HTTPMethod::OPTIONS)
([](crow::response& res, std::string) {
    res.code = 204;
    res.end();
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
    u.setCounter(body["count"].i());

    crow::json::wvalue res;
    // Call function defined in register.cpp
    res["register"] = registerUser(u.getUsername(), body["password"].s(), u, conn);
    res["id"] = u.getId();
    res["count"] =  u.getCounter();

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// Endpoint for registering users through Google
CROW_ROUTE(app, "/api/google/register").methods(crow::HTTPMethod::POST)
([&conn](const crow::request& req) {

    // Read the JSON data sent by the frontend
    auto body = crow::json::load(req.body);

    // Make sure the Google credential was provided
    if (!body || !body.has("credential")) {
        return crow::response(400, "{\"error\":\"Missing Google credential\"}");
    }

    // Retrieve the credential sent by Google
    string credential = body["credential"].s();

    // Variables that will store Google's verified account information
    string email;
    string googleSub;

    // Verify the credential before allowing registration
    if (!verifyGoogleToken(credential, email, googleSub)) {
        return crow::response(401, "{\"error\":\"Google verification failed\"}");
    }

    // Register the verified Google account in PostgreSQL
    int id = 0;
    string result = registerGoogleUser(email, googleSub, id, conn);

    // Prepare the response for the frontend
    crow::json::wvalue res;
    res["register"] = result;

    // If registration succeeded, return the database user ID
    if (result == "success") {
        res["id"] = id;
        res["username"] = email;
    }

    return crow::response(200, res);//success
});


// Google OAuth login route
CROW_ROUTE(app, "/api/google/login").methods(crow::HTTPMethod::POST)
([&conn](const crow::request& req) {

    // Convert the incoming request into JSON
    auto body = crow::json::load(req.body);

    if (!body) {
        return crow::response(400, "Invalid JSON request.");
    }

    // Get the Google credential sent by login.js.
    string credential = body["credential"].s();

    // Variables to store the verified Google account information
    string email;
    string googleSub;

    // Verify the credential using our existing Google token function
    if (!verifyGoogleToken(credential, email, googleSub)) {
        return crow::response(401, "Google verification failed.");
    }

    // Look for the Google account in our database
    int id = 0;
    string loginResult = loginGoogleUser(email, googleSub, id, conn);

    // Prepare the response for login.js.
    crow::json::wvalue response;

    response["login"] = loginResult;

    if (loginResult == "success") {
        response["id"] = id;
        response["username"] = email;
    }

    return crow::response(response); //send to JS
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
    u.setCounter(body["count"].i());

    crow::json::wvalue res;
    // Call function defined in login.cpp
    res["login"] = loginUser(u.getUsername(), body["password"].s(), u, conn);
    res["id"] = u.getId();
    res["count"] =  u.getCounter();

    crow::response response(res);
    response.set_header("Content-Type", "application/json");
    return response;
});

// the PUT for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/logOut").methods(crow::HTTPMethod::PUT)
([&conn, &u](const crow::request& req) {
    auto body = crow::json::load(req.body);

    u.setUsername(body["username"].s());
    u.setId(body["id"].i());
    u.setCounter(body["count"].i());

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
CROW_ROUTE(app, "/api/saveProject").methods(crow::HTTPMethod::POST)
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

// the POST for when you request to submit data for the database to select the username to see if it has a corresponding password
CROW_ROUTE(app, "/api/getSongName").methods(crow::HTTPMethod::POST)
([&conn, &u](const crow::request& req) {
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

//GET for the static files
//HomeFile
CROW_ROUTE(app, "/").methods(crow::HTTPMethod::GET)([](){
    return serverFile("homePage.html");
});

//Other files
CROW_ROUTE(app,"/<path>").methods(crow::HTTPMethod::GET)([](std::string path){
    return serverFile(path);
});

    app.port(18080).run();

// if the connection isn't valid
} catch (const std::exception &e) {
cerr << e.what() << endl;
return 1;
}
}