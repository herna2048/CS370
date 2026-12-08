// GET function: request to the server.cpp to read and write over the specific saved message in greeter.cpp
document.getElementById('greeterBtn').addEventListener('click', async () => {
    // connect with the get function
    const response = await fetch('/api/greeter');
    const data = await response.json();
    // send over the message to HTML
    document.getElementById('greeter').innerText = data.greeter; 
});