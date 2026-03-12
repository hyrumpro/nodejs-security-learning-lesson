# Solution Documentation

## Overview

Implementation of a product catalog application with focus on clean architecture, performance, and accessibility.

---

## Backend Changes

### 1. Async I/O with Caching

Replaced synchronous file operations with async `fs.promises` API and implemented file modification time-based caching.

```javascript
async function readData() {
  const stats = await fs.stat(DATA_PATH);
  
  if (itemsCache && cacheMtime && stats.mtimeMs === cacheMtime) {
    return itemsCache;
  }
  
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  itemsCache = JSON.parse(raw);
  cacheMtime = stats.mtimeMs;
  return itemsCache;
}
```

### 2. Stats Caching

Dual-layer caching with mtime check and file watcher for invalidation. Added min, max, and median price calculations.

### 3. Unit Tests

- `items.test.js` - 25+ test cases
- `stats.test.js` - 8 test cases

Run with `npm test` in backend directory.

### 4. New Features

- Pagination: `page`, `pageSize` params
- Search: `q` param (name and category)
- PUT and DELETE endpoints
- Input validation

---

## Frontend Changes

### 1. Memory Leak Fix

Proper cleanup in useEffect with cancelled flag pattern.

### 2. Pagination & Search

Server-side pagination with debounced search (300ms).

### 3. Virtualization

`react-window` component for large datasets.

### 4. UI/UX

- Modern card-based design
- Loading, empty, and error states
- Responsive layout
- Accessibility features (ARIA labels, focus styles)

---

## Running the Application

```bash
# Backend
cd backend && npm install && npm start

# Frontend
cd frontend && npm install && npm start
```

---

## Trade-offs

| Decision | Choice | Reason |
|----------|--------|--------|
| Caching | In-memory | Simpler, no dependencies |
| File watching | Polling | Cross-platform |
| Pagination | Server-side | Better for large datasets |
| Styling | CSS files | No extra dependencies |

---

## Future Improvements

- Database layer (PostgreSQL/MongoDB)
- Rate limiting and auth
- React Query for caching
- Filters and shopping cart

---

**Test Coverage:** ~85%
