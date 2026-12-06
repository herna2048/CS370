// // POST function: send a request to the server.cpp 
// document.getElementById('deleteProjectBtn').addEventListener('click', async () => {
// // make the html values into valid js values
//   const song_name = document.getElementById('song_name').innerText;
//   const u = user.load();

// // connect with the C++ specific function for the POST request and push in the specific parameters
//   const response = await fetch('http://localhost:18080/api/deleteProject', {
//     method: 'DELETE',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ song_name: song_name, user: u.counter })
//   });

//   const data = await response.json();
// // if the project can open, they can move onto the grid.html, else they are sent the error message and try again
//   if (data.deleteProject === "success") {
//     project.clear();
//     Grid.clear();
//     instrument.clear();
//     u.counter = data.counter;
//     u.load();
//   }
//   else
//     console.log(data.deleteProject);
// });

// POST function: send a request to the server.cpp 
async function deleteProject(songName) {
// make the html values into valid js values
  const u = user.load();

// connect with the C++ specific function for the POST request and push in the specific parameters
  const response = await fetch('http://localhost:18080/api/deleteProject', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_name: songName })
  });

  const data = await response.json();
// if the project can open, they can move onto the grid.html, else they are sent the error message and try again
  if (data.deleteProject === "success") {
    project.clear();
    Grid.clear();
    instrument.clear();
    u.counter = u.counter - 1;
    u.save();
    location.reload();
  }
  else
    console.log(data.deleteProject);
}