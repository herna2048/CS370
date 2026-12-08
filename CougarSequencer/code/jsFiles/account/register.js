     // POST function, send a request to the server.cpp 
    document.getElementById('registertBtn').addEventListener('click', async () => {
     // make the html values into valid js values
      const username = document.getElementById('username').value; 
      const password = document.getElementById('password').value;
      

     // connect with the C++ specific function for the POST request and push in the specific parameters
      const response = await fetch('http://localhost:18080/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, password: password, id: 1, counter: 0})
      });
     
      const data = await response.json();
     // if the user had created a valid user, they can move onto the grid.html, else they are sent the error message and try again
      if (data.register === "success"){
        const u = new user(data.id, username, data.counter);
        u.save();
        window.location.replace("../../htmlFiles/account/songManager.html");
      }
      else
        document.getElementById('registerOutput').innerText = data.register;
    });

     //Initialize for the Google Sign-in
    window.addEventListener("load", ()=> {
        google.accounts.id.initialize({
        client_id: "969211565481-c4o1ginpkcdf54l5s5r0a534qvfh4957.apps.googleusercontent.com",
        callback: handleGoogleSignUp
      });


      //Google Signin Button
      google.accounts.id.renderButton(
        document.getElementById("googleSignUpButton"),
        {
          theme: "outline",
          size: "large",
          text: "signup_with",
          shape: "rectangular",
          width: 250
        }
      );
    });


// Handle Google Register response
async function handleGoogleSignUp(response) {
    try {
        // Send Google's credential to our C++ server.
        const serverResponse = await fetch('http://localhost:18080/api/google/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                credential: response.credential
            })
        });


        // Convert the server response into JavaScript data.
        const data = await serverResponse.json();


        // Check whether registration succeeded.
        if (data.register === "success") {
            const u = new user(data.id, data.username, data.count);
            u.save();


            window.location.replace("/account/songManager.html");
        }
        else {
            document.getElementById('registerOutput').innerText =
                data.register || data.error || "Google registration failed.";
        }
    }
    //Try fails, handles any errors.
    catch (error) {
        document.getElementById('registerOutput').innerText =
            "Could not communicate with the server.";
        console.error(error);
    }
}

