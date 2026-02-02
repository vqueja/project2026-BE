const mongoose = require('mongoose');

// Define the Dividend Schema (Sub-document)
const dividendSchema = new mongoose.Schema({
  year: { 
    type: Number, 
    required: true,
    index: true 
  },
  q1: { type: Number, default: 0 },
  q2: { type: Number, default: 0 },
  q3: { type: Number, default: 0 },
  q4: { type: Number, default: 0 }
}, { _id: false }); // No need for separate IDs for each year object

// Define the main REIT Schema
const reitSchema = new mongoose.Schema({
  ticker: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true,
    trim: true,
    index: true 
  },
  companyName: { 
    type: String, 
    required: true,
    trim: true 
  },
  sector: { 
    type: String, 
    enum: ['Office', 'Retail', 'Industrial', 'Energy', 'Residential', 'Mixed-Use'],
    default: 'Office'
  },
  dividendHistory: [dividendSchema], // Array of year objects
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true, // Automatically adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for calculating the total dividends of the most recent year
reitSchema.virtual('latestAnnualDiv').get(function() {
  if (this.dividendHistory.length === 0) return 0;
  // Sort to find the latest year
  const latest = this.dividendHistory.sort((a, b) => b.year - a.year)[0];
  return latest.q1 + latest.q2 + latest.q3 + latest.q4;
});

const REITS = mongoose.model('REITS', reitSchema);

module.exports = REITS;