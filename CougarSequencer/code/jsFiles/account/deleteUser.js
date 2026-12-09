// POST function: send a request to the server.cpp 
document.getElementById('deleteUserBtn').addEventListener('click', async () => {
// make the html values into valid js values
    document.getElementById("login").style.display="inline-block";
    document.getElementById("usernameBtn").style.display="none";
    document.getElementById("passwordBtn").style.display="none";
    document.getElementById("deleteUserBtn").style.display="none";
    document.getElementById("undoBtn").style.display="inline-block";

    document.getElementById("loginBtn").addEventListener('click', async () => {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const u = user.load();

        if(username != u.username){
            document.getElementById("response").innerText = "Not your username";
            return;
        }

    // connect with the C++ specific function for the POST request and push in the specific parameters
        const response1 = await fetch('http://localhost:18080/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username, password: password, id: 1, counter: 1})
        });

        const data1 = await response1.json();
    // if the user had inputs a valid username and password, they can move onto the grid.html, else they are sent the error message and try again
        if (data1.login === "success"){
            // connect with the C++ specific function for the POST request and push in the specific parameters
            const response2 = await fetch('http://localhost:18080/api/deleteUser', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });

            const data2 = await response2.json();
            // if the project can open, they can move onto the grid.html, else they are sent the error message and try again
            if (data2.deleteUser === "success") {
                project.clear();
                Grid.clear();
                instrument.clear();
                window.location.replace("/homePage.html");
            }
            else {
                console.log(data2.deleteProject);
            }
        }
        else
            document.getElementById('response').innerText = data1.login;
            
        }); 
});