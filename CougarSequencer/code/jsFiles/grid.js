const grid = document.getElementById('sequencerGrid');
const labelsColumn = document.getElementById('labelsColumn');
const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');
const volumeInput = document.getElementById('volume');
const bpmInput = document.getElementById('bpmNum');

const instru = instrument.load(document.getElementById("sequencer-title").innerText);
const col = instru.col;
const row = instru.row;
const scaleNotes = instru.scaleNotes;
volumeInput.value = instru.volume;
instru.instruName = document.getElementById("sequencer-title").innerText;

grid.style.position = 'relative';

let isLoaded = false; // Flag to track if the piano sampler is loaded
let currentStep = 0; // Track the current step in the sequencer


grid.style.gridTemplateColumns = `repeat(${col}, minmax(0, 1fr))`;
grid.style. gridTemplateRows= `repeat(${row}, minmax(0, 1fr))`;
labelsColumn.style.setProperty('--col',row);

let generatedNotes=[];
const titleName=document.getElementById("sequencer-title").textContent.trim();
if (titleName === "Drums") {
    generatedNotes = scaleNotes; // For drums, use the provided scale notes directly
} else {
    const startOctave=titleName === "Bass" ? 1 : 4; // if the instrument is Bass, start from octave 2, otherwise start from octave 4
    const notesPerOctave= scaleNotes.length; // Number of notes in the scale
    for(let i=0; i<row; i++){
        const noteIndex=i % notesPerOctave;
        const octaveOffset=Math.floor(i/notesPerOctave);
        const currentOctave= startOctave + octaveOffset;
        generatedNotes.push(`${scaleNotes[noteIndex]}${currentOctave}`);
    }
}

generatedNotes.reverse(); /*so that the highest note is at the top*/

generatedNotes.forEach(noteName=> {
    const labelNode=document.createElement('div');
    labelNode.textContent=noteName;
    labelsColumn.appendChild(labelNode);
});

/*This is a 24 x 24 matrix grid that will store references*/
const columns=Array.from({length:col }, () => []); 

const cellGrid = {};

for(let r = 0; r < row; r++) {
    cellGrid[r] = {};
    for(let c = 0; c < col; c++) {
        const cell= document.createElement('div');

        cellGrid[r][c] = cell;

        cell.classList.add("cell");
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.dataset.note = generatedNotes[r]; // Assign the note to the cell's dataset

        if(instru.notes[r+1].includes(c+1)) {
            cell.classList.toggle('active');
        }

        cell.addEventListener('click',async () => {
             await Tone.start(); // Ensure Tone.js is started before playing sound
             cell.classList.toggle('active');

             if(!instru.notes[r+1].includes(c+1)) {
                instru.notes[r+1].push(c+1);
                console.log(instru.notes[r+1]);
             }
             else {
                const i = instru.notes[r+1].indexOf(c+1);
                instru.notes[r+1].splice(i, 1);
                console.log(instru.notes[r+1]);
             }

             if (cell.classList.contains('active') && isLoaded) {
                if (titleName === "Drums") {
                    instruSample.player(generatedNotes[r]).start(); // Play the drum sound when the cell is activated
                } else {
                    instruSample.triggerAttackRelease(generatedNotes[r], '8n');// Play the note when the cell is activated
                  }
             }
        });

        cell.style.gridRow = `${r+1}`;
        cell.style.gridColumn = `${c+1}`;
        grid.appendChild(cell);    
        columns[c].push(cell); // Store the cell reference in the corresponding column   
    }   
}

document.getElementById("clearBtn").addEventListener('click', async () => {
    for(let r = 0; r < row; r++) {
        for(let c = 0; c < col; c++) {
            if(instru.notes[r+1].includes(c+1)) {
                cellGrid[r][c].classList.toggle('active');
                const i = instru.notes[r+1].indexOf(c+1);
                instru.notes[r+1].splice(i, 1);
             }
        }   
    }

    volumeInput.value = 50;
    UpdateVolume();
});

document.getElementById("backBtn").addEventListener('click', async () => {
    instru.save(instru.instruName);

    history.back();
});