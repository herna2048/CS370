    // POST function: send a request to the server.cpp 
    document.getElementById("backBtn").addEventListener('click', async () => {
    // make the html values into valid js values
      const proj = project.load();

      const p = instrument.load("Piano");
      const b = instrument.load("Bass");
      const d = instrument.load("Drums");

      pianoGrid.instruProp = `{"volume": ${p.volume}, "notes": ${JSON.stringify(p.notes)}}`;
      bassGrid.instruProp = `{"volume": ${b.volume}, "notes": ${JSON.stringify(b.notes)}}`;
      drumsGrid.instruProp = `{"volume": ${d.volume}, "notes": ${JSON.stringify(d.notes)}}`;

      proj.grid = `{"Piano": ${JSON.stringify(JSON.parse(pianoGrid.instruProp))}, 
                    "Bass": ${JSON.stringify(JSON.parse(bassGrid.instruProp))}, 
                    "Drums": ${JSON.stringify(JSON.parse(drumsGrid.instruProp))}}`;

      console.log(proj);

    // connect with the C++ specific function for the POST request and push in the specific parameters
      const response = await fetch('http://localhost:18080/api/saveProject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bpm: proj.bpm, grid: JSON.parse(proj.grid), song_name: proj.song_name, id: proj.id })
      });

      const data = await response.json();
    // if the project can save, they can move onto the grid.html, else they are sent the error message and try again
      if (data.saveProject === "success") {
        project.load();
        Grid.clear();
        instrument.clear();
        window.location.href = "songManager.html";
      }
      else
        console.log(proj.id);
        console.log(data.saveProject);
    });
