const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Market = require('./models/Market'); 
const Reits = require('./models/reits'); // Using the model we defined previously

const app = express();
app.use(cors({origin: 'http://localhost:4200'}));
app.use(express.json());

const mongoURI = 'mongodb://localhost:27017/testDB';

mongoose.connect(mongoURI)
  .then(() => console.log('Connected to testDB'))
  .catch(err => console.error('Connection error:', err));

// --- MARKET & STOCK ROUTES (Nested in Market Collection) ---

app.get('/api/market', async (req, res) => {
  try {
    const data = await Market.findOne();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stocks', async (req, res) => {
  try {
    const data = await Market.findOne({}, { stocks: 1, _id: 0 }); 
    res.json(data ? data.stocks : []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- REIT ROUTES (Dedicated Collection) ---

// GET: Fetch all REITs
app.get('/api/reits', async (req, res) => {
  try {
    const data = await Reits.find().sort({ ticker: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: Fetch a single REIT by ticker
app.get('/api/reits/:ticker', async (req, res) => {
  try {
    const reit = await Reits.findOne({ ticker: req.params.ticker.toUpperCase() });
    if (!reit) return res.status(404).json({ message: 'REIT not found' });
    res.json(reit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH: Update dividends for a specific year
// Payload example: { "year": 2024, "q4": 0.62 }
app.patch('/api/reits/:ticker/dividends', async (req, res) => {
  const { ticker } = req.params;
  const { year, ...updates } = req.body;

  try {
    // This finds the REIT and the specific year in the array to update it
    const updatedReit = await Reits.findOneAndUpdate(
      { 
        ticker: ticker.toUpperCase(), 
        "dividendHistory.year": year 
      },
      { 
        $set: { 
          "dividendHistory.$.q1": updates.q1,
          "dividendHistory.$.q2": updates.q2,
          "dividendHistory.$.q3": updates.q3,
          "dividendHistory.$.q4": updates.q4 
        } 
      },
      { new: true, omitUndefined: true }
    );

    if (!updatedReit) return res.status(404).json({ message: 'REIT or Year not found' });
    res.json(updatedReit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server live at http://localhost:${PORT}`));