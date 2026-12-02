    // POST function: send a request to the server.cpp 
    document.getElementById('loginBtn').addEventListener('click', async () => {
    // make the html values into valid js values
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      const id = 0;

    // connect with the C++ specific function for the POST request and push in the specific parameters
      const response = await fetch('http://localhost:18080/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, password: password, id: id })
      });

      const data = await response.json();
    // if the user had inputs a valid username and password, they can move onto the grid.html, else they are sent the error message and try again
      if (data.login === "success"){
        const userInfo = { id: id, username: username };
        sessionStorage.setItem("userInfo", JSON.stringify(userInfo));
        window.location.replace("../../account/songManager.html");
      }
      else
        document.getElementById('loginOutput').innerText = data.login;
    });

    //Initialize for the Google Sign-in
    window.addEventListener("load", ()=> {
      google.accounts.id.initialize({
        client_id: "969211565481-c4o1ginpkcdf54l5s5r0a534qvfh4957.apps.googleusercontent.com",
        callback: handleGoogleLogIn
      });

      //Google Signin Button
      google.accounts.id.renderButton(
        document.getElementById("googleSignInButton"),
        {
          theme: "outline",
          size: "large",
          text: "singin_with",
          shape: "rectangular",
          width: 250
        }
      );
    });

  
    //handle Google Login response
    //recieve response from Google 
    async function handleGoogleLogIn(response) {
        //console.log("Google login callback triggered!");//test
        try {
            // Send Google's credential to our C++ server.
            const serverResponse = await fetch('http://localhost:18080/api/google/login', {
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

             // Check whether Login succeeded. Success? Create userInfo containing ID and Username. Stores and sends user to SongManager
            if (data.login === "success") {

                const userInfo = {
                    id: data.id,
                    username: data.username
                };

                sessionStorage.setItem("userInfo", JSON.stringify(userInfo));

                window.location.replace("/account/songManager.html");
            }
            else {
               // Display the error returned by the server.
                document.getElementById('loginOutput').innerText =
                    data.login || data.error || "Google login failed.";
            }
        }
        // Handle problems communicating with the server. Try fails.
        catch (error) {
            console.error("Google login error:", error);

            document.getElementById('loginOutput').innerText =
                "Could not communicate with the server.";
        }
    }

