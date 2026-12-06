let choice;

document.getElementById("choice").addEventListener('keydown', async (event) => {
    if(event.key == 'Enter') {
        const u = user.load();

        const answer = document.getElementById("choice").value;

        if(choice == "user_name") {
            u.username = answer;  
            u.save();
        }  

        // connect with the C++ specific function for the POST request and push in the specific parameters
        const response = await fetch('http://localhost:18080/api/changeUserPass', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ choice: choice, answer: answer })
        });

        const data = await response.json();
        // if the project can save, they can move onto the grid.html, else they are sent the error message and try again
        if (data.changeUserPass === "success") 
            window.location.href = "songManager.html";
        else
            console.log(data.changeUserPass);
    }
}); 


// POST function: send a request to the server.cpp 
document.getElementById("usernameBtn").addEventListener('click', async () => {
    document.getElementById("choice").placeholder = "Enter New Username";
    document.getElementById("choice").style.display="inline-block";
    document.getElementById("usernameBtn").style.display="none";
    document.getElementById("passwordBtn").style.display="none";
    document.getElementById("deleteUserBtn").style.display="none";
    document.getElementById("undoBtn").style.display="inline-block";

    choice = "user_name";
});

// POST function: send a request to the server.cpp 
document.getElementById("passwordBtn").addEventListener('click', async () => {
    document.getElementById("choice").placeholder = "Enter New Password";
    document.getElementById("choice").style.display="inline-block";
    document.getElementById("choice").type = "password";
    document.getElementById("usernameBtn").style.display="none";
    document.getElementById("passwordBtn").style.display="none";
    document.getElementById("deleteUserBtn").style.display="none";
    document.getElementById("undoBtn").style.display="inline-block";

    choice = "pass_word";
});

// POST function: send a request to the server.cpp 
document.getElementById("undoBtn").addEventListener('click', async () => {
    document.getElementById("choice").style.display="none";
    document.getElementById("login").style.display="none";
    document.getElementById("usernameBtn").style.display="inline-block";
    document.getElementById("passwordBtn").style.display="inline-block";
    document.getElementById("deleteUserBtn").style.display="inline-block";
    document.getElementById("undoBtn").style.display="none";
});