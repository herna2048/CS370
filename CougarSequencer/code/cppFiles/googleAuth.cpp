#include <iostream>
#include <memory>
#include <pqxx/pqxx> // client for PostGreSQL
#include <exception> // for throwing exceptions
#include <string>
#include <fstream>
#include <sstream>
#include <curl/curl.h>
#include <nlohmann/json.hpp>
#include "helper.hpp"
#include "../hFiles/crow_all.h" // API
#include "../hFiles/userId.h"
#include "../hFiles/account/googleAuth.h"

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


// Login CPP
// Google OAuth login function
string loginGoogleUser(const string& email, const string& googleSub, int& id, pqxx::connection& conn) {
    try {
        // Open a transaction with the database.
        pqxx::work txn(conn);

        // Search for an account using Google's unique identifier.
        auto result = exec_p(txn,
            "SELECT id, user_name FROM users WHERE google_sub = $1",
            googleSub
        );

        // If account is not found, system tells user must that they must register first.
        if (result.empty()) {
            return "No account is registered with this Google account. Please register first.";
        }

        // Retrieve the user's database ID.
        id = stoi(result[0]["id"].c_str());

        // Confirm the email matches the account returned by Google. If not, system returns google account info does not match.
        if (email != result[0]["user_name"].c_str()) {
            return "The Google account information does not match.";
        }

        return "success";
    }
    //handle error if try fails.
    catch (const exception& e) {
        cerr << "[DB ERROR] Google login failed: " << e.what() << endl;
        return "There was a problem logging in with Google. Please try again.";
    }
}


// Register Cpp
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