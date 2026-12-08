const proj = project.load();
document.getElementById("bpmNum").placeholder = `bpm = ${proj.bpm}`;
document.getElementById("bpmNum").value = proj.bpm;

const tempoMeter = document.getElementById("tempoMeter"); // get the tempo meter
mspb = (1 / (proj.bpm / 60)) * 1000; 
loc = 1;

const display = document.getElementById("display"); // get the display
let updateTimer = null, updateTempoMeter = null;
let startTime = 0, elapsedTime = 0, seconds = 0, minutes = 0;
let single = false;
let runningSingle = false;
let runningAll = false;

document.getElementById('bpmNum').addEventListener('keydown', (event) => {
    if(event.key == 'Enter' && document.getElementById("bpmNum").value != proj.bpm) 
        changeBpm();
});

document.getElementById('playBtn').addEventListener('click', async () => {   
    if(parseInt(seconds) >= (col - 1) || loc == col)
        reset();

    if(runningAll)
        reset();

    if(!runningSingle) {
        await Tone.start(); // Ensure Tone.js is started before playing sound
        loop.start(0);
        if (!isLoaded) {
            console.log(`${instru.instruName} is still loading. Please wait...`);
            return;
        }
        playSingle();
    }
});

document.getElementById('pauseBtn').addEventListener('click', () => {
    pauseSingle();
    Tone.getTransport().pause();// Pause the transport
});

document.getElementById('playAllBtn').addEventListener('click', async () => {   
    if(parseInt(seconds) >= (col - 1) || loc == col)
        reset();

    if(runningSingle)
        reset();

    if(!runningAll){
        await Tone.start(); // Ensure Tone.js is started before playing sound
        loop.start(0);

        if (!isLoaded) {
            console.log(`${instru.instruName} is still loading. Please wait...`);
            return;
        }

        if(bgLoop.state!='started')  // Check if the background loop is not already started
            bgLoop.start(0); // Start the background loop at time 0

        playAll();
    }
        
});

document.getElementById('pauseAllBtn').addEventListener('click', () => {
    pauseAll();
    Tone.getTransport().pause();// Pause the transport
});

function changeBpm() {
    if (document.getElementById("bpmNum").value <= 0 || document.getElementById("bpmNum").value > 300) 
        document.getElementById("bpmNum").value = proj.bpm; // the bpm is less than or equal to 0

    // set bpmNum to either what it was originally or the new valid bpmNum
    proj.bpm = parseInt(document.getElementById("bpmNum").value);
    proj.save();
    document.getElementById('bpmNum').placeholder = `bmp = ${proj.bpm}`;
    mspb = (1 / (proj.bpm / 60)) * 1000; // bpm / 60 is beatsPerSec, 1 / bps is secsPerBeat, 1000 * spb is millisecondsPerBeat

    Tone.getTransport().bpm.value = proj.bpm;
    Tone.getTransport().stop(); // Stop the transport to apply the new BPM
    currentStep = 0; // Reset the current step to 0

    // make the timer go back to zero every time the tempo is changed
    reset();
}

function playSingle(){
    // increment the time and update it
    startTime = Date.now() - elapsedTime;
    updateTimer = setInterval(updateTime, 10);
    updateTempoMeter = setInterval(updateTempo, mspb);

    Tone.getTransport().start();

    // swap
    document.getElementById('playBtn').style.display="none";
    document.getElementById('pauseBtn').style.display="inline-block";

    runningSingle = true;
}

function pauseSingle(){
    // stop the time
    clearInterval(updateTimer);
    clearInterval(updateTempoMeter);
    elapsedTime = Date.now() - startTime;

    Tone.getTransport().pause();// Pause the transport

    // swap
    document.getElementById('pauseBtn').style.display="none";
    document.getElementById('playBtn').style.display="inline-block";

    runningSingle = false;

}

function playAll(){
    // increment the time and update it
    startTime = Date.now() - elapsedTime;
    updateTimer = setInterval(updateTime, 10);
    updateTempoMeter = setInterval(updateTempo, mspb);

    Tone.getTransport().start();

    // swap
    document.getElementById('playAllBtn').style.display="none";
    document.getElementById('pauseAllBtn').style.display="inline-block";

    runningAll = true;
}

function pauseAll(){
    // stop the time
    clearInterval(updateTimer);
    clearInterval(updateTempoMeter);
    elapsedTime = Date.now() - startTime;

    Tone.getTransport().pause();// Pause the transport

    // swap
    document.getElementById('pauseAllBtn').style.display="none";
    document.getElementById('playAllBtn').style.display="inline-block";

    runningAll = false;
}

function clearButton() {
    reset();
}

function reset(){
    // clear the timer and set everything back to zero
    clearInterval(updateTimer);
    clearInterval(updateTempoMeter);
    loc = 1, startTime = 0, elapsedTime = 0, seconds = 0, minutes = 0, currentStep = 0;
    runningSingle = false;
    runningAll = false;
    display.textContent = "00:00";
    tempoMeter.style = "grid-column: 1";

    bgLoop.stop();
    bgLoop.position=0;

    // swap
    document.getElementById('pauseBtn').style.display="none"; 
    document.getElementById('playBtn').style.display="inline-block";
    document.getElementById('pauseAllBtn').style.display="none"; 
    document.getElementById('playAllBtn').style.display="inline-block";
}
    
function updateTime(){
    // set paramters
    if(parseInt(seconds) < col - 1 && currentStep < col){
        // update the current time and subtract it from the start time to get the new difference
        const currentTime = Date.now();
        elapsedTime = currentTime - startTime;

        // update the minutes and seconds from the newly updated elapsedtime
        minutes = Math.floor(elapsedTime / (1000 * 60) % 60);
        seconds = Math.floor(elapsedTime / 1000 % 60);

        minutes = String(minutes).padStart(2, "0");
        seconds = String(seconds).padStart(2, "0");
        
        display.textContent = `${minutes}:${seconds}`;
    }
    else{
         // update the current time and subtract it from the start time to get the new difference
        const currentTime = Date.now();
        elapsedTime = currentTime - startTime;

        // update the minutes and seconds from the newly updated elapsedtime
        minutes = Math.floor(elapsedTime / (1000 * 60) % 60);
        seconds = Math.floor(elapsedTime / 1000 % 60) + 1;

        minutes = String(minutes).padStart(2, "0");
        seconds = String(seconds).padStart(2, "0");
        
        display.textContent = `${minutes}:${seconds}`;
        
        if(runningSingle)
            single = true;
        else
            single = false;

        reset();

        if(single)
            document.getElementById('playBtn').dispatchEvent(new Event("click"));
        else 
            document.getElementById('playAllBtn').dispatchEvent(new Event("click"));
    }
}

function updateTempo(){
    if(loc < col && currentStep < col){
        loc++;
        tempoMeter.style.gridColumn = `${loc}`;
    }
    else{
        tempoMeter.style.justifySelf = `end`;

        if(runningSingle)
            single = true;
        else
            single = false;

        reset();

        if(single)
            document.getElementById('playBtn').dispatchEvent(new Event("click"));
        else 
            document.getElementById('playAllBtn').dispatchEvent(new Event("click"));
    }
}