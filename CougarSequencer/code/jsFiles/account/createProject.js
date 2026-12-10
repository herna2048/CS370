// POST function: send a request to the server.cpp 
async function createProject(song_name){
// connect with the C++ specific function for the POST request and push in the specific parameters
  const response = await fetch('http://localhost:18080/api/createProject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_name: song_name})
  });

  const data = await response.json();
// if the project can open, they can move onto the grid.html, else they are sent the error message and try again
  if (data.openProject === "success") {
    project.clear();
    Grid.clear();
    instrument.clear();
    const proj = new project(data["bpm"], data.grids, song_name, data.id);
    proj.save();
    u.counter = u.counter + 1;
    u.save();
    loadProject(proj);
    window.location.href = "/account/accountCreateSong.html";
  }
  else
    document.getElementById("response").innerText = (data.createProject);
}