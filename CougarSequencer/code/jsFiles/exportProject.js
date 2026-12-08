/// POST function: send a request to the server.cpp 
document.getElementById("exportProject").addEventListener('click', async () => {
// make the html values into valid js values
    console.log("Step 1: Clicked Export");
    const proj = project.load();
    const bpm = Number(proj.bpm) || 120;// get the bpm from the project    
    const loadedInstruments = ["Piano", "Bass", "Drums"].map(name=> ({
        name,
        inst:instrument.load(name)
    }));
    console.log("Step 2: Loaded instruemnts", loadedInstruments);

    const totalColumns = Math.max(...loadedInstruments.map(({inst}) =>inst?.col || 0), 24); // get the maximum number of columns across all instruments, defaulting to 24 if no instrument has a col property

    const urls = { // Define the base URLs for each instrument's samples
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

    //render audio into a single audio buffer    
     const buf = await Tone.Offline(async ({transport}) => {

         transport.bpm.value =bpm; //offline export tempo is set to the projects bpm
    
    //load all active instruments
        const tracks = loadedInstruments.map(({name,inst})=> {
             if(!inst|| !inst.row || !inst.sample || Object.keys(inst.sample).length===0) return null; // Skip if the instrument object is not valid or has no row property
            const vol = new Tone.Volume(Tone.gainToDb((inst.volume ?? 100) /100)).toDestination(); // Create a volume node for the instrument
            const labels = name === "Drums" 
                ? [...inst.scaleNotes].reverse()
                :Array.from({length: inst.row}, (_, i) =>
                     `${inst.scaleNotes[i % inst.scaleNotes.length]}${name === "Bass" ? 1 + Math.floor(i / inst.scaleNotes.length) : 4 + Math.floor(i / inst.scaleNotes.length)}`
                ).reverse(); // Generate the labels for the instrument based on its scale notes and row count

            let sampler; // Declare the sampler variable for the instrument
            const ready = new Promise(resolve => {
              if(name === "Drums") {
                sampler = new Tone.Players({urls: inst.sample, baseUrl: urls.Drums.baseUrl, onload:() => { // Create a Tone.Players sampler for Drums
                 if(sampler.has("Ride")) {
                    sampler.player("Ride").playbackRate = 0.85; // Adjust the playback rate for the Ride sample
                    sampler.player("Ride").connect(new Tone.Filter({type: "bandpass", frequency: 3500, Q: 1.5}).connect(vol)); // Connect the Ride sample to a bandpass filter and then to the volume node
                     }

                if(sampler.has("Crash")) {
                    sampler.player("Crash").playbackRate = 0.65; // Adjust the playback rate for the Crash sample
                    sampler.player("Crash").connect(new Tone.Filter({type: "lowpass", frequency: 8000, Q: 2.5}).connect(new Tone.Distortion({distortion: 0.6, wet: 0.7}).connect(vol))); // Connect the Crash sample to a lowpass filter, then to a distortion effect, and finally to the volume node
                     
                     }

                ["Bass Drum", "Hi-Hat", "Snare", "Floor Toms", "Tom-Tom"].forEach(d => sampler.has(d) && sampler.player(d).connect(vol)); // Connect the other drum samples to the volume node if they exist
                resolve();
                    }
                }); 
                } else {
                    const dest =name === "Bass" ? new Tone.Filter({type: "lowpass", frequency: 600, rolloff: -24}).connect(vol) : vol; // Create a filter for Bass or use the volume node directly for other instruments
                    sampler = new Tone.Sampler({urls: inst.sample,release:name === "Bass" ? 0.4 : 1.2, baseUrl: urls[name].baseUrl, onload: resolve}).connect(dest); // Create a Tone.Sampler for the instrument and connect it to the appropriate destination
                }
            });
            return {name, inst, sampler, labels, ready}; // Return the instrument's name, sampler, labels, and ready promise
    }).filter(Boolean); // Filter out any null values from the tracks array
    await Promise.all(tracks.map(t=>t.ready));

    tracks.forEach(({name, inst, sampler, labels}) => {
        const events=[];
        Object.entries(inst.notes || {}).forEach(([rowKey, activeCols]) => {
            const note = labels[Number(rowKey) - 1]; // Get the note corresponding to the current row
            activeCols.forEach(col => {
                events.push({note,col: Number (col), time: `0:${col-1}:0`});
            });
        });

        events.sort((a,b) => a.col - b.col);
        events.forEach(({note, time}) => {
                name === "Drums" 
                     ?sampler.has(note) && sampler.player(note).start(time) // If the instrument is Drums, start the corresponding sample at the calculated time
                     :sampler.triggerAttackRelease(note, "8n", time); // For other instruments, trigger the note with an 8th note duration at the calculated time
            });
        });
  

    console.log("Step 3: Samples loaded, rendering...");
    transport.start(0); // Start the transport at time 0
},(60/bpm) *totalColumns + 1.2); // Set the duration of the offline rendering based on the BPM and the last column


const raw = buf.get(), ch = raw.numberOfChannels, len = raw.length * ch *2; // Calculate the length of the raw audio data in bytes
const view = new DataView(new ArrayBuffer(44 + len)); // Create a DataView for the WAV file header and audio data
const str = (o, s) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0))); // Helper function to write strings to the DataView
str(0, 'RIFF'); view.setUint32(4, 36 + len, true); str(8, 'WAVE');// Write the WAV file header
str(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); // PCM format
view.setUint16(22, ch, true); view.setUint32(24, raw.sampleRate, true);// Sample rate
view.setUint32(28, raw.sampleRate * ch * 2, true); view.setUint16(32, ch * 2, true); // Block align
view.setUint16(34, 16, true); str(36, 'data'); view.setUint32(40, len, true); // Data chunk header

const data = Array.from({length: ch}, (_,c) => raw.getChannelData(c));
for(let i=0, o=44; i < raw.length; i++) {
    for(let c = 0; c<ch; c++, o += 2) {
       const v = Math.max(-1, Math.min(1,data[c][i]));
       view.setInt16(o, v < 0? v * 0x8000 : v * 0x7FFF, true);
    }
}
const name = proj.song_name || "song";
const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob ([view], {type: "audio/wav"})),
    download: `${name}.wav`
});
document.body.appendChild(a);
a.click();
a.remove();
URL.revokeObjectURL(a.href);
console.log(`${name}.wav was exported`);

});