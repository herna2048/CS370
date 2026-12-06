

const multiSampleConfigs = {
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

const inactiveInstruments = ["Piano", "Bass", "Drums"].filter(name => name !== activeName);// Get the names of the inactive instruments

const bgSamplers={};// Object to hold the background samplers for inactive instruments
const bgLabels={};// Object to hold the labels for inactive instruments
const bgInstru={};// Object to hold the instrument objects for inactive instruments
const bgLoaded={};// Object to track the loading status of background samplers

function getBgInstrumentNotes(instObj, name) {
    if(!instObj || !instObj.scaleNotes?.length) return []; // Return an empty array if the instrument object is not valid or has no scale notes
    if(name === "Drums") return [...instObj.scaleNotes].reverse(); // For Drums, return the scale notes in reverse order

    const notes=[]; // Array to hold the generated notes
    const startOctave=name === "Bass" ? 1 : 4; // Determine the starting octave based on the instrument name
    const notesPerOctave=instObj.scaleNotes.length; // Number of notes in the scale

    for(let i=0; i<instObj.row; i++){
        const noteIndex=i % notesPerOctave; // Determine the index of the note in the scale
        const octaveOffset=Math.floor(i/notesPerOctave); // Calculate the octave offset based on the row index
        notes.push(`${instObj.scaleNotes[noteIndex]}${startOctave + octaveOffset}`); // Generate the note name and add it to the notes array
    }

    return notes.reverse(); // Return the generated notes in reverse order
}

inactiveInstruments.forEach(name => {
    const instObj=instrument.load(name); // Load the instrument object for the inactive instrument
    if(!instObj || !instObj.row) return; // Skip if the instrument object is not valid or has no row property
    
    bgInstru[name]=instObj; // Store the instrument object in the bgInstru object
    bgLabels[name]=getBgInstrumentNotes(instObj, name); // Generate and store the labels for the inactive instrument
    bgLoaded[name]=false; // Initialize the loading status for the background sampler

    const volNode=new Tone.Volume(Tone.gainToDb(instObj.volume/100)).toDestination(); // Create a volume node for the background sampler
    volNode.mute=instObj.volume === 0; // Mute the volume node if the instrument volume is 0

    if(name === "Drums") {
        const players=new Tone.Players({
            urls: instObj.sample,
            baseUrl: multiSampleConfigs.Drums.baseUrl,
            onload: () => {
                if (players.has('Ride')) {
                    const ridePlayer = players.player('Ride');
                    ridePlayer.playbackRate=0.85;
                    const rideFilter =new Tone.Filter({
                        type: "bandpass",
                        frequency: 3500,
                        Q: 1.5
                    }).connect(volNode);
                    ridePlayer.connect(rideFilter);
                }

                if (players.has('Crash')) {
                    const crashPlayer = players.player("Crash");
                    crashPlayer.playbackRate = 0.65;
                    const crashFilter = new Tone.Filter({
                        type: "lowpass",
                        frequency: 8000,
                        Q: 2.5
                    });

                    const crashDistortion= new Tone.Distortion({
                        distortion: 0.6,
                        wet:0.7
                    }).connect(volNode);
                    crashPlayer.chain(crashFilter, crashDistortion);
                }

                ["Bass Drum", "Hi-Hat", "Snare", "Floor Toms", "Tom-Tom"].forEach(drum => {
                    if(players.has(drum)) {
                        players.player(drum).connect(volNode);
                    }
                });

                bgLoaded[name]=true; // Mark the background sampler as loaded
            }
        });
        bgSamplers[name]=players; // Store the background sampler for Drums
    }else if(name === "Bass") {
        const bassFilter = new Tone.Filter({
            type: "lowpass",
            frequency: 600,
            rolloff: -24
        }).connect(volNode);

        bgSamplers[name]=new Tone.Sampler({
            urls: instObj.sample,
            release: 0.4,
            baseUrl: multiSampleConfigs.Bass.baseUrl,
            onload: () => { bgLoaded[name]=true;} // Mark the background sampler as loaded
         }).connect(bassFilter);

        }else {
            bgSamplers[name]=new Tone.Sampler({
                urls: instObj.sample,
                release: 1.2,
                baseUrl: multiSampleConfigs.Piano.baseUrl,
                onload: () => { bgLoaded[name]=true;} // Mark the background sampler as loaded
            }).connect(volNode);
        }
});

let bgStep=0; // Initialize the background step counter
const bgLoop= new Tone.Loop(time => {
    const step=bgStep; // Store the current step value

    inactiveInstruments.forEach(name => {
        const instObj=bgInstru[name]; // Get the instrument object for the inactive instrument
        if(!instObj || !bgLoaded[name]) return; // Skip if the instrument object is not valid or has no row property

        const activeNotes=[];
        for(let r=0; r<instObj.row; r++){
            if(instObj.notes[r+1]?.includes(step+1)) {
                activeNotes.push(bgLabels[name][r]); // Add the active note to the activeNotes array
            }
        }

        if(activeNotes.length > 0) {
            if(name === "Drums") {
                activeNotes.forEach(note => {
                    if(bgSamplers[name].has(note)) {
                        bgSamplers.Drums.player(note).start(time); // Play the active note for Drums
                    }
                });
            }else {
                bgSamplers[name].triggerAttackRelease(activeNotes, '8n', time); // Play the active notes for Piano and Bass
            }
        }
    });

    bgStep=(bgStep + 1) % col; // Increment the background step counter and wrap around at 24

}, '4n'); // Set the loop interval to 4 beats (quarter note)

playBtn.addEventListener('click', () => {
    if(!bgLoop.state=='started') { // Check if the background loop is not already started
        bgLoop.start(0); // Start the background loop at time 0
    }
});