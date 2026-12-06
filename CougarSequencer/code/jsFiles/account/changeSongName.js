// POST function: send a request to the server.cpp 
document.getElementById("changeSongBtn").addEventListener('click', async () => {
    // make the html values into valid js values
    const proj = project.load();

    document.getElementById("newTitle").style.display="inline-block";

    document.getElementById("newTitle").addEventListener('keydown', (event) => {
        if(event.key == 'Enter') {
            proj.song_name = document.getElementById("newTitle").value;
            proj.save();
            document.getElementById("newTitle").style.display="none";
        }
    }); 

});