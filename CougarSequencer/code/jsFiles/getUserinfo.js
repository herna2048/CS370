class project {
    id = 1;
    song_name = "Song 1";
    bpm = 60;
    grid = [];

    constructor(b = 60, json, s = "Song 1", i = 1) {
        this.bpm = b;
        this.grid = typeof json === "string" ? JSON.parse(json) : json;
        this.song_name = s;
        this.id = i;
    }

    save() {
        sessionStorage.setItem('project', JSON.stringify({bpm: this.bpm, grid: this.grid, song_name: this.song_name, id: this.id}));
    }

    static load() {
        const p = JSON.parse(sessionStorage.getItem("project"));

        if(p == null) {   
            return new project(60, [], "Guest", 1);
        }

        return new project(p.bpm, p.grid, p.song_name, p.id);
    }

    set bpm(b) {
        this.bpm = b;
    }

    get bpm() {
        return `${this.bpm}`;
    }   
    
    set grid(g) {
        this.grid = g;
    }

    get grid() {
        return `${this.grid}`
    }

    set song_name(s) {
        this.song_name = s;
    }

    get song_name() {
        return `${this.song_name}`
    }

    static clear() {
        sessionStorage.removeItem('project');
    }
}

class Grid {
    instruName = "instrument";
    instruProp = [];

    constructor(sN, json) {
        this.instruName = "instrument";
        this.instruProp = typeof json === "string" ? JSON.parse(json) : json;
    }

    save(name) {
        sessionStorage.setItem(`${name}Grid`, JSON.stringify({instruName: this.instruName, instruProp: this.instruProp}));
    }

    static load(name) {
        const g = JSON.parse(sessionStorage.getItem(`${name}Grid`));

        if(g == null) {   
            return new Grid("instrument", []);
        }

        return new Grid(p.instruName, p.notes);
    }

    set instruProp(i) {
        this.instruProp = i;
    }

    get instruProp() {
        return this.instruProp;
    }

    static clear(name) {
        sessionStorage.removeItem(`${name}Grid`);
    }
}

class instrument {
    notes = []

    constructor(iN, v, sN, r, c, s, json) {
        this.instruName = iN;
        this.volume = v;
        this.scaleNotes = sN;
        this.row = r;
        this.col = c;
        this.sample = s;
        this.notes = typeof json === "string" ? JSON.parse(json) : json;
    }

    save(name) {
        sessionStorage.setItem(`${name}`, JSON.stringify({
            instruName: this.instruName,
            volume: this.volume,
            scaleNotes: this.scaleNotes,
            row: this.row,
            col: this.col,
            sample: this.sample,
            notes: this.notes
        }));
    }

    static load(name) {
        const i = JSON.parse(sessionStorage.getItem(`${name}`));

        if(i == null)
            return new instrument("instrument", 50, [], 0, 0, {}, []);
    
        return new instrument(
            i.instruName,
            i.volume,
            i.scaleNotes,
            i.row,
            i.col,
            i.sample,
            i.notes);
    }  

    set notes(n) {
        this.notes = n;
    }

    get notes() {
        return this.notes;
    }

    static clear(name) {
        sessionStorage.removeItem(`${name}`);
    }
}

class user {
    #id = 1;
    #username = "guestUser";
    #counter = 1;

    constructor(id, username, counter) {
        this.#id = id;
        this.#username = username;
        this.#counter = counter;
    }

    greet() {
        return `Welcome ${this.#username}!\nFeel free to make as much music as you want!`;
    }

    save() {
        sessionStorage.setItem("user", JSON.stringify({id: this.#id, username: this.#username, counter: this.#counter}));
    }

    static load() {
        const u = JSON.parse(sessionStorage.getItem("user"));

        if(u == null) {
            u.id = 1;
            u.username = "guestUser";
            u.counter = 1;
        }

        return new user(u.id, u.username, u.counter);
    }

    get id() {
        return this.#id;
    }

    get username() {
        return `${this.#username}`;
    }

    get counter() {
        return this.#counter;
    }

    set username(u) {
        this.#username = u;
    }

    set counter(c) {
        this.#counter = c;
    }

    static clear() {
        sessionStorage.removeItem('user');
    }
}
