    // POST function, send a request to the server.cpp 
    document.getElementById('backBtn').addEventListener('click', async () => {
      user.clear();
      project.clear();
      Grid.clear();
      instrument.clear();

     // connect with the C++ specific function for the POST request and push in the specific parameters
      const response = await fetch('http://localhost:18080/api/logOut', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: "guestUser", id: 1, counter: 1})
      });

       window.location.replace("/homePage.html");
    });
