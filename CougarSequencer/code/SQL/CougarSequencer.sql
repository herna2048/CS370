-- CougarSequencer ERD

DROP TABLE IF EXISTS songs CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE IF NOT EXISTS users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_name TEXT NOT NULL,
    pass_word TEXT,
    salt TEXT,
    google_sub TEXT,
    projectCounter INT NOT NULL,
    CONSTRAINT uq_users_user_name UNIQUE (user_name)
);

CREATE TABLE IF NOT EXISTS songs (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    song_name TEXT NOT NULL UNIQUE,
    bpm INT NOT NULL,
    grid JSONB NOT NULL
);


-- Guest


-- Users data
INSERT INTO users (user_name, pass_word, salt, projectCounter) VALUES
('guestUser', NULL  , NULL, 1);

INSERT INTO songs (user_id, song_name, bpm, grid) VALUES
(1, 'Guest', 60,
'{
  "Piano": {
    "volume": 50,
    "notes": {
      "1": [], "2": [], "3": [], "4": [], "5": [], "6": [],
      "7": [], "8": [], "9": [], "10": [], "11": [], "12": [],
      "13": [], "14": [], "15": [], "16": [], "17": [], "18": [],
      "19": [], "20": [], "21": [], "22": [], "23": [], "24": []
    }
  },
  "Bass": {
    "volume": 50,
    "notes": {
      "1": [], "2": [], "3": [], "4": [], "5": [], "6": [],
      "7": [], "8": [], "9": [], "10": [], "11": [], "12": [],
      "13": [], "14": [], "15": [], "16": [], "17": [], "18": [],
      "19": [], "20": [], "21": [], "22": [], "23": [], "24": []
    }
  },
  "Drums": {
    "volume": 50,
    "notes": {
      "1": [], "2": [], "3": [], "4": [], "5": [], "6": [],
      "7": []
    }
  }
}'::jsonb);


SELECT * FROM users;
SELECT * FROM songs;
