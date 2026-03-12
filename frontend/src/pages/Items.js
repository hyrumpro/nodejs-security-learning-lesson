import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import './Items.css';

const PAGE_SIZE = 10;

function Items() {
  const { items, loading, error, pagination, fetchItems } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        await fetchItems(1, PAGE_SIZE, debouncedSearch);
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to fetch items:', err);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, fetchItems]);

  const handlePageChange = useCallback((newPage) => {
    fetchItems(newPage, PAGE_SIZE, debouncedSearch);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [debouncedSearch, fetchItems]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setDebouncedSearch('');
  };

  if (error) {
    return (
      <div className="items-container">
        <div className="error-message">
          <h2>Error Loading Items</h2>
          <p>{error}</p>
          <button onClick={() => fetchItems(1, PAGE_SIZE, debouncedSearch)}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="items-container">
      <div className="items-header">
        <h1>Products</h1>
        
        <div className="search-container">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
            aria-label="Search products"
          />
          {searchTerm && (
            <button 
              onClick={handleClearSearch}
              className="clear-search-btn"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {loading && items.length === 0 ? (
        <div className="loading-container">
          <div className="loading-spinner" aria-label="Loading"></div>
          <p>Loading products...</p>
        </div>
      ) : (
        <>
          <ul className="items-list" role="list">
            {items.map(item => (
              <li key={item.id} className="item-card">
                <Link to={`/items/${item.id}`} className="item-link">
                  <div className="item-content">
                    <h3 className="item-name">{item.name}</h3>
                    <span className="item-category">{item.category}</span>
                    <span className="item-price">${item.price.toLocaleString()}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {!loading && items.length === 0 && (
            <div className="empty-state">
              <p>No products found</p>
              {searchTerm && (
                <button onClick={handleClearSearch}>Clear Search</button>
              )}
            </div>
          )}

          {!loading && items.length > 0 && pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="pagination-btn"
                aria-label="Previous page"
              >
                ← Previous
              </button>
              
              <span className="pagination-info">
                Page {pagination.page} of {pagination.totalPages}
                {' '}({pagination.totalItems} items)
              </span>
              
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.hasMore}
                className="pagination-btn"
                aria-label="Next page"
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default Items;
