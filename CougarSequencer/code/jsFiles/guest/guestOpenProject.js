// POST function: send a request to the server.cpp 
document.addEventListener("DOMContentLoaded", async () => {
// make the html values into valid js values
  const song_name = 'Guest';

// connect with the C++ specific function for the POST request and push in the specific parameters
  const response = await fetch('http://localhost:18080/api/openProject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_name: song_name })
  });

  const data = await response.json();
// if the project can open, they can move onto the grid.html, else they are sent the error message and try again
  if (data.openProject === "success") {
    project.load();
    Grid.clear();
    instrument.clear();
    const proj = new project(data["bpm"], data.grids, song_name, data.id);
    console.log(proj);
    proj.save();
  }
  else
    console.log(data.openProject);
});
