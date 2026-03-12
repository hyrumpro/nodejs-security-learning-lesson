const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let itemsCache = null;
let cacheMtime = null;

async function readData() {
  try {
    const stats = await fs.stat(DATA_PATH);
    
    if (itemsCache && cacheMtime && stats.mtimeMs === cacheMtime) {
      return itemsCache;
    }
    
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    itemsCache = JSON.parse(raw);
    cacheMtime = stats.mtimeMs;
    
    return itemsCache;
  } catch (err) {
    itemsCache = null;
    cacheMtime = null;
    throw err;
  }
}

function invalidateCache() {
  itemsCache = null;
  cacheMtime = null;
}

router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { limit, q, page, pageSize, search } = req.query;
    
    let results = [...data];
    
    const searchTerm = (q || search || '').toLowerCase().trim();
    if (searchTerm) {
      results = results.filter(item => 
        item.name.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm)
      );
    }
    
    const pageNum = parseInt(page) || 1;
    const size = parseInt(pageSize) || parseInt(limit) || results.length;
    const startIndex = (pageNum - 1) * size;
    const endIndex = startIndex + size;
    
    const paginatedResults = results.slice(startIndex, endIndex);
    
    res.json({
      data: paginatedResults,
      pagination: {
        page: pageNum,
        pageSize: size,
        totalItems: results.length,
        totalPages: Math.ceil(results.length / size),
        hasMore: endIndex < results.length
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, price, category } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim() === '') {
      const err = new Error('Item name is required and must be a non-empty string');
      err.status = 400;
      throw err;
    }
    
    if (price === undefined || price === null) {
      const err = new Error('Item price is required');
      err.status = 400;
      throw err;
    }
    
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      const err = new Error('Item price must be a non-negative number');
      err.status = 400;
      throw err;
    }
    
    const newItem = {
      id: Date.now(),
      name: name.trim(),
      price: numericPrice,
      category: category && typeof category === 'string' ? category.trim() : 'Uncategorized'
    };
    
    const data = await readData();
    data.push(newItem);
    
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    invalidateCache();
    
    res.status(201).json(newItem);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const index = data.findIndex(i => i.id === parseInt(req.params.id));
    
    if (index === -1) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    
    const { name, price, category } = req.body;
    
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        const err = new Error('Item name must be a non-empty string');
        err.status = 400;
        throw err;
      }
      data[index].name = name.trim();
    }
    
    if (price !== undefined) {
      const numericPrice = parseFloat(price);
      if (isNaN(numericPrice) || numericPrice < 0) {
        const err = new Error('Item price must be a non-negative number');
        err.status = 400;
        throw err;
      }
      data[index].price = numericPrice;
    }
    
    if (category !== undefined) {
      if (typeof category !== 'string') {
        const err = new Error('Category must be a string');
        err.status = 400;
        throw err;
      }
      data[index].category = category.trim();
    }
    
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    invalidateCache();
    
    res.json(data[index]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const index = data.findIndex(i => i.id === parseInt(req.params.id));
    
    if (index === -1) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    
    const deleted = data.splice(index, 1)[0];
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    invalidateCache();
    
    res.json(deleted);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
