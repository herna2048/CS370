     // POST function, send a request to the server.cpp 
    document.getElementById('registertBtn').addEventListener('click', async () => {
     // make the html values into valid js values
      const username = document.getElementById('username').value; 
      const password = document.getElementById('password').value;
      const id = 0;
      

     // connect with the C++ specific function for the POST request and push in the specific parameters
      const response = await fetch('http://localhost:18080/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, password: password, id: id})
      });
     
      const data = await response.json();
     // if the user had created a valid user, they can move onto the grid.html, else they are sent the error message and try again
      if (data.register === "success"){
        const userInfo = { id: id, username: username };
        sessionStorage.setItem("userInfo", JSON.stringify(userInfo));
        window.location.replace("../../account/songManager.html");
      }
      else
        document.getElementById('registerOutput').innerText = data.register;
    });
    // Initialize for Google Register
    window.addEventListener("load", () => {
      google.accounts.id.initialize({
          client_id: "969211565481-c4o1ginpkcdf54l5s5r0a534qvfh4957.apps.googleusercontent.com",
          callback: handleGoogleSignUp
      });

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

    //handle Google Register response
    //recieve response from Google 
    async function handleGoogleSignUp(response) {

    try {
        // Send Google's credential to our C++ server.
        const serverResponse = await fetch('http://localhost:18080/api/google/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'//JSON Files
            },
            body: JSON.stringify({
                credential: response.credential
            })
        });

        // Convert the server response into JavaScript data.
        const data = await serverResponse.json();

        // Check whether registration succeeded. Success? Create userInfo containing ID and Username. Stores and sends user to SongManager
        if (data.register === "success") {

            const userInfo = {
                id: data.id,
                username: data.username
            };

            sessionStorage.setItem("userInfo", JSON.stringify(userInfo));

            window.location.replace("/account/songManager.html");
        }
        else {
            // Display the error returned by the server.
            document.getElementById('registerOutput').innerText =
                data.register || data.error || "Google registration failed.";
        }
    }
    catch (error) {
        // Handle problems communicating with the server. Try fails.
        document.getElementById('registerOutput').innerText =
            "Could not communicate with the server.";
        console.error(error);
    }
}