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


-- Sample Data


-- Users data
INSERT INTO users (user_name, pass_word, salt, projectCounter) VALUES
('guestUser', NULL  , NULL, 1),
('CoolUser1', '9642689341108583431', 'myErKYf', 1); -- Secretpassword123 PC
-- ('CoolUser1',   '7461940398749750832', 'KPnGYAR', 1); -- Secretpassword123 Mac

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
}'::jsonb),
(2, 'Jingle Bells', 60,
'{
  "Piano": {
    "volume": 50,
    "notes": {
      "1": [1, 2], "2": [1, 2], "3": [], "4": [], "5": [], "6": [],
      "7": [], "8": [], "9": [], "10": [], "11": [], "12": [],
      "13": [], "14": [1, 2], "15": [], "16": [], "17": [], "18": [],
      "19": [], "20": [], "21": [], "22": [], "23": [], "24": []
    }
  },
  "Bass": {
    "volume": 50,
    "notes": {
      "1": [1, 2], "2": [1, 2], "3": [], "4": [], "5": [], "6": [],
      "7": [], "8": [], "9": [], "10": [], "11": [], "12": [],
      "13": [], "14": [], "15": [], "16": [], "17": [], "18": [],
      "19": [], "20": [], "21": [], "22": [], "23": [], "24": []
    }
  },
  "Drums": {
    "volume": 50,
    "notes": {
      "1": [1, 2], "2": [1, 2], "3": [], "4": [], "5": [], "6": [],
      "7": []
    }
  }
}'::jsonb);


SELECT * FROM users;
SELECT * FROM songs;

-- SELECT max(id) FROM users;
-- SELECT nextval(pg_get_serial_sequence('users', 'id'));
-- SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE(max(id), 1)) FROM users;