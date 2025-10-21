const express = require('express');
const { createString, getString, getAllStrings, deleteString, filterByNaturalLanguage } = require ("../controllers/stringController");

const router = express.Router();

// CREATE
router.post("/strings", createString);

// READ - static routes first
router.get("/strings/filter-by-natural-language", filterByNaturalLanguage);
router.get("/strings", getAllStrings);

// READ - dynamic routes after
router.get("/strings/:string_value", getString);

// DELETE
router.delete("/strings/:string_value", deleteString);

module.exports = router;