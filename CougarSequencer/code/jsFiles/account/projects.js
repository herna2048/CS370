const u = user.load();
const songTitle = document.getElementById("songTitle");  
const toolBar = document.getElementById("toolBar");
let songNames;

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById("userGreeting").innerText = u.greet();

    const response = await fetch('http://localhost:18080/api/getSongName', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: u.id })
    });

    const data = await response.json();
    // if the project can open, they can move onto the grid.html, else they are sent the error message and try again
    if(data.getSongName === "success") {
        songNames = data.songs;;

        for(let i = 0; i < u.counter; i++)
            createSong(i + 1, songNames[i]);
    }
    else
        console.log(data.getSongName);
});

function createSong(counter, songName) {
    const songBox= document.getElementById('songBox');
    songBox.classList.add("cell");

    // Song Boxes
    const iframe = document.createElement('iframe');
    iframe.id = songName;
    iframe.classList.add("songBox");
    iframe.width = "100%"; 
    iframe.height = "200";

    const header = document.createElement('h2');
    header.id ="song_name";
    header.innerText = songName;
    
    const selectButton = document.createElement('button');
    selectButton.id = "selectSong"; //sets the ID of selectButton
    selectButton.setAttribute("aria-label", "Select Song Button");
    selectButton.title = "Select Song"; //hover text
    selectButton.innerText = "Select";

    selectButton.addEventListener('click', async () => {
        openProject(songName);
    });

    const deleteButton = document.createElement('button');
    deleteButton.id ="deleteProjectBtn";
    deleteButton.setAttribute("aria-label", "Delete Song Button");
    deleteButton.title = "Delete Song";
    deleteButton.innerText = "Delete";

    deleteButton.addEventListener('click', async () => {
        deleteProject(songName);
    });

    // This is for export project
    const exportButton = document.createElement('button'); 
    exportButton.id = "exportProject";
    exportButton.classList.add("exportProject", "imageBtn");
    exportButton.setAttribute("aria-label", "Export Project");
    exportButton.title = "Export Project";

    exportButton.addEventListener('click', async () => {
        exportProject(songName);
    });

    // This is for the icon
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24",);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M21 15v4a2 2 0 0 1-2 2H5 a2 2 0 0 1-2-2v-4");

    const polyline = document.createElementNS(svgNS, "polyline");
    polyline.setAttribute("points", "17 8 12 3 7 8");

    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", "12");
    line.setAttribute("y1", "15");
    line.setAttribute("x2", "12");
    line.setAttribute("y2", "3");

    svg.appendChild(path);
    svg.appendChild(polyline);
    svg.appendChild(line);

    exportButton.appendChild(svg);
    songBox.append(iframe, header,selectButton, deleteButton, exportButton);
    toolBar.appendChild(songBox);
}

document.getElementById("createSong").addEventListener('click', async () => {
    songTitle.style.display="inline-block";

    songTitle.addEventListener('keydown', (event) => {
        if(event.key == 'Enter') 
            createProject(songTitle.value);
    }); 
});