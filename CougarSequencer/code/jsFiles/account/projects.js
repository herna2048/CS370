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

    const optionButton = document.createElement('button');
    optionButton.id = "optionButton"; //sets the ID of selectButton
    optionButton.setAttribute("aria-label", "Option Button");
    optionButton.title = "Option Song"; //hover text
    optionButton.innerText = "...";

    optionButton.addEventListener('click', async () => {
        changeSongName(songName);
    });

    songBox.append(iframe, header,selectButton, deleteButton, optionButton);
    toolBar.appendChild(songBox);
}

document.getElementById("createSong").addEventListener('click', async () => {
    songTitle.placeholder = "Enter Song Name";
    songTitle.style.display="inline-block";

    songTitle.addEventListener('keydown', (event) => {
        if(event.key == 'Enter') 
            createProject(songTitle.value);
    }); 
});