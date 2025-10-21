const { analizeString } = require ("../services/analyzeString");

let strings = [];

exports.createString = (req, res) => {
    const { value } = req.body;

    if (typeof value !== "string") {
        return res.status(422).json({ error: "value must be a string" });  
    }

    if (!value.trim()) {
        return res.status(400).json({ error: "missing or invalid value" });
    }

    const existing = strings.find((s) => s.value === value);
    if (existing) {
        return res.status(409).json ({ error: "String already exists in the system"});
    }

    const result = analizeString(value);
    strings.push(result);
    res.status(201).json(result);
};

exports.getString = (req, res) => {
    const { string_value } = req.params;
    const found = strings.find((s) => s.value === string_value);
    if (!found) return res.status(404).json({ error: "String not found oo" });
  res.status(200).json(found);
}

exports.getAllStrings = (req, res) => {
    let filtered = [...strings];
    const { is_palindrome, min_length, max_length, word_count, contains_character } = req.query;
    if (is_palindrome !== undefined)
      filtered = filtered.filter(
      (s) => s.properties.is_palindrome === (is_palindrome === "true")
    );
    if (min_length)
      filtered = filtered.filter((s) => s.properties.length >= parseInt(min_length));
    if (max_length)
      filtered = filtered.filter((s) => s.properties.length <= parseInt(max_length));
    if (word_count)
      filtered = filtered.filter((s) => s.properties.word_count === parseInt(word_count));
    if (contains_character)
      filtered = filtered.filter((s) => s.value.includes(contains_character));

    res.status(200).json({
        data: filtered,
        count: filtered.length,
        filters_applied: req.query,
    });
};

exports.deleteString = (req, res) => {
const { string_value } = req.params;

const index = strings.findIndex((s) => s.value === string_value);
if (index === -1) return res.status(400).json ({ error: "String not found" });
strings.splice(index, 1);
res.status(204).send();
};


exports.filterByNaturalLanguage = (req, res) => {
  const { query } = req.query;
  if (!query) {
    return res.status(400).json({ error: "Missing query parameter 'query'" });
  }

  let filters = {};

  try {
    if (/palindromic/i.test(query)) filters.is_palindrome = true;
    if (/single\s+word/i.test(query)) filters.word_count = 1;

    const longerMatch = query.match(/longer\s+than\s+(\d+)/i);
    if (longerMatch) filters.min_length = parseInt(longerMatch[1]);

    const letterMatch = query.match(/containing\s+the\s+letter\s+([a-z])/i);
    if (letterMatch) filters.contains_character = letterMatch[1].toLowerCase();

    if (/first\s+vowel/i.test(query)) filters.contains_character = "a";

    if (Object.keys(filters).length === 0) {
      return res.status(400).json({ error: "Unable to parse natural language query" });
    }

    if (filters.word_count && filters.min_length && filters.word_count > 1 && filters.min_length < 2) {
      return res.status(422).json({ error: "Query parsed but resulted in conflicting filters" });
    }

    let results = strings.filter((item) => {
      const props = item.properties;

      if (filters.is_palindrome !== undefined && props.is_palindrome !== filters.is_palindrome)
        return false;

      if (filters.word_count && props.word_count !== filters.word_count)
        return false;

      if (filters.min_length && props.length < filters.min_length)
        return false;

      if (filters.contains_character && !item.value.toLowerCase().includes(filters.contains_character))
        return false;

      return true;
    });

    return res.status(200).json({
      data: results,
      count: results.length,
      interpreted_query: {
        original: query,
        parsed_filters: filters,
      },
    });
  } catch (error) {
    console.error("Error filtering strings:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
