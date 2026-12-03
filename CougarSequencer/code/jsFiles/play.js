

const sampleConfigs = {
    Piano:{
      baseUrl: 'https://tonejs.' + 'github.io/audio/salamander/',
    },
    Bass:{
        baseUrl: 'https://nbrosowsky.' + 'github.io/tonejs-instruments/samples/bass-electric/',
        
    },

    Drums:{
        baseUrl:  'https://tonejs.' + 'github.io/audio/drum-samples/acoustic-kit/',
    }

   
};

const pageTitle = document.getElementById("sequencer-title")?.textContent.trim(); // Get the title of the page
const activeName = pageTitle?.includes("Piano") ? "Piano" : pageTitle?.includes("Bass") ? "Bass" : pageTitle?.includes("Drums") ? "Drums" : null;

const config =  sampleConfigs[activeName]; // Get the configuration for the current instrument
if (!config) {
    throw new Error(`No sample configuration found for instrument: ${instru.instruName}`);
}
let instruSample; // Declare instruSample in the outer scope

if (activeName === "Drums") {
    instruSample = new Tone.Players({
        urls: instru.sample,
        baseUrl: config.baseUrl,
        onload: () => {
            const ridePlayer = instruSample.player('Ride');
            ridePlayer.playbackRate=0.85;
            const rideFilter =new Tone.Filter({
                type: "bandpass", 
                frequency: 3500, 
                Q: 1.5 
            }).toDestination();
            ridePlayer.connect(rideFilter);

            const crashPlayer = instruSample.player("Crash");
            crashPlayer.playbackRate = 0.65;
            
            const crashFilter = new Tone.Filter({
                type: "lowpass",
                frequency: 8000,
                Q: 2.5  
            });

            const crashDistortion= new Tone.Distortion({
                distortion: 0.6,
                wet:0.7
            }).toDestination();

            crashPlayer.chain(crashFilter, crashDistortion);

            ["Bass Drum", "Hi-Hat", "Snare", "Floor Toms", "Tom-Tom"].forEach(drum =>{

                if(instruSample.has(drum)) {

                    instruSample.player(drum).toDestination();
                }
           });
        
            isLoaded = true;
            console.log(`${instru.instruName} loaded successfully`);
        }
    });
    
} else {
    //initialize the Tone.js piano sampler
    instruSample = new Tone.Sampler({
        urls: instru.sample,
        release:activeName === "Bass" ? 0.4 : 1.2, // Adjust the release time for a more natural sound
        baseUrl: config.baseUrl,

        onload: () => {
            isLoaded = true; // Set the flag to true when the sampler is loaded
            console.log(`${instru.instruName} loaded successfully`);
        }
    });

    if(activeName === "Bass"){
      const bassFilter = new Tone.Filter({
           type: "lowpass",
          frequency: 600, // Adjust the cutoff frequency for a warmer sound
          rolloff: -24, // Adjust the rolloff for a smoother transition

         }).toDestination();
        instruSample.connect(bassFilter); // Connect the bass sampler to the filter
    }
    else{
        instruSample.toDestination(); // Connect the piano sampler directly to the destination
    }
}

//volume slider mapping
function UpdateVolume() {
    const val=Number(volumeInput.value);
    if(val==0){
        instruSample.volume.value=-Infinity; // Mute the piano
    } else {
        instruSample.volume.value=Tone.gainToDb(val/100); // Convert gain to decibels
    }
    instru.volume = val;
    instru.save(instru.instruName);
}
volumeInput.addEventListener('input', UpdateVolume);
UpdateVolume(); // Initialize volume on page load

//BPM Mapping
const loadedProj = project.load();
Tone.getTransport().bpm.value = loadedProj?.bpm || 60; // Set the initial BPM to the saved bpm

const loop = new Tone.Loop((time) => {

    const step= currentStep;
    const activeNotes=[];

    columns[step].forEach(cell => {
        if (cell.classList.contains('active')) { // Check if the cell is active
            activeNotes.push(cell.dataset.note); // Use the note from the cell's dataset
        }
    });

    if (activeNotes.length > 0 && isLoaded) {
        if (activeName === "Drums") {
            activeNotes.forEach(note => {
                instruSample.player(note).start(time); // Play each drum sound at the current step
            });
        } else {
         instruSample.triggerAttackRelease(activeNotes, '8n', time); // Play all active notes at the current step
    }
}

    currentStep = (currentStep + 1) % col; // Move to the next step, wrapping around
}, '4n'); // Set the loop interval to quarter note
