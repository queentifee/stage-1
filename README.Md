# String Analyzer API (In-Memory Version)

A RESTful API that analyzes and stores string properties in memory.

## Endpoints

POST	/strings	Analyze and store string
GET	/strings/:value	Retrieve a specific string
GET	/strings	List and filter strings
GET	/strings/filter-by-natural-language	Filter by simple text query
DELETE	/strings/:value	Delete string


Example Response
{
  "id": "abc123...",
  "value": "racecar",
  "properties": {
    "length": 7,
    "is_palindrome": true,
    "unique_characters": 5,
    "word_count": 1,
    "sha256_hash": "abc123...",
    "character_frequency_map": { "r":2, "a":2, "c":2, "e":1 }
  },
  "created_at": "2025-10-15T10:00:00Z"
}


## ⚙️ Setup


```bash
git clone https://github.com/queentifee/stage-1.git
cd stage-1
npm install express, cors, crypto
node index.js

