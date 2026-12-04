const u = user.load();
const songName = document.getElementById("songName");  
let songNames;

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById("userGreeting").innerText = u.greet();

    const response = await fetch('http://localhost:18080/api/getSongName', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: u.id })
    });

    const data = await response.json();
    // if the project can open, they can move onto the grid.html, else they are sent the error message and try again
    if (data.getSongName === "success")
        songNames = data.songs;
    else
        console.log(data.getSongName);

    for(let i = 1; i <= u.count; i++) {
        console.log(data.getSongName);
        createSong(i);
    }

});

function createSong(count, songN) {
    console.log(count);
    const songBox= document.createElement('div');
    songBox.classList.add("cell");

    // Song Boxes
    const iframe = document.createElement('iframe');
    iframe.id = songN;
    iframe.classList.add("songBox");
    iframe.width = "100%"; 
    iframe.height = "200";

    const header = document.createElement('h2');
    header.id ="song_name";
    header.innerText = songN;
    
    const selectButton = document.createElement('button');
    selectButton.id = "selectSong"; //sets the ID of selectButton
    selectButton.textContent ="Select"; //visible text
    selectButton.setAttribute("aria-label", "Select Song Button");
    selectButton.title = "Select Song"; //hover text
    selectButton.innerText = "Select";

    const deleteButton = document.createElement('button');
    deleteButton.id ="deleteBtn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", "Delete Song Button");
    deleteButton.title = "Delete Song";
    deleteButton.innerText = "Delete";

    // This is for export project
    const exportButton = document.createElement('button'); 
    exportButton.id = "exportProject";
    exportButton.classList.add("exportProject", "imageBtn");
    exportButton.setAttribute("aria-label", "Export Project");
    exportButton.title = "Export Project";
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
    svg.setAttribute("d", "M21 15v4a2 2 0 0 1-2 2H5 a2 2 0 0 1-2-2v-4");
    svg.setAttribute("x1", "12");
    svg.setAttribute("y1", "15");
    svg.setAttribute("x2", "12");
    svg.setAttribute("y2", "3");
    exportButton.appendChild(svg);

    songBox.append(iframe,header,selectButton,deleteButton,exportButton);
}

document.getElementById("createSong").addEventListener('click', async () => {
    songName.style.display = "block";
    songName.focus();

    songName.addEventListener('keydown', (event) => {
        if(event.key == 'Enter') {
            u.count = u.count + 1;
            u.save();
            console.log(u.count);
            createSong(u.count);
                            
            createProject(songName.innerText);
            
        }   
    }); 
});


