const mongoose = require('mongoose');

// Sub-schema for the individual stocks in the array
const stockEntrySchema = new mongoose.Schema({
  ticker: String,
  company_name: String,
  current_price: Number,
  dividend_yield: String,
  sector: String
});

// Main schema matching your testCollection structure
const marketSchema = new mongoose.Schema({
  market: String,
  currency: String,
  last_updated: String,
  stocks: [stockEntrySchema] // This matches your Array (10)
});

// Mapping to your specific collection: 'testCollection'
module.exports = mongoose.model('Market', marketSchema, 'testCollection');