// POST function: send a request to the server.cpp 
document.getElementById("exportProject").addEventListener('click', () => {
// make the html values into valid js values
const proj = project.load();
const bpm = proj.bpm;
const loadedInstruments = ["Piano", "Bass", "Drums"].map(name => instrument.load(name));
    
//render audio into a single audio buffer    
 const buf = await Tone.Offline(async ({transport}) => {

    transport.bpm.value =bpm; //offline export tempo is set to the projects bpm
    
    //load all active instruments
    const tracks = loadedInstruments.map(instrument => {
        const name  = instrument.Name // stores instruemtn name
        const vol = new Tone.Volume(Tone.gainToDb(inst.volume / 100)).toDestination(); //volume node that routes to offline output

    








    })





    });




console.log(`${songName} was exported`)
});