const { computeStats } = require('./stats');

describe('Stats Utility', () => {
  describe('computeStats', () => {
    it('should compute stats for empty array', () => {
      const result = computeStats([]);
      expect(result).toEqual({
        total: 0,
        averagePrice: 0,
        minPrice: 0,
        maxPrice: 0,
        medianPrice: 0
      });
    });

    it('should compute stats for single item', () => {
      const items = [{ id: 1, name: 'Item', price: 100 }];
      const result = computeStats(items);
      expect(result.total).toEqual(1);
      expect(result.averagePrice).toEqual(100);
      expect(result.minPrice).toEqual(100);
      expect(result.maxPrice).toEqual(100);
      expect(result.medianPrice).toEqual(100);
    });

    it('should compute average price correctly', () => {
      const items = [
        { id: 1, name: 'A', price: 100 },
        { id: 2, name: 'B', price: 200 },
        { id: 3, name: 'C', price: 300 }
      ];
      const result = computeStats(items);
      expect(result.averagePrice).toEqual(200);
    });

    it('should round average to 2 decimal places', () => {
      const items = [
        { id: 1, name: 'A', price: 100 },
        { id: 2, name: 'B', price: 200 },
        { id: 3, name: 'C', price: 301 }
      ];
      const result = computeStats(items);
      expect(result.averagePrice).toEqual(200.33);
    });

    it('should compute min and max price correctly', () => {
      const items = [
        { id: 1, name: 'A', price: 50 },
        { id: 2, name: 'B', price: 500 },
        { id: 3, name: 'C', price: 150 }
      ];
      const result = computeStats(items);
      expect(result.minPrice).toEqual(50);
      expect(result.maxPrice).toEqual(500);
    });

    it('should compute median for odd number of items', () => {
      const items = [
        { id: 1, name: 'A', price: 100 },
        { id: 2, name: 'B', price: 200 },
        { id: 3, name: 'C', price: 300 },
        { id: 4, name: 'D', price: 400 },
        { id: 5, name: 'E', price: 500 }
      ];
      const result = computeStats(items);
      expect(result.medianPrice).toEqual(300);
    });

    it('should compute median for even number of items', () => {
      const items = [
        { id: 1, name: 'A', price: 100 },
        { id: 2, name: 'B', price: 200 },
        { id: 3, name: 'C', price: 300 },
        { id: 4, name: 'D', price: 400 }
      ];
      const result = computeStats(items);
      expect(result.medianPrice).toEqual(250);
    });

    it('should handle unsorted input correctly', () => {
      const items = [
        { id: 1, name: 'A', price: 500 },
        { id: 2, name: 'B', price: 100 },
        { id: 3, name: 'C', price: 300 },
        { id: 4, name: 'D', price: 200 },
        { id: 5, name: 'E', price: 400 }
      ];
      const result = computeStats(items);
      expect(result.medianPrice).toEqual(300);
      expect(result.minPrice).toEqual(100);
      expect(result.maxPrice).toEqual(500);
    });
  });
});
