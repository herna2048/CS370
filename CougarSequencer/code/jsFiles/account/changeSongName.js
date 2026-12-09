// POST function: send a request to the server.cpp 
async function changeSongName(old_song_name) {
    document.getElementById("songTitle").placeholder = "Enter New Song Name";
    document.getElementById("songTitle").style.display="inline-block";

    document.getElementById("songTitle").addEventListener('keydown', async (event) => {
        if(event.key == 'Enter') {
            const song_name = document.getElementById("songTitle").value;

            const response = await fetch('http://localhost:18080/api/changeProject', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ old_song_name: old_song_name, song_name: song_name })
            });

            const data = await response.json();
            // if the project can save, they can move onto the grid.html, else they are sent the error message and try again
            if (data.changeProject != "success") 
                document.getElementById("response").innerText = (data.changeProject);
            else 
                location.reload();

            document.getElementById("songTitle").style.display="none";
        }
    }); 

}