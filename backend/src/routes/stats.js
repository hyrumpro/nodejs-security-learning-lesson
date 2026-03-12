const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

let statsCache = null;
let cacheMtime = null;

function setupFileWatcher() {
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  
  fs.watchFile(DATA_PATH, { persistent: false, interval: 1000 }, (curr, prev) => {
    if (curr.mtimeMs !== prev.mtimeMs) {
      statsCache = null;
      cacheMtime = null;
    }
  });
}

function computeStats(items) {
  const total = items.length;
  
  if (total === 0) {
    return {
      total: 0,
      averagePrice: 0,
      minPrice: 0,
      maxPrice: 0,
      medianPrice: 0
    };
  }
  
  const prices = items.map(item => item.price).sort((a, b) => a - b);
  const sum = prices.reduce((acc, price) => acc + price, 0);
  const averagePrice = sum / total;
  const minPrice = prices[0];
  const maxPrice = prices[prices.length - 1];
  
  const mid = Math.floor(prices.length / 2);
  const medianPrice = prices.length % 2 === 0
    ? (prices[mid - 1] + prices[mid]) / 2
    : prices[mid];
  
  return {
    total,
    averagePrice: Math.round(averagePrice * 100) / 100,
    minPrice,
    maxPrice,
    medianPrice
  };
}

setupFileWatcher();

router.get('/', async (req, res, next) => {
  try {
    if (statsCache && cacheMtime) {
      try {
        const currentStats = await fs.stat(DATA_PATH);
        if (currentStats.mtimeMs === cacheMtime) {
          return res.json(statsCache);
        }
      } catch (err) {
        // File stat failed, will recompute
      }
    }
    
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);
    
    const fileStats = await fs.stat(DATA_PATH);
    cacheMtime = fileStats.mtimeMs;
    
    statsCache = computeStats(items);
    
    res.json(statsCache);
  } catch (err) {
    next(err);
  }
});

process.on('exit', () => {
  fs.unwatchFile(DATA_PATH);
});

module.exports = router;
module.exports.computeStats = computeStats;
