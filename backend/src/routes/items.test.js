const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');

// Create test app with fresh routes
const express = require('express');
const itemsRouter = require('./items');
const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);

// Error handler middleware for tests
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

// Test data file path
const TEST_DATA_PATH = path.join(__dirname, '../../../data/items.test.json');
const ORIGINAL_DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Mock items for testing
const mockItems = [
  { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
  { id: 2, name: 'Noise Cancelling Headphones', category: 'Electronics', price: 399 },
  { id: 3, name: 'Ergonomic Chair', category: 'Furniture', price: 799 },
  { id: 4, name: 'Standing Desk', category: 'Furniture', price: 1199 },
  { id: 5, name: 'Ultra-Wide Monitor', category: 'Electronics', price: 999 }
];

describe('Items API', () => {
  let originalData = null;

  // Backup original data and setup test data
  beforeAll(async () => {
    try {
      const raw = await fs.readFile(ORIGINAL_DATA_PATH, 'utf-8');
      originalData = raw;
    } catch (err) {
      // File might not exist
    }
    await fs.writeFile(ORIGINAL_DATA_PATH, JSON.stringify(mockItems, null, 2), 'utf-8');
  });

  // Restore original data after tests
  afterAll(async () => {
    if (originalData) {
      await fs.writeFile(ORIGINAL_DATA_PATH, originalData, 'utf-8');
    } else {
      await fs.writeFile(ORIGINAL_DATA_PATH, JSON.stringify(mockItems, null, 2), 'utf-8');
    }
  });

  describe('GET /api/items', () => {
    it('should return a list of all items', async () => {
      const res = await request(app).get('/api/items');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toEqual(mockItems.length);
    });

    it('should return pagination metadata', async () => {
      const res = await request(app).get('/api/items');
      expect(res.statusCode).toEqual(200);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.page).toEqual(1);
      expect(res.body.pagination.totalItems).toEqual(mockItems.length);
    });

    it('should filter items by search query (q param)', async () => {
      const res = await request(app).get('/api/items?q=laptop');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toContain('Laptop');
    });

    it('should filter items by search query (search param)', async () => {
      const res = await request(app).get('/api/items?search=chair');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toContain('Chair');
    });

    it('should search by category', async () => {
      const res = await request(app).get('/api/items?q=electronics');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data.length).toBeGreaterThan(1);
      res.body.data.forEach(item => {
        expect(item.category.toLowerCase()).toBe('electronics');
      });
    });

    it('should paginate with page and pageSize params', async () => {
      const res = await request(app).get('/api/items?page=1&pageSize=2');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.page).toEqual(1);
      expect(res.body.pagination.pageSize).toEqual(2);
      expect(res.body.pagination.hasMore).toBe(true);
    });

    it('should return empty array for no matching results', async () => {
      const res = await request(app).get('/api/items?q=nonexistent');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination.totalItems).toEqual(0);
    });

    it('should handle legacy limit param', async () => {
      const res = await request(app).get('/api/items?limit=3');
      expect(res.statusCode).toEqual(200);
      expect(res.body.data.length).toBeLessThanOrEqual(3);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a single item by id', async () => {
      const res = await request(app).get('/api/items/1');
      expect(res.statusCode).toEqual(200);
      expect(res.body.id).toEqual(1);
      expect(res.body.name).toEqual('Laptop Pro');
    });

    it('should return 404 if item is not found', async () => {
      const res = await request(app).get('/api/items/999');
      expect(res.statusCode).toEqual(404);
      expect(res.body.message).toContain('not found');
    });

    it('should handle invalid id format', async () => {
      const res = await request(app).get('/api/items/abc');
      expect(res.statusCode).toEqual(404);
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item with valid data', async () => {
      const newItem = { name: 'New Item', price: 299, category: 'Test' };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(201);
      expect(res.body.name).toEqual(newItem.name);
      expect(res.body.price).toEqual(newItem.price);
      expect(res.body.id).toBeDefined();
    });

    it('should create item with default category if not provided', async () => {
      const newItem = { name: 'No Category Item', price: 99 };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(201);
      expect(res.body.category).toEqual('Uncategorized');
    });

    it('should return 400 if name is missing', async () => {
      const newItem = { price: 299 };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toContain('name');
    });

    it('should return 400 if name is empty string', async () => {
      const newItem = { name: '   ', price: 299 };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toContain('name');
    });

    it('should return 400 if price is missing', async () => {
      const newItem = { name: 'No Price Item' };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toContain('price');
    });

    it('should return 400 if price is negative', async () => {
      const newItem = { name: 'Negative Price', price: -100 };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(400);
      expect(res.body.message).toContain('price');
    });

    it('should trim whitespace from name', async () => {
      const newItem = { name: '  Trimmed Name  ', price: 199 };
      const res = await request(app)
        .post('/api/items')
        .send(newItem);

      expect(res.statusCode).toEqual(201);
      expect(res.body.name).toEqual('Trimmed Name');
    });
  });

  describe('PUT /api/items/:id', () => {
    it('should update an existing item', async () => {
      const updateData = { name: 'Updated Laptop', price: 2299 };
      const res = await request(app)
        .put('/api/items/1')
        .send(updateData);

      expect(res.statusCode).toEqual(200);
      expect(res.body.name).toEqual('Updated Laptop');
      expect(res.body.price).toEqual(2299);
    });

    it('should return 404 if item not found', async () => {
      const updateData = { name: 'Ghost Item' };
      const res = await request(app)
        .put('/api/items/999')
        .send(updateData);

      expect(res.statusCode).toEqual(404);
    });

    it('should return 400 for invalid price', async () => {
      const updateData = { price: -50 };
      const res = await request(app)
        .put('/api/items/1')
        .send(updateData);

      expect(res.statusCode).toEqual(400);
    });

    it('should update only provided fields', async () => {
      const originalRes = await request(app).get('/api/items/1');
      const originalCategory = originalRes.body.category;

      const updateData = { price: 1999 };
      const res = await request(app)
        .put('/api/items/1')
        .send(updateData);

      expect(res.statusCode).toEqual(200);
      expect(res.body.price).toEqual(1999);
      expect(res.body.category).toEqual(originalCategory);
    });
  });

  describe('DELETE /api/items/:id', () => {
    it('should delete an existing item', async () => {
      // First create an item to delete
      const createRes = await request(app)
        .post('/api/items')
        .send({ name: 'To Delete', price: 50 });
      
      const deleteId = createRes.body.id;
      
      const res = await request(app).delete(`/api/items/${deleteId}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body.id).toEqual(deleteId);

      // Verify it's deleted
      const getRes = await request(app).get(`/api/items/${deleteId}`);
      expect(getRes.statusCode).toEqual(404);
    });

    it('should return 404 if item not found', async () => {
      const res = await request(app).delete('/api/items/999');
      expect(res.statusCode).toEqual(404);
    });
  });
});
