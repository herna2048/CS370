#pragma once
#include <iostream>
#include <string>
#include <nlohmann/json.hpp>

using namespace std;
using json = nlohmann::json;

class user {
private:
    int id;
    string username;  
    int projectCounter;
public:
    user(int i, string u, int p) {
        id = i;
        username = u;
        projectCounter = p; 
    }

    int getId() const {
        return id;
    }

    string getUsername() const {
        return username;
    }

    int getCounter() const {
        return projectCounter;
    }

    void setId(int i) {
        id = i;
    }

    void setUsername(string u) {
        username = u;
    }

    void setCounter(int p) {
        projectCounter = p;
    }
};

class project {
private:
    int id;
    user& u;
    string name;
    int bpm;
    json grid;

public:
    project(user& uS, string n)
       : u(uS), name(std::move(n)) {}

    int getId() {
        return id;
    }

    string getName() {
        return name;
    }

    int getBpm() {
        return bpm;
    }

    json getGrid() {
        return grid;
    }

    int getUserId() {
        return u.getId();
    }

    string getUserUsername() {
        return u.getUsername();
    }

    void setId(int i) {
        id = i;
    }

    void setName(string n) {
        name = n;
    }

    void setBpm(int b) {
        bpm = b;
    }

    void setGrid(json g) {
        grid = g;
    }
};