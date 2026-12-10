function loadProject() {
    const proj = project.load();
    const allGrid = proj.grid;

    const pG = allGrid.Piano;
    const pianoGrid = new Grid("Piano", pG);
    pianoGrid.save("Piano");

    const dG = allGrid.Drums;
    const drumsGrid = new Grid("Drums", dG);
    drumsGrid.save("Drums");

    const bG = allGrid.Bass;
    const bassGrid = new Grid("Bass", bG);
    bassGrid.save("Bass");

    const pianoProp = pianoGrid.instruProp;
    const pN = pianoProp.notes;
    const pV = pianoProp.volume;

    const piano = new instrument(
        "Piano",
        pV, 
        ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
        24, 
        75,
        {
        'C4': 'C4.mp3',
        'D#4': 'Ds4.mp3',
        'F#4': 'Fs4.mp3',
        'A4': 'A4.mp3',
        'C5': 'C5.mp3',
        'D#5': 'Ds5.mp3',
        'F#5': 'Fs5.mp3',
        'A5': 'A5.mp3'
        },
        pN
    );
    piano.save("Piano");

    const bassProp = bassGrid.instruProp;
    const bN = bassProp.notes;
    const bV = bassProp.volume;
    const bass = new instrument(
        "Bass",
        bV, 
        ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
        24, 
        75,
        {
            'E1': 'E1.mp3',
            'G1': 'G1.mp3',
            'A#1': 'As1.mp3',
            'C#2': 'Cs2.mp3',
            'E2': 'E2.mp3',
            'G2': 'G2.mp3',
            'A#2': 'As2.mp3',
            'C#3': 'Cs3.mp3',
            'E3': 'E3.mp3',
            'G3': 'G3.mp3',
            'A#3': 'As3.mp3',
            'C#4': 'Cs4.mp3'
        },
        bN
    );
    bass.save("Bass");

    const drumsProp = drumsGrid.instruProp;
    const dN = drumsProp.notes;
    const dV = drumsProp.volume;
    const drums = new instrument(
        "Drums",
        dV, 
        //['Bass Drum', 'Snare', 'Floor Toms', 'Tom-Tom', 'Ride', 'Hi-Hat', 'Crash'],
        ['Crash', 'Hi-Hat', 'Ride', 'Tom-Tom', 'Floor Toms', 'Snare', 'Bass Drum'],
        7, 
        75,
        {
        'Bass Drum': 'kick.mp3',
        'Snare': 'snare.mp3',
        'Floor Toms': 'tom3.mp3',
        'Tom-Tom': 'tom2.mp3',
        'Ride': 'hihat.mp3',
        'Hi-Hat': 'hihat.mp3',
        'Crash': 'hihat.mp3',
        },
        dN
    );
    drums.save("Drums");
}