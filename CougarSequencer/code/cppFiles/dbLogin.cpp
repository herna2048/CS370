#include <iostream>
#include <pqxx/pqxx> // client for PostGreSQL
#include <string>

#include "../hFiles/dbLogin.h"

using namespace std;

string dbLogin() {
    ostringstream oss;
    string password;

    cout << "Enter password for CougarSequencer PostgreSQL Database: ";
    cin >> password;

    oss << "host=localhost"
        << " port=5432"
        << " dbname=CougarSequencer"
        << " user=postgres"
        << " password=" << password
        << " connect_timeout=3";

    return oss.str();

    // return "postgresql://neondb_owner:npg_VAD7WHke6fCg@ep-tiny-meadow-bfkybjv7-pooler.c-5.us-west-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
}